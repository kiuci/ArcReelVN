import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

const memoryStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
    removeItem(key: string) {
      delete store[key];
    },
    clear() {
      store = {};
    },
  };
})();

const ensureLocalStorage = () => {
  if (typeof window === "undefined") return;
  const current = (globalThis as typeof window).localStorage;
  if (!current || typeof current.getItem !== "function") {
    Object.defineProperty(globalThis, "localStorage", {
      value: memoryStorage,
      writable: true,
      configurable: true,
    });
  }
};

beforeEach(() => {
  ensureLocalStorage();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.clearAllTimers();
  vi.useRealTimers();
  ensureLocalStorage();
  if (typeof window !== "undefined") {
    window.localStorage.clear();
  }
  document.body.innerHTML = "";
});
