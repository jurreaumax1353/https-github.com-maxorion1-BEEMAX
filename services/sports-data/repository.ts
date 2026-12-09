import type { SportsDataBundle, IngestCounts } from "./types.js";

/** Writes normalized provider rows to the existing MAX-SPORTS D1 schema. */
export class SportsDataWriteRepository {
  constructor(private readonly db: D1Database) {}

  async upsert(bundle: SportsDataBundle): Promise<IngestCounts> {
    const { league, teams, games, players, standings, injuries } = bundle;
    const statements = [
      this.db.prepare("INSERT INTO sports_leagues(id,code,name,sport) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET code=excluded.code,name=excluded.name,sport=excluded.sport").bind(league.id, league.code, league.name, league.sport),
      ...teams.map((row) => this.db.prepare("INSERT INTO sports_teams(id,league_id,name,city,abbreviation,conference_name,division_name) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET league_id=excluded.league_id,name=excluded.name,city=excluded.city,abbreviation=excluded.abbreviation,conference_name=excluded.conference_name,division_name=excluded.division_name").bind(row.id,row.leagueId,row.name,row.city,row.abbreviation,row.conferenceName,row.divisionName)),
      ...games.map((row) => this.db.prepare("INSERT INTO sports_games(id,league_id,home_team_id,away_team_id,game_date,season,week_number,status,home_score,away_score) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET league_id=excluded.league_id,home_team_id=excluded.home_team_id,away_team_id=excluded.away_team_id,game_date=excluded.game_date,season=excluded.season,week_number=excluded.week_number,status=excluded.status,home_score=excluded.home_score,away_score=excluded.away_score").bind(row.id,row.leagueId,row.homeTeamId,row.awayTeamId,row.gameDate,row.season,row.weekNumber,row.status,row.homeScore,row.awayScore)),
      ...players.map((row) => this.db.prepare("INSERT INTO sports_players(id,team_id,league_id,full_name,position,jersey_number,status) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET team_id=excluded.team_id,league_id=excluded.league_id,full_name=excluded.full_name,position=excluded.position,jersey_number=excluded.jersey_number,status=excluded.status").bind(row.id,row.teamId,row.leagueId,row.fullName,row.position,row.jerseyNumber,row.status)),
      ...standings.map((row) => this.db.prepare("INSERT INTO sports_standings(id,league_id,team_id,season,wins,losses,ties,win_pct,division_rank,conference_rank) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET league_id=excluded.league_id,team_id=excluded.team_id,season=excluded.season,wins=excluded.wins,losses=excluded.losses,ties=excluded.ties,win_pct=excluded.win_pct,division_rank=excluded.division_rank,conference_rank=excluded.conference_rank").bind(row.id,row.leagueId,row.teamId,row.season,row.wins,row.losses,row.ties,row.winPct,row.divisionRank,row.conferenceRank)),
      ...injuries.map((row) => this.db.prepare("INSERT INTO sports_injuries(id,player_id,team_id,league_id,status,injury_type,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET player_id=excluded.player_id,team_id=excluded.team_id,league_id=excluded.league_id,status=excluded.status,injury_type=excluded.injury_type,updated_at=excluded.updated_at").bind(row.id,row.playerId,row.teamId,row.leagueId,row.status,row.injuryType,row.updatedAt)),
    ];
    await this.db.batch(statements);
    return { teamsUpserted: teams.length, gamesUpserted: games.length, playersUpserted: players.length, standingsUpserted: standings.length, injuriesUpserted: injuries.length };
  }
}
