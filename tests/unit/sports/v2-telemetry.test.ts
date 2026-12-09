import { describe, expect, it } from "vitest";
import {
  buildMissionControlV2Telemetry,
  DEFAULT_DRIFT_THRESHOLDS,
  evaluateCalibrationDrift,
} from "../../../services/sports-v2/telemetry.js";

interface MockAccuracyRow {
  game_id: string;
  model_version: string;
  predicted_home_win_prob: number;
  actual_home_score: number;
  actual_away_score: number;
  win_correct: number;
  brier_score: number;
  spread_clv?: number | null;
  total_clv?: number | null;
  prob_clv?: number | null;
  settled_at: string;
}

const baseColumns = [
  "id", "game_id", "model_version", "predicted_home_win_prob", "actual_home_score",
  "actual_away_score", "win_correct", "brier_score", "settled_at",
];

function createTelemetryD1Mock(options: { hasClvColumns: boolean; rows: MockAccuracyRow[] }) {
  const columns = [...baseColumns, ...(options.hasClvColumns ? ["spread_clv", "total_clv", "prob_clv"] : [])];
  const pragmaRows = columns.map((name) => ({ name }));
  return {
    prepare(sql: string) {
      return {
        async all<T>(): Promise<{ results: T[] }> {
          if (sql.includes("PRAGMA table_info(sports_accuracy)")) return { results: pragmaRows as T[] };
          if (sql.includes("FROM sports_accuracy")) {
            return { results: options.rows.map((row) => options.hasClvColumns
              ? { ...row, spread_clv: row.spread_clv ?? null, total_clv: row.total_clv ?? null, prob_clv: row.prob_clv ?? null }
              : row) as T[] };
          }
          return { results: [] };
        },
      };
    },
  } as unknown as D1Database;
}

const row = (overrides: Partial<MockAccuracyRow> = {}): MockAccuracyRow => ({
  game_id: "g1", model_version: "max-v2.0", predicted_home_win_prob: 0.8,
  actual_home_score: 28, actual_away_score: 20, win_correct: 1, brier_score: 0.04,
  spread_clv: 1.5, total_clv: 2, prob_clv: 0.05, settled_at: "2026-12-08T19:00:00Z", ...overrides,
});

describe("MAX-SPORTS v2 telemetry and calibration drift", () => {
  it("evaluates nominal, warning, and critical drift thresholds", () => {
    expect(evaluateCalibrationDrift({ settledCount: 4, avgBrierScore: 0.35, calibrationGap: 0.2, avgSpreadClv: -2 }).severity).toBe("nominal");
    expect(evaluateCalibrationDrift({ settledCount: 25, avgBrierScore: 0.18, calibrationGap: 0.03, avgSpreadClv: 0.8 })).toEqual({ severity: "nominal", reasons: [] });
    expect(evaluateCalibrationDrift({ settledCount: 20, avgBrierScore: DEFAULT_DRIFT_THRESHOLDS.warningBrier, calibrationGap: 0.04, avgSpreadClv: 0.2 }).severity).toBe("warning");
    const critical = evaluateCalibrationDrift({ settledCount: 30, avgBrierScore: DEFAULT_DRIFT_THRESHOLDS.criticalBrier, calibrationGap: DEFAULT_DRIFT_THRESHOLDS.criticalCalibrationGap, avgSpreadClv: -1.5 });
    expect(critical.severity).toBe("critical");
    expect(critical.reasons.some((reason) => reason.includes("Critical Brier score"))).toBe(true);
    expect(critical.reasons.some((reason) => reason.includes("Critical calibration gap"))).toBe(true);
  });

  it("computes log-loss, CLV means, and sorted model leaderboard with CLV columns", async () => {
    const telemetry = await buildMissionControlV2Telemetry(createTelemetryD1Mock({
      hasClvColumns: true,
      rows: [
        row(),
        row({ game_id: "g2", predicted_home_win_prob: 0.6, actual_home_score: 24, actual_away_score: 21, brier_score: 0.16, spread_clv: 0.5, total_clv: -1, prob_clv: 0.03, settled_at: "2026-12-08T18:00:00Z" }),
        row({ game_id: "g3", model_version: "max-v1.0", predicted_home_win_prob: 0.25, actual_home_score: 10, actual_away_score: 20, win_correct: 1, brier_score: 0.0625, spread_clv: -0.5, total_clv: null, prob_clv: null }),
      ],
    }));

    const expectedLoss = Number(((-Math.log(0.8) - Math.log(0.6)) / 2).toFixed(4));
    expect(telemetry.systemHealth).toBe("healthy");
    expect(telemetry.activeDriftAlerts).toBe(0);
    expect(telemetry.leaderboard.map(({ modelVersion }) => modelVersion)).toEqual(["max-v1.0", "max-v2.0"]);
    expect(telemetry.leaderboard.find(({ modelVersion }) => modelVersion === "max-v2.0")).toMatchObject({
      settledCount: 2,
      winRate: 1,
      avgBrierScore: 0.1,
      avgLogLoss: expectedLoss,
      avgSpreadClv: 1,
      avgTotalClv: 0.5,
      avgProbClv: 0.04,
      calibrationGap: 0.3,
      driftSeverity: "nominal",
    });
    const losingHome = await buildMissionControlV2Telemetry(createTelemetryD1Mock({
      hasClvColumns: true,
      rows: [row({ predicted_home_win_prob: 0.8, actual_home_score: 10, actual_away_score: 20 })],
    }));
    expect(losingHome.leaderboard[0].avgLogLoss).toBe(Number((-Math.log(1 - 0.8)).toFixed(4)));
    expect(telemetry.recentClvTrend).toHaveLength(3);
  });

  it("returns null CLV metrics for databases without the optional CLV columns", async () => {
    const telemetry = await buildMissionControlV2Telemetry(createTelemetryD1Mock({
      hasClvColumns: false,
      rows: [row({ game_id: "pre-migration", model_version: "max-v1.0", spread_clv: undefined, total_clv: undefined, prob_clv: undefined })],
    }));
    expect(telemetry.systemHealth).toBe("healthy");
    expect(telemetry.leaderboard[0]).toMatchObject({ avgSpreadClv: null, avgTotalClv: null, avgProbClv: null });
    expect(telemetry.recentClvTrend[0]).toMatchObject({ spreadClv: null, totalClv: null });
  });

  it("keeps empty and recent trend behavior stable", async () => {
    const empty = await buildMissionControlV2Telemetry(createTelemetryD1Mock({ hasClvColumns: false, rows: [] }));
    expect(empty).toMatchObject({ systemHealth: "healthy", activeDriftAlerts: 0, leaderboard: [], recentClvTrend: [] });
    const many = await buildMissionControlV2Telemetry(createTelemetryD1Mock({ hasClvColumns: true, rows: Array.from({ length: 25 }, (_, index) => row({ game_id: `g${index}` })) }));
    expect(many.recentClvTrend).toHaveLength(20);
  });
});
