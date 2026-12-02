const AppError = require('../utils/AppError');

function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(
        new AppError(
          details[0]?.message || 'Validation failed.',
          400,
          'VALIDATION_ERROR',
          details
        )
      );
    }
    req.validatedBody = result.data;
    return next();
  };
}

module.exports = { validateBody };
