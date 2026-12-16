import { site } from "@/lib/site";

/**
 * Full-screen landing.
 *
 * The background image lives at `public/landing.jpg`. Drop YOUR OWN legally
 * sourced image there (e.g. a Kizumonogatari frame you have the right to use)
 * and it appears here automatically — no code change needed.
 *
 * A translucent black overlay sits on top so the image recedes and the text
 * stays readable. Tune the darkness with the `bg-black/NN` class on the
 * overlay div below (higher = darker).
 */
export function Landing() {
  return (
    <section
      id="top"
      className="relative flex h-dvh min-h-[600px] w-full items-center justify-center overflow-hidden"
    >
      {/* Placeholder shown until you add your own image (always present, sits underneath) */}
      <div
        className="absolute inset-0 bg-surface bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/1384649.jpg')" }}
        aria-hidden
      />
      {/* Your image — drop a file at public/landing.jpg and it covers the placeholder above */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/landing.jpeg')" }}
        aria-hidden
      />

      {/* Translucent black overlay (+ gradient toward the bottom for depth) */}
      <div className="absolute inset-0 bg-black/80" aria-hidden />
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-background"
        aria-hidden
      />

      {/* Hero text */}
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center animate-fade-up">
        <p className="mb-5 text-xs font-500 uppercase tracking-[0.35em] text-accent-soft">
          {site.role}
        </p>
        <h1 className="font-display text-5xl font-700 leading-[1.05] tracking-tight text-white sm:text-7xl">
          {site.name}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-zinc-200/90">
          {site.tagline}
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <a
            href="#projects"
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-500 text-white transition-colors hover:bg-accent-soft"
          >
            View Work
          </a>
          <a
            href="/blog"
            className="rounded-full border border-white/25 px-6 py-2.5 text-sm font-500 text-white transition-colors hover:border-white/60 hover:bg-white/5"
          >
            Read the Blog
          </a>
        </div>
      </div>

      {/* Scroll hint */}
      <div
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-white/50"
        aria-hidden
      >
        Scroll
      </div>
    </section>
  );
}
