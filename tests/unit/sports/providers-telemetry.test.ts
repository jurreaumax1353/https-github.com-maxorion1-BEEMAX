import { describe, expect, it, vi } from "vitest";
import { sportsApi } from "../../../apps/worker/src/routes/sports.js";
import { NbaDataProvider } from "../../../services/sports-data/providers/nba.js";
import { NflDataProvider } from "../../../services/sports-data/providers/nfl.js";
import type { SportsDataBundle } from "../../../services/sports-data/types.js";
import { SAMPLE_NBA_SEED_PAYLOAD, SAMPLE_NFL_SEED_PAYLOAD } from "../../../services/sports-data/seed.js";

describe("NFL and NBA data providers", () => {
  it("normalizes NFL data and delegates one normalized bundle to the writer", async () => {
    const upsert = vi.fn(async (_bundle: SportsDataBundle) => ({ teamsUpserted: 2, gamesUpserted: 2, playersUpserted: 2, standingsUpserted: 2, injuriesUpserted: 1 }));
    const provider = new NflDataProvider({ upsert } as never);

    const result = await provider.ingest(SAMPLE_NFL_SEED_PAYLOAD);
    const bundle = upsert.mock.calls[0][0];

    expect(result.teamsUpserted).toBe(2);
    expect(bundle.league.id).toBe("league_nfl");
    expect(bundle.teams.map(({ id }) => id)).toEqual(["nfl_team_kc", "nfl_team_buf"]);
    expect(bundle.games[0].id).toBe("nfl_2026_w14_buf_kc");
    expect(bundle.players[0].id).toBe("nfl_player_mahomes_15");
    expect(bundle.injuries[0].id).toBe("nfl_injury_nfl_inj_2026_1");
    expect(upsert).toHaveBeenCalledTimes(1);
  });

  it("normalizes NBA data, including the default zero ties", async () => {
    const upsert = vi.fn(async (_bundle: SportsDataBundle) => ({ teamsUpserted: 2, gamesUpserted: 2, playersUpserted: 2, standingsUpserted: 2, injuriesUpserted: 1 }));
    const provider = new NbaDataProvider({ upsert } as never);

    await provider.ingest(SAMPLE_NBA_SEED_PAYLOAD);
    const bundle = upsert.mock.calls[0][0];

    expect(bundle.league.id).toBe("league_nba");
    expect(bundle.teams.map(({ id }) => id)).toEqual(["nba_team_bos", "nba_team_nyk"]);
    expect(bundle.games[0].id).toBe("nba_2026_1209_nyk_bos");
    expect(bundle.players[0].id).toBe("nba_player_tatum_0");
    expect(bundle.standings[0].ties).toBe(0);
    expect(bundle.games[1].status).toBe("final");
    expect(bundle.games[1].awayScore).toBe(118);
    expect(bundle.injuries[0].id).toBe("nba_injury_nba_inj_2026_1");
  });
});

describe("MAX-SPORTS mission-control Worker endpoint", () => {
  it("returns the current telemetry snapshot from the existing /api/sports route", async () => {
    const counts: Record<string, number> = {
      sports_games: 31,
      sports_teams: 62,
      sports_players: 4,
      sports_simulations: 25,
      sports_predictions: 12,
    };
    const db = {
      prepare(sql: string) {
        const table = Object.keys(counts).find((name) => sql.includes(`FROM ${name}`));
        const statement = {
          bind() { return statement; },
          async first() { return { count: table ? counts[table] : 0 }; },
          async all() { return { results: [] }; },
        };
        return statement;
      },
    };

    const response = await sportsApi(
      new Request("https://worker.test/api/sports/mission-control"),
      { DB: db } as never,
    );
    expect(response).not.toBeNull();
    expect(response?.status).toBe(200);
    const snapshot = await response!.json() as { systemHealth: string; generatedAt: string; simulations: { totalSimulations: number }; predictions: { totalPredictions: number }; catalog: { games: number; teams: number } };
    expect(snapshot.systemHealth).toBe("healthy");
    expect(Number.isNaN(Date.parse(snapshot.generatedAt))).toBe(false);
    expect(snapshot.simulations.totalSimulations).toBe(25);
    expect(snapshot.predictions.totalPredictions).toBe(12);
    expect(snapshot.catalog).toEqual({ games: 31, teams: 62, players: 4 });
  });
});
