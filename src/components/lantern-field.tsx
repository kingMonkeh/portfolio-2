"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * A sparse drift of floating paper lanterns, drawn on a single <canvas> behind
 * the About section content, in the "floating pixel wishes" style: a rounded
 * red paper dome tapering to a glowing base, rising slowly with a lazy sway and
 * streaming a trail of falling sparks beneath it. Each lantern casts a soft
 * warm halo so it glows into the dark palette. The cursor nudges nearby
 * lanterns aside like a breath of warm air, and they ease back to their calm
 * rise once it passes.
 *
 * The lantern art is cropped straight from the reference image
 * (public/lantern-sprite.png — the sky keyed to transparent), so it matches
 * that exact pixel style. It's a single frame; the glow pulse and the falling
 * spark trail are generated live in code, so the trail streams and fades
 * naturally rather than being baked in.
 *
 * Built to be felt, not stared at: soft glow, slow motion, modest cursor
 * force. The canvas is `pointer-events-none` and `aria-hidden`, so the real
 * content above stays selectable and interactive and screen readers ignore the
 * decoration entirely.
 *
 * Mechanics mirror the site's existing physics component (FloatingName): one
 * requestAnimationFrame loop that writes straight to the canvas (never React
 * state per frame), dt clamped so a tab-switch can't fling anything, and
 * velocity damped back to a calm rise so it never runs away. The loop is
 * paused when the section scrolls off-screen (IntersectionObserver) or the tab
 * is hidden (visibilitychange), and under reduced motion the component renders
 * nothing at all.
 */

// --- Sprite: the real lantern cropped from the reference image
// (public/lantern-sprite.png), sky keyed to transparent. Single frame; the
// glow pulse and the falling spark trail are generated live in code. ---
const SPRITE_SRC = "/lantern-sprite.png";
const SPRITE_FW = 34; // source sprite width (px)
const SPRITE_FH = 42; // source sprite height (px)

// --- Spark trail: the signature falling embers drifting down from each base ---
const SPARK_RATE = 6; // sparks emitted per second per lantern
const SPARK_LIFE = 1.1; // seconds a spark lives before fading out
const SPARK_FALL = 26; // px/s a spark drifts downward
const SPARK_DRIFT = 10; // px/s random lateral drift
const SPARK_SIZE = 1.3; // base spark radius (CSS px, scaled by lantern size)
const SPARK_RGBS = ["255, 180, 70", "255, 140, 60", "255, 220, 150"] as const;

// --- Tuning constants (the "noticed, briefly playful, then recedes" feel) ---
const LANTERN_COUNT = 11; // total lanterns on a roomy viewport (scaled down when narrow)
const NARROW_WIDTH = 640; // below this width, use the reduced count
const LANTERN_COUNT_NARROW = 6;

const RISE_SPEED = 16; // px/s upward drift — slow, buoyant
const SWAY_AMP = 10; // px lateral sway amplitude as a lantern rises
const SWAY_SPEED_MIN = 0.3; // rad/s sway oscillation
const SWAY_SPEED_MAX = 0.7;

// On-screen lantern width in CSS px; height follows the sprite's 18:24 ratio.
const MIN_W = 22;
const MAX_W = 40;
const DRAW_ALPHA_MIN = 0.72; // resting sprite opacity (the lantern itself)
const DRAW_ALPHA_MAX = 1;

const HALO_RGB = "226, 112, 58"; // --accent (globals.css) — the warm light it casts
const HALO_ALPHA = 0.26; // peak halo strength at the lantern center
const FLICKER_DEPTH = 0.12; // how much the halo pulses with the flame (0..1)

const REPEL_RADIUS = 150; // px — how close the cursor reaches
const REPEL_FORCE = 300; // px/s² max push at the cursor (soft falloff outward)
const SETTLE = 1.8; // 1/s velocity damping back toward the calm rise

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // seconds remaining
  maxLife: number;
  r: number;
  rgb: string;
};

