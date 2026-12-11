const AppError = require('../utils/AppError');

function validate(schemas = {}) {
  return (req, res, next) => {
    const details = [];

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        details.push(...parsed.error.issues.map((i) => ({ location: 'params', path: i.path.join('.'), message: i.message })));
      } else {
        req.params = parsed.data;
      }
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        details.push(...parsed.error.issues.map((i) => ({ location: 'query', path: i.path.join('.'), message: i.message })));
      } else {
        req.query = parsed.data;
      }
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        details.push(...parsed.error.issues.map((i) => ({ location: 'body', path: i.path.join('.'), message: i.message })));
      } else {
        req.body = parsed.data;
      }
    }

    if (details.length > 0) {
      return next(new AppError(details[0].message || 'Validation failed', 400, details));
    }

    return next();
  };
}

module.exports = validate;

