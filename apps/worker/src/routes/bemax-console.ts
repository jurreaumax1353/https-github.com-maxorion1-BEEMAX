import type { Env } from "../types.js";
import { staffIdentity } from "../access.js";
import { ConversationRepository } from "../bemax/conversation/repository.js";
import { handleBemaxChat } from "./bemax-runtime.js";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Owner-scoped conversation endpoints used by the BEEMAX console. */
export async function bemaxConsoleApi(request: Request, env: Env): Promise<Response | null> {
  const { pathname } = new URL(request.url);
  if (pathname === "/api/bemax/chat") return handleBemaxChat(request, env);
  if (pathname === "/api/bemax/conversations") {
    const identity = await staffIdentity(request, env);
    if (!identity) return json({ error: "Staff sign-in required" }, 401);
    if (request.method === "GET") {
      const conversations = await new ConversationRepository(env.DB).list(identity.id);
      return json(conversations);
    }
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (identity.role === "Read Only") return json({ error: "Write access required" }, 403);
    let body: Record<string, unknown> = {};
    try {
      const parsed: unknown = await request.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return json({ error: "Expected a JSON object" }, 400);
      body = parsed as Record<string, unknown>;
    } catch { return json({ error: "Expected a valid JSON object" }, 400); }
    if (body.title !== undefined && (typeof body.title !== "string" || body.title.length > 160)) return json({ error: "Title must be 160 characters or fewer" }, 400);
    return json(await new ConversationRepository(env.DB).create({ ownerId: identity.id, title: typeof body.title === "string" ? body.title : undefined }), 201);
  }

  const messagesRoute = pathname.match(/^\/api\/bemax\/conversations\/([^/]+)\/messages$/);
  if (messagesRoute) {
    const identity = await staffIdentity(request, env);
    if (!identity) return json({ error: "Staff sign-in required" }, 401);
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    let conversationId: string;
    try { conversationId = decodeURIComponent(messagesRoute[1]!); } catch { return json({ error: "Invalid conversation ID" }, 400); }
    try {
      return json(await new ConversationRepository(env.DB).messages(conversationId, identity.id));
    } catch {
      return json({ error: "Conversation not found" }, 404);
    }
  }
  return null;
}
