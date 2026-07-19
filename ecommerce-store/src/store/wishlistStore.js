import { create } from "zustand";
import { readJSON, writeJSON } from "../utils/storage.js";

const initialWishlist = readJSON("wishlist", []);

export const useWishlistStore = create((set, get) => ({
  items: initialWishlist, // array of product ids

  toggle(productId) {
    set((state) => {
      const items = state.items.includes(productId)
        ? state.items.filter((id) => id !== productId)
        : [...state.items, productId];
      writeJSON("wishlist", items);
      return { items };
    });
  },

  remove(productId) {
    set((state) => {
      const items = state.items.filter((id) => id !== productId);
      writeJSON("wishlist", items);
      return { items };
    });
  },

  has(productId) {
    return get().items.includes(productId);
  },

  clear() {
    writeJSON("wishlist", []);
    set({ items: [] });
  },
}));
