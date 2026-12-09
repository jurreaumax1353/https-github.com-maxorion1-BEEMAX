-- MAX-SPORTS prediction history and grading schema.
-- Additive follow-up to 0043_max_sports_core.sql; never rewrite applied migrations.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sports_leagues (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  sport TEXT NOT NULL
);
INSERT OR IGNORE INTO sports_leagues (id, code, name, sport) VALUES
  ('league_nfl', 'NFL', 'National Football League', 'football'),
  ('league_nba', 'NBA', 'National Basketball Association', 'basketball');

CREATE INDEX IF NOT EXISTS idx_sports_teams_league_id ON sports_teams(league_id);
CREATE INDEX IF NOT EXISTS idx_sports_games_status ON sports_games(status);
CREATE INDEX IF NOT EXISTS idx_sports_players_full_name ON sports_players(full_name);
CREATE INDEX IF NOT EXISTS idx_sports_standings_league_season ON sports_standings(league_id, season);
CREATE INDEX IF NOT EXISTS idx_sports_standings_win_pct ON sports_standings(win_pct DESC, wins DESC);
CREATE INDEX IF NOT EXISTS idx_sports_injuries_team_id ON sports_injuries(team_id);
CREATE INDEX IF NOT EXISTS idx_sports_injuries_league_id ON sports_injuries(league_id);
CREATE INDEX IF NOT EXISTS idx_sports_simulations_game_id ON sports_simulations(game_id);

CREATE TABLE IF NOT EXISTS sports_prediction_versions (
  id TEXT PRIMARY KEY,
  prediction_id TEXT NOT NULL REFERENCES sports_predictions(id) ON DELETE CASCADE,
  game_id TEXT NOT NULL REFERENCES sports_games(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL CHECK(version_number >= 1),
  model_version TEXT NOT NULL,
  home_win_probability REAL NOT NULL CHECK(home_win_probability BETWEEN 0 AND 1),
  away_win_probability REAL NOT NULL CHECK(away_win_probability BETWEEN 0 AND 1),
  projected_spread REAL NOT NULL,
  projected_total REAL NOT NULL,
  projected_home_score REAL NOT NULL,
  projected_away_score REAL NOT NULL,
  confidence REAL NOT NULL CHECK(confidence BETWEEN 0.5 AND 0.99),
  created_at TEXT NOT NULL,
  UNIQUE(prediction_id, version_number)
);
CREATE INDEX IF NOT EXISTS idx_sports_prediction_versions_game_id ON sports_prediction_versions(game_id);
CREATE INDEX IF NOT EXISTS idx_sports_prediction_versions_pred_ver ON sports_prediction_versions(prediction_id, version_number DESC);

-- Preserve the forecasts created before version-history support was added.
INSERT OR IGNORE INTO sports_prediction_versions (
  id, prediction_id, game_id, version_number, model_version,
  home_win_probability, away_win_probability, projected_spread, projected_total,
  projected_home_score, projected_away_score, confidence, created_at
)
SELECT 'pred_version_' || id, id, game_id, version_number, model_version,
  home_win_probability, away_win_probability, projected_spread, projected_total,
  projected_home_score, projected_away_score, confidence, created_at
FROM sports_predictions;

CREATE TABLE IF NOT EXISTS sports_accuracy (
  id TEXT PRIMARY KEY,
  prediction_id TEXT NOT NULL REFERENCES sports_predictions(id) ON DELETE CASCADE,
  prediction_version_id TEXT NOT NULL REFERENCES sports_prediction_versions(id) ON DELETE CASCADE,
  game_id TEXT NOT NULL REFERENCES sports_games(id) ON DELETE CASCADE,
  home_team_id TEXT NOT NULL REFERENCES sports_teams(id) ON DELETE CASCADE,
  away_team_id TEXT NOT NULL REFERENCES sports_teams(id) ON DELETE CASCADE,
  model_version TEXT NOT NULL,
  predicted_home_win_prob REAL NOT NULL CHECK(predicted_home_win_prob BETWEEN 0 AND 1),
  predicted_spread REAL NOT NULL,
  predicted_total REAL NOT NULL,
  confidence REAL NOT NULL CHECK(confidence BETWEEN 0.5 AND 0.99),
  actual_home_score INTEGER NOT NULL CHECK(actual_home_score >= 0),
  actual_away_score INTEGER NOT NULL CHECK(actual_away_score >= 0),
  win_correct INTEGER NOT NULL CHECK(win_correct IN (0, 1)),
  spread_error REAL NOT NULL,
  spread_accurate INTEGER NOT NULL CHECK(spread_accurate IN (0, 1)),
  total_error REAL NOT NULL,
  total_accurate INTEGER NOT NULL CHECK(total_accurate IN (0, 1)),
  brier_score REAL NOT NULL CHECK(brier_score >= 0),
  settled_at TEXT NOT NULL,
  UNIQUE(prediction_version_id)
);
CREATE INDEX IF NOT EXISTS idx_sports_accuracy_settled_at ON sports_accuracy(settled_at DESC);
CREATE INDEX IF NOT EXISTS idx_sports_accuracy_home_team ON sports_accuracy(home_team_id);
CREATE INDEX IF NOT EXISTS idx_sports_accuracy_away_team ON sports_accuracy(away_team_id);
CREATE INDEX IF NOT EXISTS idx_sports_accuracy_model_version ON sports_accuracy(model_version);
