import { getViewsBatch } from "@/lib/views";
import type { NextRequest } from "next/server";

/**
 * Batch read-only view counts, used by the blog index so it can show each
 * post's count in a single request instead of one request per row.
 *
 *   GET /api/views?keys=post:a,post:b,landing  -> { counts: { "post:a": 12, ... } }
 *
 * Only ever reads; never increments. Invalid keys in the list are ignored.
 * Reading `request.nextUrl.searchParams` makes this run at request time, so no
 * `dynamic` export is needed (and it is unsupported under Cache Components).
 */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("keys") ?? "";
  const keys = raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  if (keys.length === 0) {
    return Response.json({ counts: {} });
  }

  try {
    const counts = await getViewsBatch(keys);
    return Response.json({ counts });
  } catch (error) {
    console.error("views batch GET failed", error);
    return Response.json({ error: "Counter unavailable" }, { status: 500 });
  }
}
