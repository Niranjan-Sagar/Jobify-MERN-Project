import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

// This uses path.join to go UP from /routes to /backend
// This is the most reliable path definition.
const uploadsDir = path.join(__dirname, '..', 'uploads', 'resumes');

// Log this path immediately when the file is loaded
console.log('--- UPLOAD.JS ---');
console.log('Absolute path for uploadsDir set to:', uploadsDir);
console.log('Does this directory exist on startup? ', fs.existsSync(uploadsDir));
console.log('-------------------');

// Create it at startup, just in case.
if (!fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('✅ Created uploads directory at startup:', uploadsDir);
  } catch (e) {
    console.error('❌ FAILED to create directory at startup:', e);
  }
}

// Configure multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log('--- MULTER DESTINATION ---');
    console.log('Destination function called.');
    console.log('Checking for directory:', uploadsDir);
    try {
      // This is the CRITICAL fix: Check and create the directory *right before* saving
      if (!fs.existsSync(uploadsDir)) {
        console.log('Directory NOT found. Attempting to create it...');
        fs.mkdirSync(uploadsDir, { recursive: true });
        console.log(' ✅ Created uploads directory (just in time):', uploadsDir);
      } else {
        console.log('Directory already exists.');
      }
      cb(null, uploadsDir); // Pass the verified path to multer
    } catch (error) {
      console.error(' ❌ Error in destination function:', error);
      cb(error, null); // Pass error to multer
    }
    console.log('-------------------------');
  },
  filename: (req, file, cb) => {
    console.log('--- MULTER FILENAME ---');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    const fileName = 'resume-' + uniqueSuffix + fileExtension;
    console.log('📁 Saving file as:', fileName);
    console.log('-----------------------');
    cb(null, fileName);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
  const fileExtension = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(fileExtension)) {
    console.log('✅ File type accepted:', fileExtension);
    cb(null, true);
  } else {
    console.log('❌ File type rejected:', fileExtension);
    cb(new Error(`File type ${fileExtension} not allowed. Please upload PDF, DOC, or DOCX files.`), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

// Upload resume endpoint - DEBUG VERSION
router.post("/resume", (req, res) => {
  console.log('🎯 UPLOAD ENDPOINT HIT - Starting upload process...');
  upload.single('resume')(req, res, function (err) {
    console.log('🔍 Multer middleware completed');
    if (err) {
      console.error('💥 MULTER ERROR:', err);
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
        errorType: 'MULTER_ERROR'
      });
    }
    try {
      console.log('📦 Request received successfully');
      if (!req.file) {
        console.log('❌ No file property in request');
        return res.status(400).json({
          success: false,
          message: "No file received.",
          errorType: 'NO_FILE'
        });
      }
      console.log('✅ File details:', req.file);
      const fileExists = fs.existsSync(req.file.path);
      console.log('📁 File exists on disk:', fileExists, 'at path:', req.file.path);
      if (!fileExists) {
        console.log('❌ File was not saved to disk');
        return res.status(500).json({
          success: false,
          message: "File was not saved properly - directory issue",
          errorType: 'FILE_SAVE_ERROR'
        });
      }
      console.log('✅ File verified on disk');
      const fileUrl = `http://localhost:5000/uploads/resumes/${req.file.filename}`;
      console.log('🎉 Upload successful, sending response');
      res.status(200).json({
        success: true,
        message: "Resume uploaded successfully",
        resumeUrl: fileUrl,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        storedFilename: req.file.filename
      });
    } catch (error) {
      console.error('💥 UPLOAD PROCESSING ERROR:', error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message
      });
    }
  });
});

// Delete resume endpoint
router.delete("/resume/:filename", (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);

    console.log('🗑️ Deleting file:', filename);

    if (!fs.existsSync(filePath)) {
      console.log('❌ File not found for deletion:', filename);
      return res.status(404).json({
        success: false,
        message: "File not found"
      });
    }

    fs.unlinkSync(filePath);
    console.log('✅ File deleted:', filename);

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully"
    });
  } catch (error) {
    console.error('❌ Error deleting resume:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting resume"
    });
  }
});

// Get upload statistics
router.get("/stats", (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir);
    const stats = {
      totalFiles: files.length,
      totalSize: 0
    };

    files.forEach(file => {
      const filePath = path.join(uploadsDir, file);
      const fileStats = fs.statSync(filePath);
      stats.totalSize += fileStats.size;
    });

    // Convert to MB
    stats.totalSize = (stats.totalSize / (1024 * 1024)).toFixed(2) + ' MB';

    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('❌ Error getting upload stats:', error);
    res.status(500).json({
      success: false,
      message: "Error getting upload statistics"
    });
  }
});

// Test route to verify upload route is working
router.get("/test", (req, res) => {
  console.log('🧪 Test route called - Upload route is working!');
  res.json({
    success: true,
    message: "Upload route is working!",
    timestamp: new Date().toISOString(),
    uploadsDirectory: uploadsDir,
    directoryExists: fs.existsSync(uploadsDir)
  });
});

export default router;