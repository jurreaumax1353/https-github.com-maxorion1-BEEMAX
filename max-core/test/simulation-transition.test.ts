import { describe, expect, it } from "vitest";
import { SimulationEngine } from "../simulation/engine.js";

function engine() {
  return new SimulationEngine({ id: "test", version: "1", initial: { total: 0 }, dependencies: [], confidence: 0,
    step: (state, { inputs }) => ({ total: state.total + Number(inputs.add) }) });
}

describe("versioned simulation transitions", () => {
  it("replays an identical retry without advancing, even after a later step", () => {
    const simulation = engine();
    const action = { id: "action-1", expectedTick: 0, inputs: { add: 2, metadata: { b: 1, a: 2 } } };
    const first = simulation.advanceOnce(action);
    expect(first).toEqual({ output: { total: 2 }, tick: 1, replayed: false });
    first.output.total = 999;
    simulation.advanceOnce({ id: "action-2", expectedTick: 1, inputs: { add: 3 } });
    const retry = simulation.advanceOnce({ ...action, inputs: { metadata: { a: 2, b: 1 }, add: 2 } });
    expect(retry).toEqual({ output: { total: 2 }, tick: 1, replayed: true });
    retry.output.total = -1;
    expect(simulation.snapshot).toEqual({ total: 5 });
    expect(simulation.exportProvenance().records).toHaveLength(2);
    expect(simulation.verifyReplay()).toEqual({ valid: true, divergence: 0 });
  });

  it("rejects stale ticks and key reuse with different inputs or version", () => {
    const simulation = engine();
    simulation.advanceOnce({ id: "action", expectedTick: 0, inputs: { add: 2 } });
    expect(() => simulation.advanceOnce({ id: "action", expectedTick: 0, inputs: { add: 3 } })).toThrow(/different inputs/);
    expect(() => simulation.advanceOnce({ id: "action", expectedTick: 1, inputs: { add: 2 } })).toThrow(/expected tick/);
    expect(() => simulation.advanceOnce({ id: "other", expectedTick: 0, inputs: { add: 3 } })).toThrow(/tick conflict/);
    expect(simulation.snapshot).toEqual({ total: 2 });
    expect(simulation.exportProvenance().records).toHaveLength(1);
  });

  it("permits only one of two transitions against the same tick", async () => {
    const simulation = engine();
    const attempts = await Promise.allSettled(["first", "second"].map((id) =>
      Promise.resolve().then(() => simulation.advanceOnce({ id, expectedTick: 0, inputs: { add: 1 } }))));
    expect(attempts.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect(simulation.tick).toBe(1);
    expect(simulation.snapshot).toEqual({ total: 1 });
  });

  it("does not commit a failed reducer or invalid transition", () => {
    const simulation = new SimulationEngine({ id: "test", version: "1", initial: 0, dependencies: [], confidence: 0,
      step: (state, { inputs }) => { if (inputs.fail) throw new Error("failed"); return state + 1; } });
    expect(() => simulation.advanceOnce({ id: "retry", expectedTick: 0, inputs: { fail: true } })).toThrow("failed");
    expect(simulation.tick).toBe(0);
    expect(simulation.advanceOnce({ id: "retry", expectedTick: 0, inputs: { fail: false } })).toEqual({ output: 1, tick: 1, replayed: false });
    expect(() => simulation.advanceOnce({ id: "", expectedTick: 1, inputs: {} })).toThrow(TypeError);
    expect(() => simulation.advanceOnce({ id: "x", expectedTick: -1, inputs: {} })).toThrow(TypeError);
    expect(() => simulation.advanceOnce({ id: "x", expectedTick: 1, inputs: null as never })).toThrow(TypeError);
  });
});
