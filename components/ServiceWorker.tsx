"use client";

import { useEffect } from "react";

/** Registers /sw.js, which keeps the whole site readable offline. */
export function ServiceWorker() {
  useEffect(() => {
    // In development it would serve stale files.
    if (process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker?.register("/sw.js").catch(console.error);
  }, []);

  return null;
}
