'use strict';

/**
 * Pure calculation logic for Variant 15: Restaurant and Food Delivery.
 * Rules:
 * - Delivery fee: 500 KZT up to 3 km, +150 KZT per extra km (ceil for fractional km above 3).
 * - Rush hour: delivery fee * 1.5.
 * - Free delivery: if subtotal > 15000 KZT, delivery fee is 0.
 * - Promo code: STUDENT10 -> 10% discount on subtotal.
 * - Tip: percentage of subtotal after discount (or subtotal - configurable, using subtotal here for clarity and predictability).
 * - Total: (subtotal - discount) + deliveryFee + tip.
 */
function calculateOrderTotal({ subtotal, distance, rushHour, promoCode, tipPercent }) {
  const safeSubtotal = Number(subtotal);
  const safeDistance = Number(distance);
  const safeTipPercent = Number(tipPercent) || 0;
  const isRushHour = Boolean(rushHour);
  const normalizedPromo = typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : '';

  // 1. Delivery fee calculation
  let deliveryFee = 0;
  let freeDeliveryApplied = false;

  if (safeSubtotal > 15000) {
    deliveryFee = 0;
    freeDeliveryApplied = true;
  } else {
    deliveryFee = 500;
    if (safeDistance > 3) {
      const extraKm = Math.ceil(safeDistance - 3);
      deliveryFee += extraKm * 150;
    }
    if (isRushHour) {
      deliveryFee = Math.round(deliveryFee * 1.5);
    }
  }

  // 2. Promo code discount
  let discount = 0;
  let appliedPromo = null;
  if (normalizedPromo === 'STUDENT10') {
    discount = Math.round(safeSubtotal * 0.10);
    appliedPromo = 'STUDENT10';
  }

  // 3. Tip calculation (based on subtotal)
  const tip = Math.round(safeSubtotal * (safeTipPercent / 100));

  // 4. Total calculation
  const total = safeSubtotal - discount + deliveryFee + tip;

  // 5. Category / order tier classification
  let orderTier = 'Standard';
  if (total >= 20000) {
    orderTier = 'Large Order';
  } else if (total >= 10000) {
    orderTier = 'Medium Order';
  }

  return {
    subtotal: safeSubtotal,
    distance: safeDistance,
    rushHour: isRushHour,
    promoCode: appliedPromo,
    tipPercent: safeTipPercent,
    freeDeliveryApplied,
    deliveryFee,
    discount,
    tip,
    total,
    orderTier,
    currency: 'KZT'
  };
}

module.exports = { calculateOrderTotal };
