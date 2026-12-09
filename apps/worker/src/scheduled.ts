import { SportsAccuracyService } from "../../../services/sports-accuracy/service.js";
import { NbaDataProvider } from "../../../services/sports-data/providers/nba.js";
import { NflDataProvider } from "../../../services/sports-data/providers/nfl.js";
import { SportsDataWriteRepository } from "../../../services/sports-data/repository.js";
import type { RawNbaPayload, RawNflPayload } from "../../../services/sports-data/types.js";

export interface ScheduledSportsEnv {
  DB: D1Database;
  NFL_FEED_URL?: string;
  NBA_FEED_URL?: string;
}

export interface ScheduledSportsSummary {
  cron: string;
  ingestedLeagues: string[];
  settledGames: number;
  settledRecords: number;
  errors: string[];
}

async function fetchLeaguePayload<T>(url: string | undefined): Promise<T | null> {
  if (!url) return null;
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Feed fetch failed (${response.status}) for ${url}`);
  return (await response.json()) as T;
}

export async function runScheduledSportsJob(
  cron: string,
  env: ScheduledSportsEnv,
): Promise<ScheduledSportsSummary> {
  const summary: ScheduledSportsSummary = {
    cron,
    ingestedLeagues: [],
    settledGames: 0,
    settledRecords: 0,
    errors: [],
  };
  const writeRepo = new SportsDataWriteRepository(env.DB);
  const accuracyService = new SportsAccuracyService(env.DB);

  // Keep the hourly schedule available for feeds configured without explicit URLs; otherwise
  // only fetch a league when its feed URL is configured.
  if (cron === "0 * * * *" || env.NFL_FEED_URL || env.NBA_FEED_URL) {
    try {
      const payload = await fetchLeaguePayload<RawNflPayload>(env.NFL_FEED_URL);
      if (payload) {
        await new NflDataProvider(writeRepo).ingest(payload);
        summary.ingestedLeagues.push("NFL");
      }
    } catch (error) {
      summary.errors.push(error instanceof Error ? error.message : "NFL ingestion failed");
    }

    try {
      const payload = await fetchLeaguePayload<RawNbaPayload>(env.NBA_FEED_URL);
      if (payload) {
        await new NbaDataProvider(writeRepo).ingest(payload);
        summary.ingestedLeagues.push("NBA");
      }
    } catch (error) {
      summary.errors.push(error instanceof Error ? error.message : "NBA ingestion failed");
    }
  }

  const pendingFinalGames = await env.DB
    .prepare(
      `SELECT DISTINCT g.id
       FROM sports_games g
       INNER JOIN sports_predictions p ON p.game_id = g.id
       INNER JOIN sports_prediction_versions pv ON pv.prediction_id = p.id
       LEFT JOIN sports_accuracy a ON a.prediction_version_id = pv.id
       WHERE g.status = 'final'
         AND g.home_score IS NOT NULL
         AND g.away_score IS NOT NULL
         AND a.id IS NULL`,
    )
    .all<{ id: string }>();

  for (const { id } of pendingFinalGames.results) {
    try {
      const records = await accuracyService.settleGame(id);
      summary.settledGames += 1;
      summary.settledRecords += records.length;
    } catch (error) {
      summary.errors.push(
        error instanceof Error ? `Settle ${id} failed: ${error.message}` : `Settle ${id} failed`,
      );
    }
  }

  return summary;
}
