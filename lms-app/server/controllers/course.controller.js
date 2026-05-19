const Course = require("../models/Course");
const { cloudinary } = require("../config/cloudinary");

// GET /api/courses
exports.getAllCourses = async (req, res) => {
  const filter = { isPublished: true };

  if (req.query.category) filter.category = req.query.category;
  if (req.query.level) filter.level = req.query.level;
  if (req.query.free === "true") filter.isPremium = false;
  if (req.query.search) {
    filter.$or = [
      { title: { $regex: req.query.search, $options: "i" } },
      { description: { $regex: req.query.search, $options: "i" } },
    ];
  }

  const courses = await Course.find(filter)
    .populate("instructor", "name avatar")
    .sort({ createdAt: -1 });

  res.json(courses);
};

// GET /api/courses/admin/all  (admin sees all including unpublished)
exports.getAllCoursesAdmin = async (req, res) => {
  const courses = await Course.find()
    .populate("instructor", "name")
    .sort({ createdAt: -1 });
  res.json(courses);
};

// GET /api/courses/:id
exports.getCourse = async (req, res) => {
  const course = await Course.findById(req.params.id).populate(
    "instructor",
    "name avatar bio"
  );
  if (!course) return res.status(404).json({ message: "Course not found." });
  res.json(course);
};

// POST /api/courses  (admin only)
exports.createCourse = async (req, res) => {
  const { title, description, price, isPremium, category, level, tags } = req.body;

  const courseData = {
    title,
    description,
    price: isPremium ? price : 0,
    isPremium: isPremium === "true" || isPremium === true,
    category,
    level,
    instructor: req.user._id,
    tags: tags ? tags.split(",").map((t) => t.trim()) : [],
  };

  // If a thumbnail was uploaded via Cloudinary
  if (req.file) {
    courseData.thumbnail = req.file.path;
    courseData.thumbnailPublicId = req.file.filename;
  }

  const course = await Course.create(courseData);
  res.status(201).json(course);
};

// PUT /api/courses/:id  (admin only)
exports.updateCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });

  // If a new thumbnail is uploaded, delete the old one from Cloudinary
  if (req.file && course.thumbnailPublicId) {
    await cloudinary.uploader.destroy(course.thumbnailPublicId);
  }

  const updates = { ...req.body };
  if (req.file) {
    updates.thumbnail = req.file.path;
    updates.thumbnailPublicId = req.file.filename;
  }

  const updated = await Course.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  res.json(updated);
};

// DELETE /api/courses/:id  (admin only)
exports.deleteCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });

  if (course.thumbnailPublicId) {
    await cloudinary.uploader.destroy(course.thumbnailPublicId);
  }

  await course.deleteOne();
  res.json({ message: "Course deleted successfully." });
};

// POST /api/courses/:id/lessons  (admin only)
exports.addLesson = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });

  const { title, videoUrl, content, duration, isFree } = req.body;
  course.lessons.push({
    title,
    videoUrl,
    content,
    duration: Number(duration) || 0,
    isFree: isFree === "true" || isFree === true,
    order: course.lessons.length,
  });

  await course.save();
  res.status(201).json(course);
};

// DELETE /api/courses/:id/lessons/:lessonId  (admin only)
exports.deleteLesson = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });

  course.lessons = course.lessons.filter(
    (l) => l._id.toString() !== req.params.lessonId
  );
  await course.save();
  res.json(course);
};

// PUT /api/courses/:id/publish  (admin only)
exports.togglePublish = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });

  course.isPublished = !course.isPublished;
  await course.save();
  res.json({ isPublished: course.isPublished });
};
