export interface PricingInputItem {
  price: number;
  quantity: number;
}

export interface CouponInput {
  code: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: Date | null;
  active: boolean;
}

export interface OrderSummaryCalculation {
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
}

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_RATE = 12;
export const TAX_RATE = 0.08;

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function validateCouponForSubtotal(
  coupon: CouponInput,
  subtotal: number
): { valid: boolean; reason?: string; discountAmount: number } {
  if (!coupon.active) {
    return { valid: false, reason: "This coupon is no longer active.", discountAmount: 0 };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, reason: "This coupon has expired.", discountAmount: 0 };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, reason: "This coupon has reached its usage limit.", discountAmount: 0 };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      reason: `Minimum order of $${coupon.minOrderAmount.toFixed(2)} required for this coupon.`,
      discountAmount: 0,
    };
  }

  let discount = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discount = subtotal * (coupon.discountValue / 100);
    if (coupon.maxDiscount !== null) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(roundCurrency(discount), roundCurrency(subtotal));
  return { valid: true, discountAmount: discount };
}

export function calculateOrderTotals(
  items: PricingInputItem[],
  discountAmount = 0
): OrderSummaryCalculation {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const clampedDiscount = Math.min(roundCurrency(Math.max(0, discountAmount)), subtotal);
  const discountedSubtotal = roundCurrency(subtotal - clampedDiscount);
  const shippingCost =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_RATE;
  const taxAmount = roundCurrency(discountedSubtotal * TAX_RATE);
  const total = roundCurrency(discountedSubtotal + shippingCost + taxAmount);
  const amountToFreeShipping = roundCurrency(
    Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal)
  );

  return {
    subtotal,
    discountAmount: clampedDiscount,
    shippingCost,
    taxAmount,
    total,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountToFreeShipping,
  };
}
