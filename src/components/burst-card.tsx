"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Per-frame hold, in ms. Blink-fast hard cuts, Monogatari-style. */
const FRAME_MS = 104;

/** A fully-resolved look for a single flash frame. */
type FrameStyle = {
  /** Panel background behind the whole frame. */
  ground: string;
  /** Text color. */
  ink: string;
  /** Accent color for rule lines / marks. */
  accent: string;
  /** Tailwind font-family utility. */
  font: string;
  /** Tailwind size + tracking + weight utilities. */
  type: string;
  /** Flex alignment of the frame content within the viewport. */
  align: string;
  /** Padding around the stack. */
  pad: string;
  /** Entrance keyframe name for the text. */
  anim: string;
  /** Decoration drawn around the label. */
  deco: "rules" | "sideBar" | "corner" | "underline" | "none";
  /** Extra inline style (rotation, etc.). */
  extra?: CSSProperties;
};

/**
 * Nine distinct frame "looks", cycled through so consecutive frames in a burst
 * never share color, size, font, alignment, ground, and decoration all at
 * once. This is the varied Monogatari impact-frame typography: a burst jumps
 * from a huge centered kanji on black, to a tiny off-axis caption on paper, to
 * a slammed latin word on oxblood, and so on.
 */
const LOOKS: FrameStyle[] = [
  {
    // Giant centered kanji on black — the classic chapter slam.
    ground: "var(--flash-black)",
    ink: "var(--flash-red)",
    accent: "var(--flash-red)",
    font: "font-display",
    type: "text-7xl font-700 tracking-[0.1em] sm:text-9xl",
    align: "items-center justify-center",
    pad: "px-8",
    anim: "flash-slam-in",
    deco: "rules",
  },
  {
    // Small mono number, top-left, bone on near-black.
    ground: "var(--flash-black)",
    ink: "var(--flash-bone)",
    accent: "var(--flash-gold)",
    font: "font-mono",
    type: "text-3xl font-500 tracking-[0.5em] sm:text-5xl",
    align: "items-start justify-start",
    pad: "pl-12 pt-16 sm:pl-20 sm:pt-24",
    anim: "flash-drop-in",
    deco: "sideBar",
  },
  {
    // Big latin word, inverted: black ink on warm paper, right-aligned.
    ground: "var(--flash-paper)",
    ink: "var(--flash-black)",
    accent: "var(--flash-red)",
    font: "font-display",
    type: "text-5xl font-700 tracking-[0.02em] sm:text-8xl",
    align: "items-center justify-end",
    pad: "pr-12 sm:pr-24",
    anim: "flash-pop-in",
    deco: "underline",
  },
  {
    // Spaced latin, oxblood ground, bottom-left, light tracking.
    ground: "var(--flash-blood)",
    ink: "var(--flash-paper)",
    accent: "var(--flash-gold)",
    font: "font-sans",
    type: "text-4xl font-500 tracking-[0.42em] sm:text-6xl",
    align: "items-end justify-start",
    pad: "pb-16 pl-12 sm:pb-24 sm:pl-20",
    anim: "flash-text-in",
    deco: "corner",
  },
  {
    // Medium gold word on black, centered, slightly rotated.
    ground: "var(--flash-black)",
    ink: "var(--flash-gold)",
    accent: "var(--flash-bone)",
    font: "font-display",
    type: "text-5xl font-700 tracking-[0.12em] sm:text-7xl",
    align: "items-center justify-center",
    pad: "px-8",
    anim: "flash-slam-in",
    deco: "none",
    extra: { transform: "rotate(-3deg)" },
  },
  {
    // Huge red latin on paper, top, heavy — a shout.
    ground: "var(--flash-paper)",
    ink: "var(--flash-red)",
    accent: "var(--flash-black)",
    font: "font-display",
    type: "text-6xl font-700 tracking-[-0.01em] sm:text-9xl",
    align: "items-start justify-center",
    pad: "pt-16 sm:pt-24",
    anim: "flash-pop-in",
    deco: "underline",
  },
  {
    // Tiny bone caption, mono, bottom-right.
    ground: "var(--flash-black)",
    ink: "var(--flash-bone)",
    accent: "var(--flash-red)",
    font: "font-mono",
    type: "text-2xl font-500 tracking-[0.6em] sm:text-4xl",
    align: "items-end justify-end",
    pad: "pb-14 pr-12 sm:pb-20 sm:pr-24",
    anim: "flash-drop-in",
    deco: "sideBar",
  },
  {
    // Giant kanji, paper ground, red ink, left.
    ground: "var(--flash-paper)",
    ink: "var(--flash-blood)",
    accent: "var(--flash-blood)",
    font: "font-display",
    type: "text-7xl font-700 tracking-[0.08em] sm:text-9xl",
    align: "items-center justify-start",
    pad: "pl-12 sm:pl-24",
    anim: "flash-slam-in",
    deco: "corner",
  },
  {
    // Spaced latin, bone on black, centered, airy.
    ground: "var(--flash-black)",
    ink: "var(--flash-bone)",
    accent: "var(--flash-gold)",
    font: "font-sans",
    type: "text-4xl font-300 tracking-[0.55em] sm:text-6xl",
    align: "items-center justify-center",
    pad: "px-8",
    anim: "flash-text-in",
    deco: "rules",
  },
];

