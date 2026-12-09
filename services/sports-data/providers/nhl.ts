import { SportsDataWriteRepository } from "../repository.js";
import type { SportsDataBundle } from "../types.js";

export interface RawNhlFeed {
  season: string;
  teams: Array<{ id: string; name: string; abbreviation: string; conference?: string; division?: string }>;
  games: Array<{
    id: string;
    homeTeamId: string;
    awayTeamId: string;
    scheduledAt: string;
    status: string;
    homeGoals?: number | null;
    awayGoals?: number | null;
    homeGoalieId?: string | null;
    awayGoalieId?: string | null;
    rinkFactor?: number;
  }>;
}

export interface NhlTeam {
  id: string;
  sport: "NHL";
  name: string;
  abbreviation: string;
  conference: string | null;
  division: string | null;
}

export interface NhlGame {
  id: string;
  sport: "NHL";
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

export interface NhlIngestResult {
  sport: "NHL";
  teams: NhlTeam[];
  games: NhlGame[];
}

const teamId = (id: string) => id.startsWith("nhl_team_") ? id : `nhl_team_${id}`;
const gameId = (id: string) => id.startsWith("nhl_game_") ? id : `nhl_game_${id}`;
const playerId = (id: string) => id.startsWith("nhl_player_") ? id : `nhl_player_${id}`;
const normalizeStatus = (status: string) => status.trim().toLowerCase().replace(/[\s-]+/g, "_");

export class NhlDataProvider {
  constructor(private readonly writer: SportsDataWriteRepository) {}

  async ingest(payload: RawNhlFeed): Promise<NhlIngestResult> {
    if (!/^\d{4}-\d{2}$/.test(payload.season)) throw new Error("Invalid NHL season");
    const seasonYear = Number(payload.season.slice(0, 4));
    const teamIds = new Set<string>();
    const teams = payload.teams.map((team): NhlTeam => {
      if (!team.id?.trim() || !team.name?.trim() || !team.abbreviation?.trim()) throw new Error("Invalid NHL team");
      const id = teamId(team.id.trim());
      if (teamIds.has(id)) throw new Error("Duplicate NHL team");
      teamIds.add(id);
      return { id, sport: "NHL", name: team.name.trim(), abbreviation: team.abbreviation.trim().toUpperCase(), conference: team.conference?.trim() || null, division: team.division?.trim() || null };
    });
    const players = new Map<string, { id: string; teamId: string; fullName: string }>();
    const games = payload.games.map((game): NhlGame => {
      const homeTeamId = teamId(game.homeTeamId);
      const awayTeamId = teamId(game.awayTeamId);
      if (!teamIds.has(homeTeamId) || !teamIds.has(awayTeamId) || homeTeamId === awayTeamId) throw new Error("NHL game references an unknown or duplicate team");
      const scheduledAt = new Date(game.scheduledAt);
      if (!Number.isFinite(scheduledAt.getTime())) throw new Error("Invalid NHL scheduledAt timestamp");
      for (const [starter, team] of [[game.homeGoalieId, homeTeamId], [game.awayGoalieId, awayTeamId]] as const) {
        if (starter) {
          const id = playerId(starter);
          players.set(id, { id, teamId: team, fullName: starter.replace(/^nhl_player_/, "") });
        }
      }
      for (const score of [game.homeGoals, game.awayGoals]) {
        if (score !== undefined && score !== null && (!Number.isInteger(score) || score < 0)) throw new Error("Invalid NHL score");
      }
      const factor = game.rinkFactor ?? 1;
      if (!Number.isFinite(factor) || factor <= 0) throw new Error("Invalid NHL rinkFactor");
      return {
        id: gameId(game.id), sport: "NHL", season: payload.season, homeTeamId, awayTeamId,
        scheduledAt: scheduledAt.toISOString(), status: normalizeStatus(game.status),
        homeScore: game.homeGoals ?? null, awayScore: game.awayGoals ?? null,
        homeStarterId: game.homeGoalieId ? playerId(game.homeGoalieId) : null,
        awayStarterId: game.awayGoalieId ? playerId(game.awayGoalieId) : null,
        ballparkOrArenaFactor: factor,
      };
    });

    const bundle = {
      league: { id: "league_nhl", code: "NHL", name: "National Hockey League", sport: "hockey" },
      teams: teams.map((team) => ({ id: team.id, leagueId: "league_nhl", name: team.name, city: team.name, abbreviation: team.abbreviation, conferenceName: team.conference, divisionName: team.division })),
      games: games.map((game) => ({ id: game.id, leagueId: "league_nhl", homeTeamId: game.homeTeamId, awayTeamId: game.awayTeamId, gameDate: game.scheduledAt, season: seasonYear, weekNumber: null, status: game.status, homeScore: game.homeScore, awayScore: game.awayScore })),
      players: [...players.values()].map((player) => ({ id: player.id, teamId: player.teamId, leagueId: "league_nhl", fullName: player.fullName, position: "G", jerseyNumber: null, status: "starter" })),
      standings: [], injuries: [],
    } as unknown as SportsDataBundle;
    await this.writer.upsert(bundle);
    return { sport: "NHL", teams, games };
  }
}
