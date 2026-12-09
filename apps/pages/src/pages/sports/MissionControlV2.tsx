import { useOracle } from "../../hooks/useSports";
import type { MissionControlV2Telemetry } from "../../../../../services/sports-v2/telemetry.js";

export default function MissionControlV2() {
  const state = useOracle();
  const snapshot = (state.data as { v2Telemetry?: MissionControlV2Telemetry } | undefined)?.v2Telemetry;
  return <section className="sports-portal__panel sports-portal__view" aria-label="Model leaderboard and calibration drift">
    <header className="sports-portal__panel-header">
      <div><h2 className="sports-portal__panel-title">Model leaderboard &amp; calibration drift</h2>
        <p className="sports-portal__subtitle">Rolling settled prediction metrics, CLV edge, and calibration alerts.</p></div>
      <span className={`sports-portal__badge sports-portal__badge--${snapshot?.systemHealth ?? "degraded"}`}>
        {snapshot ? (snapshot.activeDriftAlerts ? `${snapshot.activeDriftAlerts} drift alert(s)` : "Calibration nominal") : "Telemetry unavailable"}
      </span>
    </header>
    {!snapshot ? <p className="sports-portal__status">V2 telemetry is unavailable. Check the sports accuracy migration and retry.</p> :
      snapshot.leaderboard.length === 0 ? <p className="sports-portal__status">No settled prediction versions yet.</p> :
      <div className="sports-portal__table-wrap"><table className="sports-portal__table">
        <thead><tr><th>Model</th><th>Settled</th><th>Win %</th><th>Brier</th><th>Log loss</th><th>Spread CLV</th><th>Total CLV</th><th>Cal. gap</th><th>Drift</th></tr></thead>
        <tbody>{snapshot.leaderboard.map((row) => <tr key={row.modelVersion}>
          <td>{row.modelVersion}</td><td>{row.settledCount}</td><td>{(row.winRate * 100).toFixed(1)}%</td>
          <td>{row.avgBrierScore.toFixed(4)}</td><td>{row.avgLogLoss.toFixed(4)}</td>
          <td className={row.avgSpreadClv === null ? "" : row.avgSpreadClv >= 0 ? "sports-portal__metric--positive" : "sports-portal__metric--negative"}>{row.avgSpreadClv === null ? "—" : `${row.avgSpreadClv > 0 ? "+" : ""}${row.avgSpreadClv.toFixed(2)}`}</td>
          <td>{row.avgTotalClv === null ? "—" : `${row.avgTotalClv > 0 ? "+" : ""}${row.avgTotalClv.toFixed(2)}`}</td>
          <td>{(row.calibrationGap * 100).toFixed(1)}%</td>
          <td><span className={`sports-portal__drift-pill sports-portal__drift-pill--${row.driftSeverity}`} title={row.driftReasons.join(" | ")}>{row.driftSeverity.toUpperCase()}</span></td>
        </tr>)}</tbody>
      </table></div>}
    {snapshot?.recentClvTrend.length ? <div className="sports-portal__table-wrap"><h3 className="sports-portal__panel-title">Recent CLV trend</h3>
      <table className="sports-portal__table"><thead><tr><th>Game</th><th>Model</th><th>Spread CLV</th><th>Total CLV</th><th>Brier</th><th>Settled</th></tr></thead>
        <tbody>{snapshot.recentClvTrend.map((row, index) => <tr key={`${row.gameId}-${row.modelVersion}-${row.settledAt}-${index}`}><td>{row.gameId}</td><td>{row.modelVersion}</td><td>{row.spreadClv ?? "—"}</td><td>{row.totalClv ?? "—"}</td><td>{row.brierScore.toFixed(4)}</td><td>{new Date(row.settledAt).toLocaleString()}</td></tr>)}</tbody>
      </table></div> : null}
  </section>;
}
