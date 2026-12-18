"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * The linear prev/next controls shared across every page. They navigate
 * between real routes (/ → /about → /projects → /blog) as client-side
 * transitions, so the sequential, arrow-driven feel of the old pinned stage
 * survives while each page scrolls on its own.
 *
 * A back chevron sits left-center (hidden on the first route); a forward
 * chevron with a numbered NEXT label sits right-center (hidden on the last).
 * Left/Right arrow keys mirror the controls. No Up/Down handling — vertical
 * keys scroll the page as usual.
 */
export function SectionArrows({
  prevHref,
  nextHref,
  nextLabel,
  nextIndex,
}: {
  /** Pathname to go back to, or null at the start. */
  prevHref: string | null;
  /** Pathname to advance to, or null at the end. */
  nextHref: string | null;
  /** Uppercase label of the next route (e.g. "PROJECTS"). */
  nextLabel?: string;
  /** 1-based position of the next route, for the "02" style numeral. */
  nextIndex?: number;
}) {
  const router = useRouter();

  // Left/Right arrow keys navigate prev/next. Ignore when the user is typing
  // in a field or holding a modifier (so browser shortcuts still work).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      if (e.key === "ArrowRight" && nextHref) {
        e.preventDefault();
        router.push(nextHref);
      } else if (e.key === "ArrowLeft" && prevHref) {
        e.preventDefault();
        router.push(prevHref);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, prevHref, nextHref]);

  const nextNum =
    typeof nextIndex === "number" ? String(nextIndex).padStart(2, "0") : "";

  return (
    <>
      {/* Back control (left-center), hidden on the first route. */}
      {prevHref && (
        <Link
          href={prevHref}
          aria-label="Previous section"
          className="group fixed left-8 top-1/2 z-[70] hidden -translate-y-1/2 flex-col items-center gap-1 text-white/55 transition-colors hover:text-accent-soft md:flex"
        >
          <Chevron direction="left" />
        </Link>
      )}

      {/* Forward control (right-center), hidden on the last route. */}
      {nextHref && (
        <Link
          href={nextHref}
          aria-label={`Next section: ${nextLabel ?? ""}`}
          className="group fixed right-8 top-1/2 z-[70] hidden -translate-y-1/2 flex-col items-center gap-2 text-white/70 transition-colors hover:text-accent-soft md:flex"
        >
          <span className="nums flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.4em]">
            {nextNum && <span className="text-accent-soft/80">{nextNum}</span>}
            {nextNum && <span className="text-border">·</span>}
            Next{nextLabel ? ` · ${nextLabel}` : ""}
          </span>
          <span className="arrow-bounce-x">
            <Chevron direction="right" />
          </span>
        </Link>
      )}
    </>
  );
}

function Chevron({
  direction = "down",
}: {
  direction?: "down" | "up" | "left" | "right";
}) {
  const rotation = {
    down: "",
    up: "rotate-180",
    left: "rotate-90",
    right: "-rotate-90",
  }[direction];

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={rotation}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