type Lantern = {
  x: number; // horizontal center (sway is added on top via swayPhase)
  y: number; // vertical center
  w: number; // on-screen sprite width (CSS px)
  vx: number; // lateral velocity (cursor push + settle live here)
  vy: number; // vertical velocity (negative = rising)
  swayPhase: number;
  swaySpeed: number;
  flickerPhase: number; // halo glow pulse phase
  alpha: number;
  sparks: Spark[]; // falling ember trail beneath this lantern
  sparkAccum: number; // fractional spark-emission accumulator
};

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export function LanternField() {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lanterns = useRef<Lantern[]>([]);
  const rafId = useRef<number | null>(null);
  // Section-local pointer position, or null when the cursor isn't over the
  // field. Stored in a ref and read inside the loop — never React state, so a
  // pointer move never triggers a re-render.
  const pointer = useRef<{ x: number; y: number } | null>(null);
  // Canvas CSS dimensions (not backing-store px); kept in a ref for the loop.
  const size = useRef({ w: 0, h: 0 });

  useEffect(() => {
    if (reduced) return;

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let running = true; // on-screen && visible
    let last = performance.now();
    const spriteRatio = SPRITE_FH / SPRITE_FW; // derive height from width

    // Load the sprite sheet; the loop only starts drawing lanterns once it's
    // ready (physics still ticks, there's just nothing to paint before then).
    const sprite = new Image();
    let spriteReady = false;
    sprite.onload = () => {
      spriteReady = true;
    };
    sprite.src = SPRITE_SRC;

    /** Count scaled to viewport width. */
    const targetCount = () =>
      window.innerWidth < NARROW_WIDTH ? LANTERN_COUNT_NARROW : LANTERN_COUNT;

    /** Seed one lantern. `atRandomY` spreads them over the frame on first
     *  seed; otherwise a lantern (re)enters from just below the bottom edge. */
    const spawn = (atRandomY = true): Lantern => {
      const { w, h } = size.current;
      const bodyW = rand(MIN_W, MAX_W);
      return {
        x: rand(bodyW, Math.max(bodyW, w - bodyW)),
        y: atRandomY ? rand(0, h) : h + rand(bodyW, bodyW * 2.5),
        w: bodyW,
        vx: 0,
        vy: -RISE_SPEED * rand(0.8, 1.2),
        swayPhase: rand(0, Math.PI * 2),
        swaySpeed: rand(SWAY_SPEED_MIN, SWAY_SPEED_MAX),
        flickerPhase: rand(0, Math.PI * 2),
        alpha: rand(DRAW_ALPHA_MIN, DRAW_ALPHA_MAX),
        sparks: [],
        sparkAccum: 0,
      };
    };

    /** Size the canvas backing store to its CSS box × devicePixelRatio. */
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      size.current = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      // Draw in CSS pixels; the transform handles the DPR scale.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Keep the pixel-art sprite crisp when scaled up.
      ctx.imageSmoothingEnabled = false;

      // (Re)seed to the right count for this size.
      const count = targetCount();
      if (lanterns.current.length === 0) {
        lanterns.current = Array.from({ length: count }, () => spawn(true));
      } else if (lanterns.current.length < count) {
        while (lanterns.current.length < count)
          lanterns.current.push(spawn(true));
      } else if (lanterns.current.length > count) {
        lanterns.current.length = count;
      }
    };

    /** Draw one lantern: a soft warm halo, then the current sprite frame. */
    const drawLantern = (l: Lantern, cx: number, haloGlow: number) => {
      const dw = l.w;
      const dh = dw * spriteRatio;
      const cy = l.y;

      // Warm amber halo behind the sprite so it glows into the dark ground.
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, dw * 1.9);
      halo.addColorStop(0, `rgba(${HALO_RGB}, ${HALO_ALPHA * haloGlow})`);
      halo.addColorStop(0.5, `rgba(${HALO_RGB}, ${HALO_ALPHA * 0.4 * haloGlow})`);
      halo.addColorStop(1, `rgba(${HALO_RGB}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, dw * 1.9, 0, Math.PI * 2);
      ctx.fill();

      if (!spriteReady) return;
      ctx.globalAlpha = l.alpha;
      ctx.drawImage(
        sprite,
        0,
        0,
        SPRITE_FW,
        SPRITE_FH,
        Math.round(cx - dw / 2),
        Math.round(cy - dh / 2),
        Math.round(dw),
        Math.round(dh),
      );
      ctx.globalAlpha = 1;
    };

    const step = (now: number) => {
      rafId.current = requestAnimationFrame(step);
      if (!running) {
        last = now; // keep dt sane when we resume
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const { w, h } = size.current;
      const p = pointer.current;
      ctx.clearRect(0, 0, w, h);

      for (const l of lanterns.current) {
        // Steady buoyant rise with a tiny random wobble; clamp so it keeps
        // rising and never speeds up unbounded.
        l.vy += rand(-1, 1) * 4 * dt;
        if (l.vy > -RISE_SPEED * 0.4) l.vy = -RISE_SPEED * 0.4;

        // Cursor repulsion: soft radial falloff, capped push. The sway offset
        // is added at draw time, so use the swayed screen x for distance.
        l.swayPhase += l.swaySpeed * dt;
        const swayX = l.x + Math.sin(l.swayPhase) * SWAY_AMP;
        if (p) {
          const dx = swayX - p.x;
          const dy = l.y - p.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          if (dist < REPEL_RADIUS) {
            const falloff = 1 - dist / REPEL_RADIUS; // 1 at cursor → 0 at edge
            const push = REPEL_FORCE * falloff * falloff * dt;
            l.vx += (dx / dist) * push;
            l.vy += (dy / dist) * push;
          }
        }

        // Damp the lateral push back toward 0 and the rise back toward its
        // buoyant speed, so the field settles shortly after the cursor leaves.
        l.vx *= Math.max(0, 1 - SETTLE * dt);
        const targetVy = -RISE_SPEED;
        l.vy += (targetVy - l.vy) * Math.min(1, SETTLE * 0.6 * dt);

        l.x += l.vx * dt;
        l.y += l.vy * dt;

        // Recycle: a lantern that rises off the top (or is pushed off a side)
        // re-enters from below to keep the drift populated.
        const dh = l.w * spriteRatio;
        if (l.y < -dh || l.x < -l.w * 2 || l.x > w + l.w * 2) {
          Object.assign(l, spawn(false));
          continue;
        }

        // Advance the halo glow pulse.
        l.flickerPhase += 5 * dt;
        const haloGlow = 1 + Math.sin(l.flickerPhase) * FLICKER_DEPTH;

        // --- Spark trail --------------------------------------------------
        // Emit sparks from the lantern's glowing base, then let them fall and
        // fade on their own. They drift down independently of the lantern, so
        // the trail streams below it as it rises.
        const dhNow = l.w * spriteRatio;
        const baseY = l.y + dhNow * 0.42; // just below the glowing opening
        const sparkScale = l.w / MAX_W; // bigger lanterns throw bigger sparks
        l.sparkAccum += SPARK_RATE * dt;
        while (l.sparkAccum >= 1) {
          l.sparkAccum -= 1;
          l.sparks.push({
            x: swayX + rand(-l.w * 0.12, l.w * 0.12),
            y: baseY,
            vx: rand(-SPARK_DRIFT, SPARK_DRIFT),
            vy: SPARK_FALL * rand(0.6, 1.2),
            life: SPARK_LIFE,
            maxLife: SPARK_LIFE,
            r: SPARK_SIZE * sparkScale * rand(0.7, 1.3),
            rgb: SPARK_RGBS[Math.floor(Math.random() * SPARK_RGBS.length)],
          });
        }
        for (let i = l.sparks.length - 1; i >= 0; i--) {
          const s = l.sparks[i];
          s.life -= dt;
          if (s.life <= 0) {
            l.sparks.splice(i, 1);
            continue;
          }
          s.vx += rand(-1, 1) * 8 * dt; // tiny shimmer
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const a = Math.max(0, s.life / s.maxLife);
          ctx.fillStyle = `rgba(${s.rgb}, ${a})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        drawLantern(l, swayX, haloGlow);
      }
    };

    // --- Pointer tracking (section-local coords, stored in a ref) ---------
    const onPointerMove = (ev: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.current = { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    };
    const onPointerLeave = () => {
      pointer.current = null;
    };

    // --- Visibility gating ------------------------------------------------
    const isOnScreen = () => {
      const r = wrap.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting && !document.hidden;
      },
      { root: null, threshold: 0 },
    );
    io.observe(wrap);

    const onVisibility = () => {
      // Pause when hidden; resume only if the section is also on-screen.
      running = !document.hidden && isOnScreen();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Listen on the wrapper's parent section so the cursor is tracked while
    // over the content, even though the canvas itself is pointer-events-none.
    const host = wrap.parentElement ?? wrap;
    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    rafId.current = requestAnimationFrame(step);

    return () => {
      if (rafId.current != null) cancelAnimationFrame(rafId.current);
      sprite.onload = null;
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      lanterns.current = [];
    };
  }, [reduced]);

  // Reduced motion: render nothing, exactly like the site's other motion
  // components go inert.
  if (reduced) return null;

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
