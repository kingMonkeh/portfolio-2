import { projects } from "@/lib/site";
import { SectionHeading } from "./section-heading";

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-20 border-t border-border/60">
      <div className="mx-auto max-w-5xl px-6 py-24 sm:py-28">
        <SectionHeading label="Work" title="Selected projects" />
        <div className="grid gap-5 sm:grid-cols-2">
          {projects.map((project) => {
            const card = (
              <article className="group flex h-full flex-col rounded-xl border border-border bg-surface/50 p-6 transition-colors hover:border-accent/60">
                <h3 className="font-display text-lg font-700 text-foreground transition-colors group-hover:text-accent-soft">
                  {project.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                  {project.description}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            );

            return project.href ? (
              <a
                key={project.title}
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                {card}
              </a>
            ) : (
              <div key={project.title}>{card}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
