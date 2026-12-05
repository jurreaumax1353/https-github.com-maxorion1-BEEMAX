-- Manually reported final scores. Source URLs are references, not verification.
CREATE TABLE sports_observations (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  request_key TEXT NOT NULL,
  league TEXT NOT NULL CHECK(league IN ('NFL','NBA','MLB','NHL','SOCCER')),
  game_date TEXT NOT NULL,
  home_team TEXT NOT NULL CHECK(length(home_team) BETWEEN 1 AND 80),
  away_team TEXT NOT NULL CHECK(length(away_team) BETWEEN 1 AND 80),
  home_score INTEGER NOT NULL CHECK(home_score BETWEEN 0 AND 999),
  away_score INTEGER NOT NULL CHECK(away_score BETWEEN 0 AND 999),
  source_url TEXT NOT NULL CHECK(length(source_url) BETWEEN 1 AND 500),
  recorded_at TEXT NOT NULL,
  UNIQUE(owner_id, request_key)
);
CREATE INDEX idx_sports_observations_owner_date ON sports_observations(owner_id, game_date DESC, id DESC);
