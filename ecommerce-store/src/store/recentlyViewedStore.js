import { create } from "zustand";
import { readJSON, writeJSON } from "../utils/storage.js";

const MAX_ITEMS = 20;
const initialViewed = readJSON("recentlyViewed", []);

export const useRecentlyViewedStore = create((set) => ({
  ids: initialViewed,

  addView(productId) {
    set((state) => {
      const withoutCurrent = state.ids.filter((id) => id !== productId);
      const ids = [productId, ...withoutCurrent].slice(0, MAX_ITEMS);
      writeJSON("recentlyViewed", ids);
      return { ids };
    });
  },

  clear() {
    writeJSON("recentlyViewed", []);
    set({ ids: [] });
  },
}));
