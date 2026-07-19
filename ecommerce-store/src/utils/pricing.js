import { PRODUCT_MAP } from "../data/products.js";

export const TAX_RATE = 0.08;
export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING = 6.99;

export function getCartLines(items) {
  return items
    .map((item) => {
      const product = PRODUCT_MAP[item.productId];
      if (!product) return null;
      const unitPrice = product.discountPrice ?? product.price;
      return { ...item, product, unitPrice, lineTotal: unitPrice * item.quantity };
    })
    .filter(Boolean);
}

export function calculateTotals(items, coupon) {
  const lines = getCartLines(items);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const discount = coupon ? subtotal * coupon.discount : 0;
  const taxedAmount = Math.max(0, subtotal - discount);
  const tax = taxedAmount * TAX_RATE;
  const grandTotal = taxedAmount + tax + shipping;

  return { lines, subtotal, shipping, discount, tax, grandTotal };
}
