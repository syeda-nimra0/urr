const Assignment = require("../models/Assignment");
const { cloudinary } = require("../config/cloudinary");

// POST /api/assignments  (student submits assignment)
exports.submitAssignment = async (req, res) => {
  const { title, description, courseId } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: "File upload is required." });
  }

  const assignment = await Assignment.create({
    student: req.user._id,
    course: courseId,
    title,
    description,
    fileUrl: req.file.path,        // Cloudinary secure URL
    publicId: req.file.filename,   // Cloudinary public ID
    fileType: req.file.mimetype,
  });

  res.status(201).json(assignment);
};

// GET /api/assignments/mine  (student's own assignments)
exports.getMyAssignments = async (req, res) => {
  const assignments = await Assignment.find({ student: req.user._id })
    .populate("course", "title")
    .sort({ createdAt: -1 });
  res.json(assignments);
};

// GET /api/assignments/course/:courseId  (admin: all submissions for a course)
exports.getCourseAssignments = async (req, res) => {
  const assignments = await Assignment.find({ course: req.params.courseId })
    .populate("student", "name email")
    .sort({ createdAt: -1 });
  res.json(assignments);
};

// GET /api/assignments/all  (admin: all assignments)
exports.getAllAssignments = async (req, res) => {
  const assignments = await Assignment.find()
    .populate("student", "name email")
    .populate("course", "title")
    .sort({ createdAt: -1 });
  res.json(assignments);
};

// PUT /api/assignments/:id/grade  (admin grades assignment)
exports.gradeAssignment = async (req, res) => {
  const { grade, feedback, status } = req.body;

  const assignment = await Assignment.findByIdAndUpdate(
    req.params.id,
    { grade, feedback, status: status || "reviewed" },
    { new: true }
  ).populate("student", "name email");

  if (!assignment) return res.status(404).json({ message: "Assignment not found." });
  res.json(assignment);
};

// DELETE /api/assignments/:id  (student deletes their own)
exports.deleteAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) return res.status(404).json({ message: "Assignment not found." });

  if (assignment.student.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not authorized to delete this assignment." });
  }

  // Remove file from Cloudinary
  if (assignment.publicId) {
    await cloudinary.uploader.destroy(assignment.publicId, { resource_type: "auto" });
  }

  await assignment.deleteOne();
  res.json({ message: "Assignment deleted." });
};
