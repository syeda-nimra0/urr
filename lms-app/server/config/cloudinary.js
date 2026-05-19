const cloudinary = require("cloudinary").v2;
const multer = require("multer");

// Configure Cloudinary with your credentials from .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── Custom Multer Storage Engine ────────────────────────────────────────────
// We build our own storage so we do NOT depend on multer-storage-cloudinary.
// This completely avoids the "CloudinaryStorage is not a constructor" error.

const buildCloudinaryStorage = (folder) => ({
  _handleFile(req, file, cb) {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `lms/${folder}`,
        public_id: uniqueName,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return cb(error);
        cb(null, {
          path: result.secure_url,    // Full HTTPS URL — stored in DB
          filename: result.public_id, // e.g. lms/assignments/1234567
          size: result.bytes,
          mimetype: file.mimetype,
        });
      }
    );

    file.stream.pipe(uploadStream);
  },

  _removeFile(req, file, cb) {
    cloudinary.uploader.destroy(file.filename, { resource_type: "auto" }, cb);
  },
});

// File filter for assignments
const assignmentFilter = (req, file, cb) => {
  const allowed = [
    "image/jpeg", "image/jpg", "image/png", "image/webp",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/zip", "application/x-zip-compressed",
    "video/mp4",
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("File type not allowed: " + file.mimetype), false);
  }
};

// Multer instance for assignment file uploads (PDF, DOCX, images, ZIP, MP4)
const uploadAssignment = multer({
  storage: buildCloudinaryStorage("assignments"),
  fileFilter: assignmentFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

// Multer instance for course thumbnails (images only)
const uploadThumbnail = multer({
  storage: buildCloudinaryStorage("thumbnails"),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed for thumbnails"), false);
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

module.exports = { cloudinary, uploadAssignment, uploadThumbnail };
