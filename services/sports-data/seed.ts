import type { D1Database } from "@cloudflare/workers-types";

/** Synthetic, repeatable NFL/NBA fixtures for local development and smoke tests. */
export const SAMPLE_NFL_SEED_PAYLOAD = {
  season: 2026,
  teams: [
    { id: "nfl_team_kc", leagueId: "league_nfl", name: "Chiefs", city: "Kansas City", abbreviation: "KC", conferenceName: "AFC", divisionName: "West" },
    { id: "nfl_team_buf", leagueId: "league_nfl", name: "Bills", city: "Buffalo", abbreviation: "BUF", conferenceName: "AFC", divisionName: "East" },
  ],
  games: [
    { id: "seed_nfl_2026_w14_buf_kc", leagueId: "league_nfl", homeTeamId: "nfl_team_kc", awayTeamId: "nfl_team_buf", gameDate: "2026-12-13T20:20:00Z", weekNumber: 14, status: "scheduled", homeScore: null, awayScore: null },
    { id: "seed_nfl_2026_w13_buf_kc", leagueId: "league_nfl", homeTeamId: "nfl_team_buf", awayTeamId: "nfl_team_kc", gameDate: "2026-12-06T18:00:00Z", weekNumber: 13, status: "final", homeScore: 27, awayScore: 24 },
  ],
  players: [
    { id: "nfl_player_mahomes_15", teamId: "nfl_team_kc", leagueId: "league_nfl", fullName: "Patrick Mahomes", position: "QB", jerseyNumber: 15, status: "active" },
    { id: "nfl_player_allen_17", teamId: "nfl_team_buf", leagueId: "league_nfl", fullName: "Josh Allen", position: "QB", jerseyNumber: 17, status: "active" },
  ],
  standings: [
    { id: "seed_nfl_standing_2026_kc", leagueId: "league_nfl", teamId: "nfl_team_kc", season: 2026, wins: 11, losses: 2, ties: 0, winPct: 0.846, divisionRank: 1, conferenceRank: 1 },
    { id: "seed_nfl_standing_2026_buf", leagueId: "league_nfl", teamId: "nfl_team_buf", season: 2026, wins: 10, losses: 3, ties: 0, winPct: 0.769, divisionRank: 1, conferenceRank: 2 },
  ],
  injuries: [
    { id: "seed_nfl_injury_2026_1", playerId: "nfl_player_allen_17", teamId: "nfl_team_buf", leagueId: "league_nfl", status: "Questionable", injuryType: "Right Elbow", updatedAt: "2026-12-08T17:00:00Z" },
  ],
} as const;

export const SAMPLE_NBA_SEED_PAYLOAD = {
  season: 2026,
  teams: [
    { id: "nba_team_bos", leagueId: "league_nba", name: "Celtics", city: "Boston", abbreviation: "BOS", conferenceName: "Eastern", divisionName: "Atlantic" },
    { id: "nba_team_nyk", leagueId: "league_nba", name: "Knicks", city: "New York", abbreviation: "NYK", conferenceName: "Eastern", divisionName: "Atlantic" },
  ],
  games: [
    { id: "seed_nba_2026_1209_nyk_bos", leagueId: "league_nba", homeTeamId: "nba_team_bos", awayTeamId: "nba_team_nyk", gameDate: "2026-12-09T19:30:00Z", weekNumber: null, status: "scheduled", homeScore: null, awayScore: null },
    { id: "seed_nba_2026_1205_bos_nyk", leagueId: "league_nba", homeTeamId: "nba_team_nyk", awayTeamId: "nba_team_bos", gameDate: "2026-12-05T19:30:00Z", weekNumber: null, status: "final", homeScore: 112, awayScore: 118 },
  ],
  players: [
    { id: "nba_player_tatum_0", teamId: "nba_team_bos", leagueId: "league_nba", fullName: "Jayson Tatum", position: "SF", jerseyNumber: 0, status: "active" },
    { id: "nba_player_brunson_11", teamId: "nba_team_nyk", leagueId: "league_nba", fullName: "Jalen Brunson", position: "PG", jerseyNumber: 11, status: "active" },
  ],
  standings: [
    { id: "seed_nba_standing_2026_bos", leagueId: "league_nba", teamId: "nba_team_bos", season: 2026, wins: 19, losses: 4, ties: 0, winPct: 0.826, divisionRank: 1, conferenceRank: 1 },
    { id: "seed_nba_standing_2026_nyk", leagueId: "league_nba", teamId: "nba_team_nyk", season: 2026, wins: 16, losses: 7, ties: 0, winPct: 0.696, divisionRank: 2, conferenceRank: 3 },
  ],
  injuries: [
    { id: "seed_nba_injury_2026_1", playerId: "nba_player_brunson_11", teamId: "nba_team_nyk", leagueId: "league_nba", status: "Probable", injuryType: "Left Ankle Soreness", updatedAt: "2026-12-08T16:15:00Z" },
  ],
} as const;

