/**
 * Student routes — /api/students
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const studentController = require('../controllers/studentController');

// Multer config for resume uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `resume-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed.'));
    }
  },
});

// All student routes require authentication
router.use(authenticate);

router.get('/', requireRole('admin', 'student'), asyncHandler(studentController.getAll));
router.get('/:id', requireRole('admin', 'student'), asyncHandler(studentController.getById));
router.put('/:id', requireRole('admin', 'student'), asyncHandler(studentController.update));
router.post('/:id/resume', requireRole('admin', 'student'), upload.single('resume'), asyncHandler(studentController.uploadResume));
router.get('/:id/matches', requireRole('admin', 'student'), asyncHandler(studentController.getMatches));
router.get('/:id/readiness', requireRole('admin', 'student'), asyncHandler(studentController.getReadiness));
router.get('/:id/skill-gaps', requireRole('admin', 'student'), asyncHandler(studentController.getSkillGaps));

module.exports = router;
