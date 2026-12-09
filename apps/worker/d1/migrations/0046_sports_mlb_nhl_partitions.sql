-- Add MLB and NHL to the shared sports league partition and query indexes.
-- Existing catalog rows remain unchanged; game, team, and player data is scoped by league_id.
INSERT OR IGNORE INTO sports_leagues (id, code, name, sport) VALUES
  ('league_mlb', 'MLB', 'Major League Baseball', 'baseball'),
  ('league_nhl', 'NHL', 'National Hockey League', 'hockey');

CREATE INDEX IF NOT EXISTS idx_sports_teams_league_name ON sports_teams(league_id, name);
CREATE INDEX IF NOT EXISTS idx_sports_games_league_status_date ON sports_games(league_id, status, game_date DESC);
CREATE INDEX IF NOT EXISTS idx_sports_players_league_team_name ON sports_players(league_id, team_id, full_name);
