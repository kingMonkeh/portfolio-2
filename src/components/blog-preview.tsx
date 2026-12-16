import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { SectionHeading } from "./section-heading";
import { SectionTransition } from "./section-transition";
import { PostRow } from "./post-row";
import { Reveal } from "./reveal";

export function BlogPreview() {
  const posts = getAllPosts().slice(0, 3);

  return (
    <SectionTransition id="blog" terminal>
      <section id="blog" className="w-full border-t border-border/60">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:px-10">
          <div className="flex items-end justify-between">
            <SectionHeading index="03" label="Writing" title="From the blog" />
            <Reveal delay={90}>
              <Link
                href="/blog"
                className="link-underline mb-12 inline-block text-sm text-accent-soft"
              >
                All posts →
              </Link>
            </Reveal>
          </div>
          {posts.length > 0 ? (
            <div>
              {posts.map((post, i) => (
                <Reveal key={post.slug} delay={i * 100}>
                  <PostRow post={post} index={String(i + 1).padStart(2, "0")} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-muted">
              No posts yet. Add a .md file to content/posts/.
            </p>
          )}
        </div>
      </section>
    </SectionTransition>
  );
}
