/**
 * Company routes — /api/companies
 */
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const companyController = require('../controllers/companyController');

const companySchema = Joi.object({
  name: Joi.string().max(100).required(),
  website: Joi.string().uri().optional().allow('', null),
  sector: Joi.string().max(50).optional(),
  description: Joi.string().optional().allow('', null),
  logo_url: Joi.string().uri().optional().allow('', null),
});

router.use(authenticate);

router.get('/', asyncHandler(companyController.getAll));
router.get('/:id', asyncHandler(companyController.getById));
router.post('/', requireRole('admin', 'company'), validate(companySchema), asyncHandler(companyController.create));
router.put('/:id', requireRole('admin', 'company'), asyncHandler(companyController.update));
router.get('/:id/jobs', asyncHandler(companyController.getJobs));

module.exports = router;
