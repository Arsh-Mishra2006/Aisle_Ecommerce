import { create } from "zustand";
import { readJSON, writeJSON } from "../utils/storage.js";

const COUPONS = {
  SAVE10: 0.1,
  SAVE20: 0.2,
  WELCOME15: 0.15,
};

function lineKey(productId, color, size) {
  return `${productId}::${color || "-"}::${size || "-"}`;
}

const initialItems = readJSON("cart", []);

export const useCartStore = create((set, get) => ({
  items: initialItems, // [{ productId, quantity, color, size }]
  coupon: null,

  addItem(product, { quantity = 1, color = null, size = null } = {}) {
    set((state) => {
      const key = lineKey(product.id, color, size);
      const existing = state.items.find(
        (item) => lineKey(item.productId, item.color, item.size) === key
      );

      let items;
      if (existing) {
        items = state.items.map((item) =>
          lineKey(item.productId, item.color, item.size) === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        items = [...state.items, { productId: product.id, quantity, color, size }];
      }

      writeJSON("cart", items);
      return { items };
    });
  },

  removeItem(productId, color, size) {
    set((state) => {
      const items = state.items.filter(
        (item) => lineKey(item.productId, item.color, item.size) !== lineKey(productId, color, size)
      );
      writeJSON("cart", items);
      return { items };
    });
  },

  updateQuantity(productId, color, size, quantity) {
    set((state) => {
      const items = state.items
        .map((item) =>
          lineKey(item.productId, item.color, item.size) === lineKey(productId, color, size)
            ? { ...item, quantity: Math.max(1, quantity) }
            : item
        )
        .filter((item) => item.quantity > 0);
      writeJSON("cart", items);
      return { items };
    });
  },

  clearCart() {
    writeJSON("cart", []);
    set({ items: [], coupon: null });
  },

  applyCoupon(code) {
    const normalized = code.trim().toUpperCase();
    if (COUPONS[normalized]) {
      set({ coupon: { code: normalized, discount: COUPONS[normalized] } });
      return { ok: true, discount: COUPONS[normalized] };
    }
    set({ coupon: null });
    return { ok: false, error: "Invalid or expired coupon code" };
  },

  removeCoupon() {
    set({ coupon: null });
  },

  itemCount() {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));

export const AVAILABLE_COUPONS = Object.keys(COUPONS);
