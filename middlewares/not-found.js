'use strict';
const { httpError } = require('../services/errors');
module.exports = (req, res, next) => next(httpError(404, `Page ${req.originalUrl} was not found`));