export async function seedSportsDatabase(db: D1Database) {
  const leagues = [
    { id: "league_nfl", code: "NFL", name: "National Football League", sport: "football" },
    { id: "league_nba", code: "NBA", name: "National Basketball Association", sport: "basketball" },
  ];
  const statements = [
    ...leagues.map((league) => db.prepare("INSERT INTO sports_leagues(id,code,name,sport) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET code=excluded.code,name=excluded.name,sport=excluded.sport").bind(league.id, league.code, league.name, league.sport)),
    ...[...SAMPLE_NFL_SEED_PAYLOAD.teams, ...SAMPLE_NBA_SEED_PAYLOAD.teams].map((team) => db.prepare("INSERT INTO sports_teams(id,league_id,name,city,abbreviation,conference_name,division_name) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET league_id=excluded.league_id,name=excluded.name,city=excluded.city,abbreviation=excluded.abbreviation,conference_name=excluded.conference_name,division_name=excluded.division_name").bind(team.id, team.leagueId, team.name, team.city, team.abbreviation, team.conferenceName, team.divisionName)),
    ...[...SAMPLE_NFL_SEED_PAYLOAD.games, ...SAMPLE_NBA_SEED_PAYLOAD.games].map((game) => db.prepare("INSERT INTO sports_games(id,league_id,home_team_id,away_team_id,game_date,season,week_number,status,home_score,away_score) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET league_id=excluded.league_id,home_team_id=excluded.home_team_id,away_team_id=excluded.away_team_id,game_date=excluded.game_date,season=excluded.season,week_number=excluded.week_number,status=excluded.status,home_score=excluded.home_score,away_score=excluded.away_score").bind(game.id, game.leagueId, game.homeTeamId, game.awayTeamId, game.gameDate, game.id.startsWith("seed_nfl") ? 2026 : 2026, game.weekNumber, game.status, game.homeScore, game.awayScore)),
    ...[...SAMPLE_NFL_SEED_PAYLOAD.players, ...SAMPLE_NBA_SEED_PAYLOAD.players].map((player) => db.prepare("INSERT INTO sports_players(id,team_id,league_id,full_name,position,jersey_number,status) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET team_id=excluded.team_id,league_id=excluded.league_id,full_name=excluded.full_name,position=excluded.position,jersey_number=excluded.jersey_number,status=excluded.status").bind(player.id, player.teamId, player.leagueId, player.fullName, player.position, player.jerseyNumber, player.status)),
    ...[...SAMPLE_NFL_SEED_PAYLOAD.standings, ...SAMPLE_NBA_SEED_PAYLOAD.standings].map((standing) => db.prepare("INSERT INTO sports_standings(id,league_id,team_id,season,wins,losses,ties,win_pct,division_rank,conference_rank) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET league_id=excluded.league_id,team_id=excluded.team_id,season=excluded.season,wins=excluded.wins,losses=excluded.losses,ties=excluded.ties,win_pct=excluded.win_pct,division_rank=excluded.division_rank,conference_rank=excluded.conference_rank").bind(standing.id, standing.leagueId, standing.teamId, standing.season, standing.wins, standing.losses, standing.ties, standing.winPct, standing.divisionRank, standing.conferenceRank)),
    ...[...SAMPLE_NFL_SEED_PAYLOAD.injuries, ...SAMPLE_NBA_SEED_PAYLOAD.injuries].map((injury) => db.prepare("INSERT INTO sports_injuries(id,player_id,team_id,league_id,status,injury_type,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET player_id=excluded.player_id,team_id=excluded.team_id,league_id=excluded.league_id,status=excluded.status,injury_type=excluded.injury_type,updated_at=excluded.updated_at").bind(injury.id, injury.playerId, injury.teamId, injury.leagueId, injury.status, injury.injuryType, injury.updatedAt)),
  ];
  await db.batch(statements);
  return { nfl: { teams: 2, games: 2, players: 2, standings: 2, injuries: 1 }, nba: { teams: 2, games: 2, players: 2, standings: 2, injuries: 1 } };
}
