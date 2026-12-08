import { describe, expect, it } from "vitest";
import { parseProjectPlan } from "../../apps/worker/src/project-plan";

describe("project dependency plans", () => {
  const research = { key: "research", name: "Collect sources", capability: "research", dependsOn: [] };
  const writing = { key: "writing", name: "Draft report", capability: "writing", dependsOn: ["research"] };
  it("accepts an explicit dependency graph", () => {
    expect(parseProjectPlan({ name: "Project", module: "max-sport", steps: [writing, research] })?.steps).toHaveLength(2);
  });
  it("rejects cycles, missing dependencies, duplicates and unsupported capabilities", () => {
    for (const steps of [
      [{ ...research, dependsOn: ["writing"] }, writing],
      [research, { ...writing, dependsOn: ["absent"] }],
      [research, research],
      [{ ...research, capability: "governance" }],
    ]) expect(parseProjectPlan({ name: "Project", module: "max-sport", steps })).toBeNull();
  });
});
