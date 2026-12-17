'use strict';

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

function validateOrderInput(raw = {}) {
  const errors = [];

  // subtotal
  if (isEmpty(raw.subtotal)) {
    errors.push('Subtotal is required.');
  }
  const subtotal = Number(raw.subtotal);
  if (!isEmpty(raw.subtotal) && (!Number.isFinite(subtotal) || subtotal <= 0)) {
    errors.push('Subtotal must be a positive number greater than 0.');
  }

  // distance
  if (isEmpty(raw.distance)) {
    errors.push('Distance (km) is required.');
  }
  const distance = Number(raw.distance);
  if (!isEmpty(raw.distance) && (!Number.isFinite(distance) || distance <= 0 || distance > 100)) {
    errors.push('Distance must be a number between 0.1 and 100 km.');
  }

  // rushHour
  let rushHour = false;
  if (raw.rushHour !== undefined && raw.rushHour !== null && String(raw.rushHour).trim() !== '') {
    const val = String(raw.rushHour).trim().toLowerCase();
    if (['yes', 'true', '1', 'on'].includes(val)) {
      rushHour = true;
    } else if (['no', 'false', '0', 'off'].includes(val)) {
      rushHour = false;
    } else {
      errors.push('Rush hour must be yes or no.');
    }
  }

  // promoCode
  const promoCode = typeof raw.promoCode === 'string' ? raw.promoCode.trim().toUpperCase() : '';
  if (promoCode !== '' && promoCode !== 'STUDENT10') {
    errors.push(`Unknown promo code "${promoCode}". Use STUDENT10 or leave empty.`);
  }

  // tipPercent
  let tipPercent = 0;
  if (!isEmpty(raw.tipPercent)) {
    tipPercent = Number(raw.tipPercent);
    if (!Number.isFinite(tipPercent) || tipPercent < 0 || tipPercent > 100) {
      errors.push('Tip (%) must be a number between 0 and 100.');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, data: null };
  }

  return {
    valid: true,
    errors: [],
    data: {
      subtotal,
      distance,
      rushHour,
      promoCode,
      tipPercent
    }
  };
}

module.exports = { validateOrderInput };
