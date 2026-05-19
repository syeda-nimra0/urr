const Progress = require("../models/Progress");
const Course = require("../models/Course");

// GET /api/progress/:courseId  (get student's progress in a course)
exports.getCourseProgress = async (req, res) => {
  const progress = await Progress.findOne({
    student: req.user._id,
    course: req.params.courseId,
  });

  if (!progress) return res.json({ percentComplete: 0, completedLessons: [] });

  res.json(progress);
};

// POST /api/progress/:courseId/complete-lesson  (mark lesson as done)
exports.completeLesson = async (req, res) => {
  const { lessonId } = req.body;
  const { courseId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found." });

  const progress = await Progress.findOne({
    student: req.user._id,
    course: courseId,
  });

  if (!progress) return res.status(404).json({ message: "Enrollment not found." });

  // Only add if not already completed
  if (!progress.completedLessons.includes(lessonId)) {
    progress.completedLessons.push(lessonId);
  }

  const totalLessons = course.lessons.length;
  progress.percentComplete =
    totalLessons > 0
      ? Math.round((progress.completedLessons.length / totalLessons) * 100)
      : 0;

  progress.lastAccessedLesson = lessonId;

  // Mark course complete if all lessons done
  if (progress.percentComplete === 100 && !progress.completedAt) {
    progress.completedAt = new Date();
  }

  await progress.save();
  res.json(progress);
};

// GET /api/progress/all  (admin: all students progress)
exports.getAllProgress = async (req, res) => {
  const progresses = await Progress.find()
    .populate("student", "name email")
    .populate("course", "title")
    .sort({ updatedAt: -1 });
  res.json(progresses);
};
