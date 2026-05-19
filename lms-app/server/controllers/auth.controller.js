const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Helper: create and sign a JWT token
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// Helper: send token + user data in response
const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
  });
};

// POST /api/auth/register
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required." });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ message: "An account with this email already exists." });
  }

  // Prevent self-assigning admin via registration
  const safeRole = role === "admin" ? "student" : role || "student";
  const user = await User.create({ name, email, password, role: safeRole });

  sendTokenResponse(user, 201, res);
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  sendTokenResponse(user, 200, res);
};

// GET /api/auth/me  (protected)
exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user._id)
    .select("-password")
    .populate("enrolledCourses", "title thumbnail");

  res.json(user);
};

// PUT /api/auth/update-profile  (protected)
exports.updateProfile = async (req, res) => {
  const { name, bio } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, bio },
    { new: true, runValidators: true }
  ).select("-password");

  res.json(user);
};

// PUT /api/auth/change-password  (protected)
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  if (!(await user.matchPassword(currentPassword))) {
    return res.status(400).json({ message: "Current password is incorrect." });
  }

  user.password = newPassword;
  await user.save();

  res.json({ message: "Password updated successfully." });
};
