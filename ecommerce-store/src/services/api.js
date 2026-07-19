import axios from "axios";

/**
 * There is no real backend for this project. This axios instance and the
 * `delay`-wrapped service functions below exist so the *shape* of data
 * fetching matches a real API integration — swap the function bodies for
 * real `axiosClient.get(...)` calls once a backend exists, and nothing
 * elsewhere in the app (components, stores, pages) needs to change.
 */
export const axiosClient = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

export function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
