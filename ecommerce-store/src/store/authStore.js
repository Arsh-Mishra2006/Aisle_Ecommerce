import { create } from "zustand";
import * as authService from "../services/authService.js";
import { readJSON, writeJSON, removeKey } from "../utils/storage.js";
import { isTokenExpired } from "../utils/token.js";

const storedToken = readJSON("token", null);
const storedUser = readJSON("currentUser", null);
const validSession = storedToken && !isTokenExpired(storedToken) && storedUser;

export const useAuthStore = create((set, get) => ({
  user: validSession ? storedUser : null,
  token: validSession ? storedToken : null,
  isAuthenticated: Boolean(validSession),
  status: "idle", // idle | loading | error
  error: null,

  async signup(payload) {
    set({ status: "loading", error: null });
    try {
      const { user, token } = await authService.signup(payload);
      writeJSON("token", token);
      writeJSON("currentUser", user);
      set({ user, token, isAuthenticated: true, status: "idle" });
      return { ok: true };
    } catch (err) {
      set({ status: "error", error: err.message });
      return { ok: false, error: err.message };
    }
  },

  async login(payload) {
    set({ status: "loading", error: null });
    try {
      const { user, token } = await authService.login(payload);
      writeJSON("token", token);
      writeJSON("currentUser", user);
      set({ user, token, isAuthenticated: true, status: "idle" });
      return { ok: true };
    } catch (err) {
      set({ status: "error", error: err.message });
      return { ok: false, error: err.message };
    }
  },

  logout() {
    removeKey("token");
    removeKey("currentUser");
    set({ user: null, token: null, isAuthenticated: false });
  },

  async updateProfile(updates) {
    const { user } = get();
    if (!user) return { ok: false };
    const updated = await authService.updateUser(user.id, updates);
    writeJSON("currentUser", updated);
    set({ user: updated });
    return { ok: true };
  },

  async changePassword(payload) {
    const { user } = get();
    if (!user) return { ok: false, error: "Not authenticated" };
    try {
      await authService.changePassword(user.id, payload);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },
}));
