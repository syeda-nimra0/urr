const express = require("express");
const {
  getCourseProgress,
  completeLesson,
  getAllProgress,
} = require("../controllers/progress.controller");
const { protect } = require("../middleware/auth");
const { adminOnly } = require("../middleware/roleCheck");

const router = express.Router();

router.get("/:courseId", protect, getCourseProgress);
router.post("/:courseId/complete-lesson", protect, completeLesson);
router.get("/", protect, adminOnly, getAllProgress);

module.exports = router;
