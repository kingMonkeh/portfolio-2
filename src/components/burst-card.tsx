"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Per-frame hold, in ms. Blink-fast hard cuts, Monogatari-style. */
const FRAME_MS = 104;

/**
 * A rapid burst of impact frames — the Monogatari "flash" in a tight sequence.
 * Given a list of labels (kanji + latin synonyms), it hard-cuts through them
 * one after another, each held for a blink, then clears.
 *
 * Re-fireable: every time `token` changes to a new truthy value, the whole
 * burst replays. This is what lets the same transition fire again when a
 * section is re-entered from either scroll direction or via a nav click.
 *
 * Red-on-black, reusing the flash tokens/keyframes from globals.css. Under
 * reduced motion nothing renders and `onDone` still fires so sequences advance.
 */
export function BurstCard({
  token,
  frames,
  onDone,
}: {
  /** Increment / change to fire the burst. 0 or falsy = idle. */
  token: number;
  /** Ordered labels. Kanji entries render larger; latin render as the mark. */
  frames: string[];
  onDone?: () => void;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(-1); // -1 = not showing
  const firedFor = useRef<number | null>(null);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!token) return;
    if (firedFor.current === token) return;
    firedFor.current = token;

    if (reduced || frames.length === 0) {
      const t = setTimeout(() => onDoneRef.current?.(), 0);
      return () => clearTimeout(t);
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    // Start one frame out so the first setState isn't synchronous in-effect.
    const raf = requestAnimationFrame(() => {
      frames.forEach((_, i) => {
        timers.push(setTimeout(() => setIndex(i), i * FRAME_MS));
      });
      // Clear after the last frame's hold.
      timers.push(
        setTimeout(() => {
          setIndex(-1);
          onDoneRef.current?.();
        }, frames.length * FRAME_MS),
      );
    });

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, [token, reduced, frames]);

  if (reduced || index < 0) return null;

  const label = frames[index];
  // Treat a label as "kanji" if it contains CJK — render those larger.
  const isKanji = /[\u3000-\u9fff]/.test(label) && !/[A-Za-z]/.test(label);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-black"
      // key forces a fresh mount per frame so the hard-cut re-triggers cleanly
      key={`${token}-${index}`}
    >
      <div className="relative flex flex-col items-center px-8">
        <span className="mb-4 block h-px w-24 bg-[var(--flash-red)]" />
        <span
          className={`font-display font-700 text-[var(--flash-red)] ${
            isKanji
              ? "text-7xl tracking-[0.1em] sm:text-9xl"
              : "text-4xl tracking-[0.35em] sm:text-6xl"
          }`}
          style={{ animation: "flash-text-in 120ms var(--ease-cut) both" }}
        >
          {label}
        </span>
        <span className="mt-4 block h-px w-24 bg-[var(--flash-red)]" />
      </div>
    </div>
  );
}
