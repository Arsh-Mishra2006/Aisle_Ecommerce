import { create } from "zustand";
import { readJSON, writeJSON } from "../utils/storage.js";

const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
const initialTheme = readJSON("theme", prefersDark ? "dark" : "light");

function applyThemeClass(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

applyThemeClass(initialTheme);

export const useThemeStore = create((set, get) => ({
  theme: initialTheme,

  toggleTheme() {
    const next = get().theme === "dark" ? "light" : "dark";
    writeJSON("theme", next);
    applyThemeClass(next);
    set({ theme: next });
  },

  setTheme(theme) {
    writeJSON("theme", theme);
    applyThemeClass(theme);
    set({ theme });
  },
}));