/**
 * Pick a look for a frame. Kanji frames are biased toward the big "slam" looks
 * so the episode marker always reads large; everything else walks through the
 * palette by index so a burst cycles color/size/font/alignment every cut.
 */
function lookFor(label: string, index: number): FrameStyle {
  const isKanji = /[\u3000-\u9fff]/.test(label) && !/[A-Za-z]/.test(label);
  if (isKanji) {
    // Kanji → the three large looks (0, 4, 7), rotated by index.
    const bigs = [0, 7, 4];
    return LOOKS[bigs[index % bigs.length]];
  }
  // Offset by 1 so the first non-kanji frame doesn't reuse look 0.
  return LOOKS[(index + 1) % LOOKS.length];
}

function Deco({
  kind,
  accent,
  where,
}: {
  kind: FrameStyle["deco"];
  accent: string;
  where: "top" | "bottom";
}) {
  if (kind === "rules") {
    return (
      <span
        className={`block h-px w-24 ${where === "top" ? "mb-4" : "mt-4"}`}
        style={{ background: accent }}
      />
    );
  }
  if (kind === "underline" && where === "bottom") {
    return (
      <span
        className="mt-3 block h-[3px] w-full"
        style={{ background: accent, transformOrigin: "left" }}
      />
    );
  }
  return null;
}

/**
 * A rapid burst of impact frames — the Monogatari "flash" in a tight sequence.
 * Given a list of labels (kanji + latin synonyms), it hard-cuts through them
 * one after another, each held for a blink, then clears. Every frame gets its
 * own look (color, size, font, alignment, ground, decoration), so a burst
 * feels like a flurry of distinct cards rather than one repeated card.
 *
 * Re-fireable: every time `token` changes to a new truthy value, the whole
 * burst replays. This is what lets the same transition fire again when a
 * section is re-entered from either scroll direction or via a nav click.
 *
 * Under reduced motion nothing renders and `onDone` still fires so sequences
 * advance.
 */
export function BurstCard({
  token,
  frames,
  onDone,
}: {
  /** Increment / change to fire the burst. 0 or falsy = idle. */
  token: number;
  /** Ordered labels. Each is rendered with a distinct per-frame look. */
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
  const look = lookFor(label, index);
  // Inner stack mirrors the outer horizontal justify so decorations and the
  // label share the same edge (centered look → centered rules, etc.).
  const innerItems = look.align.includes("justify-center")
    ? "items-center"
    : look.align.includes("justify-end")
      ? "items-end"
      : "items-start";

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-[80] flex ${look.align} ${look.pad}`}
      style={{ background: look.ground }}
      // key forces a fresh mount per frame so the hard-cut re-triggers cleanly
      key={`${token}-${index}`}
    >
      <div className={`relative flex flex-col ${innerItems}`}>
        {look.deco === "rules" && (
          <Deco kind="rules" accent={look.accent} where="top" />
        )}
        {look.deco === "sideBar" && (
          <span
            className="absolute -left-5 top-0 h-full w-[3px] sm:-left-7"
            style={{ background: look.accent }}
          />
        )}
        {look.deco === "corner" && (
          <span
            className="absolute -left-4 -top-4 h-6 w-6 border-l-2 border-t-2"
            style={{ borderColor: look.accent }}
          />
        )}
        <span
          className={`${look.font} ${look.type} whitespace-nowrap`}
          style={{
            color: look.ink,
            animation: `${look.anim} 120ms var(--ease-cut) both`,
            ...look.extra,
          }}
        >
          {label}
        </span>
        {look.deco === "rules" && (
          <Deco kind="rules" accent={look.accent} where="bottom" />
        )}
        {look.deco === "underline" && (
          <Deco kind="underline" accent={look.accent} where="bottom" />
        )}
        {look.deco === "corner" && (
          <span
            className="absolute -bottom-4 -right-4 h-6 w-6 border-b-2 border-r-2"
            style={{ borderColor: look.accent }}
          />
        )}
      </div>
    </div>
  );
}
