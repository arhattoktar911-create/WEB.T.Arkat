'use strict';
const NAMES = { 400: 'ValidationError', 404: 'NotFound', 409: 'Conflict', 413: 'PayloadTooLarge' };

module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  if (status === 500) console.error(err.stack);
  const message = status === 500 ? 'Something went wrong' : err.message;

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({ error: NAMES[status] || 'InternalServerError', message, details: err.details });
  }
  // A failed create/update shows the form again with the entered values
  if (res.locals.form && (status === 400 || status === 409)) {
    return res.status(status).render('menu-items/form', {
      values: req.body || {},
      errors: err.details || { form: message }
    });
  }
  res.status(status).render('error', { status, message });
};
