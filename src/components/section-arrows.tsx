"use client";

import { SECTION_IDS } from "@/lib/sections";

/**
 * The only way forward on the pinned panels: an explicit control.
 * A down-chevron with a NEXT label advances; an up-chevron goes back once
 * you've left the landing. In the blog (terminal) the down-arrow is gone and
 * only the "back up" control remains.
 */
export function SectionArrows({
  index,
  total,
  inBlog,
  onNext,
  onPrev,
}: {
  index: number;
  total: number;
  inBlog: boolean;
  onNext: () => void;
  onPrev: () => void;
}) {
  const atStart = index === 0;
  const atEnd = index >= total - 1; // on the blog
  // Label of the section the NEXT arrow leads into.
  const nextSection = SECTION_IDS[index]; // index 0 -> first section
  const nextLabel = nextSection ? nextSection.toUpperCase() : "";
  const nextNum = String(index + 1).padStart(2, "0");

  return (
    <>
      {/* Back control (left-center), shown once past the landing. */}
      {!atStart && (
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous section"
          className="group fixed left-8 top-1/2 z-[70] flex -translate-y-1/2 flex-col items-center gap-1 text-white/55 transition-colors hover:text-accent-soft"
        >
          <Chevron direction="left" />
        </button>
      )}

      {/* Forward control (right-center), hidden on the terminal blog. */}
      {!atEnd && !inBlog && (
        <button
          type="button"
          onClick={onNext}
          aria-label={`Next section: ${nextLabel}`}
          className="group fixed right-8 top-1/2 z-[70] flex -translate-y-1/2 flex-col items-center gap-2 text-white/70 transition-colors hover:text-accent-soft"
        >
          <span className="nums flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.4em]">
            <span className="text-accent-soft/80">{nextNum}</span>
            <span className="text-border">·</span>
            Next{nextLabel ? ` · ${nextLabel}` : ""}
          </span>
          <span className="arrow-bounce-x">
            <Chevron direction="right" />
          </span>
        </button>
      )}
    </>
  );
}

function Chevron({ direction = "down" }: { direction?: "down" | "up" | "left" | "right" }) {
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
