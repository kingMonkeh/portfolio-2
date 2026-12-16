"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

// On the server (and first client render) assume no reduced-motion preference,
// so server and client markup match; the real value resolves after hydration.
function getServerSnapshot(): boolean {
  return false;
}

/**
 * Reports whether the user prefers reduced motion. Backed by
 * `useSyncExternalStore`, which is the sanctioned way to read and subscribe to
 * a browser store (the media query) without cascading effects.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
