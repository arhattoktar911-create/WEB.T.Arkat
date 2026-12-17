'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateOrderTotal } = require('../lib/calculator');
const { validateOrderInput } = require('../lib/validate');

test('base delivery fee (<= 3 km, no rush hour, no promo, no tip)', () => {
  const res = calculateOrderTotal({
    subtotal: 5000,
    distance: 3,
    rushHour: false,
    promoCode: '',
    tipPercent: 0
  });
  assert.equal(res.deliveryFee, 500);
  assert.equal(res.discount, 0);
  assert.equal(res.tip, 0);
  assert.equal(res.total, 5500);
  assert.equal(res.freeDeliveryApplied, false);
});

test('extra km delivery fee (+150 KZT per extra km rounded up)', () => {
  const res = calculateOrderTotal({
    subtotal: 5000,
    distance: 5.2,
    rushHour: false,
    promoCode: '',
    tipPercent: 0
  });
  // ceil(5.2 - 3) = 3 extra km -> 500 + 3*150 = 950
  assert.equal(res.deliveryFee, 950);
  assert.equal(res.total, 5950);
});

test('rush hour multiplier x1.5 on delivery fee', () => {
  const res = calculateOrderTotal({
    subtotal: 6000,
    distance: 5,
    rushHour: true,
    promoCode: '',
    tipPercent: 0
  });
  // 500 + 2*150 = 800; * 1.5 = 1200
  assert.equal(res.deliveryFee, 1200);
  assert.equal(res.total, 7200);
});

test('free delivery when subtotal > 15000 KZT even in rush hour', () => {
  const res = calculateOrderTotal({
    subtotal: 16000,
    distance: 10,
    rushHour: true,
    promoCode: '',
    tipPercent: 0
  });
  assert.equal(res.deliveryFee, 0);
  assert.equal(res.freeDeliveryApplied, true);
  assert.equal(res.total, 16000);
});

test('promo code STUDENT10 gives 10% discount and tip calculates correctly', () => {
  const res = calculateOrderTotal({
    subtotal: 10000,
    distance: 2,
    rushHour: false,
    promoCode: 'student10',
    tipPercent: 10
  });
  assert.equal(res.promoCode, 'STUDENT10');
  assert.equal(res.discount, 1000);
  assert.equal(res.deliveryFee, 500);
  assert.equal(res.tip, 1000);
  assert.equal(res.total, 10500);
});

test('validation rejects empty subtotal and unknown promo code', () => {
  const res = validateOrderInput({
    subtotal: '',
    distance: '4',
    rushHour: 'no',
    promoCode: 'BADCODE',
    tipPercent: '5'
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.length >= 2);
});
