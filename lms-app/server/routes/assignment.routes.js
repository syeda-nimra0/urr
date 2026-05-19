const express = require("express");
const {
  submitAssignment,
  getMyAssignments,
  getCourseAssignments,
  getAllAssignments,
  gradeAssignment,
  deleteAssignment,
} = require("../controllers/assignment.controller");
const { protect } = require("../middleware/auth");
const { adminOnly } = require("../middleware/roleCheck");
const { uploadAssignment } = require("../config/cloudinary");

const router = express.Router();

router.post("/", protect, uploadAssignment.single("file"), submitAssignment);
router.get("/mine", protect, getMyAssignments);
router.get("/course/:courseId", protect, adminOnly, getCourseAssignments);
router.get("/all", protect, adminOnly, getAllAssignments);
router.put("/:id/grade", protect, adminOnly, gradeAssignment);
router.delete("/:id", protect, deleteAssignment);

module.exports = router;
