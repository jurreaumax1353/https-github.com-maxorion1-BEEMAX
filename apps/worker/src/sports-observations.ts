import { staffIdentity } from "./access";
import { readObject } from "./customer-auth";
import type { Env } from "./types";

interface ObservationInput {
  league: string;
  gameDate: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  sourceUrl: string;
}
interface Observation extends ObservationInput { id: string; recordedAt: string }

const columns = `id, league, game_date AS gameDate, home_team AS homeTeam, away_team AS awayTeam,
  home_score AS homeScore, away_score AS awayScore, source_url AS sourceUrl, recorded_at AS recordedAt`;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function parseInput(body: Record<string, unknown>): ObservationInput | null {
  const allowed = ["league", "gameDate", "homeTeam", "awayTeam", "homeScore", "awayScore", "sourceUrl"];
  if (Object.keys(body).some((key) => !allowed.includes(key))) return null;
  const { league, gameDate, homeTeam, awayTeam, homeScore, awayScore, sourceUrl } = body;
  if (typeof league !== "string" || !["NFL", "NBA", "MLB", "NHL", "SOCCER"].includes(league)) return null;
  if (typeof gameDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(gameDate)) return null;
  const date = new Date(`${gameDate}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== gameDate || date.getTime() > Date.now()) return null;
  if (typeof homeTeam !== "string" || typeof awayTeam !== "string" || !homeTeam.trim() || !awayTeam.trim() ||
      homeTeam.trim().length > 80 || awayTeam.trim().length > 80 || /[\u0000-\u001f\u007f]/.test(homeTeam + awayTeam) ||
      homeTeam.trim().toLowerCase() === awayTeam.trim().toLowerCase()) return null;
  if (typeof homeScore !== "number" || typeof awayScore !== "number" ||
      ![homeScore, awayScore].every((score) => Number.isInteger(score) && score >= 0 && score <= 999)) return null;
  if (typeof sourceUrl !== "string" || sourceUrl.length > 500) return null;
  let source: URL;
  try { source = new URL(sourceUrl); } catch { return null; }
  // Source references are never fetched. Do not store credentials or query strings.
  if (source.protocol !== "https:" || source.username || source.password || source.search || source.hash || source.href.length > 500) return null;
  return { league, gameDate, homeTeam: homeTeam.trim(), awayTeam: awayTeam.trim(), homeScore, awayScore, sourceUrl: source.href };
}

export async function sportsObservationsApi(request: Request, env: Env): Promise<Response | null> {
  if (new URL(request.url).pathname !== "/api/sports/observations") return null;
  if (!["GET", "POST"].includes(request.method)) return json({ error: "Method not allowed" }, 405);
  const identity = await staffIdentity(request, env);
  if (!identity) return json({ error: "Staff sign-in required" }, 401);
  if (request.method === "GET") {
    const result = await env.DB.prepare(`SELECT ${columns} FROM sports_observations WHERE owner_id=? ORDER BY game_date DESC,id DESC LIMIT 25`).bind(identity.id).all<Observation>();
    return json({ items: result.results });
  }
  if (identity.role !== "Governor") return json({ error: "Governor permission required" }, 403);
  const key = request.headers.get("Idempotency-Key") ?? "";
  if (!/^[!-~]{8,255}$/.test(key)) return json({ error: "A valid Idempotency-Key is required" }, 400);
  let raw: Record<string, unknown>;
  try { raw = await readObject(request, 4096); }
  catch (error) { return json({ error: error instanceof Error && error.message === "Request is too large" ? "Request is too large" : "Expected a JSON object" }, error instanceof Error && error.message === "Request is too large" ? 413 : 400); }
  const input = parseInput(raw);
  if (!input) return json({ error: "Invalid observation; enter a past or current game date, teams, final scores and a public HTTPS source URL without a query string" }, 400);
  const id = crypto.randomUUID();
  const recordedAt = new Date().toISOString();
  const inserted = await env.DB.prepare(`INSERT INTO sports_observations (id,owner_id,request_key,league,game_date,home_team,away_team,home_score,away_score,source_url,recorded_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(owner_id,request_key) DO NOTHING`)
    .bind(id, identity.id, key, input.league, input.gameDate, input.homeTeam, input.awayTeam, input.homeScore, input.awayScore, input.sourceUrl, recordedAt).run();
  const saved = await env.DB.prepare(`SELECT ${columns} FROM sports_observations WHERE owner_id=? AND request_key=?`).bind(identity.id, key).first<Observation>();
  if (!saved) throw new Error("Unable to store observation");
  if (Object.entries(input).some(([field, value]) => saved[field as keyof ObservationInput] !== value))
    return json({ error: "Idempotency key was already used for different data" }, 409);
  const replayed = inserted.meta.changes === 0;
  return json({ observation: saved, replayed }, replayed ? 200 : 201);
}
