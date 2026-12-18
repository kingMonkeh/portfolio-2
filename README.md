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

## View counters

The landing page, the projects page, and each blog post show a live view count.
Counts are stored in **Upstash Redis** and incremented on every visit through a
small serverless API route (`src/app/api/views/...`). A reusable client
component (`src/components/view-counter.tsx`) displays the number; the blog index
shows each post's count read-only via a single batched request.

Nothing is tracked until you connect a Redis store — without the env vars below
the counters simply don't appear, and the rest of the site works normally.

### One-time setup (Vercel)

1. In your Vercel project, open **Storage → Create Database → Upstash for Redis**
   (the free tier is plenty). Vercel connects it to the project and injects the
   credentials automatically. Depending on the integration, they are named
   either:
   - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, **or**
   - `KV_REST_API_URL` + `KV_REST_API_TOKEN` (the older Vercel KV naming).

   The code accepts either pair, so no renaming is needed. (The other injected
   vars — `KV_REST_API_READ_ONLY_TOKEN`, `KV_URL`, `REDIS_URL` — are not used.)
2. For local development, pull those vars into `.env.local`:

   ```bash
   vercel env pull .env.local
   ```

   (Or copy the two values from the Upstash/Vercel dashboard into a `.env.local`
   file by hand.) `.env*` is already gitignored, so these secrets stay out of
   the repo.
3. Run `npm run dev` (or `npm.cmd run dev` on Windows PowerShell) and visit a
   page — the count appears and increments on each load.

### How counting works

- Every page load increments the count by one (no deduplication — refreshes and
  repeat visits all count), per your chosen behaviour.
- Counter keys are allowlisted (`landing`, `projects`, `post:<slug>`), so the
  public API can't be used to inflate arbitrary keys.
- Counts render client-side, so they won't show for visitors with JavaScript
  disabled — acceptable for a portfolio.
