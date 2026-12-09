import { SportsDataWriteRepository } from "../repository.js";
import type { SportsDataBundle } from "../types.js";

export interface RawMlbFeed {
  season: string | number;
  teams: Array<{ id: string; name: string; abbreviation: string; league?: string; division?: string }>;
  games: Array<{
    id: string;
    homeTeamId: string;
    awayTeamId: string;
    scheduledAt: string;
    status: string;
    homeRuns?: number | null;
    awayRuns?: number | null;
    homePitcherId?: string | null;
    awayPitcherId?: string | null;
    parkFactor?: number;
  }>;
}

export interface MlbTeam {
  id: string;
  sport: "MLB";
  name: string;
  abbreviation: string;
  conference: string | null;
  division: string | null;
}

export interface MlbGame {
  id: string;
  sport: "MLB";
  season: string;
  homeTeamId: string;
  awayTeamId: string;
  scheduledAt: string;
  status: string;
  homeScore: number | null;
  awayScore: number | null;
  homeStarterId: string | null;
  awayStarterId: string | null;
  ballparkOrArenaFactor: number;
}

export interface MlbIngestResult {
  sport: "MLB";
  teams: MlbTeam[];
  games: MlbGame[];
}

const teamId = (id: string) => id.startsWith("mlb_team_") ? id : `mlb_team_${id}`;
const gameId = (id: string) => id.startsWith("mlb_game_") ? id : `mlb_game_${id}`;
const playerId = (id: string) => id.startsWith("mlb_player_") ? id : `mlb_player_${id}`;
const normalizeStatus = (status: string) => status.trim().toLowerCase().replace(/[\s-]+/g, "_");

export class MlbDataProvider {
  constructor(private readonly writer: SportsDataWriteRepository) {}

  async ingest(payload: RawMlbFeed): Promise<MlbIngestResult> {
    const season = String(payload.season);
    const seasonYear = Number.parseInt(season, 10);
    if (!Number.isInteger(seasonYear) || seasonYear < 1900 || seasonYear > 2200) throw new Error("Invalid MLB season");
    const teamIds = new Set<string>();
    const teams = payload.teams.map((team): MlbTeam => {
      if (!team.id?.trim() || !team.name?.trim() || !team.abbreviation?.trim()) throw new Error("Invalid MLB team");
      const id = teamId(team.id.trim());
      if (teamIds.has(id)) throw new Error("Duplicate MLB team");
      teamIds.add(id);
      return { id, sport: "MLB", name: team.name.trim(), abbreviation: team.abbreviation.trim().toUpperCase(), conference: team.league?.trim() || null, division: team.division?.trim() || null };
    });
    const players = new Map<string, { id: string; teamId: string; position: string; fullName: string }>();
    const games = payload.games.map((game): MlbGame => {
      const homeTeamId = teamId(game.homeTeamId);
      const awayTeamId = teamId(game.awayTeamId);
      if (!teamIds.has(homeTeamId) || !teamIds.has(awayTeamId) || homeTeamId === awayTeamId) throw new Error("MLB game references an unknown or duplicate team");
      const scheduledAt = new Date(game.scheduledAt);
      if (!Number.isFinite(scheduledAt.getTime())) throw new Error("Invalid MLB scheduledAt timestamp");
      for (const [starter, team, position] of [[game.homePitcherId, homeTeamId, "P"], [game.awayPitcherId, awayTeamId, "P"]] as const) {
        if (starter) {
          const id = playerId(starter);
          players.set(id, { id, teamId: team, position, fullName: starter.replace(/^mlb_player_/, "") });
        }
      }
      for (const score of [game.homeRuns, game.awayRuns]) {
        if (score !== undefined && score !== null && (!Number.isInteger(score) || score < 0)) throw new Error("Invalid MLB score");
      }
      const factor = game.parkFactor ?? 1;
      if (!Number.isFinite(factor) || factor <= 0) throw new Error("Invalid MLB parkFactor");
      return {
        id: gameId(game.id), sport: "MLB", season, homeTeamId, awayTeamId,
        scheduledAt: scheduledAt.toISOString(), status: normalizeStatus(game.status),
        homeScore: game.homeRuns ?? null, awayScore: game.awayRuns ?? null,
        homeStarterId: game.homePitcherId ? playerId(game.homePitcherId) : null,
        awayStarterId: game.awayPitcherId ? playerId(game.awayPitcherId) : null,
        ballparkOrArenaFactor: factor,
      };
    });

    const bundle = {
      league: { id: "league_mlb", code: "MLB", name: "Major League Baseball", sport: "baseball" },
      teams: teams.map((team) => ({ id: team.id, leagueId: "league_mlb", name: team.name, city: team.name, abbreviation: team.abbreviation, conferenceName: team.conference, divisionName: team.division })),
      games: games.map((game) => ({ id: game.id, leagueId: "league_mlb", homeTeamId: game.homeTeamId, awayTeamId: game.awayTeamId, gameDate: game.scheduledAt, season: seasonYear, weekNumber: null, status: game.status, homeScore: game.homeScore, awayScore: game.awayScore })),
      players: [...players.values()].map((player) => ({ id: player.id, teamId: player.teamId, leagueId: "league_mlb", fullName: player.fullName, position: player.position, jerseyNumber: null, status: "starter" })),
      standings: [], injuries: [],
    } as unknown as SportsDataBundle;
    await this.writer.upsert(bundle);
    return { sport: "MLB", teams, games };
  }
}
