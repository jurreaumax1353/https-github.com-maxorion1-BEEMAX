import { SimulationEngine } from "../simulation/engine.js";

/** A small fictional world. All transitions are pure and only run on request. */
export interface Point { x: number; y: number }
export interface ProofWorld {
  modelVersion: 1;
  id: string;
  name: string;
  hour: number;
  player: { name: string; position: Point; velocity: Point };
  resident: { name: string; position: Point; visits: number; reputation: number; lastInteraction: "greet" | "help" | null; agentEnabled?: boolean };
  events: string[];
}
export type WorldAction = { type: "move"; direction: "north" | "south" | "east" | "west" }
  | { type: "interact"; choice: "greet" | "help" }
  | { type: "advance" }
  | { type: "enter" }
  | { type: "enable-agent" };
export interface PhysicsResult { position: Point; velocity: Point; event: string }
export interface MaxPhysicsEngine { tick(position: Point, velocity: Point, deltaTime: number): PhysicsResult }
export interface MaxSimEngine { advance(world: ProofWorld): ProofWorld }

const obstacle = { x: 3, y: 3 };
export const gridPhysics: MaxPhysicsEngine = {
  tick(position, velocity, deltaTime) {
    if (deltaTime !== 1 || !Number.isInteger(position.x) || !Number.isInteger(position.y) ||
        !Number.isInteger(velocity.x) || !Number.isInteger(velocity.y) || Math.abs(velocity.x) + Math.abs(velocity.y) !== 1)
      throw new RangeError("Invalid grid movement");
    const next = { x: position.x + velocity.x, y: position.y + velocity.y };
    const blocked = next.x < 0 || next.x > 6 || next.y < 0 || next.y > 6 || (next.x === obstacle.x && next.y === obstacle.y);
    return blocked ? { position: { ...position }, velocity: { x: 0, y: 0 }, event: "Movement blocked" }
      : { position: next, velocity: { ...velocity }, event: "Player moved" };
  },
};

function record(world: ProofWorld, event: string): ProofWorld {
  return { ...world, events: [...world.events, event].slice(-12) };
}
export const worldSimulation: MaxSimEngine = {
  advance(world) {
    const engine = new SimulationEngine<ProofWorld>({
      id: "proof-world-clock", version: "1.0.0", initial: world, dependencies: [], confidence: 0,
      step(state) { return record({ ...state, hour: state.hour + 1 }, "World advanced one hour"); },
    });
    return engine.advance();
  },
};
export function createProofWorld(id: string, name: string, playerName: string): ProofWorld {
  return { modelVersion: 1, id, name, hour: 8, player: { name: playerName, position: { x: 1, y: 1 }, velocity: { x: 0, y: 0 } },
    resident: { name: "Guide", position: { x: 5, y: 5 }, visits: 0, reputation: 0, lastInteraction: null }, events: ["World created"] };
}
export function applyWorldAction(world: ProofWorld, action: WorldAction): ProofWorld {
  if (action.type === "advance") return worldSimulation.advance(world);
  if (action.type === "enter") throw new Error("Entry requires elapsed time from the host");
  if (action.type === "enable-agent") return record({ ...world, resident: { ...world.resident, agentEnabled: true } }, "BEEMAX guide enabled");
  if (action.type === "interact") {
    const resident = { ...world.resident, visits: world.resident.visits + 1,
      reputation: Math.min(100, world.resident.reputation + (action.choice === "help" ? 2 : 1)), lastInteraction: action.choice };
    return record({ ...world, resident }, action.choice === "help" ? "You helped the guide" : "You greeted the guide");
  }
  const directions: Record<"north" | "south" | "east" | "west", Point> = {
    north: { x: 0, y: -1 }, south: { x: 0, y: 1 }, east: { x: 1, y: 0 }, west: { x: -1, y: 0 },
  };
  const result = gridPhysics.tick(world.player.position, directions[action.direction], 1);
  return record({ ...world, player: { ...world.player, position: result.position, velocity: result.velocity } }, result.event);
}
export function guideResponse(world: ProofWorld): string {
  const { visits, lastInteraction } = world.resident;
  if (visits === 0) return "Welcome. I will remember our interaction here.";
  return lastInteraction === "help" ? `Welcome back, ${world.player.name}. I remember your help. We have met ${visits} ${visits === 1 ? "time" : "times"}.`
    : `Welcome back, ${world.player.name}. I remember your greeting. We have met ${visits} ${visits === 1 ? "time" : "times"}.`;
}
