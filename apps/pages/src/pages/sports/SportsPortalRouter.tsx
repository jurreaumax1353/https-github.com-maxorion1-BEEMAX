import { NavLink, Route, Routes } from "react-router-dom";
import GameCenter from "./GameCenter";
import PredictionStudio from "./PredictionStudio";
import SimulationStudio from "./SimulationStudio";
import AccuracyCenter from "./AccuracyCenter";
import MissionControl from "./MissionControl";
import MissionControlV2 from "./MissionControlV2";
import AccuracyClvSummary from "./AccuracyClvSummary";
import PredictionClvPanel from "./PredictionClvPanel";
import "./sports-portal.css";

const tabs = [
  { to: "games", label: "Game center" },
  { to: "predictions", label: "Predictions" },
  { to: "simulations", label: "Simulations" },
  { to: "accuracy", label: "Accuracy" },
  { to: "mission-control", label: "Mission control" },
];

export default function SportsPortalRouter() {
  return <section className="sports-portal" aria-label="MAX-SPORTS portal">
    <nav className="sports-portal__nav" aria-label="Sports Suite">{tabs.map((tab) => <NavLink key={tab.to} to={tab.to} end>{tab.label}</NavLink>)}</nav>
    <Routes>
      <Route index element={<GameCenter />} />
      <Route path="games" element={<GameCenter />} />
      <Route path="predictions" element={<><PredictionStudio /><PredictionClvPanel /></>} />
      <Route path="simulations" element={<SimulationStudio />} />
      <Route path="accuracy" element={<><AccuracyCenter /><AccuracyClvSummary /></>} />
      <Route path="mission-control" element={<><MissionControl /><MissionControlV2 /></>} />
      <Route path="*" element={<GameCenter />} />
    </Routes>
  </section>;
}
