import { useState, type FormEvent } from "react";
import { api } from "../../api/client";
import { useGovernor } from "../../layouts/GovernorLayout";
import { useTabDraft } from "../../hooks/useTabDraft";

interface CreatedGame {
  game: { id: string; league: string; homeTeam: string; awayTeam: string; status: string };
  verification: { valid: boolean; divergence: number };
  storage: "REQUEST_ONLY";
}

export function SportsGameForm({ onClose }: { onClose(): void }) {
  const { actorId } = useGovernor();
  const scope = `staff:${actorId}`;
  const initial = { league: "", homeTeam: "", awayTeam: "" };
  const validForm = (value: unknown): value is typeof initial => !!value && typeof value === "object" && Object.keys(initial).every(key => typeof (value as Record<string, unknown>)[key] === "string");
  const [form, setForm, formFailed] = useTabDraft(scope, "sports-game-form", initial, validForm);
  const validResult = (value: unknown): value is CreatedGame | null => {
    if (value === null) return true;
    if (!value || typeof value !== "object") return false;
    const item = value as CreatedGame;
    return item.storage === "REQUEST_ONLY" && !!item.game && [item.game.id, item.game.league, item.game.homeTeam, item.game.awayTeam, item.game.status].every(v => typeof v === "string") && !!item.verification && typeof item.verification.valid === "boolean" && typeof item.verification.divergence === "number";
  };
  const [busy, setBusy] = useState(false);
  const [result, setResult, resultFailed] = useTabDraft<CreatedGame | null>(scope, "sports-game-result", null, validResult);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || result) return;
    setBusy(true);
    setError("");
    try {
      setResult(await api<CreatedGame>("/api/sports/games", {
        method: "POST",
        body: JSON.stringify(form),
      }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create game");
    } finally {
      setBusy(false);
    }
  }
  return <section className="bemax-response-panel" aria-label="Sports game">
    {result ? <div role="status">
      <h3>Sports game created</h3>
      <p>{result.game.homeTeam} vs {result.game.awayTeam} · {result.game.league}</p>
      <p>Status: {result.game.status} · Provenance: {result.verification.valid && result.verification.divergence === 0 ? "Verified by replay" : "Unverified"}</p>
      <p>Game ID: {result.game.id}. This request-only result is kept in this browser tab; it is not a saved server game.</p>
      <button type="button" onClick={() => { setResult(null); setForm(initial); }}>Start another game</button>
    </div> : <form onSubmit={submit}>
      <h3>Create sports game</h3>
      <p>Enter match details. This game is not saved after the request.</p>
      <label>League <input name="league" required maxLength={80} value={form.league} onChange={e => setForm(current => ({ ...current, league: e.target.value }))} /></label>{" "}
      <label>Home team <input name="homeTeam" required maxLength={80} value={form.homeTeam} onChange={e => setForm(current => ({ ...current, homeTeam: e.target.value }))} /></label>{" "}
      <label>Away team <input name="awayTeam" required maxLength={80} value={form.awayTeam} onChange={e => setForm(current => ({ ...current, awayTeam: e.target.value }))} /></label>{" "}
      <button type="submit" disabled={busy}>{busy ? "Creating…" : "Create game"}</button>
    </form>}
    {error && <p role="alert">{error}</p>}
    {(formFailed || resultFailed) && <p role="alert">Draft recovery is unavailable in this browser.</p>}
    <button type="button" disabled={busy} onClick={onClose}>{result ? "Close" : "Cancel"}</button>
  </section>;
}
