// Only allows users with the 'admin' role to proceed
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ message: "Access denied. Admins only." });
};

// Can be used for instructor-level access in future
const instructorOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === "admin" || req.user.role === "instructor")) {
    return next();
  }
  return res.status(403).json({ message: "Access denied. Instructor or Admin only." });
};

module.exports = { adminOnly, instructorOrAdmin };
