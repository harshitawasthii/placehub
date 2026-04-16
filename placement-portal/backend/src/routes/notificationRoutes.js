/**
 * Notification routes — /api/notifications
 */
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const notificationController = require('../controllers/notificationController');

const broadcastSchema = Joi.object({
  title: Joi.string().max(200).required(),
  message: Joi.string().required(),
  type: Joi.string().valid('info', 'success', 'warning', 'error').optional(),
  target_role: Joi.string().valid('student', 'company', 'all').optional(),
  target_branch: Joi.string().valid('CSE', 'ECE', 'ME', 'EE', 'CE', 'IT').optional(),
  target_year: Joi.number().integer().min(1).max(4).optional(),
});

router.use(authenticate);

router.get('/', asyncHandler(notificationController.getAll));
router.put('/read-all', asyncHandler(notificationController.markAllRead));
router.put('/:id/read', asyncHandler(notificationController.markRead));
router.post('/broadcast', requireRole('admin'), validate(broadcastSchema), asyncHandler(notificationController.broadcast));

module.exports = router;
