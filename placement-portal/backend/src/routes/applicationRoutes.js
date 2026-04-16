/**
 * Application routes — /api/applications
 */
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const applicationController = require('../controllers/applicationController');

const applySchema = Joi.object({
  student_id: Joi.string().uuid().required(),
  job_id: Joi.string().uuid().required(),
});

const statusSchema = Joi.object({
  status: Joi.string().valid(
    'applied', 'shortlisted', 'interview_scheduled',
    'selected', 'rejected', 'offer_accepted', 'offer_declined'
  ).required(),
  interview_date: Joi.date().optional(),
});

const feedbackSchema = Joi.object({
  feedback: Joi.string().required(),
  type: Joi.string().valid('student', 'company').required(),
});

router.use(authenticate);

router.post('/', validate(applySchema), asyncHandler(applicationController.apply));
router.get('/student/:studentId', asyncHandler(applicationController.getByStudent));
router.get('/job/:jobId', requireRole('admin', 'company'), asyncHandler(applicationController.getByJob));
router.put('/:id/status', requireRole('admin', 'company'), validate(statusSchema), asyncHandler(applicationController.updateStatus));
router.post('/:id/feedback', validate(feedbackSchema), asyncHandler(applicationController.submitFeedback));

module.exports = router;
