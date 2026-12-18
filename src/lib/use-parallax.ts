"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Cursor parallax for the landing hero.
 *
 * Returns a ref to attach to the element that should drift. As the pointer
 * moves across the viewport, the element eases toward a small offset in the
 * OPPOSITE direction (so the frame feels like it floats behind glass, the
 * foreground following the eye). A critically-damped spring (simple lerp per
 * frame) keeps the motion slow and liquid rather than snapping to the cursor.
 *
 * The transform is scaled slightly ( >1 ) so the parallax shift never reveals
 * an uncovered edge of the background image.
 *
 * Disabled entirely under `prefers-reduced-motion: reduce` — the ref is left
 * unused and the element stays put.
 *
 * @param strength max offset in px at the screen edge (default 18)
 * @param ease     lerp factor per frame, 0..1 (smaller = slower/softer)
 * @param scale    base scale so the drift never exposes an edge
 */
export function useParallax(
  strength = 18,
  ease = 0.06,
  scale = 1.06,
): React.RefObject<HTMLDivElement | null> {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    // Target offset (where the cursor wants the element) and current offset
    // (where it actually is), eased toward the target each frame.
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let raf = 0;
    let dirty = true;

    const onMove = (e: PointerEvent) => {
      // Normalise pointer to -1..1 around the viewport centre, invert so the
      // element moves opposite the cursor.
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetX = -nx * strength;
      targetY = -ny * strength;
      dirty = true;
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      dirty = true;
    };

    const tick = () => {
      curX += (targetX - curX) * ease;
      curY += (targetY - curY) * ease;
      el.style.transform = `scale(${scale}) translate3d(${curX}px, ${curY}px, 0)`;

      // Keep animating while there's meaningful motion left; otherwise idle
      // until the next pointer event wakes us.
      const settled =
        Math.abs(targetX - curX) < 0.05 && Math.abs(targetY - curY) < 0.05;
      if (settled && !dirty) {
        raf = 0;
        return;
      }
      dirty = false;
      raf = requestAnimationFrame(tick);
    };

    // Wake the loop on any pointer activity.
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const handleMove = (e: PointerEvent) => {
      onMove(e);
      wake();
    };
    const handleLeave = () => {
      onLeave();
      wake();
    };

    el.style.willChange = "transform";
    el.style.transform = `scale(${scale}) translate3d(0,0,0)`;
    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
      el.style.willChange = "";
      el.style.transform = "";
    };
  }, [reduced, strength, ease, scale]);

  return ref;
}
