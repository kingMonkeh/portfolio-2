import Image from "next/image";
import { about, experience } from "@/lib/site";
import { SectionHeading } from "./section-heading";
import { SectionTransition } from "./section-transition";
import { Reveal } from "./reveal";

export function About() {
  return (
    <SectionTransition id="about">
      <section id="about" className="w-full">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:px-10">
          <SectionHeading index="01" label="About" title="A little about me" />
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-muted">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} as="p" delay={120 + i * 120}>
                {p}
              </Reveal>
            ))}
          </div>

          <div className="mt-12 max-w-2xl">
            <Reveal as="p" delay={240} className="text-sm uppercase tracking-widest text-muted">
              Previously
            </Reveal>
            <ul className="mt-5 space-y-4">
              {experience.map((job, i) => (
                <Reveal
                  key={job.company}
                  as="li"
                  delay={320 + i * 120}
                  className="flex items-center gap-4"
                >
                  <Image
                    src={job.logo}
                    alt={`${job.company} logo`}
                    width={40}
                    height={40}
                    className="h-10 w-auto shrink-0 rounded-md"
                  />
                  <span className="flex flex-col">
                    <span className="text-base text-foreground">
                      <span className="font-medium">{job.company}</span>{" "}
                      <span className="text-muted">· {job.role}</span>
                    </span>
                    <span className="text-sm text-muted">{job.dates}</span>
                  </span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </SectionTransition>
  );
}
