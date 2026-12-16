import { about } from "@/lib/site";
import { SectionHeading } from "./section-heading";
import { SectionTransition } from "./section-transition";
import { Reveal } from "./reveal";

export function About() {
  return (
    <SectionTransition id="about">
      <section id="about" className="w-full border-t border-border/60">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:px-10">
          <SectionHeading index="01" label="About" title="A little about me" />
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-muted">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} as="p" delay={120 + i * 120}>
                {p}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SectionTransition>
  );
}
