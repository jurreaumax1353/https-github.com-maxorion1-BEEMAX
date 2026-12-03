import { Link } from "react-router-dom";
import { getFactory } from "../../../api/operations";
import { useApi } from "../../../hooks/useApi";
import { AsyncState } from "../../../components/AsyncState";
import type { WorkflowDeclaration } from "../types";
export function WorkflowPanel({ workflows }: { workflows?: WorkflowDeclaration[] }) {
  const runs = useApi(getFactory, 15000);
  return <section className="panel"><h2>Workflows</h2><p>Declared: {workflows ? workflows.map((w) => `${w.id} (${w.status})`).join(", ") || "None" : "Unavailable or loading"}.</p>
    <h3>Product factory runs</h3><AsyncState {...runs} retry={runs.reload} />
    {runs.data?.length === 0 && <p>No factory runs.</p>}
    {runs.data?.slice(0, 10).map((r) => <p key={r.id}>{r.name} · {r.stage} · {r.status}</p>)}
    <Link to="/portal/factory">Open product factory</Link></section>;
}
