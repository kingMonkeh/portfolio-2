import { featuredProject as project } from "@/lib/site";
import { Reveal } from "./reveal";
import { ViewCounter } from "./view-counter";

export function Projects() {
  return (
      <section
        id="projects"
        className="flex min-h-dvh w-full flex-col"
      >
        <div className="mx-auto flex w-full max-w-5xl flex-col px-6 py-28 sm:px-10">
          {/* Merged header: kicker + ZERO title + tagline + source link. */}
          <Reveal>
            <p className="nums mb-2 flex items-center gap-3 text-xs font-500 uppercase tracking-[0.42em] text-accent-soft">
              <span className="text-accent/60">
                02<span className="mx-2 text-border">/</span>
              </span>
              Featured project
              <span className="ml-auto text-[10px] font-400 normal-case tracking-normal">
                <ViewCounter counterKey="projects" />
              </span>
            </p>
          </Reveal>
          <Reveal delay={80}>
            <div className="flex flex-wrap items-end gap-x-5 gap-y-1">
              <h2 className="font-display text-4xl font-700 leading-none tracking-[-0.03em] text-foreground sm:text-5xl">
                {project.title}
              </h2>
              <p className="mb-0.5 text-base text-muted">{project.tagline}</p>
              {project.href ? (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline mb-1 ml-auto text-sm text-accent-soft"
                >
                  View source ↗
                </a>
              ) : null}
            </div>
          </Reveal>

          {/* Concise description + controls share one row to save vertical
              space above the demo. */}
          <Reveal delay={120} as="p" className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            {project.description}
          </Reveal>

          {project.controls ? (
            <Reveal delay={140}>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
                <span className="font-mono uppercase tracking-wider text-muted/50">
                  Controls
                </span>
                {project.controls.map((c) => (
                  <span key={c.keys} className="flex items-center gap-1.5">
                    <kbd className="nums rounded border border-border bg-surface/60 px-1.5 py-0.5 font-mono text-[11px] text-accent-soft">
                      {c.keys}
                    </kbd>
                    <span>{c.action}</span>
                  </span>
                ))}
              </div>
            </Reveal>
          ) : null}

          {/* The interactive demo gets a generous, responsive fixed height so
              it reads well on a normally scrolling page. */}
          {project.demo ? (
            <Reveal delay={160} className="mt-6">
              <figure className="group flex h-[72vh] min-h-[520px] flex-col overflow-hidden rounded-xl border border-border bg-black shadow-[0_30px_80px_-40px_rgba(226,112,58,0.35)] transition-colors duration-500 hover:border-accent/40">
                <figcaption className="flex items-center justify-between gap-3 border-b border-border/60 bg-surface/80 px-4 py-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-flash-red/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-accent/60" />
                    <span className="h-2.5 w-2.5 rounded-full bg-muted/30" />
                    <span className="nums ml-2 font-mono text-xs text-muted/70">
                      ZERO.wasm — live
                    </span>
                  </div>
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-muted/70 transition-colors hover:text-accent-soft"
                  >
                    fullscreen ↗
                  </a>
                </figcaption>
                <iframe
                  src={project.demo}
                  title={`${project.title} live demo`}
                  loading="lazy"
                  className="min-h-0 w-full flex-1 bg-black"
                  allow="cross-origin-isolated; fullscreen; autoplay; pointer-lock; gamepad"
                />
              </figure>
            </Reveal>
          ) : null}
        </div>
      </section>
  );
}
