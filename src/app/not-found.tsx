import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-32 text-center">
      <p className="mb-4 text-xs font-500 uppercase tracking-[0.35em] text-accent-soft">
        404
      </p>
      <h1 className="font-display text-4xl font-700 tracking-tight text-foreground">
        Nothing here
      </h1>
      <p className="mt-4 max-w-sm text-muted">
        The page you were looking for has slipped into the dark.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full border border-white/25 px-6 py-2.5 text-sm font-500 text-foreground transition-colors hover:border-white/60 hover:bg-white/5"
      >
        Back home
      </Link>
    </main>
  );
}
