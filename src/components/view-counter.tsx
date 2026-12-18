"use client";

import { useEffect, useState } from "react";

/**
 * A small, unobtrusive page-view counter.
 *
 * On mount it POSTs to /api/views/<counterKey>, which increments the count and
 * returns the new total — so every visit bumps the number (no dedup, by
 * design). The returned total is then displayed.
 *
 * Behaviour notes:
 *   - The increment POST is memoised per counterKey in a module-level map, so
 *     React Strict Mode's dev-only mount→cleanup→remount cycle reuses the SAME
 *     request instead of firing (and counting) twice. Every mount still gets to
 *     apply the result to its own state, so the count always displays.
 *   - On any failure it renders nothing, so a counter outage never breaks the
 *     surrounding page.
 *   - Until the response arrives it shows a muted placeholder.
 */

/**
 * In-flight / resolved increment requests, keyed by counterKey. A single page
 * visit issues exactly one POST even though Strict Mode runs the effect twice;
 * the second run awaits the same promise rather than incrementing again.
 */
const inflight = new Map<string, Promise<number>>();

function bumpViews(counterKey: string): Promise<number> {
  const existing = inflight.get(counterKey);
  if (existing) return existing;

  const request = fetch(`/api/views/${encodeURIComponent(counterKey)}`, {
    method: "POST",
  })
    .then((res) => {
      if (!res.ok) throw new Error(`views POST ${res.status}`);
      return res.json() as Promise<{ count: number }>;
    })
    .then((data) => data.count)
    .catch((error) => {
      // Drop the cached failure so a later mount can retry.
      inflight.delete(counterKey);
      throw error;
    });

  inflight.set(counterKey, request);
  return request;
}

export function ViewCounter({
  counterKey,
  className = "",
}: {
  counterKey: string;
  className?: string;
}) {
  const [count, setCount] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    bumpViews(counterKey)
      .then((total) => {
        if (active) setCount(total);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [counterKey]);

  if (failed) return null;

  return (
    <span
      className={`nums text-muted ${className}`.trim()}
      aria-live="polite"
    >
      {count === null ? (
        <span className="text-muted/50">··· views</span>
      ) : (
        `${count.toLocaleString()} ${count === 1 ? "view" : "views"}`
      )}
    </span>
  );
}
