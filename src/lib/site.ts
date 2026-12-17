// Central place to edit your personal content. Change these and the site updates.

export const site = {
  name: "Hy Lac Nguyen",
  role: "Software Engineer",
  // Shown on the landing screen over the darkened image.
  tagline: "Enjoying life",
  // Short line under the hero / used in metadata.
  description:
    "Personal portfolio and writing. Monogatari-inspired.",
  email: "hl6nguye@uwaterloo.ca",
  socials: [
    { label: "GitHub", href: "https://github.com/kingMonkeh" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/hy-lac/" },
  ],
};

export const about = {
  // Keep it short, a couple of paragraphs.
  paragraphs: [
    "I'm a developer whose main interest is technically challenging problems. In my spare time I like playing games and watching movies and anime.",
  ],
};

export type Experience = {
  company: string;
  role: string;
  dates: string;
  // Path to a logo in /public. Swap these for official assets anytime.
  logo: string;
};

export const experience: Experience[] = [
  {
    company: "Super.com",
    role: "Software Engineer Intern",
    dates: "May 2026 – Aug 2026",
    logo: "/logos/super.jpg",
  },
  {
    company: "Blendable",
    role: "Software Developer Intern",
    dates: "Sep 2025 – Dec 2025",
    logo: "/logos/blendable.jpg",
  },
];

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
