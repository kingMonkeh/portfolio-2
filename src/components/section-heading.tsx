import { Reveal } from "./reveal";

/**
 * Section heading: a small amber kicker label over a large display title,
 * each revealing with its own stagger. An index numeral sits to the left as a
 * quiet structural mark.
 */
export function SectionHeading({
  label,
  title,
  index,
}: {
  label: string;
  title: string;
  /** Optional two-digit section index, e.g. "01". */
  index?: string;
}) {
  return (
    <div className="mb-12">
      <Reveal>
        <p className="nums mb-3 flex items-center gap-3 text-xs font-500 uppercase tracking-[0.42em] text-accent-soft">
          {index && (
            <span className="text-accent/60">
              {index}
              <span className="mx-2 text-border">/</span>
            </span>
          )}
          {label}
        </p>
      </Reveal>
      <Reveal delay={90}>
        <h2 className="font-display text-3xl font-700 tracking-[-0.02em] text-foreground sm:text-4xl">
          {title}
        </h2>
      </Reveal>
    </div>
  );
}
