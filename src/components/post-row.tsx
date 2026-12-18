import Link from "next/link";
import { formatDate, type PostMeta } from "@/lib/posts";
import { PostViewCount } from "./blog-views";

export function PostRow({
  post,
  index,
}: {
  post: PostMeta;
  index?: string;
}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group relative block border-b border-border/60 py-6 first:border-t"
    >
      {/* leading accent rule that grows on hover */}
      <span className="absolute left-0 top-0 h-px w-full origin-left scale-x-0 bg-accent/70 transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-x-100" />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="flex items-baseline gap-4 font-display text-xl font-500 text-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent-soft">
          {index && (
            <span className="nums text-xs font-400 text-muted/50 transition-colors group-hover:text-accent/70">
              {index}
            </span>
          )}
          {post.title}
        </h3>
        <time
          dateTime={post.date}
          className="nums shrink-0 text-sm text-muted sm:ml-6"
        >
          {formatDate(post.date)}
        </time>
      </div>
      <p className="mt-2 max-w-2xl pl-0 text-sm leading-relaxed text-muted sm:pl-10">
        {post.excerpt}
      </p>
      <span className="nums mt-2 inline-flex items-center gap-2 text-xs text-muted/70 sm:ml-10">
        {post.readingTime}
        <PostViewCount slug={post.slug} />
      </span>
    </Link>
  );
}
