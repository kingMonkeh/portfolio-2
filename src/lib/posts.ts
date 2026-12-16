import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkRehype from "remark-rehype";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export type PostMeta = {
  slug: string;
  title: string;
  date: string; // ISO string, e.g. "2024-05-01"
  excerpt: string;
  readingTime: string;
};

export type Post = PostMeta & {
  contentHtml: string;
};

function rawFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md"));
}

function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function parseFile(filename: string): { meta: PostMeta; body: string } {
  const slug = filename.replace(/\.md$/, "");
  const fullPath = path.join(POSTS_DIR, filename);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  return {
    meta: {
      slug,
      title: data.title ?? slug,
      date: data.date ? new Date(data.date).toISOString().slice(0, 10) : "",
      excerpt: data.excerpt ?? content.slice(0, 160).trim(),
      readingTime: estimateReadingTime(content),
    },
    body: content,
  };
}

/** All posts, newest first. Metadata only. */
export function getAllPosts(): PostMeta[] {
  return rawFiles()
    .map((f) => parseFile(f).meta)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostSlugs(): string[] {
  return rawFiles().map((f) => f.replace(/\.md$/, ""));
}

/** One post with rendered HTML, or null if the slug does not exist. */
export async function getPostBySlug(slug: string): Promise<Post | null> {
  const filename = `${slug}.md`;
  if (!rawFiles().includes(filename)) return null;

  const { meta, body } = parseFile(filename);
  const processed = await remark()
    .use(remarkRehype)
    .use(rehypeHighlight)
    .use(rehypeStringify)
    .process(body);

  return { ...meta, contentHtml: processed.toString() };
}

/** Human-readable date, e.g. "May 1, 2024". */
export function formatDate(iso: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
