import { useOracle } from "../../hooks/useSports";
import type { MissionControlV2Telemetry } from "../../../../../services/sports-v2/telemetry.js";

export default function AccuracyClvSummary() {
  const state = useOracle();
  const snapshot = (state.data as { v2Telemetry?: MissionControlV2Telemetry } | undefined)?.v2Telemetry;
  const trends = snapshot?.recentClvTrend ?? [];
  return <section className="sports-portal__panel sports-portal__view" aria-label="Closing line value results">
    <header><h2 className="sports-portal__panel-title">Closing-line value</h2><p className="sports-portal__subtitle">Closing market values are optional; missing close data is shown as pending.</p></header>
    {trends.length === 0 ? <p className="sports-portal__status">No CLV observations are available yet.</p> :
      <div className="sports-portal__table-wrap"><table className="sports-portal__table"><thead><tr><th>Game</th><th>Model</th><th>Spread CLV</th><th>Total CLV</th><th>Settled</th></tr></thead>
        <tbody>{trends.map((row, index) => <tr key={`${row.gameId}-${row.modelVersion}-${index}`}><td>{row.gameId}</td><td>{row.modelVersion}</td><td>{row.spreadClv === null ? "Pending close" : row.spreadClv.toFixed(2)}</td><td>{row.totalClv === null ? "Pending close" : row.totalClv.toFixed(2)}</td><td>{new Date(row.settledAt).toLocaleString()}</td></tr>)}</tbody>
      </table></div>}
  </section>;
}
