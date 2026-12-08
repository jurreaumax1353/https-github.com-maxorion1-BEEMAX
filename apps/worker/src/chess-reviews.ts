import { customer, readObject } from "./customer-auth";
import type { Env } from "./types";

// Explicitly saved research notes belong to the signed-in Marketplace customer.
export async function chessReviews(request: Request, env: Env): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (!path.startsWith("/api/chess/review")) return null;
  const account = await customer(request, env);
  if (!account) return Response.json({ error: "Sign in to save chess reviews" }, { status: 401 });
  if (path === "/api/chess/review" && request.method === "GET") {
    const row = await env.DB.prepare("SELECT revision,payload,updated_at FROM chess_reviews WHERE customer_id=?")
      .bind(account.id).first<{ revision: string; payload: string; updated_at: string }>();
    return Response.json(row ? { revision: row.revision, payload: JSON.parse(row.payload), updatedAt: row.updated_at } : { revision: null, payload: null });
  }
  if (request.method !== "POST" || !["/api/chess/review/save", "/api/chess/review/delete"].includes(path)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  // Leave headroom for D1's row limit, including keys and metadata.
  const body = await readObject(request, 1_500_000);
  const expected = body.revision;
  if (expected !== null && (typeof expected !== "string" || !/^[0-9a-f-]{36}$/.test(expected))) {
    return Response.json({ error: "Invalid review revision" }, { status: 400 });
  }
  if (path.endsWith("/delete")) {
    if (expected === null) return Response.json({ error: "Load the saved review first" }, { status: 409 });
    const result = await env.DB.prepare("DELETE FROM chess_reviews WHERE customer_id=? AND revision=?").bind(account.id, expected).run();
    return result.meta.changes ? Response.json({ deleted: true }) : Response.json({ error: "The saved review changed. Load it again." }, { status: 409 });
  }
  const payload = body.payload;
  if (!payload || typeof payload !== "object" || Array.isArray(payload) || (payload as Record<string, unknown>).format !== "max-chess-review-snapshot-v1") {
    return Response.json({ error: "Invalid review snapshot" }, { status: 400 });
  }
  const revision = crypto.randomUUID();
  const serialized = JSON.stringify(payload);
  const result = expected === null
    ? await env.DB.prepare("INSERT INTO chess_reviews(customer_id,revision,payload) VALUES(?,?,?) ON CONFLICT(customer_id) DO NOTHING").bind(account.id, revision, serialized).run()
    : await env.DB.prepare("UPDATE chess_reviews SET revision=?,payload=?,updated_at=CURRENT_TIMESTAMP WHERE customer_id=? AND revision=?").bind(revision, serialized, account.id, expected).run();
  return result.meta.changes ? Response.json({ revision }) : Response.json({ error: "A saved review already exists or changed. Load it before saving." }, { status: 409 });
}
