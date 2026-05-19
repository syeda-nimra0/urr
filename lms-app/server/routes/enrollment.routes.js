const express = require("express");
const {
  enrollFree,
  getMyEnrollments,
  checkEnrollment,
  getAllEnrollments,
} = require("../controllers/enrollment.controller");
const { protect } = require("../middleware/auth");
const { adminOnly } = require("../middleware/roleCheck");

const router = express.Router();

router.post("/", protect, enrollFree);
router.get("/mine", protect, getMyEnrollments);
router.get("/check/:courseId", protect, checkEnrollment);
router.get("/all", protect, adminOnly, getAllEnrollments);

module.exports = router;
