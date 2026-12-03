import { api } from "../../api/client";
import { AsyncState } from "../../components/AsyncState";
import { useApi } from "../../hooks/useApi";
import type { RegistrySnapshot } from "./types";
import { CommandBar } from "./components/CommandBar";
import { EcosystemOverview } from "./components/EcosystemOverview";
import { ModuleStatusPanel } from "./components/ModuleStatusPanel";
import { ICVStatusPanel } from "./components/ICVStatusPanel";
import { WorkflowPanel } from "./components/WorkflowPanel";
import { TopologyGraph } from "./components/TopologyGraph";
import { GovernancePanel } from "./components/GovernancePanel";
import { ActivityFeed } from "./components/ActivityFeed";
import { SystemMetricsPanel } from "./components/SystemMetricsPanel";
import "./mission-control.css";
const load = (signal: AbortSignal) => api<RegistrySnapshot>("/api/registries", { signal });
export default function MissionControlPage() {
  const registries = useApi(load, 30000);
  return <section className="page-shell"><div className="page-heading"><div><div className="eyebrow">PORTAL-OS1</div><h1>Mission Control</h1></div></div>
    <CommandBar /><EcosystemOverview />
    <AsyncState {...registries} retry={registries.reload} />
    <div className="mission-grid">
      {registries.data && <ModuleStatusPanel modules={registries.data.modules} />}
      <TopologyGraph />
      {registries.data && <ICVStatusPanel icvs={registries.data.icvs} />}
    </div>
    <WorkflowPanel workflows={registries.data?.workflows} /><ActivityFeed />
    <div className="mission-grid"><GovernancePanel /><SystemMetricsPanel /></div>
  </section>;
}
