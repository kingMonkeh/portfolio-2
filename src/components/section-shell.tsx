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
 * Wraps a section page. On mount it fires the section's impact-frame burst
 * once (every load / navigation into the page), then renders the page content
 * as a normal scrolling document with the fixed prev/next controls.
 *
 * The burst token flips from 0 to 1 after the first paint so the flash plays
 * on arrival rather than being baked into the server HTML. Under reduced
 * motion <BurstCard> renders nothing, so the page simply appears.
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

  // 0 = idle (server + first paint), 1 = fire. Flipping after mount keeps the
  // server HTML free of the burst overlay and replays it on every navigation.
  const [token, setToken] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setToken(1));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <BurstCard token={token} frames={node?.frames ?? []} />
      <main className="w-full">{children}</main>
      <SectionArrows
        prevHref={prev?.path ?? null}
        nextHref={next?.path ?? null}
        nextLabel={next?.label}
        nextIndex={next ? routeIndex(next.path) : undefined}
      />
    </>
  );
}
