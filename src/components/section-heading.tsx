export function SectionHeading({
  label,
  title,
}: {
  label: string;
  title: string;
}) {
  return (
    <div className="mb-12">
      <p className="mb-3 text-xs font-500 uppercase tracking-[0.35em] text-accent-soft">
        {label}
      </p>
      <h2 className="font-display text-3xl font-700 tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}
