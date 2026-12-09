import { describe, expect, it } from "vitest";
import { buildMissionControlV2Telemetry, evaluateCalibrationDrift } from "../../../services/sports-v2/telemetry.js";

const makeRow = (overrides: Partial<Record<string, unknown>> = {}) => ({
  game_id: "game_1", model_version: "model-v1", predicted_home_win_prob: 0.7,
  actual_home_score: 27, actual_away_score: 24, win_correct: 1, brier_score: 0.09,
  spread_clv: 1.5, total_clv: null, prob_clv: 0.04, settled_at: "2026-12-09T12:00:00.000Z", ...overrides,
});

function mockDb(rows: ReturnType<typeof makeRow>[]) {
  return { prepare() { return { async all() { return { results: rows }; } }; } } as unknown as D1Database;
}

describe("MAX-SPORTS v2 telemetry", () => {
  it("aggregates per-model metrics and nullable CLV values", async () => {
    const telemetry = await buildMissionControlV2Telemetry(mockDb([
      makeRow(), makeRow({ game_id: "game_2", predicted_home_win_prob: 0.4, actual_home_score: 20, actual_away_score: 24, win_correct: 1, brier_score: 0.16, spread_clv: null, total_clv: 2, prob_clv: null }),
      makeRow({ game_id: "game_3", model_version: "model-v2", predicted_home_win_prob: 0.5, brier_score: 0.25, spread_clv: -2 }),
    ]));
    expect(telemetry.leaderboard).toHaveLength(2);
    const first = telemetry.leaderboard.find((row) => row.modelVersion === "model-v1")!;
    expect(first.settledCount).toBe(2);
    expect(first.avgBrierScore).toBe(0.125);
    expect(first.avgSpreadClv).toBe(1.5);
    expect(first.avgTotalClv).toBe(2);
    expect(first.avgProbClv).toBe(0.04);
    expect(telemetry.recentClvTrend).toHaveLength(3);
    expect(telemetry.systemHealth).toBe("healthy");
  });

  it("flags warning and critical drift after the sample threshold", () => {
    expect(evaluateCalibrationDrift({ settledCount: 10, avgBrierScore: 0.24, calibrationGap: 0.02, avgSpreadClv: 0 }).severity).toBe("warning");
    expect(evaluateCalibrationDrift({ settledCount: 10, avgBrierScore: 0.28, calibrationGap: 0.12, avgSpreadClv: 0 }).severity).toBe("critical");
    expect(evaluateCalibrationDrift({ settledCount: 2, avgBrierScore: 0.4, calibrationGap: 0.3, avgSpreadClv: -2 }).severity).toBe("nominal");
  });

  it("handles empty telemetry and caps the trend at twenty records", async () => {
    const empty = await buildMissionControlV2Telemetry(mockDb([]));
    expect(empty).toMatchObject({ systemHealth: "healthy", activeDriftAlerts: 0, leaderboard: [], recentClvTrend: [] });
    const many = await buildMissionControlV2Telemetry(mockDb(Array.from({ length: 25 }, (_, index) => makeRow({ game_id: `game_${index}` }))));
    expect(many.recentClvTrend).toHaveLength(20);
  });
});
