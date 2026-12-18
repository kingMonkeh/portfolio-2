/**
 * Section identity + impact-frame burst content in one place.
 * Each burst is a short sequence that hard-cuts past in a blink when the
 * section is entered. English-forward: the only Japanese is the "第X話"
 * episode marker, kept as a structural chapter signpost (Monogatari's
 * "episode N" card), not as language you need to read.
 */
export type SectionId = "about" | "projects" | "blog";

export const SECTION_IDS: SectionId[] = ["about", "projects", "blog"];

export const bursts: Record<SectionId, string[]> = {
  about: ["第一話", "01", "ABOUT", "ME"],
  projects: ["第二話", "02", "WORK", "PROJECTS"],
  blog: ["第三話", "03", "WRITING", "THOUGHTS"],
};

/** Landing cold-open burst. */
export const coldOpenBurst = ["第〇話", "00", "PORTFOLIO", "ENTER"];

/**
 * The site is a linear sequence of real routes, navigated with prev/next arrows
 * (and Left/Right arrow keys) as well as the nav links. The landing lives at
 * "/"; each section is its own page so content scrolls naturally and the
 * section's burst fires on load.
 *
 * Order: / → /about → /projects → /blog
 */
export type RouteNode = {
  /** The pathname this node lives at. */
  path: string;
  /** Section id for a section page, or null for the landing. */
  section: SectionId | null;
  /** Burst frames to flash on load (landing uses the cold-open elsewhere). */
  frames: string[];
  /** Short uppercase label shown on the NEXT control. */
  label: string;
};

/** The ordered route sequence, landing first. */
export const ROUTE_ORDER: RouteNode[] = [
  { path: "/", section: null, frames: coldOpenBurst, label: "HOME" },
  ...SECTION_IDS.map(
    (id): RouteNode => ({
      path: `/${id}`,
      section: id,
      frames: bursts[id],
      label: id.toUpperCase(),
    }),
  ),
];

/** Index of a path in the sequence, or -1 if it isn't a sequence route. */
export function routeIndex(path: string): number {
  return ROUTE_ORDER.findIndex((n) => n.path === path);
}

/** Prev/next neighbours for a path. Either may be null at the ends. */
export function routeNeighbours(path: string): {
  prev: RouteNode | null;
  next: RouteNode | null;
} {
  const i = routeIndex(path);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? ROUTE_ORDER[i - 1] : null,
    next: i < ROUTE_ORDER.length - 1 ? ROUTE_ORDER[i + 1] : null,
  };
}
