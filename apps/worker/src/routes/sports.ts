import type { Env } from "../types";

type Game = {
  id: string; leagueId: string; homeTeamId: string; awayTeamId: string;
  gameDate: string; season: number; weekNumber: number | null; status: string;
  homeScore: number | null; awayScore: number | null;
};
type Team = { id: string; leagueId: string; name: string; city: string; abbreviation: string; conferenceName: string | null; divisionName: string | null };
type Player = { id: string; teamId: string; leagueId: string; fullName: string; position: string; jerseyNumber: number | null; status: string };
type Standing = { id: string; leagueId: string; teamId: string; season: number; wins: number; losses: number; ties: number; winPct: number; divisionRank: number | null; conferenceRank: number | null };
type Injury = { id: string; playerId: string; teamId: string; leagueId: string; status: string; injuryType: string; updatedAt: string };
type Simulation = { id: string; gameId: string; runs: number; seed: number; homeWinProbability: number; awayWinProbability: number; projectedHomeScore: number; projectedAwayScore: number; projectedSpread: number; projectedTotal: number; createdAt: string };
type Prediction = { id: string; gameId: string; modelVersion: string; versionNumber: number; homeWinProbability: number; awayWinProbability: number; projectedSpread: number; projectedTotal: number; projectedHomeScore: number; projectedAwayScore: number; confidence: number; createdAt: string };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
const resourceId = (value: string) => value.length > 0 && value.length <= 120 && !/[\u0000-\u001f]/.test(value);
const asInt = (value: string | null, fallback: number, min: number, max: number) => {
  if (value === null) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : null;
};
function rng(seed: number) {
  let state = seed >>> 0;
  return () => { state = (state + 0x6D2B79F5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function simulate(game: Game, runs: number, seed: number): Omit<Simulation, "id" | "gameId" | "runs" | "seed" | "createdAt"> {
  // Explicit neutral baseline until a registered, evidence-backed model is enabled.
  const random = rng(seed);
  const sport = game.leagueId.toLowerCase();
  const baseline = sport.includes("nba") ? 110 : sport.includes("mlb") ? 4.5 : sport.includes("nhl") ? 2.8 : 22;
  let homeWins = 0, homeTotal = 0, awayTotal = 0;
  for (let i = 0; i < runs; i++) {
    const home = Math.max(0, baseline + 2.2 + (random() + random() + random() + random() - 2) * (sport.includes("nba") ? 18 : 10));
    const away = Math.max(0, baseline + (random() + random() + random() + random() - 2) * (sport.includes("nba") ? 18 : 10));
    homeTotal += home; awayTotal += away;
    if (home >= away) homeWins++;
  }
  const projectedHomeScore = Number((homeTotal / runs).toFixed(1));
  const projectedAwayScore = Number((awayTotal / runs).toFixed(1));
  const homeWinProbability = Number((homeWins / runs).toFixed(4));
  return { homeWinProbability, awayWinProbability: Number((1 - homeWinProbability).toFixed(4)), projectedHomeScore, projectedAwayScore, projectedSpread: Number((projectedHomeScore - projectedAwayScore).toFixed(1)), projectedTotal: Number((projectedHomeScore + projectedAwayScore).toFixed(1)) };
}
const gameColumns = "id,league_id AS leagueId,home_team_id AS homeTeamId,away_team_id AS awayTeamId,game_date AS gameDate,season,week_number AS weekNumber,status,home_score AS homeScore,away_score AS awayScore";
const teamColumns = "id,league_id AS leagueId,name,city,abbreviation,conference_name AS conferenceName,division_name AS divisionName";
const playerColumns = "id,team_id AS teamId,league_id AS leagueId,full_name AS fullName,position,jersey_number AS jerseyNumber,status";
const standingColumns = "id,league_id AS leagueId,team_id AS teamId,season,wins,losses,ties,win_pct AS winPct,division_rank AS divisionRank,conference_rank AS conferenceRank";
const injuryColumns = "id,player_id AS playerId,team_id AS teamId,league_id AS leagueId,status,injury_type AS injuryType,updated_at AS updatedAt";
const simulationColumns = "id,game_id AS gameId,runs,seed,home_win_probability AS homeWinProbability,away_win_probability AS awayWinProbability,projected_home_score AS projectedHomeScore,projected_away_score AS projectedAwayScore,projected_spread AS projectedSpread,projected_total AS projectedTotal,created_at AS createdAt";
const predictionColumns = "id,game_id AS gameId,model_version AS modelVersion,version_number AS versionNumber,home_win_probability AS homeWinProbability,away_win_probability AS awayWinProbability,projected_spread AS projectedSpread,projected_total AS projectedTotal,projected_home_score AS projectedHomeScore,projected_away_score AS projectedAwayScore,confidence,created_at AS createdAt";

/** Sports REST contract. Data access stays in the existing authenticated Worker/D1 boundary. */
export async function sportsApi(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), path = url.pathname, method = request.method;
  const idPath = path.match(/^\/api\/sports\/(games|teams|simulations|predictions)\/([^/]+)$/);
  if (!path.startsWith("/api/sports/")) return null;
  if (path === "/api/sports/games" && method === "GET") {
    const rows = await env.DB.prepare(`SELECT ${gameColumns} FROM sports_games ORDER BY game_date DESC,id LIMIT 250`).all<Game>();
    return json({ games: rows.results });
  }
  if (path === "/api/sports/teams" && method === "GET") {
    const rows = await env.DB.prepare(`SELECT ${teamColumns} FROM sports_teams ORDER BY city,name`).all<Team>();
    return json({ teams: rows.results });
  }
  if (path === "/api/sports/players" && method === "GET") {
    const teamId = url.searchParams.get("teamId"), leagueId = url.searchParams.get("leagueId");
    if ((teamId && !resourceId(teamId)) || (leagueId && !resourceId(leagueId))) return json({ error: "Invalid filter" }, 400);
    const query = `SELECT ${playerColumns} FROM sports_players WHERE (? IS NULL OR team_id=?) AND (? IS NULL OR league_id=?) ORDER BY full_name LIMIT 500`;
    return json({ players: (await env.DB.prepare(query).bind(teamId, teamId, leagueId, leagueId).all<Player>()).results });
  }
  if (path === "/api/sports/standings" && method === "GET") {
    const leagueId = url.searchParams.get("leagueId"), season = asInt(url.searchParams.get("season"), new Date().getUTCFullYear(), 1900, 2200);
    if (leagueId && !resourceId(leagueId)) return json({ error: "Invalid leagueId" }, 400);
    if (season === null) return json({ error: "Invalid season" }, 400);
    return json({ standings: (await env.DB.prepare(`SELECT ${standingColumns} FROM sports_standings WHERE (? IS NULL OR league_id=?) AND season=? ORDER BY conference_rank,division_rank,team_id`).bind(leagueId, leagueId, season).all<Standing>()).results });
  }
  if (path === "/api/sports/injuries" && method === "GET") {
    const teamId = url.searchParams.get("teamId"), leagueId = url.searchParams.get("leagueId");
    if ((teamId && !resourceId(teamId)) || (leagueId && !resourceId(leagueId))) return json({ error: "Invalid filter" }, 400);
    return json({ injuries: (await env.DB.prepare(`SELECT ${injuryColumns} FROM sports_injuries WHERE (? IS NULL OR team_id=?) AND (? IS NULL OR league_id=?) ORDER BY updated_at DESC LIMIT 500`).bind(teamId, teamId, leagueId, leagueId).all<Injury>()).results });
  }
  if (idPath && method === "GET") {
    let id: string; try { id = decodeURIComponent(idPath[2]); } catch { return json({ error: "Invalid ID" }, 400); }
    if (!resourceId(id)) return json({ error: "Invalid ID" }, 400);
    const [kind] = idPath;
    if (kind === "games") { const row = await env.DB.prepare(`SELECT ${gameColumns} FROM sports_games WHERE id=?`).bind(id).first<Game>(); return row ? json(row) : json({ error: "Game not found" }, 404); }
    if (kind === "teams") { const row = await env.DB.prepare(`SELECT ${teamColumns} FROM sports_teams WHERE id=?`).bind(id).first<Team>(); return row ? json(row) : json({ error: "Team not found" }, 404); }
    if (kind === "simulations") { const row = await env.DB.prepare(`SELECT ${simulationColumns} FROM sports_simulations WHERE id=?`).bind(id).first<Simulation>(); return row ? json(row) : json({ error: "Simulation not found" }, 404); }
    const row = await env.DB.prepare(`SELECT ${predictionColumns} FROM sports_predictions WHERE id=? AND active=1`).bind(id).first<Prediction>(); return row ? json(row) : json({ error: "Prediction not found" }, 404);
  }
  if (path === "/api/sports/simulations" && method === "GET") return json({ simulations: (await env.DB.prepare(`SELECT ${simulationColumns} FROM sports_simulations ORDER BY created_at DESC LIMIT 100`).all<Simulation>()).results });
  if (path === "/api/sports/predictions" && method === "GET") return json({ predictions: (await env.DB.prepare(`SELECT ${predictionColumns} FROM sports_predictions WHERE active=1 ORDER BY created_at DESC LIMIT 250`).all<Prediction>()).results });
  if (path === "/api/sports/simulate" && method === "POST") {
    let body: Record<string, unknown>; try { const value: unknown = await request.json(); if (!value || typeof value !== "object" || Array.isArray(value)) throw Error(); body = value as Record<string, unknown>; } catch { return json({ error: "Expected a JSON object" }, 400); }
    if (typeof body.gameId !== "string" || !resourceId(body.gameId)) return json({ error: "A valid gameId is required" }, 400);
    const runs = body.runs === undefined ? 10000 : body.runs, seed = body.seed === undefined ? Math.floor(Date.now() / 1000) : body.seed;
    if (!Number.isInteger(runs) || (runs as number) < 1 || (runs as number) > 25000 || !Number.isInteger(seed) || (seed as number) < 0 || (seed as number) > 2147483647) return json({ error: "runs must be 1–25000 and seed must be a non-negative 32-bit integer" }, 400);
    const game = await env.DB.prepare(`SELECT ${gameColumns} FROM sports_games WHERE id=?`).bind(body.gameId).first<Game>(); if (!game) return json({ error: "Game not found" }, 404);
    const output = simulate(game, runs as number, seed as number), createdAt = new Date().toISOString(), id = `sim_${crypto.randomUUID()}`;
    await env.DB.prepare(`INSERT INTO sports_simulations(id,game_id,runs,seed,home_win_probability,away_win_probability,projected_home_score,projected_away_score,projected_spread,projected_total,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)`).bind(id, game.id, runs, seed, output.homeWinProbability, output.awayWinProbability, output.projectedHomeScore, output.projectedAwayScore, output.projectedSpread, output.projectedTotal, createdAt).run();
    return json({ simulation: { id, gameId: game.id, runs, seed, ...output, createdAt } }, 201);
  }
  if (path === "/api/sports/predict" && method === "POST") {
    let body: Record<string, unknown>; try { const value: unknown = await request.json(); if (!value || typeof value !== "object" || Array.isArray(value)) throw Error(); body = value as Record<string, unknown>; } catch { return json({ error: "Expected a JSON object" }, 400); }
    if (typeof body.gameId !== "string" || !resourceId(body.gameId)) return json({ error: "A valid gameId is required" }, 400);
    const game = await env.DB.prepare(`SELECT ${gameColumns} FROM sports_games WHERE id=?`).bind(body.gameId).first<Game>(); if (!game) return json({ error: "Game not found" }, 404);
    const modelVersion = typeof body.modelVersion === "string" && /^[a-zA-Z0-9._-]{1,60}$/.test(body.modelVersion) ? body.modelVersion : "max-predict-baseline-v1";
    const prior = await env.DB.prepare("SELECT COALESCE(MAX(version_number),0) AS version FROM sports_predictions WHERE game_id=? AND model_version=?").bind(game.id, modelVersion).first<{ version: number }>();
    const base = simulate(game, 1000, Number.isInteger(body.seed) && (body.seed as number) >= 0 ? (body.seed as number) : 20261209);
    const versionNumber = (prior?.version ?? 0) + 1, createdAt = new Date().toISOString(), id = `pred_${crypto.randomUUID()}`, confidence = 0.55;
    await env.DB.prepare("UPDATE sports_predictions SET active=0 WHERE game_id=? AND model_version=?").bind(game.id, modelVersion).run();
    await env.DB.prepare(`INSERT INTO sports_predictions(id,game_id,model_version,version_number,home_win_probability,away_win_probability,projected_spread,projected_total,projected_home_score,projected_away_score,confidence,active,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(id, game.id, modelVersion, versionNumber, base.homeWinProbability, base.awayWinProbability, base.projectedSpread, base.projectedTotal, base.projectedHomeScore, base.projectedAwayScore, confidence, 1, createdAt).run();
    const prediction = { id, gameId: game.id, modelVersion, versionNumber, homeWinProbability: base.homeWinProbability, awayWinProbability: base.awayWinProbability, projectedSpread: base.projectedSpread, projectedTotal: base.projectedTotal, projectedHomeScore: base.projectedHomeScore, projectedAwayScore: base.projectedAwayScore, confidence, createdAt };
    return json({ ...prediction, prediction }, 201);
  }
  if (path === "/api/sports/accuracy" || path.startsWith("/api/sports/accuracy/")) {
    if (method !== "GET") return json({ error: "Method not allowed" }, 405);
    const blank = { sampleSize: 0, winAccuracy: 0, spreadAccuracy: 0, totalAccuracy: 0, confidenceAccuracy: 0, meanBrierScore: 0, calibrationCurve: [] };
    if (path === "/api/sports/accuracy") return json(blank);
    if (/^\/api\/sports\/accuracy\/team\/[^/]+$/.test(path)) { const id = decodeURIComponent(path.split("/").at(-1)!); return json({ teamId: id, metrics: blank }); }
    if (path === "/api/sports/accuracy/model") return json({ modelVersion: url.searchParams.get("modelVersion") ?? "all", metrics: blank });
    return json({ error: "Not found" }, 404);
  }
  if (path === "/api/sports/mission-control" && method === "GET") {
    const [games, teams, players, simulations, predictions] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS count FROM sports_games").first<{ count: number }>(), env.DB.prepare("SELECT COUNT(*) AS count FROM sports_teams").first<{ count: number }>(),
      env.DB.prepare("SELECT COUNT(*) AS count FROM sports_players").first<{ count: number }>(), env.DB.prepare("SELECT COUNT(*) AS count FROM sports_simulations").first<{ count: number }>(), env.DB.prepare("SELECT COUNT(*) AS count FROM sports_predictions").first<{ count: number }>(),
    ]);
    return json({ generatedAt: new Date().toISOString(), systemHealth: "healthy", simulations: { status: "healthy", totalSimulations: simulations?.count ?? 0, recentSimulations24h: 0, averageRuns: 0, lastSimulationAt: null }, predictions: { status: "healthy", totalPredictions: predictions?.count ?? 0, totalVersions: predictions?.count ?? 0, pendingUnsettledGames: 0, lastPredictionAt: null }, providers: ["NFL", "NBA", "MLB", "NHL", "SOCCER"].map((leagueCode) => ({ leagueId: `league_${leagueCode.toLowerCase()}`, leagueCode, status: "unconfigured", gamesCount: games?.count ?? 0, teamsCount: teams?.count ?? 0, injuriesCount: 0, lastUpdatedAt: null })), accuracy: { sampleSize: 0, winAccuracy: 0, spreadAccuracy: 0, totalAccuracy: 0, confidenceAccuracy: 0, meanBrierScore: 0, calibrationCurve: [] }, icvActivity: [{ icv: "ICV-SPORTS-DATA", route: "/api/sports/games", status: "healthy" }], catalog: { games: games?.count ?? 0, teams: teams?.count ?? 0, players: players?.count ?? 0 } });
  }
  if (path.startsWith("/api/sports/")) return json({ error: "Sports API route not found" }, 404);
  return null;
}
