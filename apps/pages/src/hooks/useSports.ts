import { useApi } from "./useApi";

export type SportsGame = { id: string; leagueId: string; homeTeamId: string; awayTeamId: string; gameDate: string; season: number; weekNumber: number | null; status: string; homeScore: number | null; awayScore: number | null };
export type SportsTeam = { id: string; leagueId: string; name: string; city: string; abbreviation: string; conferenceName: string | null; divisionName: string | null };

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal, credentials: "same-origin", headers: { Accept: "application/json" } });
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(body.error ?? `Sports API request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}
export function useLiveGames() { return useApi((signal) => get<{ games: SportsGame[] }>("/api/sports/games", signal), 30_000); }
export function useTeams() { return useApi((signal) => get<{ teams: SportsTeam[] }>("/api/sports/teams", signal), 300_000); }
export function usePlayers(teamId?: string, leagueId?: string) {
  const query = new URLSearchParams(); if (teamId) query.set("teamId", teamId); if (leagueId) query.set("leagueId", leagueId);
  return useApi((signal) => get<{ players: Array<{ id: string; teamId: string; leagueId: string; fullName: string; position: string; jerseyNumber: number | null; status: string }> }>(`/api/sports/players${query.size ? `?${query}` : ""}`, signal));
}
export function useStandings(leagueId?: string, season?: number) {
  const query = new URLSearchParams(); if (leagueId) query.set("leagueId", leagueId); if (season) query.set("season", String(season));
  return useApi((signal) => get<{ standings: Array<{ id: string; leagueId: string; teamId: string; season: number; wins: number; losses: number; ties: number; winPct: number; divisionRank: number | null; conferenceRank: number | null }> }>(`/api/sports/standings${query.size ? `?${query}` : ""}`, signal));
}
export function useGamePrediction() { return useApi((signal) => get<{ predictions: unknown[] }>("/api/sports/predictions", signal), 60_000); }
export function useSimulation() { return useApi((signal) => get<{ simulations: unknown[] }>("/api/sports/simulations", signal), 60_000); }
export function useInjuryForecast() { return useApi((signal) => get<{ injuries: unknown[] }>("/api/sports/injuries", signal), 60_000); }
export function useSeasonForecast() { return useApi((signal) => get<{ standings: unknown[] }>("/api/sports/standings", signal), 300_000); }
export function useOracle() { return useApi((signal) => get<{ generatedAt: string; systemHealth: string }>("/api/sports/mission-control", signal), 30_000); }
export function useVision() { return useApi((signal) => get<{ games: SportsGame[] }>("/api/sports/games", signal)); }
