import Image from "next/image";
import { about, experience, games } from "@/lib/site";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";

export function About() {
  return (
      <section id="about" className="w-full">
        <div className="mx-auto max-w-5xl px-6 py-32 sm:px-10">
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

          <div className="mt-16">
            <Reveal as="p" delay={240} className="text-sm uppercase tracking-widest text-muted">
              Favorite games
            </Reveal>
            <ul className="mt-5 max-w-md space-y-3">
              {games.map((game, i) => (
                <Reveal key={game.title} as="li" delay={320 + i * 100}>
                  <div className="group relative h-[84px] w-[82%] overflow-hidden rounded-xl border border-border opacity-80 transition-all duration-300 ease-[var(--ease-out-soft)] hover:w-full hover:border-accent/50 hover:opacity-100">
                    <Image
                      src={game.cover}
                      alt={`${game.title} cover`}
                      fill
                      sizes="(max-width: 448px) 100vw, 448px"
                      className="object-cover transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-105"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="absolute bottom-0 left-0 p-3 text-base font-medium text-foreground sm:p-4 sm:text-lg">
                      {game.title}
                    </span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>
  );
}
