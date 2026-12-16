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
