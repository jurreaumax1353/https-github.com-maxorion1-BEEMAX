import { useState } from "react";
import { AsyncState } from "../../components/AsyncState";
import { useLiveGames, useSimulation } from "../../hooks/useSports";

type Simulation = { id?: string; gameId?: string; runs?: number; seed?: number; homeWinProbability?: number; projectedSpread?: number; projectedTotal?: number; createdAt?: string };
export default function SimulationStudio() {
  const games = useLiveGames();
  const simulations = useSimulation();
  const [gameId, setGameId] = useState("");
  const [runs, setRuns] = useState(10000);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function run(event: React.FormEvent) {
    event.preventDefault(); setMessage("");
    if (!gameId.trim() || !Number.isInteger(runs) || runs < 1 || runs > 25000) { setMessage("Choose a game and enter 1–25,000 simulation runs."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/sports/simulate", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ gameId, runs, seed: Math.floor(Date.now() / 1000) }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? `Request failed (${response.status})`);
      setMessage("Simulation stored."); simulations.reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to run simulation."); }
    finally { setBusy(false); }
  }
  const rows = (simulations.data?.simulations ?? []) as Simulation[];
  return <>
    <div className="page-heading"><div><div className="eyebrow">MAX-SPORTS / MAX-SIM</div><h1>Simulation studio<span className="title-dot">.</span></h1><p>Run a seeded Monte Carlo baseline and retain its replay inputs.</p></div></div>
    <AsyncState {...simulations} retry={simulations.reload} />
    <section className="panel"><h2>Run a game simulation</h2><p>Bounded to 25,000 runs. Baseline output is synthetic and is not a calibrated forecast.</p><form onSubmit={run} className="sports-form"><label htmlFor="sports-simulation-game">Game</label><select id="sports-simulation-game" value={gameId} onChange={(event) => setGameId(event.target.value)}><option value="">Choose a game…</option>{(games.data?.games ?? []).map((game) => <option key={game.id} value={game.id}>{game.id}</option>)}</select><label htmlFor="sports-simulation-runs">Runs</label><input id="sports-simulation-runs" type="number" min={1} max={25000} value={runs} onChange={(event) => setRuns(Number(event.target.value))} /><button className="primary" disabled={busy || !gameId}>{busy ? "Simulating…" : "Run simulation"}</button></form>{message && <p className="notice" role="status">{message}</p>}</section>
    {rows.length > 0 && <section className="panel table-wrap sports-gap"><table><thead><tr><th>Game</th><th>Runs</th><th>Seed</th><th>Home win</th><th>Spread</th><th>Total</th></tr></thead><tbody>{rows.map((row, index) => <tr key={row.id ?? `${row.gameId}-${index}`}><td>{row.gameId ?? "—"}</td><td>{row.runs ?? "—"}</td><td>{row.seed ?? "—"}</td><td>{row.homeWinProbability == null ? "—" : `${(row.homeWinProbability * 100).toFixed(1)}%`}</td><td>{row.projectedSpread ?? "—"}</td><td>{row.projectedTotal ?? "—"}</td></tr>)}</tbody></table></section>}
  </>;
}
