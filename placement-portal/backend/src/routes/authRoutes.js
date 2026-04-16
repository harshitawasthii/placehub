/**
 * Auth routes — /api/auth
 */
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const authController = require('../controllers/authController');

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('student', 'company', 'admin').required(),
  full_name: Joi.string().max(100).when('role', { is: 'student', then: Joi.required() }),
  roll_no: Joi.string().max(20).when('role', { is: 'student', then: Joi.required() }),
  branch: Joi.string().valid('CSE', 'ECE', 'ME', 'EE', 'CE', 'IT').when('role', { is: 'student', then: Joi.required() }),
  year: Joi.number().integer().min(1).max(4).when('role', { is: 'student', then: Joi.required() }),
  cgpa: Joi.number().min(0).max(10).optional(),
  company_name: Joi.string().max(100).when('role', { is: 'company', then: Joi.required() }),
  website: Joi.string().uri().optional().allow('', null),
  sector: Joi.string().max(50).optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));
router.post('/refresh', validate(refreshSchema), asyncHandler(authController.refresh));
router.post('/logout', asyncHandler(authController.logout));

module.exports = router;
