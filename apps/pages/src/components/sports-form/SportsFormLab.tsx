import { useState } from "react";
import { analyzeSportsForm, type SportsFormReport } from "../../../../../max-core/analytics/sports-form";
import "./sports-form.css";

const initial = { name: "Example team", earlierScored: "10", earlierConceded: "20", recentScored: "30", recentConceded: "21" };
type Fields = typeof initial;
const scoreFields: { key: keyof Omit<Fields, "name">; label: string }[] = [
  { key: "earlierScored", label: "Earlier game: points scored" },
  { key: "earlierConceded", label: "Earlier game: points conceded" },
  { key: "recentScored", label: "Recent game: points scored" },
  { key: "recentConceded", label: "Recent game: points conceded" },
];

export function SportsFormLab() {
  const [fields, setFields] = useState<Fields>(initial);
  const [report, setReport] = useState<SportsFormReport>();
  const [error, setError] = useState("");

  function change(key: keyof Fields, value: string) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setReport(undefined);
    setError("");
  }

  function calculate() {
    try {
      if (scoreFields.some(({ key }) => fields[key].trim() === "")) throw new TypeError("Enter all four scores.");
      setReport(analyzeSportsForm({ name: fields.name },
        { scored: Number(fields.earlierScored), conceded: Number(fields.earlierConceded) },
        { scored: Number(fields.recentScored), conceded: Number(fields.recentConceded) }));
      setError("");
    } catch (cause) {
      setReport(undefined);
      setError(cause instanceof Error ? cause.message : "Unable to analyze these scores.");
    }
  }

  return <section className="panel sports-form" aria-labelledby="sports-form-title">
    <div className="sports-form__heading"><div><div className="eyebrow">MAX-SPORTS · ANALYTICS</div><h2 id="sports-form-title">Team form</h2>
      <p>Compare the score margins of two games you enter.</p></div><span className="sports-form__badge">MANUAL DATA</span></div>
    <form onSubmit={(event) => { event.preventDefault(); calculate(); }}>
      <label className="sports-form__name">Team name<input value={fields.name} maxLength={80} required onChange={(event) => change("name", event.target.value)} /></label>
      <div className="sports-form__inputs">{scoreFields.map(({ key, label }) => <label key={key}>{label}<input type="number" min="0" max="999" step="1" required value={fields[key]} onChange={(event) => change(key, event.target.value)} /></label>)}</div>
      <button className="primary" type="submit">Analyze form</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {report && <div className="sports-form__result" aria-live="polite"><h3>{report.team.name}</h3>
      <p>Earlier margin: {report.earlier.margin > 0 ? "+" : ""}{report.earlier.margin} · Recent margin: {report.recent.margin > 0 ? "+" : ""}{report.recent.margin}</p>
      <p>Change in margin: <strong>{report.marginChange > 0 ? "+" : ""}{report.marginChange}</strong> points</p>
    </div>}
    <p className="sports-form__note">Example values are fictional. This compares scores only; it is not a forecast or a measure of confidence or team chemistry. Data stays in this browser and is not saved.</p>
  </section>;
}
