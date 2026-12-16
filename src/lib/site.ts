// Central place to edit your personal content. Change these and the site updates.

export const site = {
  name: "Hy Lac Nguyen",
  role: "Software Engineer",
  // Shown on the landing screen over the darkened image.
  tagline: "Building quiet, considered things on the web.",
  // Short line under the hero / used in metadata.
  description:
    "Personal portfolio and writing. Minimal, moody, Monogatari-inspired.",
  email: "you@example.com",
  socials: [
    { label: "GitHub", href: "https://github.com/yourname" },
    { label: "Twitter", href: "https://twitter.com/yourname" },
  ],
};

export const about = {
  // Keep it short, a couple of paragraphs.
  paragraphs: [
    "I'm a developer who likes building things that feel calm and deliberate. I care about the small details: typography, pacing, the moment a page settles into place.",
    "This space collects the work I'm proud of and the occasional note on what I'm learning. Think of it as a dimly lit room with a few things worth looking at.",
  ],
};

export type Project = {
  title: string;
  description: string;
  tags: string[];
  href?: string;
};

export const projects: Project[] = [
  {
    title: "Placeholder Project One",
    description:
      "A short description of what this project does and why it mattered. Replace with your own.",
    tags: ["Next.js", "TypeScript", "Design"],
    href: "https://example.com",
  },
  {
    title: "Placeholder Project Two",
    description:
      "Another project summary. Mention the problem, your approach, and the outcome in a line or two.",
    tags: ["React", "API"],
    href: "https://example.com",
  },
  {
    title: "Placeholder Project Three",
    description:
      "One more. Keep descriptions tight; the reader can click through for detail.",
    tags: ["Open Source"],
  },
];
