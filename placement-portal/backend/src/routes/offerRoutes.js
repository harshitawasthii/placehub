/**
 * Offer compare routes — /api/offers
 */
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/error');
const { compareOffers } = require('../services/offerCompareService');

const compareSchema = Joi.object({
  jobIds: Joi.array().items(Joi.string().uuid()).min(1).max(5).required(),
});

router.use(authenticate);

router.post('/compare', validate(compareSchema), asyncHandler(async (req, res) => {
  const result = await compareOffers(req.body.jobIds);
  res.json({ comparisons: result });
}));

module.exports = router;
