/**
 * Analytics routes — /api/analytics (admin only)
 */
const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const analyticsController = require('../controllers/analyticsController');

router.use(authenticate, requireRole('admin'));

router.get('/overview', asyncHandler(analyticsController.overview));
router.get('/by-branch', asyncHandler(analyticsController.byBranch));
router.get('/by-company', asyncHandler(analyticsController.byCompany));
router.get('/packages', asyncHandler(analyticsController.packages));
router.get('/trends', asyncHandler(analyticsController.trends));

module.exports = router;
