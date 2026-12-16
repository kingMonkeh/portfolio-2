import Link from "next/link";
import { formatDate, type PostMeta } from "@/lib/posts";

export function PostRow({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block border-b border-border/60 py-6 transition-colors first:border-t"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="font-display text-xl font-500 text-foreground transition-colors group-hover:text-accent-soft">
          {post.title}
        </h3>
        <time
          dateTime={post.date}
          className="shrink-0 text-sm text-muted sm:ml-6"
        >
          {formatDate(post.date)}
        </time>
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        {post.excerpt}
      </p>
      <span className="mt-2 inline-block text-xs text-muted/70">
        {post.readingTime}
      </span>
    </Link>
  );
}
