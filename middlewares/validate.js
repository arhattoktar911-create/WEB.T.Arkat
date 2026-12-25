'use strict';
const { httpError } = require('../services/errors');

// Returns { value } or { error } for one field
function checkField(raw, rule) {
  if (rule.type === 'boolean') return { value: ['on', 'true'].includes(raw) }; // unchecked box is not sent
  if (raw === undefined || (typeof raw === 'string' && raw.trim() === '')) {
    return rule.required ? { error: 'is required' } : { value: undefined };
  }
  if (typeof raw !== 'string') return { error: 'must be a single value' };
  const text = raw.trim();
  if (rule.type === 'enum') {
    return rule.values.includes(text) ? { value: text } : { error: `must be one of: ${rule.values.join(', ')}` };
  }
  if (rule.type === 'date') {
    const date = new Date(text);
    if (Number.isNaN(date.getTime())) return { error: 'must be a valid date' };
    if (rule.min && date < new Date(rule.min)) return { error: `must be ${rule.min} or later` };
    if (rule.max && date > new Date(rule.max)) return { error: `must be ${rule.max} or earlier` };
    return { value: text };
  }
  const isString = rule.type === 'string';
  const value = isString ? text : Number(text);
  if (!isString && !Number.isFinite(value)) return { error: 'must be a number' };
  if (rule.type === 'integer' && !Number.isInteger(value)) return { error: 'must be a whole number' };
  const size = isString ? value.length : value;
  const unit = isString ? ' characters' : '';
  if (rule.min !== undefined && size < rule.min) return { error: `must be at least ${rule.min}${unit}` };
  if (rule.max !== undefined && size > rule.max) return { error: `must be at most ${rule.max}${unit}` };
  return { value };
}

module.exports = (schema) => (req, res, next) => {
  const body = req.body || {};
  const clean = {};
  const errors = {};
  for (const [name, rule] of Object.entries(schema)) {
    const { value, error } = checkField(body[name], rule);
    if (error) errors[name] = `${rule.label || name} ${error}`;
    else clean[name] = value;
  }
  if (Object.keys(errors).length) return next(httpError(400, 'Validation failed', errors));
  req.body = clean; // only schema fields reach the controller
  next();
};
