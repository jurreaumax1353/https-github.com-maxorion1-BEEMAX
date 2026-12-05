import { describe, expect, it } from "vitest";
import { runScenario } from "../../apps/pages/src/components/max-sim/scenario-lab";

describe("MAX-SIM what-if model", () => {
  it("uses the input probabilities at their boundaries", () => {
    expect(runScenario({ chanceA: 0, chanceB: 100, trials: 1000, seed: 42 }))
      .toMatchObject({ successesA: 0, successesB: 1000, replayVerified: true });
  });
  it("replays the same inputs and compares options with a shared sample", () => {
    const inputs = { chanceA: 55, chanceB: 45, trials: 1000, seed: 42 };
    const result = runScenario(inputs);
    expect(runScenario(inputs)).toEqual(result);
    expect(result.replayVerified).toBe(true);
    expect(result.successesA).toBeGreaterThanOrEqual(result.successesB);
    expect(result.successesA).toBeGreaterThan(450);
    expect(result.successesA).toBeLessThan(650);
    expect(runScenario({ ...inputs, seed: 43 }).successesA).not.toBe(result.successesA);
  });
  it("rejects invalid or unbounded input", () => {
    const valid = { chanceA: 50, chanceB: 50, trials: 1000, seed: 42 };
    for (const invalid of [{ chanceA: -1 }, { chanceB: 101 }, { chanceA: NaN }, { trials: 10001 }, { trials: 1.5 }, { seed: 0 }])
      expect(() => runScenario({ ...valid, ...invalid })).toThrow(RangeError);
  });
});
