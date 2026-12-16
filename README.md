# Portfolio

A minimal, moody, Monogatari-inspired personal site built with Next.js (App Router),
TypeScript, and Tailwind CSS. Full-screen darkened landing, an About section, a
Projects grid, and a Markdown-driven blog.

## Run it

```bash
npm run dev     # start the dev server at http://localhost:3000
npm run build   # production build
npm start       # serve the production build
```

> On Windows PowerShell, if npm is blocked by the execution policy, call `npm.cmd`.

## Make it yours

### 1. The landing image

The hero shows a placeholder until you add your own image.

- Drop a file at **`public/landing.jpg`**. It automatically covers the placeholder.
- Use an image you have the right to use (a frame from your own copy, a licensed
  wallpaper, official art you own, or your own artwork). This project does not ship
  any copyrighted stills.
- To make the overlay darker or lighter, edit the `bg-black/65` class in
  `src/components/landing.tsx` (higher number = darker).

### 2. Your details

Edit **`src/lib/site.ts`** — name, role, tagline, email, socials, the About
paragraphs, and the Projects list all live there.

### 3. Add a blog post

Create a Markdown file in **`content/posts/`**, e.g. `content/posts/my-post.md`:

```markdown
---
title: "My Post Title"
date: "2024-09-01"
excerpt: "A one-line summary shown in the list."
---

Your post body in **Markdown**. Code blocks, lists, quotes, and links all work.
```

The filename (without `.md`) becomes the URL: `/blog/my-post`. Posts are sorted
newest-first by `date`, and the three latest also appear on the home page.

## Project structure

```
content/posts/        Markdown blog posts (your content)
public/               Static assets — put landing.jpg here
src/app/              Routes: home, /blog, /blog/[slug], not-found
src/components/       Landing, About, Projects, blog preview, nav, footer
src/lib/site.ts       Your personal content (edit this)
src/lib/posts.ts      Reads and renders the Markdown posts
```

## Fonts

Headings and body use **Zen Kaku Gothic New** with **Inter** as a fallback, loaded
and self-hosted via `next/font` — no external requests at runtime.
