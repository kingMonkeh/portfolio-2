"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BurstCard } from "./burst-card";
import { SectionArrows } from "./section-arrows";
import {
  ROUTE_ORDER,
  routeIndex,
  routeNeighbours,
  type SectionId,
} from "@/lib/sections";

/**
 * Wraps a section page. On arrival it fires the section's impact-frame burst,
 * then renders the page content as a normal scrolling document with the fixed
 * prev/next controls.
 *
 * Section pages share this component, so a client-side navigation between them
 * reuses the same instance rather than remounting it. Firing on mount alone
 * would therefore skip the burst on those transitions. Instead the token is
 * bumped whenever `section` changes (and once after first paint), so the burst
 * replays on every arrival — cold load or client navigation alike. Under
 * reduced motion <BurstCard> renders nothing, so the page simply appears.
 */
export function SectionShell({
  section,
  children,
}: {
  section: SectionId;
  children: ReactNode;
}) {
  const node = ROUTE_ORDER[routeIndex(`/${section}`)];
  const { prev, next } = routeNeighbours(`/${section}`);

  // Fire the burst on each arrival. The token stays 0 on the server and first
  // paint (so the overlay isn't in the server HTML), then flips to a fresh
  // value after paint. Keying the effect off `section` means a client
  // navigation between sections — which reuses this same component instance —
  // re-runs it and re-fires. A fresh Date.now() token each time guarantees
  // <BurstCard> sees a new value and replays, and Strict Mode's double-invoke
  // is harmless (it just arms the token twice with the RAF cancelled between).
  const [token, setToken] = useState(0);
  useEffect(() => {
    // New non-zero token per arrival. Date.now keeps it monotonic and distinct
    // even across the same-instance reuse, so <BurstCard> always replays.
    const id = requestAnimationFrame(() => setToken(Date.now()));
    return () => cancelAnimationFrame(id);
    // Re-run whenever the section changes (new page arrival).
  }, [section]);

  return (
    <>
      <BurstCard token={token} frames={node?.frames ?? []} />
      <main className="flex w-full flex-1 flex-col">{children}</main>
      <SectionArrows
        prevHref={prev?.path ?? null}
        nextHref={next?.path ?? null}
        nextLabel={next?.label}
        nextIndex={next ? routeIndex(next.path) : undefined}
      />
    </>
  );
}
