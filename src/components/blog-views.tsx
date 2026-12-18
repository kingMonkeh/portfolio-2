"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

/**
 * Read-only view counts for the blog index.
 *
 * `BlogViewsProvider` fetches all the given slugs' counts in a SINGLE batch
 * request (GET /api/views?keys=...) and shares them via context. Each row
 * renders `<PostViewCount slug=... />`, which only displays — it never
 * increments (a post is only incremented when its own page is opened).
 *
 * On failure or while loading, counts render as nothing so the index is never
 * blocked or broken.
 */

type Counts = Record<string, number>;

const BlogViewsContext = createContext<Counts | null>(null);

export function BlogViewsProvider({
  slugs,
  children,
}: {
  slugs: string[];
  children: ReactNode;
}) {
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    if (slugs.length === 0) return;
    let active = true;

    const keys = slugs.map((s) => `post:${s}`).join(",");
    fetch(`/api/views?keys=${encodeURIComponent(keys)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`views batch ${res.status}`);
        return res.json() as Promise<{ counts: Counts }>;
      })
      .then((data) => {
        if (active) setCounts(data.counts ?? {});
      })
      .catch(() => {
        // Leave counts null; rows render nothing.
      });

    return () => {
      active = false;
    };
    // Join once; slugs identity is stable per render of the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugs.join(",")]);

  return (
    <BlogViewsContext.Provider value={counts}>
      {children}
    </BlogViewsContext.Provider>
  );
}

/** Displays a single post's read-only view count, or nothing until loaded. */
export function PostViewCount({ slug }: { slug: string }) {
  const counts = useContext(BlogViewsContext);
  const count = counts?.[`post:${slug}`];

  if (count === undefined) return null;

  return (
    <>
      <span className="text-muted/40" aria-hidden>
        ·
      </span>
      <span className="nums text-xs text-muted/70">
        {count.toLocaleString()} {count === 1 ? "view" : "views"}
      </span>
    </>
  );
}
