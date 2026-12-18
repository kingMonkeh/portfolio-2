"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * The landing name, shattered into letters that drift across the whole hero
 * frame like leaves on water — slow translation, lazy rotation, free to
 * overlap, always clamped inside the frame so nothing sails off-screen.
 *
 * Hovering (or focusing / tapping) the name's true location pulls every letter
 * home: each eases toward the exact position and rotation it would occupy in
 * the real headline, reassembling the name. Leaving lets them scatter and
 * drift again.
 *
 * Under reduced motion the name is simply present as a normal headline — no
 * scatter, no drift — so the page stays legible and calm.
 */

type Letter = {
  /** The character to render (spaces are skipped as particles). */
  char: string;
  /**
   * Index of this letter's span in `letterEls` (the full-string render index,
   * so it accounts for space positions). Keeps physics aligned to spans even
   * though spaces are rendered but skipped as particles.
   */
  idx: number;
  /** Home position (top-left of the glyph box), in viewport px. */
  homeX: number;
  homeY: number;
  /** Live position / rotation. */
  x: number;
  y: number;
  rot: number;
  /** Drift velocity (px/s) and angular spin (deg/s). */
  vx: number;
  vy: number;
  spin: number;
  /** Where the current assembly ease started from, and its progress 0..1. */
  fromX: number;
  fromY: number;
  fromRot: number;
  assembleT: number;
  /** Glyph box size, for bounds clamping. */
  w: number;
  h: number;
};

const DRIFT_SPEED = 55; // px/s cruising speed while floating — a slightly faster steady cruise (never 0)
const WANDER = 10; // px/s² steering — small, so a letter keeps its heading and crosses the screen
const ROT_SPEED = 26; // deg/s spin while floating
const ASSEMBLE_SECS = 1.1; // time for a letter to ease fully home (<< 5s)

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

