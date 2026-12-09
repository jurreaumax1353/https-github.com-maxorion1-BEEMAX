import { describe, expect, it } from "vitest";
import { SportsAccuracyService } from "../../../services/sports-accuracy/service.js";

interface MockGameRecord {
  id: string;
  home_team_id: string;
  away_team_id: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
}

interface MockPredictionVersionRow {
  prediction_id: string;
  version_id: string;
  model_version: string;
  home_win_prob: number;
  projected_spread: number;
  projected_total: number;
  confidence: number;
}

function createAccuracyD1Mock(options: { game: MockGameRecord | null; versions: MockPredictionVersionRow[] }) {
  const boundUpserts: unknown[][] = [];
  const db = {
    prepare(sql: string) {
      let params: unknown[] = [];
      const statement = {
        bind(...values: unknown[]) { params = values; return statement; },
        async first<T>(): Promise<T | null> {
          return sql.includes("FROM sports_games") ? (options.game as unknown as T) ?? null : null;
        },
        async all<T>(): Promise<{ results: T[] }> {
          return sql.includes("FROM sports_predictions p") ? { results: options.versions as unknown as T[] } : { results: [] };
        },
        async run() {
          if (sql.includes("INSERT INTO sports_accuracy")) boundUpserts.push(params);
          return { success: true };
        },
      };
      return statement;
    },
  };
  return { db: db as unknown as D1Database, boundUpserts };
}

const finalGame = (homeScore: number | null = 27, awayScore: number | null = 24, status = "final"): MockGameRecord => ({
  id: "nfl_game_kc_buf", home_team_id: "nfl_team_kc", away_team_id: "nfl_team_buf",
  home_score: homeScore, away_score: awayScore, status,
});

const prediction: MockPredictionVersionRow = {
  prediction_id: "pred_kc_buf", version_id: "pred_kc_buf_v1", model_version: "max-predict-v1.0",
  home_win_prob: 0.7, projected_spread: -3.5, projected_total: 49.5, confidence: 0.82,
};

describe("SportsAccuracyService.settleGame", () => {
  it("computes the score metrics and persists the record", async () => {
    const { db, boundUpserts } = createAccuracyD1Mock({ game: finalGame(), versions: [prediction] });
    const records = await new SportsAccuracyService(db).settleGame("nfl_game_kc_buf");

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      id: "acc_pred_kc_buf_v1", gameId: "nfl_game_kc_buf", winCorrect: true,
      spreadError: 0.5, spreadAccurate: true, totalError: 1.5, totalAccurate: true, brierScore: 0.09,
    });
    expect(boundUpserts).toHaveLength(1);
    expect(boundUpserts[0]?.[0]).toBe("acc_pred_kc_buf_v1");
    expect(boundUpserts[0]?.[2]).toBe("pred_kc_buf_v1");
    expect(boundUpserts[0]?.[13]).toBe(1);
    expect(boundUpserts[0]?.[15]).toBe(1);
    expect(boundUpserts[0]?.[17]).toBe(1);
    expect(boundUpserts[0]?.[18]).toBe(0.09);
  });

  it("marks spread and total outside their accuracy thresholds", async () => {
    const outOfRangePrediction = { ...prediction, projected_spread: -3.5, projected_total: 44 };
    const { db } = createAccuracyD1Mock({ game: finalGame(30, 20), versions: [outOfRangePrediction] });
    const [record] = await new SportsAccuracyService(db).settleGame("nfl_game_kc_buf");

    expect(record).toMatchObject({
      winCorrect: true, spreadError: 6.5, spreadAccurate: false,
      totalError: 6, totalAccurate: false, brierScore: 0.09,
    });
  });

  it.each([
    [null, 24, "final"],
    [27, null, "final"],
    [27, 24, "scheduled"],
  ] as const)("rejects invalid game state (scores: %s-%s, status: %s)", async (homeScore, awayScore, status) => {
    const { db, boundUpserts } = createAccuracyD1Mock({ game: finalGame(homeScore, awayScore, status), versions: [prediction] });
    await expect(new SportsAccuracyService(db).settleGame("nfl_game_kc_buf"))
      .rejects.toThrow("is not final with valid scores");
    expect(boundUpserts).toHaveLength(0);
  });

  it("returns an empty result without writes when the game has no prediction versions", async () => {
    const { db, boundUpserts } = createAccuracyD1Mock({ game: finalGame(), versions: [] });
    await expect(new SportsAccuracyService(db).settleGame("nfl_game_kc_buf")).resolves.toEqual([]);
    expect(boundUpserts).toHaveLength(0);
  });
});
