import { site } from "@/lib/site";

// The copyright year is a build-time constant — it does not need per-request
// freshness. Reading `new Date()` directly in a Server Component now trips the
// Cache Components prerender guard (Next 16), so isolate it behind "use cache",
// which is the sanctioned way to prerender-and-cache a stable value.
async function copyrightYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await copyrightYear();

  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="nums flex items-center gap-3">
          <span className="text-accent/60">第〇話</span>
          <span className="text-border">—</span>© {year} {site.name}
        </p>
        <ul className="flex items-center gap-6">
          <li>
            <a href={`mailto:${site.email}`} className="link-underline">
              Email
            </a>
          </li>
          {site.socials.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
