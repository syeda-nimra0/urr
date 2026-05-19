const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");
const Progress = require("../models/Progress");

// POST /api/enrollments  (free course enrollment)
exports.enrollFree = async (req, res) => {
  const { courseId } = req.body;

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found." });

  if (course.isPremium) {
    return res.status(400).json({ message: "This is a premium course. Please complete payment first." });
  }

  const existing = await Enrollment.findOne({
    student: req.user._id,
    course: courseId,
  });
  if (existing) {
    return res.status(400).json({ message: "You are already enrolled in this course." });
  }

  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: courseId,
    paymentStatus: "free",
  });

  // Add to user's enrolled list
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { enrolledCourses: courseId },
  });

  // Create a progress document for this student/course
  await Progress.create({ student: req.user._id, course: courseId });

  // Increment enroll count on the course
  await Course.findByIdAndUpdate(courseId, { $inc: { enrollCount: 1 } });

  res.status(201).json(enrollment);
};

// GET /api/enrollments/mine  (student's enrollments)
exports.getMyEnrollments = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id }).populate({
    path: "course",
    populate: { path: "instructor", select: "name" },
  });

  // Attach progress to each enrollment
  const Progress = require("../models/Progress");
  const result = await Promise.all(
    enrollments.map(async (e) => {
      const progress = await Progress.findOne({
        student: req.user._id,
        course: e.course?._id,
      });
      return {
        ...e.toObject(),
        percentComplete: progress?.percentComplete || 0,
        completedLessons: progress?.completedLessons || [],
      };
    })
  );

  res.json(result);
};

// GET /api/enrollments/check/:courseId  (check if student is enrolled)
exports.checkEnrollment = async (req, res) => {
  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: req.params.courseId,
  });
  res.json({ isEnrolled: !!enrollment, enrollment });
};

// GET /api/enrollments/all  (admin: all enrollments)
exports.getAllEnrollments = async (req, res) => {
  const enrollments = await Enrollment.find()
    .populate("student", "name email")
    .populate("course", "title")
    .sort({ createdAt: -1 });
  res.json(enrollments);
};
