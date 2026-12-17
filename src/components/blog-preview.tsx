import { getAllPosts } from "@/lib/posts";
import { SectionHeading } from "./section-heading";
import { SectionTransition } from "./section-transition";
import { PostRow } from "./post-row";
import { Reveal } from "./reveal";

export function BlogPreview() {
  const posts = getAllPosts();

  return (
    <SectionTransition id="blog" terminal>
      <section id="blog" className="w-full border-t border-border/60">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:px-10">
          <SectionHeading index="03" label="Writing" title="From the blog" />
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
