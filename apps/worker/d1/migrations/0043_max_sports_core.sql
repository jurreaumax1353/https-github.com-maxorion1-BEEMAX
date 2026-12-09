-- MAX-SPORTS core catalog and reproducible analysis records.
-- Provider integrations remain unconfigured until credentials, licensing and release approval are supplied.
CREATE TABLE IF NOT EXISTS sports_teams (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  abbreviation TEXT NOT NULL,
  conference_name TEXT,
  division_name TEXT,
  UNIQUE(league_id, abbreviation)
);
CREATE INDEX IF NOT EXISTS sports_teams_city_idx ON sports_teams(city, name);

CREATE TABLE IF NOT EXISTS sports_players (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL REFERENCES sports_teams(id) ON DELETE CASCADE,
  league_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  position TEXT NOT NULL,
  jersey_number INTEGER,
  status TEXT NOT NULL DEFAULT 'active'
);
CREATE INDEX IF NOT EXISTS sports_players_team_idx ON sports_players(team_id, full_name);
CREATE INDEX IF NOT EXISTS sports_players_league_idx ON sports_players(league_id, full_name);

CREATE TABLE IF NOT EXISTS sports_games (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL,
  home_team_id TEXT NOT NULL REFERENCES sports_teams(id),
  away_team_id TEXT NOT NULL REFERENCES sports_teams(id),
  game_date TEXT NOT NULL,
  season INTEGER NOT NULL,
  week_number INTEGER,
  status TEXT NOT NULL DEFAULT 'scheduled',
  home_score INTEGER,
  away_score INTEGER,
  CHECK(home_team_id <> away_team_id)
);
CREATE INDEX IF NOT EXISTS sports_games_date_idx ON sports_games(game_date DESC);
CREATE INDEX IF NOT EXISTS sports_games_league_season_idx ON sports_games(league_id, season);

CREATE TABLE IF NOT EXISTS sports_standings (
  id TEXT PRIMARY KEY,
  league_id TEXT NOT NULL,
  team_id TEXT NOT NULL REFERENCES sports_teams(id) ON DELETE CASCADE,
  season INTEGER NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  ties INTEGER NOT NULL DEFAULT 0,
  win_pct REAL NOT NULL DEFAULT 0,
  division_rank INTEGER,
  conference_rank INTEGER,
  UNIQUE(league_id, team_id, season)
);

CREATE TABLE IF NOT EXISTS sports_injuries (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES sports_players(id) ON DELETE CASCADE,
  team_id TEXT NOT NULL REFERENCES sports_teams(id) ON DELETE CASCADE,
  league_id TEXT NOT NULL,
  status TEXT NOT NULL,
  injury_type TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sports_injuries_updated_idx ON sports_injuries(updated_at DESC);

CREATE TABLE IF NOT EXISTS sports_play_events (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES sports_games(id) ON DELETE CASCADE,
  sequence_number INTEGER NOT NULL,
  period TEXT NOT NULL,
  clock TEXT,
  description TEXT NOT NULL,
  home_score INTEGER,
  away_score INTEGER,
  created_at TEXT NOT NULL,
  UNIQUE(game_id, sequence_number)
);
CREATE INDEX IF NOT EXISTS sports_play_events_game_idx ON sports_play_events(game_id, sequence_number);

CREATE TABLE IF NOT EXISTS sports_simulations (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES sports_games(id) ON DELETE CASCADE,
  runs INTEGER NOT NULL CHECK(runs BETWEEN 1 AND 25000),
  seed INTEGER NOT NULL,
  home_win_probability REAL NOT NULL,
  away_win_probability REAL NOT NULL,
  projected_home_score REAL NOT NULL,
  projected_away_score REAL NOT NULL,
  projected_spread REAL NOT NULL,
  projected_total REAL NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sports_simulations_created_idx ON sports_simulations(created_at DESC);

CREATE TABLE IF NOT EXISTS sports_predictions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES sports_games(id) ON DELETE CASCADE,
  model_version TEXT NOT NULL,
  version_number INTEGER NOT NULL,
  home_win_probability REAL NOT NULL,
  away_win_probability REAL NOT NULL,
  projected_spread REAL NOT NULL,
  projected_total REAL NOT NULL,
  projected_home_score REAL NOT NULL,
  projected_away_score REAL NOT NULL,
  confidence REAL NOT NULL CHECK(confidence BETWEEN 0.5 AND 0.99),
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  created_at TEXT NOT NULL,
  UNIQUE(game_id, model_version, version_number)
);
CREATE INDEX IF NOT EXISTS sports_predictions_active_idx ON sports_predictions(active, created_at DESC);
CREATE INDEX IF NOT EXISTS sports_predictions_game_idx ON sports_predictions(game_id, model_version, version_number DESC);
