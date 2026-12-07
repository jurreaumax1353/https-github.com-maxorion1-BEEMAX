import { useMemo, useState } from "react";
import { runScenario, type ScenarioInputs } from "./scenario-lab";
import { useGovernor } from "../../layouts/GovernorLayout";
import { isString, useTabDraft } from "../../hooks/useTabDraft";

export function ScenarioLab() {
  const { actorId } = useGovernor();
  const scope = `staff:${actorId}`;
  const [chanceA, setChanceA, failA] = useTabDraft(scope, "scenario-chance-a", "55", isString);
  const [chanceB, setChanceB, failB] = useTabDraft(scope, "scenario-chance-b", "45", isString);
  const [trials, setTrials, failTrials] = useTabDraft(scope, "scenario-trials", "1000", isString);
  const [seed, setSeed, failSeed] = useTabDraft(scope, "scenario-seed", "42", isString);
  const isRun = (value: unknown): value is ScenarioInputs | null => value === null || (!!value && typeof value === "object" && ["chanceA", "chanceB", "trials", "seed"].every(key => typeof (value as Record<string, unknown>)[key] === "number"));
  const [lastRun, setLastRun, failRun] = useTabDraft<ScenarioInputs | null>(scope, "scenario-last-run", null, isRun);
  const result = useMemo(() => { if (!lastRun) return undefined; try { return runScenario(lastRun); } catch { return undefined; } }, [lastRun]);
  const [error, setError] = useState("");

  function run() {
    try {
      const inputs = { chanceA: Number(chanceA), chanceB: Number(chanceB), trials: Number(trials), seed: Number(seed) };
      runScenario(inputs);
      setLastRun(inputs);
      setError("");
    } catch (cause) {
      setLastRun(null);
      setError(cause instanceof Error ? cause.message : "Unable to run the scenario.");
    }
  }

  return <section className="panel scenario-lab" aria-labelledby="scenario-lab-title">
    <div className="scenario-lab__heading"><div><div className="eyebrow">MAX-SIM · TRY IT</div><h2 id="scenario-lab-title">What-if lab</h2>
      <p>Compare two options using success chances you choose.</p></div><span className="scenario-lab__badge">EXAMPLE MODEL</span></div>
    <form onSubmit={(event) => { event.preventDefault(); run(); }}>
      <div className="scenario-lab__inputs">
        <label>Option A success chance (%)<input type="number" min="0" max="100" step="1" required value={chanceA} onChange={(event) => setChanceA(event.target.value)} /></label>
        <label>Option B success chance (%)<input type="number" min="0" max="100" step="1" required value={chanceB} onChange={(event) => setChanceB(event.target.value)} /></label>
        <label>Number of trials<input type="number" min="1" max="10000" step="1" required value={trials} onChange={(event) => setTrials(event.target.value)} /></label>
        <label>Random seed<input type="number" min="1" max="2147483647" step="1" required value={seed} onChange={(event) => setSeed(event.target.value)} /></label>
      </div>
      <button className="primary" type="submit">Run comparison</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {result && <div className="scenario-lab__results" aria-live="polite">
      <h3>Comparison results</h3>
      <p>{result.trials.toLocaleString()} trials · Seed {result.seed} · {result.replayVerified ? "Replay verified" : "Replay verification failed"}</p>
      {([ ["A", result.successesA, result.chanceA], ["B", result.successesB, result.chanceB] ] as const).map(([label, successes, chance]) => {
        const percent = successes / result.trials * 100;
        return <div className="scenario-lab__option" key={label}><div><strong>Option {label}</strong><span>{successes.toLocaleString()} successes · {percent.toFixed(1)}% <small>(assumed {chance}%)</small></span></div>
          <meter min="0" max="100" value={percent} aria-label={`Option ${label} simulated success rate`}>{percent.toFixed(1)}%</meter></div>;
      })}
    </div>}
    <p className="scenario-lab__note">A simple hypothetical model using the same pseudo-random draw for both options in each trial. Inputs are assumptions, not real-world predictions. Inputs and the last run are saved in this browser tab for reload recovery.</p>
    {(failA || failB || failTrials || failSeed || failRun) && <p role="alert">Draft recovery is unavailable in this browser.</p>}
  </section>;
}
