import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../../../pages/src/hooks/useApi";
import { request } from "../api";
import { STUDIO_TRANSFER_KEY } from "./ArtStudio";

type Submission = { id: string; title: string; status: string; reviewNote: string | null; fileName: string; priceMinor: number };
const load = (signal: AbortSignal) => request<{ items: Submission[]; uploadsEnabled: boolean }>("/api/seller/submissions", { signal });

export function SellerSubmissions() {
  const state = useApi(useCallback(load, []));
  const key = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [studioArt, setStudioArt] = useState(() => {
    try { return sessionStorage.getItem(STUDIO_TRANSFER_KEY) ?? ""; } catch { return ""; }
  });

  function discardStudioArt() {
    try { sessionStorage.removeItem(STUDIO_TRANSFER_KEY); } catch { /* Browser storage may be unavailable. */ }
    setStudioArt("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    let file = data.get("file");
    const useStudioArt = !(file instanceof File) || !file.size;
    setBusy(true); setMessage("");
    try {
      if (useStudioArt && studioArt) {
        const binary = atob(studioArt);
        file = new File([Uint8Array.from(binary, c => c.charCodeAt(0))], "max-art.png", { type: "image/png" });
      }
      if (!(file instanceof File) || !file.size || file.size > 131072) { setMessage("Choose a file up to 128 KiB."); return; }
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      key.current ??= crypto.randomUUID();
      const response = await request<{ replayed: boolean }>("/api/seller/submissions", {
        method: "POST", headers: { "Idempotency-Key": key.current },
        body: JSON.stringify({ title: data.get("title"), summary: data.get("summary"), category: data.get("category"), priceMinor: Number(data.get("priceMinor")), fileName: file.name, contentBase64: btoa(binary), rightsConfirmed: data.get("rights") === "on" }),
      });
      setMessage(response.replayed ? "Your submission was already received." : "Submission received for review.");
      key.current = null; form.reset(); if (useStudioArt) discardStudioArt(); state.reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Submission failed"); }
    finally { setBusy(false); }
  }

  return <section className="panel">
    <h1>Sell on MAX</h1>
    <p>Submit a file for review. Submissions are not listed for sale yet.</p>
    {studioArt && <div className="notice">MAX-ART image ready for review. It stays in this browser tab until you submit or remove it. <a className="button" href={`data:image/png;base64,${studioArt}`} download="max-art.png">Download prepared PNG</a>{" "}<button type="button" onClick={() => { discardStudioArt(); key.current = null; }}>Remove prepared image</button></div>}
    {state.loading && <p>Loading…</p>}
    {state.error && <p>Sign in to manage submissions. <Link to="/account">Open account</Link></p>}
    {state.data && <>
      {!state.data.uploadsEnabled && <p>Seller submissions are not enabled yet.</p>}
      {state.data.uploadsEnabled && <form className="stack seller-form" onSubmit={submit} onChange={() => { key.current = null; }}>
        <label>Title <input name="title" required minLength={2} maxLength={120} /></label>
        <label>Description <textarea name="summary" required minLength={5} maxLength={1000} /></label>
        <label>Category <select name="category"><option value="art">Art</option><option value="asset">Asset</option><option value="game">Game</option><option value="app">App</option><option value="media">Media</option><option value="course">Course</option><option value="framework">Framework</option></select></label>
        <label>Proposed price in US cents <input name="priceMinor" type="number" min="0" max="1000000" step="1" defaultValue="0" required /></label>
        <label>File (maximum 128 KiB) <input type="file" name="file" required={!studioArt} /></label>
        {studioArt && <p>Leave the file field empty to use your MAX-ART image, or choose a different file.</p>}
        <label className="seller-rights"><input name="rights" type="checkbox" required /> I have the rights to submit this content.</label>
        <button className="primary" disabled={busy}>{busy ? "Submitting…" : "Submit for review"}</button>
      </form>}
      <h2>Your submissions</h2>
      {!state.data.items.length && <p>No submissions yet.</p>}
      {state.data.items.map(item => <div className="list-row" key={item.id}><span><strong>{item.title}</strong> · {item.fileName} · {item.status}</span>{item.reviewNote && <span>{item.reviewNote}</span>}{item.status !== "withdrawn" && <button disabled={busy} onClick={async () => { setBusy(true); try { await request(`/api/seller/submissions/${item.id}/withdraw`, { method: "POST" }); state.reload(); setMessage("Submission withdrawn and file removed."); } catch (error) { setMessage(error instanceof Error ? error.message : "Withdrawal failed"); } finally { setBusy(false); } }}>Withdraw</button>}</div>)}
    </>}
    {message && <p role="status">{message}</p>}
  </section>;
}
