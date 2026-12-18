"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { BurstCard } from "./burst-card";
import { FloatingName } from "./floating-name";
import { coldOpenBurst } from "@/lib/sections";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ViewCounter } from "./view-counter";
import { SocialLinks } from "./social-links";
import { useParallax } from "@/lib/use-parallax";

/**
 * Full-screen landing with a staged cold-open.
 *
 * The background image lives at `public/landing.jpeg` — a warm golden-hour
 * frame. Instead of a flat black veil (which crushed the gold), a DIRECTIONAL
 * gradient scrim darkens the upper-left where the text sits and lets the warm
 * light survive across the rest of the frame, keeping the two figures visible.
 *
 * Sequence on every visit:
 *   cold-open burst  →  image settles in  →  role/name/tagline/actions
 *   rise in sequence. On reduced motion, everything is simply present.
 */
export function Landing() {
  const reduced = useReducedMotion();
  // Cursor parallax: the hero image drifts a few px opposite the pointer with
  // a slow spring, so the frame feels like it floats behind the frosted glass.
  const parallaxRef = useParallax();
  // Whether the cold-open sequence should run. `null` = undecided (first
  // paint): the hero renders statically so there is no flash-of-hidden-text
  // for no-JS or reduced-motion users. Once the effect decides, either the
  // cold-open plays (hero gated until `revealed`) or it's simply shown.
  const [playColdOpen, setPlayColdOpen] = useState<boolean | null>(null);
  const [coldOpen, setColdOpen] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reduced) {
      // No cold-open; the hero is just present. Async setState avoids the
      // synchronous-cascade lint rule.
      const id = requestAnimationFrame(() => setPlayColdOpen(false));
      return () => cancelAnimationFrame(id);
    }

    // Play the cold-open on every load / visit to the landing.
    const id = requestAnimationFrame(() => setPlayColdOpen(true));
    // Small beat before the cut, so the load doesn't feel abrupt.
    const t = setTimeout(() => setColdOpen(1), 180);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(t);
    };
  }, [reduced]);

  // Hero is visible unless we've committed to a cold-open that hasn't cleared.
  const heroVisible = playColdOpen !== true || revealed;
  // The staged rise animation should play only once the hero becomes visible
  // AND motion is allowed. Before the effect decides (null) we show static
  // content so there's never a hidden flash.
  const heroAnim = !reduced && heroVisible && playColdOpen !== null;

  // Per-line style: drive the rise with a delay when animating, otherwise be
  // plainly present. Hidden only while a committed cold-open is mid-flight.
  const line = (delay: string) => {
    if (heroAnim) return { ["--hero-delay" as string]: delay };
    if (!heroVisible) return { opacity: 0 };
    return { opacity: 1, animation: "none" as const };
  };

  return (
    <section
      id="top"
      className="relative flex h-dvh min-h-[600px] w-full items-center overflow-hidden"
    >
      {/* Placeholder (always present, underneath) */}
      <div
        className="absolute inset-0 bg-surface bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/1384649.jpg')" }}
        aria-hidden
      />
      {/* The warm hero image — drifts with cursor parallax. The parallax
          transform lives on the wrapper so the inner div keeps its own
          `image-settle` load animation (the two transforms compose). */}
      <div ref={parallaxRef} className="absolute inset-0" aria-hidden>
        <div
          className={`absolute inset-0 bg-cover bg-center bg-no-repeat ${
            heroVisible && !reduced ? "image-settle" : ""
          }`}
          style={{ backgroundImage: "url('/landing.jpeg')" }}
        />
      </div>
      {/*
        Frosted-glass pass over the hero image: a soft backdrop blur with a
        faint translucent tint gives the frame a diffused, frosted finish while
        the text and scrims above stay crisp.
      */}
      <div
        className="absolute inset-0 backdrop-blur-md bg-white/5"
        aria-hidden
      />

      {/*
        Directional scrim: a linear wash from the upper-left (heavy behind the
        text) that reaches full transparency before the opposite corner, so the
        golden image survives and there is NO disc artifact. A soft bottom foot
        seats the frame against the page.
      */}
      <div
        className="absolute inset-0"
        aria-hidden
        style={{
          background:
            "linear-gradient(130deg, rgba(8,6,4,0.95) 0%, rgba(8,6,4,0.80) 22%, rgba(8,6,4,0.45) 45%, rgba(8,6,4,0.16) 66%, rgba(8,6,4,0) 82%)",
        }}
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-background"
        aria-hidden
      />
      {/*
        Right-edge scrim: the directional wash above fades out on the right,
        which is where the Next arrow control now sits. A horizontal gradient
        darkens both side edges just enough for the arrows to read.
      */}
      <div
        className="absolute inset-0"
        aria-hidden
        style={{
          background:
            "linear-gradient(90deg, rgba(8,6,4,0.55) 0%, rgba(8,6,4,0) 12%, rgba(8,6,4,0) 80%, rgba(8,6,4,0.55) 100%)",
        }}
      />

      {/* Cold-open burst (first visit only). */}
      <BurstCard
        token={coldOpen}
        frames={coldOpenBurst}
        onDone={() => setRevealed(true)}
      />

      {/* Hero text — anchored upper-left, into the open sky, left-aligned. */}
      <div className="relative z-10 w-full max-w-5xl px-6 sm:px-10">
        <div className="max-w-2xl">
          <p
            className="hero-rise nums mb-5 text-xs font-500 uppercase tracking-[0.42em] text-accent-soft"
            style={line("80ms")}
          >
            {site.role}
          </p>
          <div
            className="hero-rise"
            style={line("200ms")}
          >
            <FloatingName name={site.name} />
          </div>
          <p
            className="hero-rise mt-6 max-w-md text-lg leading-relaxed text-zinc-100/85"
            style={line("360ms")}
          >
            {site.tagline}
          </p>
          <div
            className="hero-rise mt-10 flex items-center gap-5"
            style={line("520ms")}
          >
            <Link
              href="/projects"
              className="group relative overflow-hidden bg-accent px-6 py-2.5 text-sm font-500 text-[#1a0f08] transition-colors hover:bg-accent-soft"
            >
              View Work
            </Link>
            <Link
              href="/blog"
              className="link-underline text-sm font-500 text-white/90"
            >
              Read the Blog
            </Link>
          </div>
          <div
            className="hero-rise mt-8 flex items-center gap-5"
            style={line("640ms")}
          >
            <SocialLinks />
          </div>
          <p
            className="hero-rise mt-8 text-xs tracking-wide"
            style={line("720ms")}
          >
            <ViewCounter counterKey="landing" className="!text-white/55" />
          </p>
        </div>
      </div>
    </section>
  );
}
