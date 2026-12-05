import { describe, expect, it } from "vitest";
import { simulationCommand } from "../../apps/pages/src/bemax/routing/simulation-command";

describe("BEEMAX local MAX-SIM command", () => {
  it("recognizes an explicit request for the comparison", () => {
    for (const prompt of ["run MAX-SIM comparison", "Please try a max sim example!", "start MAX-SIM"])
      expect(simulationCommand(prompt)).toBe(true);
  });

  it("leaves navigation and other questions to existing routing", () => {
    for (const prompt of ["open MAX-SIM", "simulate my business plan", "run MAX-SIM for New York", "what is MAX-SIM?"])
      expect(simulationCommand(prompt)).toBe(false);
  });
});
