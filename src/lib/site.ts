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

export type Game = {
  title: string;
  // Path to a portrait (2:3) cover image in /public. The cover art includes
  // the title, so no separate label is rendered.
  cover: string;
};

// Favorite games shown as a PlayStation-style row of portrait covers in the
// About section.
export const games: Game[] = [
  {
    title: "Cyberpunk 2077",
    cover: "/games/cyberpunk2077_portrait.jpg",
  },
  {
    title: "The Witcher 3: Wild Hunt",
    cover: "/games/witcher3_portrait.jpg",
  },
  {
    title: "Elden Ring",
    cover: "/games/eldenring_portrait.jpg",
  },
  {
    title: "Terraria",
    cover: "/games/terraria_portrait.jpg",
  },
  {
    title: "League of Legends",
    cover: "/games/lol_portrait.jpg",
  },
];

export type Project = {
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  href?: string;
  // Optional URL of a live, interactive demo to embed in an iframe.
  demo?: string;
  // Keyboard controls for the demo, shown as a compact reference.
  controls?: { keys: string; action: string }[];
};

// Only one project is showcased, so the Projects section is a dedicated
// feature rather than a grid of cards. Edit `featuredProject` to swap it.
export const featuredProject: Project = {
  title: "ZERO",
  tagline: "A 3D software renderer from scratch",
  description:
    "Every triangle below is rasterized by hand in C++ - no OpenGL, no GPU pipeline. Just raw pixels pushed to the screen with SDL2, compiled to WebAssembly.",
  tags: ["C++", "SDL2", "WebAssembly", "Emscripten", "Multithreading"],
  href: "https://github.com/kingMonkeh/ZERO",
  demo: "https://kingmonkehzero.vercel.app/",
  controls: [
    { keys: "WASD", action: "Move" },
    { keys: "IJKL", action: "Camera" },
    { keys: "M", action: "Toggle multithreading" },
    { keys: "O", action: "Toggle SIMD" },
    { keys: "P", action: "Switch shading style" },
    { keys: "+ / −", action: "Threads" },
    { keys: "[ / ]", action: "Tile size" },
    { keys: "N", action: "Next scene" },
  ],
};
