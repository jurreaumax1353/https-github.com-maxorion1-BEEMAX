import { useLiveGames, useTeams } from "../../hooks/useSports";
import { AsyncState } from "../../components/AsyncState";

export default function GameCenter() {
  const games = useLiveGames();
  const teams = useTeams();
  const teamNames = new Map((teams.data?.teams ?? []).map((team) => [team.id, `${team.city} ${team.name}`]));
  return <>
    <div className="page-heading"><div><div className="eyebrow">MAX-SPORTS / DATA</div><h1>Game center<span className="title-dot">.</span></h1><p>Schedules and results from the sports catalog.</p></div></div>
    <AsyncState {...games} retry={games.reload} />
    {teams.error && <div className="notice error" role="alert">{teams.error}</div>}
    {games.data && <section className="panel table-wrap"><table><thead><tr><th>League</th><th>Matchup</th><th>Date</th><th>Status</th><th>Score</th></tr></thead><tbody>
      {games.data.games.map((game) => <tr key={game.id}><td>{game.leagueId.replace("league_", "").toUpperCase()}</td><td>{teamNames.get(game.awayTeamId) ?? game.awayTeamId} at {teamNames.get(game.homeTeamId) ?? game.homeTeamId}</td><td>{new Date(game.gameDate).toLocaleString()}</td><td><span className={`badge ${game.status === "final" ? "live" : ""}`}>{game.status}</span></td><td>{game.homeScore == null || game.awayScore == null ? "—" : `${game.awayScore}–${game.homeScore}`}</td></tr>)}
      {!games.data.games.length && <tr><td colSpan={5}>No games in the catalog yet. Load approved schedule data to populate this view.</td></tr>}
    </tbody></table></section>}
  </>;
}
