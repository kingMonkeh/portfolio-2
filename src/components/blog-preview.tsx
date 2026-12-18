import { getAllPosts } from "@/lib/posts";
import { SectionHeading } from "./section-heading";
import { PostRow } from "./post-row";
import { Reveal } from "./reveal";
import { BlogViewsProvider } from "./blog-views";

/** The blog index: the full post list, rendered as the /blog page body. */
export function BlogList() {
  const posts = getAllPosts();

  return (
    <section id="blog" className="w-full flex-1">
      <div className="mx-auto max-w-5xl px-6 py-32 sm:px-10">
        <SectionHeading index="03" label="Writing" title="From the blog" />
        {posts.length > 0 ? (
          <BlogViewsProvider slugs={posts.map((p) => p.slug)}>
            <div>
              {posts.map((post, i) => (
                <Reveal key={post.slug} delay={i * 100}>
                  <PostRow post={post} index={String(i + 1).padStart(2, "0")} />
                </Reveal>
              ))}
            </div>
          </BlogViewsProvider>
        ) : (
          <p className="text-muted">
            No posts yet. Add a .md file to content/posts/.
          </p>
        )}
      </div>
    </section>
  );
}
