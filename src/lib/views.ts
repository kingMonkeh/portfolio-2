import { Redis } from "@upstash/redis";

/**
 * View-counter storage, backed by Upstash Redis.
 *
 * Counts are stored one Redis key per page: `views:<counterKey>`, incremented
 * with the atomic INCR command (so concurrent visits never lose a count).
 *
 * Valid counter keys are restricted to a small allowlist so that the public
 * API route cannot be used to inflate arbitrary keys:
 *   - "landing"        the home page ("/")
 *   - "projects"       the projects page ("/projects")
 *   - "post:<slug>"    an individual blog post, where <slug> is a post filename
 *                      (lowercase letters, digits, hyphens, underscores)
 */

/** A post slug is derived from a filename; keep the charset strict. */
const SLUG_RE = /^[a-z0-9_-]+$/;

/** Returns true when `key` is an allowlisted counter key. */
export function isValidCounterKey(key: string): boolean {
  if (key === "landing" || key === "projects") return true;
  if (key.startsWith("post:")) {
    const slug = key.slice("post:".length);
    return slug.length > 0 && SLUG_RE.test(slug);
  }
  return false;
}

/** The Redis key namespace for a counter. */
function redisKey(counterKey: string): string {
  return `views:${counterKey}`;
}

let client: Redis | null = null;

/**
 * Lazily construct a singleton Redis client from the environment. Throws a
 * clear error if the Upstash credentials are missing so misconfiguration is
 * obvious in logs rather than surfacing as an opaque network failure.
 */
function getClient(): Redis {
  if (client) return client;

  // Vercel's Upstash integration may inject either the UPSTASH_REDIS_REST_*
  // names or the KV_REST_API_* names (the older Vercel KV naming). Accept both.
  const url =
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    throw new Error(
      "Upstash Redis is not configured. Set UPSTASH_REDIS_REST_URL and " +
        "UPSTASH_REDIS_REST_TOKEN (or the KV_REST_API_URL / KV_REST_API_TOKEN " +
        "names Vercel's integration injects). Locally, run `vercel env pull " +
        ".env.local`.",
    );
  }

  client = new Redis({ url, token });
  return client;
}

/** Current view count for a key, without incrementing. Unseen keys read as 0. */
export async function getViews(counterKey: string): Promise<number> {
  const value = await getClient().get<number>(redisKey(counterKey));
  return value ?? 0;
}

/** Atomically increment a key's view count and return the new total. */
export async function incrementViews(counterKey: string): Promise<number> {
  return getClient().incr(redisKey(counterKey));
}

/**
 * Batch-read several counters in one round-trip (used by the read-only blog
 * index). Returns a map of counterKey -> count; unseen keys read as 0. Invalid
 * keys are skipped.
 */
export async function getViewsBatch(
  counterKeys: string[],
): Promise<Record<string, number>> {
  const valid = counterKeys.filter(isValidCounterKey);
  if (valid.length === 0) return {};

  const values = await getClient().mget<(number | null)[]>(
    ...valid.map(redisKey),
  );

  const result: Record<string, number> = {};
  valid.forEach((key, i) => {
    result[key] = values[i] ?? 0;
  });
  return result;
}
