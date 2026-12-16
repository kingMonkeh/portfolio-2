import { projects } from "@/lib/site";
import { SectionHeading } from "./section-heading";
import { SectionTransition } from "./section-transition";
import { Reveal } from "./reveal";

export function Projects() {
  return (
    <SectionTransition id="projects">
      <section id="projects" className="w-full border-t border-border/60">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:px-10">
          <SectionHeading index="02" label="Work" title="Selected projects" />
          <div
            className={`grid gap-5 ${
              projects.length > 1 ? "sm:grid-cols-2" : "max-w-2xl"
            }`}
          >
            {projects.map((project, i) => {
              const card = (
                <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface/50 p-6 transition-all duration-500 hover:border-accent/50 hover:bg-surface">
                  {/* top accent hairline that wipes in on hover */}
                  <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-x-100" />
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-lg font-700 text-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent-soft">
                      {project.title}
                    </h3>
                    <span className="nums text-xs text-muted/50 transition-colors group-hover:text-accent/70">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                    {project.description}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted transition-colors group-hover:border-border/80"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </article>
              );

              return (
                <Reveal key={project.title} delay={i * 110}>
                  {project.href ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full"
                    >
                      {card}
                    </a>
                  ) : (
                    card
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </SectionTransition>
  );
}
