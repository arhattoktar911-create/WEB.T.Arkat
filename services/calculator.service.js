'use strict';
const { calculateOrderTotal } = require('../lib/calculator');
const { validateOrderInput } = require('../lib/validate');
const { httpError } = require('./errors');

function calculate(input) {
  const { valid, errors, data } = validateOrderInput(input);
  if (!valid) throw httpError(400, errors.join(' '), errors);
  return calculateOrderTotal(data);
}
module.exports = { calculate };
