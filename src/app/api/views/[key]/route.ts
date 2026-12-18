import {
  getViews,
  incrementViews,
  isValidCounterKey,
} from "@/lib/views";

/**
 * View-counter endpoint for a single page key.
 *
 *   GET  /api/views/<key>   -> { count }  (read only, never increments)
 *   POST /api/views/<key>   -> { count }  (atomically increments, returns new total)
 *
 * <key> is one of the allowlisted counter keys (see isValidCounterKey):
 * "landing", "projects", or "post:<slug>".
 *
 * Note: with Cache Components enabled we do NOT export `dynamic`/`revalidate`
 * (unsupported). These handlers read the dynamic `params` and talk to Redis,
 * so they run at request time and are never statically cached.
 */

function badKey(): Response {
  return Response.json({ error: "Invalid counter key" }, { status: 400 });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (!isValidCounterKey(key)) return badKey();

  try {
    const count = await getViews(key);
    return Response.json({ count });
  } catch (error) {
    console.error("views GET failed", error);
    return Response.json({ error: "Counter unavailable" }, { status: 500 });
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (!isValidCounterKey(key)) return badKey();

  try {
    const count = await incrementViews(key);
    return Response.json({ count });
  } catch (error) {
    console.error("views POST failed", error);
    return Response.json({ error: "Counter unavailable" }, { status: 500 });
  }
}
