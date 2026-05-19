const Stripe = require("stripe");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");
const Progress = require("../models/Progress");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/payments/create-intent  (protected)
// Step 1: Client asks backend for a PaymentIntent
exports.createPaymentIntent = async (req, res) => {
  const { courseId } = req.body;

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found." });

  if (!course.isPremium) {
    return res.status(400).json({ message: "This course is free. No payment needed." });
  }

  // Check if already enrolled
  const existing = await Enrollment.findOne({
    student: req.user._id,
    course: courseId,
  });
  if (existing && existing.paymentStatus === "paid") {
    return res.status(400).json({ message: "You are already enrolled in this course." });
  }

  const amount = Math.round(course.price * 100); // Convert to cents

  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: "usd",
    metadata: {
      courseId: courseId.toString(),
      userId: req.user._id.toString(),
      courseName: course.title,
    },
  });

  res.json({ clientSecret: paymentIntent.client_secret, amount });
};

// POST /api/payments/webhook  (called by Stripe — raw body)
// Step 2: Stripe notifies us when payment succeeds
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature error:", err.message);
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const { courseId, userId } = intent.metadata;

    try {
      // Enroll the student (upsert to handle duplicates)
      await Enrollment.findOneAndUpdate(
        { student: userId, course: courseId },
        {
          paymentStatus: "paid",
          stripePaymentId: intent.id,
          stripePaymentIntentId: intent.id,
        },
        { upsert: true, new: true }
      );

      // Add to user's enrolled courses
      await User.findByIdAndUpdate(userId, {
        $addToSet: { enrolledCourses: courseId },
      });

      // Create progress tracking document
      await Progress.findOneAndUpdate(
        { student: userId, course: courseId },
        { student: userId, course: courseId },
        { upsert: true }
      );

      // Increment the course enrollment count
      await Course.findByIdAndUpdate(courseId, { $inc: { enrollCount: 1 } });

      console.log(`Payment succeeded. Student ${userId} enrolled in ${courseId}`);
    } catch (err) {
      console.error("Error processing enrollment after payment:", err);
    }
  }

  res.json({ received: true });
};

// GET /api/payments/history  (student's payment history)
exports.getPaymentHistory = async (req, res) => {
  const enrollments = await Enrollment.find({
    student: req.user._id,
    paymentStatus: "paid",
  }).populate("course", "title price thumbnail");

  res.json(enrollments);
};
