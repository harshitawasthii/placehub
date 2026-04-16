/**
 * Alumni routes — /api/alumni
 */
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const alumniController = require('../controllers/alumniController');

const alumniSchema = Joi.object({
  full_name: Joi.string().max(100).required(),
  branch: Joi.string().valid('CSE', 'ECE', 'ME', 'EE', 'CE', 'IT').optional(),
  graduation_year: Joi.number().integer().min(2000).max(2030).optional(),
  company_name: Joi.string().max(100).optional(),
  role: Joi.string().max(100).optional(),
  city: Joi.string().max(100).optional(),
  country: Joi.string().max(100).optional(),
  package: Joi.number().min(0).optional(),
  linkedin_url: Joi.string().uri().optional().allow('', null),
});

router.use(authenticate);

router.get('/heatmap', asyncHandler(alumniController.heatmap));
router.get('/', asyncHandler(alumniController.getAll));
router.post('/', validate(alumniSchema), asyncHandler(alumniController.create));

module.exports = router;
