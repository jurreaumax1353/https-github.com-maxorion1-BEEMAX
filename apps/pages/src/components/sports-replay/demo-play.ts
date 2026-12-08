export type PassOption = "A" | "B";
export interface Point { x: number; z: number }
export interface DemoPlayer { id: string; label: string; team: "offense" | "defense"; start: Point; end: Point }

// Fictional positions, in approximate court metres. These are not tracking data.
export const demoPlayers: DemoPlayer[] = [
  { id: "handler", label: "Ball handler", team: "offense", start: { x: -7, z: 0 }, end: { x: -2, z: 0 } },
  { id: "a", label: "Teammate A", team: "offense", start: { x: -2, z: -5 }, end: { x: 5, z: -4 } },
  { id: "b", label: "Teammate B", team: "offense", start: { x: -1, z: 5 }, end: { x: 4, z: 4 } },
  { id: "c", label: "Teammate C", team: "offense", start: { x: 4, z: -2 }, end: { x: 8, z: -2 } },
  { id: "d", label: "Teammate D", team: "offense", start: { x: 4, z: 2 }, end: { x: 8, z: 2 } },
  { id: "d1", label: "Defender 1", team: "defense", start: { x: -4, z: 0 }, end: { x: 0, z: 0.5 } },
  { id: "d2", label: "Defender 2", team: "defense", start: { x: 0, z: -4 }, end: { x: 5, z: -3 } },
  { id: "d3", label: "Defender 3", team: "defense", start: { x: 1, z: 4 }, end: { x: 4, z: 3 } },
  { id: "d4", label: "Defender 4", team: "defense", start: { x: 7, z: -2 }, end: { x: 9, z: -2 } },
  { id: "d5", label: "Defender 5", team: "defense", start: { x: 7, z: 2 }, end: { x: 9, z: 2 } },
];
const interpolate = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
export function demoState(progress: number, option: PassOption) {
  const t = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const players = demoPlayers.map(p => ({ ...p, position: interpolate(p.start, p.end, t) }));
  const handler = players.find(p => p.id === "handler")!.position;
  const target = players.find(p => p.id === (option === "A" ? "a" : "b"))!.position;
  const flight = Math.max(0, Math.min(1, (t - 0.55) / 0.30));
  return { players, handler, target, ball: interpolate(handler, target, flight), ballHeight: 1.25 + Math.sin(flight * Math.PI) * 2 };
}
