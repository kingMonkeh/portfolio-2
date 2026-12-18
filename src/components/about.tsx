import Image from "next/image";
import { about, experience, games } from "@/lib/site";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { LanternField } from "./lantern-field";

export function About() {
  return (
      <section id="about" className="relative w-full overflow-hidden">
        {/* Cursor-reactive floating-lantern drift, behind the content. */}
        <LanternField />
        <div className="relative z-10 mx-auto max-w-5xl px-6 py-32 sm:px-10">
          <SectionHeading index="01" label="About" title="A bit about me" />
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

          <div className="mt-16">
            <Reveal as="p" delay={240} className="text-sm uppercase tracking-widest text-muted">
              Favorite games
            </Reveal>
            <ul className="mt-5 grid grid-cols-5 gap-3 sm:gap-4">
              {games.map((game, i) => (
                <Reveal key={game.title} as="li" delay={320 + i * 100}>
                  <div className="group relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-border opacity-90 shadow-md transition-all duration-300 ease-[var(--ease-out-soft)] hover:z-10 hover:scale-110 hover:opacity-100 hover:shadow-xl">
                    <Image
                      src={game.cover}
                      alt={game.title}
                      fill
                      sizes="(max-width: 640px) 20vw, 180px"
                      className="object-cover"
                    />
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>
  );
}
