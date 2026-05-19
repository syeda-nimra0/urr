const express = require("express");
const {
  getAllCourses,
  getAllCoursesAdmin,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  deleteLesson,
  togglePublish,
} = require("../controllers/course.controller");
const { protect } = require("../middleware/auth");
const { adminOnly } = require("../middleware/roleCheck");
const { uploadThumbnail } = require("../config/cloudinary");

const router = express.Router();

// Public
router.get("/", getAllCourses);
router.get("/:id", getCourse);

// Admin only
router.get("/admin/all", protect, adminOnly, getAllCoursesAdmin);
router.post("/", protect, adminOnly, uploadThumbnail.single("thumbnail"), createCourse);
router.put("/:id", protect, adminOnly, uploadThumbnail.single("thumbnail"), updateCourse);
router.delete("/:id", protect, adminOnly, deleteCourse);
router.post("/:id/lessons", protect, adminOnly, addLesson);
router.delete("/:id/lessons/:lessonId", protect, adminOnly, deleteLesson);
router.put("/:id/publish", protect, adminOnly, togglePublish);

module.exports = router;
