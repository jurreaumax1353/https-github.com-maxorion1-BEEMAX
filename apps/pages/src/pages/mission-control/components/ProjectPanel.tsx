import { useCallback, useRef, useState } from "react";
import { cancelProject, createProject, getProject, listProjects, retryProjectStep, reviewProject, startProject } from "../../../api/projects";
import { AsyncState } from "../../../components/AsyncState";
import { useApi } from "../../../hooks/useApi";

export function ProjectPanel() {
  const [cursors,setCursors] = useState<(string|null)[]>([null]);
  const loadList = useCallback((signal:AbortSignal) => listProjects(cursors[cursors.length-1]!,signal),[cursors]);
  const list = useApi(loadList,10000);
  const [selected,setSelected] = useState("");
  const load = useCallback((signal:AbortSignal) => selected ? getProject(selected,signal) : Promise.resolve(null),[selected]);
  const detail = useApi(load,10000);
  const [name,setName] = useState("");
  const [module,setModule] = useState("max-sport");
  const [reason,setReason] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const createKey=useRef(crypto.randomUUID());
  const actionKey=useRef(crypto.randomUUID());
  async function perform(action:()=>Promise<unknown>) {
    setBusy(true);setError("");
    try { await action();actionKey.current=crypto.randomUUID();list.reload();detail.reload(); }
    catch(cause) { setError(cause instanceof Error ? cause.message : "Project request failed"); }
    finally {setBusy(false);}
  }
  async function create() {
    if (!name.trim()) return;
    await perform(async()=>{ const created=await createProject(name.trim(),module,createKey.current);setSelected(created.id);createKey.current=crypto.randomUUID();setName(""); });
  }
  return <section className="panel"><h2>Projects</h2>
    <p>Coordinate research, analysis, writing and review as separate ICV steps. Each result needs Governor review before dependent work starts.</p>
    <label>Domain <select value={module} onChange={(e)=>{setModule(e.target.value);createKey.current=crypto.randomUUID();}}><option value="max-sport">MAX-SPORT</option><option value="max-games">MAX-GAMES</option><option value="max-media">MAX-MEDIA</option></select></label>{" "}
    <label>Project objective <input maxLength={150} value={name} onChange={(e)=>{setName(e.target.value);createKey.current=crypto.randomUUID();}} /></label>{" "}
    <button disabled={busy || !name.trim()} onClick={()=>void create()}>Create project</button>
    <AsyncState {...list} retry={list.reload} />
    {list.data && (list.data.items.length ? <ul>{list.data.items.map((project)=><li key={project.id}><button onClick={()=>{setSelected(project.id);setReason("");actionKey.current=crypto.randomUUID();}}>{project.name}</button> · {project.status}</li>)}</ul> : <p>No projects recorded.</p>)}
    <button disabled={cursors.length===1} onClick={()=>setCursors((items)=>items.slice(0,-1))}>Previous projects</button>{" "}
    <button disabled={!list.data?.nextCursor} onClick={()=>{if(list.data?.nextCursor) setCursors((items)=>[...items,list.data!.nextCursor]);}}>Next projects</button>
    {selected && <><AsyncState {...detail} retry={detail.reload} />{detail.data && <div>
      <h3>{detail.data.name} · {detail.data.status}</h3>
      {["queued","paused"].includes(detail.data.status) && <button disabled={busy} onClick={()=>void perform(()=>startProject(selected,actionKey.current))}>{detail.data.status === "paused" ? "Resume project" : "Start project"}</button>}
      <ol>{detail.data.steps.map((step)=><li key={step.id}><strong>{step.name}</strong> · {step.icvId} · {step.status}{step.failureCode ? ` · ${step.failureCode}` : ""}
        {step.summary && <p>{step.summary}</p>}{step.payload && <details><summary>Result</summary><pre>{JSON.stringify(step.payload,null,2)}</pre></details>}
        {step.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,step.id,reason.trim(),actionKey.current);setReason("");})}>Approve reviewed step</button>}
        {step.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,step.id,reason.trim(),actionKey.current,"rejected");setReason("");})}>Reject step</button>}
        {detail.data?.status === "failed" && step.status === "failed" && !step.resultId && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await retryProjectStep(selected,step.id,reason.trim(),actionKey.current);setReason("");})}>Retry step</button>}
      </li>)}</ol>
      {(["queued","running","paused","review","failed"].includes(detail.data.status) || detail.data.steps.some((step)=>step.status === "review")) && <label>Review, retry or cancellation note <input maxLength={500} value={reason} onChange={(e)=>{setReason(e.target.value);actionKey.current=crypto.randomUUID();}} /></label>}
      {detail.data.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,null,reason.trim(),actionKey.current);setReason("");})}>Complete reviewed project</button>}
      {detail.data.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,null,reason.trim(),actionKey.current,"rejected");setReason("");})}>Reject project</button>}
      {["queued","running","paused","review"].includes(detail.data.status) && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await cancelProject(selected,reason.trim(),actionKey.current);setReason("");})}>Cancel project</button>}
      <details><summary>Project events</summary><ol>{detail.data.events.map((event)=><li key={event.id}>{event.createdAt} · {event.eventType} · {event.actor}</li>)}</ol></details>
    </div>}</>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
