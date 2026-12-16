import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { SectionHeading } from "./section-heading";
import { PostRow } from "./post-row";

export function BlogPreview() {
  const posts = getAllPosts().slice(0, 3);

  return (
    <section id="blog" className="scroll-mt-20 border-t border-border/60">
      <div className="mx-auto max-w-5xl px-6 py-24 sm:py-28">
        <div className="flex items-end justify-between">
          <SectionHeading label="Writing" title="From the blog" />
          <Link
            href="/blog"
            className="mb-12 text-sm text-accent-soft transition-colors hover:text-white"
          >
            All posts →
          </Link>
        </div>
        {posts.length > 0 ? (
          <div>
            {posts.map((post) => (
              <PostRow key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <p className="text-muted">No posts yet. Add a .md file to content/posts/.</p>
        )}
      </div>
    </section>
  );
}