// Client-detection store for useSyncExternalStore: the server snapshot is
// `false` and the client snapshot is `true`, so the body portal renders only
// after hydration (markup matches on first paint, no hydration mismatch).
const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function FloatingName({ name }: { name: string }) {
  const reduced = useReducedMotion();

  // Refs to the frame, the hidden measuring headline, and each live letter
  // span so the physics loop can write transforms without re-rendering React.
  const frameRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLHeadingElement>(null);
  const letterEls = useRef<(HTMLSpanElement | null)[]>([]);
  const letters = useRef<Letter[]>([]);
  const assembling = useRef(false);
  const captureStart = useRef(false);
  const needsScatter = useRef(false);
  const rafId = useRef<number | null>(null);

  // `ready` flips true once we've measured home positions and seeded motion;
  // only then are the floating letters shown (prevents a flash of unpositioned
  // glyphs). Until then the hidden headline is all that exists.
  const [ready, setReady] = useState(false);

  // `onLanding` tracks whether the hero/landing panel is actually in view.
  // The overlay is portaled to document.body, so without this it would stay
  // painted over the About/Projects/Blog panels too. We only render the
  // floating letters — and run the physics loop — while the landing is on
  // screen. Starts true so the letters are present on first paint.
  const [onLanding, setOnLanding] = useState(true);

  // `mounted` gates the body portal: it stays false on the server and for the
  // first client render (so markup matches and hydration is clean), then flips
  // true after hydration to render the overlay into document.body.
  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  // The hotspot: the bounding box of the name's true (assembled) location,
  // in viewport px. Hovering it is what pulls every letter home.
  const [home, setHome] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  // Build the character list once per name. Spaces become gaps, not particles.
  const chars = Array.from(name);

  /** Write each letter's transform to its span (no React re-render). */
  const applyTransforms = useCallback(() => {
    const ls = letters.current;
    for (let i = 0; i < ls.length; i++) {
      const l = ls[i];
      // Look up the span by the letter's stored full-string index so letters
      // and spans stay aligned regardless of space positions.
      const el = letterEls.current[l.idx];
      if (!el) continue;
      el.style.transform = `translate3d(${l.x}px, ${l.y}px, 0) rotate(${l.rot}deg)`;
    }
  }, []);

  /** Measure home positions from the real headline layout, seed physics. */
  const measure = useCallback(() => {
    const frame = frameRef.current;
    const measureEl = measureRef.current;
    if (!frame || !measureEl) return;

    // Bounds are the viewport. The overlay is a `fixed inset-0` element
    // portaled to document.body, so its box is the viewport too; using the
    // viewport size directly keeps scatter/clamp correct regardless of any
    // transformed/filtered ancestors. clientWidth/clientHeight exclude the
    // scrollbar so letters can't scatter under it.
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const spans = measureEl.querySelectorAll<HTMLElement>("[data-ch]");
    const next: Letter[] = [];

    // Whole-headline box → the hover hotspot over the name's true location.
    // getBoundingClientRect is viewport-relative, and the hotspot button is
    // absolute inside the viewport-spanning fixed overlay, so these left/top
    // values are the correct absolute coordinates.
    const headRect = measureEl.getBoundingClientRect();
    setHome({
      x: headRect.left,
      y: headRect.top,
      w: headRect.width,
      h: headRect.height,
    });

    spans.forEach((span) => {
      const r = span.getBoundingClientRect();
      // getBoundingClientRect is already viewport-relative → home coords.
      const homeX = r.left;
      const homeY = r.top;
      // Start scattered: random spot inside the viewport, clamped so the whole
      // glyph box stays visible.
      const maxX = Math.max(0, vw - r.width);
      const maxY = Math.max(0, vh - r.height);
      next.push({
        char: span.dataset.ch ?? "",
        // Full-string render index of this span, so transforms target the
        // matching letterEls slot even with spaces in between.
        idx: Number(span.dataset.idx),
        homeX,
        homeY,
        x: rand(0, maxX),
        y: rand(0, maxY),
        rot: rand(-180, 180),
        vx: (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1) * DRIFT_SPEED,
        vy: (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1) * DRIFT_SPEED,
        spin: rand(-1, 1) * ROT_SPEED,
        fromX: 0,
        fromY: 0,
        fromRot: 0,
        assembleT: 1,
        w: r.width,
        h: r.height,
      });
    });

    letters.current = next;
    // Dev-only guard: physics letters must line up 1:1 with rendered spans, or
    // the index alignment has regressed (e.g. a space handled inconsistently).
    if (process.env.NODE_ENV !== "production") {
      const rendered = letterEls.current.filter(Boolean).length;
      if (rendered !== next.length) {
        console.error(
          `[FloatingName] letter/span mismatch: ${next.length} physics letters vs ${rendered} spans — index alignment is broken.`,
        );
      }
    }
    // Paint the initial scattered positions immediately.
    applyTransforms();
    setReady(true);
  }, [applyTransforms]);

  // Physics loop: drift-and-bounce while idle, ease-home while assembling.
  useEffect(() => {
    if (reduced) return;

    let last = performance.now();
    // Ease-out cubic: fast start, gentle settle.
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const frame = frameRef.current;
      const ls = letters.current;
      if (frame && ls.length) {
        // Clamp dt so a tab-switch pause doesn't fling letters across the room.
        const dt = Math.min(0.05, (now - last) / 1000);
        // Bounds = viewport, matching measure() so scatter and clamp agree.
        const boundW = document.documentElement.clientWidth;
        const boundH = document.documentElement.clientHeight;

        // Assembly just started: snapshot each letter's current pose so the
        // ease interpolates from exactly where it is now.
        if (captureStart.current) {
          captureStart.current = false;
          for (const l of ls) {
            l.fromX = l.x;
            l.fromY = l.y;
            l.fromRot = l.rot;
            l.assembleT = 0;
          }
        }

        // Released: give each letter a fresh heading so the word scatters
        // apart again instead of drifting off as one block.
        if (needsScatter.current) {
          needsScatter.current = false;
          for (const l of ls) {
            l.vx = (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1) * DRIFT_SPEED;
            l.vy = (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1) * DRIFT_SPEED;
            l.spin = rand(-1, 1) * ROT_SPEED;
          }
        }

        for (let i = 0; i < ls.length; i++) {
          const l = ls[i];
          const maxX = Math.max(0, boundW - l.w);
          const maxY = Math.max(0, boundH - l.h);

          if (assembling.current) {
            // Time-based ease toward home — finishes in ASSEMBLE_SECS no matter
            // how far a letter started, so the name always reforms fast.
            l.assembleT = Math.min(1, l.assembleT + dt / ASSEMBLE_SECS);
            const e = easeOut(l.assembleT);
            l.x = l.fromX + (l.homeX - l.fromX) * e;
            l.y = l.fromY + (l.homeY - l.fromY) * e;
            // Rotate the short way to 0.
            const targetRot = Math.round(l.fromRot / 360) * 360;
            l.rot = l.fromRot + (targetRot - l.fromRot) * e;
          } else {
            // Gently wander the velocity with a small steering nudge, then
            // renormalize to a steady speed so it never decays toward zero.
            // The wander is gentle so the heading persists and the letter
            // traverses the whole frame instead of walking in place.
            l.vx += rand(-1, 1) * WANDER * dt;
            l.vy += rand(-1, 1) * WANDER * dt;
            const sp = Math.hypot(l.vx, l.vy) || 1;
            const k = DRIFT_SPEED / sp;
            l.vx *= k;
            l.vy *= k;
            l.spin = Math.max(
              -ROT_SPEED,
              Math.min(ROT_SPEED, l.spin + rand(-1, 1) * ROT_SPEED * dt),
            );

            l.x += l.vx * dt;
            l.y += l.vy * dt;
            l.rot += l.spin * dt;

            // Clamp to the frame and force velocity OUTWARD so a glyph can
            // never stay pinned to an edge.
            if (l.x <= 0) {
              l.x = 0;
              l.vx = Math.abs(l.vx);
            } else if (l.x >= maxX) {
              l.x = maxX;
              l.vx = -Math.abs(l.vx);
            }
            if (l.y <= 0) {
              l.y = 0;
              l.vy = Math.abs(l.vy);
            } else if (l.y >= maxY) {
              l.y = maxY;
              l.vy = -Math.abs(l.vy);
            }
          }
        }
        applyTransforms();
      }
      last = now;
      rafId.current = requestAnimationFrame(tick);
    };

    rafId.current = requestAnimationFrame(tick);
    return () => {
      if (rafId.current != null) cancelAnimationFrame(rafId.current);
    };
  }, [reduced, applyTransforms]);

  // Measure after layout (fonts may still be loading — remeasure on load and
  // on resize so home positions track the real headline). Depends on `mounted`
  // so it re-runs once the portal exists and frameRef is populated.
  useLayoutEffect(() => {
    if (reduced) return;
    measure();

    const onResize = () => measure();
    window.addEventListener("resize", onResize);

    // Re-measure once web fonts settle, since glyph metrics shift home slots.
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
  }, [reduced, measure, mounted]);

  // Track whether the landing panel is actually on screen. Scrolling happens
  // inside the ScrollStage container (not the window), so observe against that
  // container as the root. The hidden measuring headline lives inside the hero
  // <section>; when that section leaves the scroll viewport we hide the
  // body-portaled overlay so letters never bleed over About / Projects / Blog.
  //
  // The overlay stays MOUNTED either way — we only toggle its visibility and
  // pointer events. Unmounting it would drop the measured home positions and
  // the span refs the hover-to-reassemble depends on.
  useEffect(() => {
    if (reduced) return;
    const section = measureRef.current?.closest("section");
    if (!section) return;
    // The landing page scrolls on the window now (no custom scroll container),
    // so observe against the viewport. The overlay only ever mounts on "/", so
    // this simply hides the drifting letters once the hero scrolls out of view.
    const io = new IntersectionObserver(
      ([entry]) => setOnLanding(entry.isIntersecting),
      { root: null, threshold: 0.5 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, [reduced, mounted]);

  const pull = useCallback(() => {
    assembling.current = true;
    // Snapshot the start pose on the next frame so the ease begins cleanly.
    captureStart.current = true;
  }, []);
  const release = useCallback(() => {
    assembling.current = false;
    // Re-seed drift headings on the next frame (mutating letter state belongs
    // in the effect, not here).
    needsScatter.current = true;
  }, []);

  // Reduced motion: just the plain headline, present and legible.
  if (reduced) {
    return (
      <h1 className="font-display text-6xl font-700 leading-[0.98] tracking-[-0.03em] text-white sm:text-8xl">
        {name}
      </h1>
    );
  }

  return (
    <>
      {/*
        In-flow placeholder headline. Invisible, but it reserves the exact
        layout space the name would occupy in the hero block, so the role line
        above and the tagline below keep their positions. It is also the
        measuring target: per-letter home coordinates and the hover hotspot are
        read from these spans. aria-hidden — the accessible name lives in the
        overlay's sr-only heading.
      */}
      <h1
        ref={measureRef}
        aria-hidden
        className="invisible font-display text-6xl font-700 leading-[0.98] tracking-[-0.03em] sm:text-8xl"
      >
        {chars.map((ch, i) =>
          ch === " " ? (
            <span key={i}>&nbsp;</span>
          ) : (
            // data-idx carries the full-string render index so measure() can
            // align each physics letter to its matching floating span.
            <span key={i} data-ch={ch} data-idx={i} className="inline-block">
              {ch}
            </span>
          ),
        )}
      </h1>

      {/* Fixed overlay, portaled to document.body so no transformed/filtered
          hero ancestor can become its containing block. On body, `fixed
          inset-0` resolves against the true viewport. z-50 keeps the letters
          above the hero scrims/image (z-20 was too low once the overlay left
          the hero's stacking context); 50 is the smallest step that reliably
          clears the hero layers. Only rendered after `mounted` so SSR and the
          first client render match. */}
      {mounted &&
        createPortal(
          <div
            ref={frameRef}
            className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-300 ${
              onLanding ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={!onLanding}
          >
            {/* Accessible, screen-reader-only real name. */}
            <h1 className="sr-only">{name}</h1>

            {/*
              Hover hotspot over the name's true location — invisible, no
              border. Hovering / focusing / tapping here is the cue that pulls
              every drifting letter home. It carries the accessible interaction.
            */}
            {home && (
              <button
                type="button"
                aria-label={`Reveal the name ${name}`}
                onMouseEnter={pull}
                onMouseLeave={release}
                onFocus={pull}
                onBlur={release}
                onTouchStart={pull}
                onTouchEnd={release}
                className={`absolute cursor-pointer bg-transparent outline-none ${
                  onLanding ? "pointer-events-auto" : "pointer-events-none"
                }`}
                style={{
                  left: home.x,
                  top: home.y,
                  width: home.w,
                  height: home.h,
                }}
              />
            )}

            {/* Floating letters. Each span is positioned by the physics loop. */}
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                ready ? "opacity-100" : "opacity-0"
              }`}
              aria-hidden
            >
              {chars.map((ch, i) =>
                ch === " " ? null : (
                  <span
                    key={i}
                    ref={(el) => {
                      letterEls.current[i] = el;
                    }}
                    className="floating-letter pointer-events-none absolute left-0 top-0 inline-block select-none font-display text-6xl font-700 leading-[0.98] tracking-[-0.03em] text-white will-change-transform sm:text-8xl"
                    style={{ transform: "translate3d(0,0,0)" }}
                  >
                    {ch}
                  </span>
                ),
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
