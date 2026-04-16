/**
 * Joi validation middleware factory.
 * Validates request body/query/params against a Joi schema.
 * Returns 400 with field-level errors on failure.
 */
function validate(schema, property = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,   // Return all errors, not just the first
      stripUnknown: true,  // Remove unknown fields
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    // Replace request data with validated & sanitized value
    req[property] = value;
    next();
  };
}

module.exports = { validate };
