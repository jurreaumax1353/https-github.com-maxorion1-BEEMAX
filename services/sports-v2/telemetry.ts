export type DriftSeverity = "nominal" | "warning" | "critical";

export interface ModelLeaderboardRow {
  modelVersion: string;
  settledCount: number;
  winRate: number;
  avgBrierScore: number;
  avgLogLoss: number;
  avgSpreadClv: number | null;
  avgTotalClv: number | null;
  avgProbClv: number | null;
  calibrationGap: number;
  driftSeverity: DriftSeverity;
  driftReasons: string[];
}

export interface MissionControlV2Telemetry {
  generatedAt: string;
  systemHealth: "healthy" | "degraded" | "critical";
  activeDriftAlerts: number;
  leaderboard: ModelLeaderboardRow[];
  recentClvTrend: Array<{
    gameId: string;
    modelVersion: string;
    spreadClv: number | null;
    totalClv: number | null;
    brierScore: number;
    settledAt: string;
  }>;
}

interface RawAccuracyTelemetryRow {
  game_id: string;
  model_version: string;
  predicted_home_win_prob: number;
  actual_home_score: number;
  actual_away_score: number;
  win_correct: number;
  brier_score: number;
  spread_clv: number | null;
  total_clv: number | null;
  prob_clv: number | null;
  settled_at: string;
}

export interface DriftThresholds {
  warningBrier: number;
  criticalBrier: number;
  warningCalibrationGap: number;
  criticalCalibrationGap: number;
  minSampleSize: number;
}

export const DEFAULT_DRIFT_THRESHOLDS: DriftThresholds = {
  warningBrier: 0.23,
  criticalBrier: 0.27,
  warningCalibrationGap: 0.06,
  criticalCalibrationGap: 0.11,
  minSampleSize: 10,
};

function clampProb(probability: number): number {
  return Math.min(Math.max(probability, 1e-6), 1 - 1e-6);
}

function meanNullable(values: Array<number | null>): number | null {
  const valid = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  if (!valid.length) return null;
  return Number((valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(3));
}

export function evaluateCalibrationDrift(
  metrics: { settledCount: number; avgBrierScore: number; calibrationGap: number; avgSpreadClv: number | null },
  thresholds: DriftThresholds = DEFAULT_DRIFT_THRESHOLDS,
): { severity: DriftSeverity; reasons: string[] } {
  if (metrics.settledCount < thresholds.minSampleSize) {
    return { severity: "nominal", reasons: [`Insufficient sample size (${metrics.settledCount}/${thresholds.minSampleSize})`] };
  }
  const reasons: string[] = [];
  let severity: DriftSeverity = "nominal";
  if (metrics.avgBrierScore >= thresholds.criticalBrier) {
    severity = "critical";
    reasons.push(`Critical Brier score ${metrics.avgBrierScore.toFixed(4)} (>= ${thresholds.criticalBrier})`);
  } else if (metrics.avgBrierScore >= thresholds.warningBrier) {
    severity = "warning";
    reasons.push(`Elevated Brier score ${metrics.avgBrierScore.toFixed(4)} (>= ${thresholds.warningBrier})`);
  }
  if (metrics.calibrationGap >= thresholds.criticalCalibrationGap) {
    severity = "critical";
    reasons.push(`Critical calibration gap ${(metrics.calibrationGap * 100).toFixed(1)}%`);
  } else if (metrics.calibrationGap >= thresholds.warningCalibrationGap) {
    if (severity === "nominal") severity = "warning";
    reasons.push(`Calibration gap ${(metrics.calibrationGap * 100).toFixed(1)}%`);
  }
  if (typeof metrics.avgSpreadClv === "number" && metrics.avgSpreadClv < -1) {
    if (severity === "nominal") severity = "warning";
    reasons.push(`Negative spread CLV edge (${metrics.avgSpreadClv.toFixed(2)} pts)`);
  }
  return { severity, reasons };
}

export async function buildMissionControlV2Telemetry(
  db: D1Database,
  thresholds: DriftThresholds = DEFAULT_DRIFT_THRESHOLDS,
): Promise<MissionControlV2Telemetry> {
  const result = await db.prepare(
    `SELECT game_id, model_version, predicted_home_win_prob, actual_home_score, actual_away_score,
            win_correct, brier_score, spread_clv, total_clv, prob_clv, settled_at
     FROM sports_accuracy ORDER BY settled_at DESC LIMIT 500`,
  ).all<RawAccuracyTelemetryRow>();
  const rows = result.results;
  const groups = new Map<string, RawAccuracyTelemetryRow[]>();
  for (const row of rows) {
    const group = groups.get(row.model_version) ?? [];
    group.push(row);
    groups.set(row.model_version, group);
  }

  const leaderboard: ModelLeaderboardRow[] = [];
  for (const [modelVersion, items] of groups) {
    const count = items.length;
    const winRate = Number((items.reduce((sum, row) => sum + (row.win_correct ? 1 : 0), 0) / count).toFixed(4));
    const avgBrierScore = Number((items.reduce((sum, row) => sum + row.brier_score, 0) / count).toFixed(4));
    let logLossSum = 0;
    let predictedSum = 0;
    let actualSum = 0;
    for (const row of items) {
      const actual = row.actual_home_score > row.actual_away_score ? 1 : row.actual_home_score === row.actual_away_score ? 0.5 : 0;
      const probability = clampProb(row.predicted_home_win_prob);
      logLossSum += -(actual * Math.log(probability) + (1 - actual) * Math.log(1 - probability));
      predictedSum += row.predicted_home_win_prob;
      actualSum += actual;
    }
    const avgSpreadClv = meanNullable(items.map((row) => row.spread_clv));
    const calibrationGap = Number(Math.abs(predictedSum / count - actualSum / count).toFixed(4));
    const drift = evaluateCalibrationDrift({
      settledCount: count,
      avgBrierScore,
      calibrationGap,
      avgSpreadClv,
    }, thresholds);
    leaderboard.push({
      modelVersion,
      settledCount: count,
      winRate,
      avgBrierScore,
      avgLogLoss: Number((logLossSum / count).toFixed(4)),
      avgSpreadClv,
      avgTotalClv: meanNullable(items.map((row) => row.total_clv)),
      avgProbClv: meanNullable(items.map((row) => row.prob_clv)),
      calibrationGap,
      driftSeverity: drift.severity,
      driftReasons: drift.reasons,
    });
  }
  leaderboard.sort((left, right) => left.avgBrierScore - right.avgBrierScore);
  const activeDriftAlerts = leaderboard.filter((row) => row.driftSeverity !== "nominal").length;
  const critical = leaderboard.some((row) => row.driftSeverity === "critical");
  return {
    generatedAt: new Date().toISOString(),
    systemHealth: critical ? "critical" : activeDriftAlerts ? "degraded" : "healthy",
    activeDriftAlerts,
    leaderboard,
    recentClvTrend: rows.slice(0, 20).map((row) => ({
      gameId: row.game_id,
      modelVersion: row.model_version,
      spreadClv: row.spread_clv,
      totalClv: row.total_clv,
      brierScore: row.brier_score,
      settledAt: row.settled_at,
    })),
  };
}
