'use strict';
const service = require('../services/calculator.service');

exports.page = (req, res) => {
  const empty = Object.keys(req.query).length === 0;
  try {
    const result = empty ? null : service.calculate(req.query);
    res.render('calculator', { values: req.query, result, errors: [] });
  } catch (err) {
    if (err.status !== 400) throw err;
    res.status(400).render('calculator', { values: req.query, result: null, errors: err.details });
  }
};
exports.api = (req, res) => {
  res.json({ input: req.query, result: service.calculate(req.query), calculatedAt: new Date().toISOString() });
};
