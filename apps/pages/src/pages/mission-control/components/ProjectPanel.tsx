import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { cancelProject, createGamesProject, createProject, getProject, handoffProjectToFactory, listProjects, retryProjectStep, reviewProject, startProject } from "../../../api/projects";
import { AsyncState } from "../../../components/AsyncState";
import { useApi } from "../../../hooks/useApi";
import { orderProjectSteps } from "./project-step-order";
import { useGovernor } from "../../../layouts/GovernorLayout";
import { isString, useTabDraft } from "../../../hooks/useTabDraft";

export function ProjectPanel() {
  const { actorId } = useGovernor();
  const scope = `staff:${actorId}`;
  const [cursors,setCursors] = useState<(string|null)[]>([null]);
  const loadList = useCallback((signal:AbortSignal) => listProjects(cursors[cursors.length-1]!,signal),[cursors]);
  const list = useApi(loadList,10000);
  const [selected,setSelected,selectedFailed] = useTabDraft(scope, "project-selected", "", isString);
  const load = useCallback((signal:AbortSignal) => selected ? getProject(selected,signal) : Promise.resolve(null),[selected]);
  const detail = useApi(load,10000);
  const [name,setName,nameFailed] = useTabDraft(scope, "project-name", "", isString);
  const [module,setModule,moduleFailed] = useTabDraft(scope, "project-module", "max-sport", isString);
  const [reason,setReason,reasonFailed] = useTabDraft(scope, "project-reason", "", isString);
  const [factoryName,setFactoryName,factoryNameFailed] = useTabDraft(scope, "project-factory-name", "", isString);
  const [factoryBrief,setFactoryBrief,factoryBriefFailed] = useTabDraft(scope, "project-factory-brief", "", isString);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const isKey = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
  const [createKey,setCreateKey,createKeyFailed] = useTabDraft(scope, "project-create-key", crypto.randomUUID(), isKey);
  const [actionKey,setActionKey,actionKeyFailed] = useTabDraft(scope, "project-action-key", crypto.randomUUID(), isKey);
  const [handoffKey,setHandoffKey,handoffKeyFailed] = useTabDraft(scope, "project-handoff-key", crypto.randomUUID(), isKey);
  async function perform(action:()=>Promise<unknown>) {
    setBusy(true);setError("");setActionKey(actionKey);setHandoffKey(handoffKey);
    try { await action();setActionKey(crypto.randomUUID());list.reload();detail.reload(); }
    catch(cause) { setError(cause instanceof Error ? cause.message : "Project request failed"); }
    finally {setBusy(false);}
  }
  async function create(gamesPlan = false) {
    if (!name.trim()) return;
    setCreateKey(createKey);
    await perform(async()=>{ const created=gamesPlan ? await createGamesProject(name.trim(),createKey) : await createProject(name.trim(),module,createKey);setSelected(created.id);setFactoryName(created.name.slice(0,120));setFactoryBrief("");setHandoffKey(crypto.randomUUID());setCreateKey(crypto.randomUUID());setName(""); });
  }
  return <section className="panel"><h2>Projects</h2>
    <p>Coordinate research, analysis, writing and review as separate ICV steps. Each result needs Governor review before dependent work starts.</p>
    <label>Domain <select value={module} onChange={(e)=>{setModule(e.target.value);setCreateKey(crypto.randomUUID());}}><option value="max-sport">MAX-SPORT</option><option value="max-games">MAX-GAMES</option><option value="max-media">MAX-MEDIA</option></select></label>{" "}
    <label>Project objective <input maxLength={150} value={name} onChange={(e)=>{setName(e.target.value);setCreateKey(crypto.randomUUID());}} /></label>{" "}
    <button disabled={busy || !name.trim()} onClick={()=>void create()}>Create project</button>
    {module === "max-games" && <><button disabled={busy || !name.trim()} onClick={()=>void create(true)}>Create game planning project</button><p>Draft intake, market evidence assessment, requirements, design, architecture, build and test plans, then review. Uses existing analysis, writing and review ICVs; it does not build a game.</p></>}
    <AsyncState {...list} retry={list.reload} />
    {list.data && (list.data.items.length ? <ul>{list.data.items.map((project)=><li key={project.id}><button onClick={()=>{setSelected(project.id);setReason("");setFactoryName(project.name.slice(0,120));setFactoryBrief("");setHandoffKey(crypto.randomUUID());setActionKey(crypto.randomUUID());}}>{project.name}</button> · {project.status}</li>)}</ul> : <p>No projects recorded.</p>)}
    <button disabled={cursors.length===1} onClick={()=>setCursors((items)=>items.slice(0,-1))}>Previous projects</button>{" "}
    <button disabled={!list.data?.nextCursor} onClick={()=>{if(list.data?.nextCursor) setCursors((items)=>[...items,list.data!.nextCursor]);}}>Next projects</button>
    {selected && <><AsyncState {...detail} retry={detail.reload} />{detail.data && <div>
      <h3>{detail.data.name} · {detail.data.status}</h3>
      {["queued","paused"].includes(detail.data.status) && <button disabled={busy} onClick={()=>void perform(()=>startProject(selected,actionKey))}>{detail.data.status === "paused" ? "Resume project" : "Start project"}</button>}
      <ol>{orderProjectSteps(detail.data.steps, detail.data.dependencies).map((step)=><li key={step.id}><strong>{step.name}</strong> · {step.icvId} · {step.status}{step.failureCode ? ` · ${step.failureCode}` : ""}
        {step.summary && <p>{step.summary}</p>}{step.payload && <details><summary>Result</summary><pre>{JSON.stringify(step.payload,null,2)}</pre></details>}
        {step.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,step.id,reason.trim(),actionKey);setReason("");})}>Approve reviewed step</button>}
        {step.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,step.id,reason.trim(),actionKey,"rejected");setReason("");})}>Reject step</button>}
        {detail.data?.status === "failed" && step.status === "failed" && !step.resultId && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await retryProjectStep(selected,step.id,reason.trim(),actionKey);setReason("");})}>Retry step</button>}
      </li>)}</ol>
      {(["queued","running","paused","review","failed"].includes(detail.data.status) || detail.data.steps.some((step)=>step.status === "review")) && <label>Review, retry or cancellation note <input maxLength={500} value={reason} onChange={(e)=>{setReason(e.target.value);setActionKey(crypto.randomUUID());}} /></label>}
      {detail.data.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,null,reason.trim(),actionKey);setReason("");})}>Complete reviewed project</button>}
      {detail.data.status === "review" && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await reviewProject(selected,null,reason.trim(),actionKey,"rejected");setReason("");})}>Reject project</button>}
      {["queued","running","paused","review"].includes(detail.data.status) && <button disabled={busy || !reason.trim()} onClick={()=>void perform(async()=>{await cancelProject(selected,reason.trim(),actionKey);setReason("");})}>Cancel project</button>}
      {detail.data.module === "max-games" && detail.data.status === "completed" && (detail.data.factoryHandoff ?
        <p>Factory intake linked: <Link to={`/portal/products/${encodeURIComponent(detail.data.factoryHandoff.productId)}`}>Open product</Link></p> :
        <section aria-label="Factory handoff"><h4>Send reviewed project to Product Factory</h4>
          <p>Enter the approved product brief. Build, QA and publication still require their configured services and evidence.</p>
          <label>Product name <input maxLength={120} value={factoryName} onChange={(e)=>{setFactoryName(e.target.value);setHandoffKey(crypto.randomUUID());}} /></label>{" "}
          <label>Product brief <textarea maxLength={4000} value={factoryBrief} onChange={(e)=>{setFactoryBrief(e.target.value);setHandoffKey(crypto.randomUUID());}} /></label>{" "}
          <button disabled={busy || factoryName.trim().length<2 || factoryBrief.trim().length<20} onClick={()=>void perform(async()=>{await handoffProjectToFactory(selected,factoryName.trim(),factoryBrief.trim(),handoffKey);})}>Send to Product Factory</button>
        </section>)}
      <details><summary>Project events</summary><ol>{detail.data.events.map((event)=><li key={event.id}>{event.createdAt} · {event.eventType} · {event.actor}</li>)}</ol></details>
    </div>}</>}
    {error && <p role="alert">{error}</p>}
    {(selectedFailed || nameFailed || moduleFailed || reasonFailed || factoryNameFailed || factoryBriefFailed || createKeyFailed || actionKeyFailed || handoffKeyFailed) && <p role="alert">Draft recovery is unavailable. Check the project before retrying after a reload.</p>}
  </section>;
}
