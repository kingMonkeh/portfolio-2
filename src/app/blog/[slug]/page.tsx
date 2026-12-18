import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, getPostSlugs, formatDate } from "@/lib/posts";
import { Footer } from "@/components/footer";
import { ViewCounter } from "@/components/view-counter";

// Pre-render every post at build time. With Cache Components enabled,
// generateStaticParams returns the full set of slugs.
export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
    },
  };
}

export default function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <main className="mx-auto w-full max-w-2xl px-6 pb-24 pt-32">
        <Link
          href="/blog"
          className="text-sm text-muted transition-colors hover:text-foreground"
        >
          ← Back to blog
        </Link>

        <Suspense fallback={<PostSkeleton />}>
          <PostArticle params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function PostArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mt-10">
      <header className="mb-10 border-b border-border/60 pb-8">
        <h1 className="font-display text-4xl font-700 leading-tight tracking-tight text-foreground">
          {post.title}
        </h1>
        <div className="mt-4 flex items-center gap-3 text-sm text-muted">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden>·</span>
          <span>{post.readingTime}</span>
          <span aria-hidden>·</span>
          <ViewCounter counterKey={`post:${slug}`} />
        </div>
      </header>

      <div
        className="prose"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />
    </article>
  );
}

function PostSkeleton() {
  return (
    <div className="mt-10 animate-pulse" aria-hidden>
      <div className="mb-10 border-b border-border/60 pb-8">
        <div className="h-10 w-3/4 rounded bg-border/60" />
        <div className="mt-4 h-4 w-40 rounded bg-border/60" />
      </div>
      <div className="space-y-4">
        <div className="h-4 w-full rounded bg-border/60" />
        <div className="h-4 w-11/12 rounded bg-border/60" />
        <div className="h-4 w-10/12 rounded bg-border/60" />
      </div>
    </div>
  );
}
