import type { Metadata } from "next";
import { getAllPosts } from "@/lib/posts";
import { PostRow } from "@/components/post-row";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes, essays, and the occasional half-formed thought.",
};

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <>
      <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
      <header className="mb-12">
        <p className="mb-3 text-xs font-500 uppercase tracking-[0.42em] text-accent-soft">
          Writing
        </p>
        <h1 className="font-display text-4xl font-700 tracking-[-0.02em] text-foreground">
          Blog
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Notes, essays, and the occasional half-formed thought.
        </p>
      </header>

      {posts.length > 0 ? (
        <div>
          {posts.map((post, i) => (
            <PostRow
              key={post.slug}
              post={post}
              index={String(i + 1).padStart(2, "0")}
            />
          ))}
        </div>
      ) : (
        <p className="text-muted">
          No posts yet. Add a <code>.md</code> file to <code>content/posts/</code>.
        </p>
      )}
    </main>
      <Footer />
    </>
  );
}
