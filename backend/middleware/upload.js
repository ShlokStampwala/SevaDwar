const multer = require('multer');
const path = require('path');

// Configure Multer storage to temporarily store files on disk or memory before Cloudinary
// Using memory storage is generally better for direct cloud uploads to avoid disk cleanup
const storage = multer.memoryStorage();

// Validate file type
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf|mp4/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Images, videos, and PDFs only!'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 20000000 }, // 20MB max file size (will restrict specifically later if needed)
  fileFilter
});

module.exports = upload;
