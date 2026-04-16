/**
 * Job routes — /api/jobs
 */
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const jobController = require('../controllers/jobController');

const jobSchema = Joi.object({
  company_id: Joi.string().uuid().optional(),
  title: Joi.string().max(100).required(),
  description: Joi.string().optional().allow('', null),
  location: Joi.string().max(100).optional(),
  job_type: Joi.string().valid('full_time', 'internship', 'ppo').optional(),
  package_min: Joi.number().min(0).optional(),
  package_max: Joi.number().min(0).optional(),
  required_skills: Joi.array().items(Joi.string()).optional(),
  min_cgpa: Joi.number().min(0).max(10).optional(),
  max_backlogs: Joi.number().integer().min(0).optional(),
  allowed_branches: Joi.array().items(Joi.string()).optional(),
  allowed_years: Joi.array().items(Joi.number().integer()).optional(),
  deadline: Joi.date().optional(),
  status: Joi.string().valid('upcoming', 'live', 'closed', 'completed').optional(),
});

router.use(authenticate);

// Predictions route must be before /:id to avoid conflict
router.get('/predictions', asyncHandler(jobController.predictions));

router.get('/', asyncHandler(jobController.getAll));
router.get('/:id', asyncHandler(jobController.getById));
router.post('/', requireRole('admin', 'company'), validate(jobSchema), asyncHandler(jobController.create));
router.put('/:id', requireRole('admin', 'company'), asyncHandler(jobController.update));
router.delete('/:id', requireRole('admin', 'company'), asyncHandler(jobController.remove));
router.get('/:id/eligible-students', requireRole('admin', 'company'), asyncHandler(jobController.getEligibleStudents));

module.exports = router;
