import { useGamePrediction } from "../../hooks/useSports";

interface PredictionRow {
  id?: string;
  gameId?: string;
  modelVersion?: string;
  projectedSpread?: number;
  projectedTotal?: number;
}

function line(value: number | null | undefined): string {
  return typeof value === "number" ? `${value > 0 ? "+" : ""}${value.toFixed(1)}` : "Pending close";
}

export default function PredictionClvPanel() {
  const state = useGamePrediction();
  const predictions = (state.data?.predictions ?? []) as PredictionRow[];
  return <section className="sports-portal__panel sports-portal__view" aria-label="Prediction line comparison">
    <header><h2 className="sports-portal__panel-title">Model line &amp; closing-market comparison</h2><p className="sports-portal__subtitle">Closing prices will appear when a licensed market feed is configured.</p></header>
    {predictions.length === 0 ? <p className="sports-portal__status">Generate a prediction to see its projected spread and total.</p> :
      <div className="sports-portal__grid">{predictions.slice(0, 12).map((prediction, index) => <article className="sports-portal__clv-card" key={prediction.id ?? `${prediction.gameId}-${index}`}>
        <div className="sports-portal__clv-group"><span className="sports-portal__clv-label">{prediction.gameId ?? "Game"} · {prediction.modelVersion ?? "Model"}</span>
          <span className="sports-portal__clv-values">Model spread {line(prediction.projectedSpread)} · close pending</span><span className="sports-portal__status">Spread CLV: Pending close</span></div>
        <div className="sports-portal__clv-group"><span className="sports-portal__clv-label">Total trajectory</span>
          <span className="sports-portal__clv-values">Model {typeof prediction.projectedTotal === "number" ? prediction.projectedTotal.toFixed(1) : "—"} · close pending</span><span className="sports-portal__status">Total CLV: Pending close</span></div>
      </article>)}</div>}
  </section>;
}
