import { describe, expect, it } from "vitest";
import { gamesProjectPlan } from "../icvs/games-project-plan";
import { orderProjectSteps } from "../apps/pages/src/pages/mission-control/components/project-step-order";
import { parseProjectPlan } from "../apps/worker/src/project-plan";

describe("MAX-GAMES planning project", () => {
  it("builds a valid supervised sequence of draft work", () => {
    const plan = gamesProjectPlan("Selene & The Wanderer");
    expect(parseProjectPlan(plan)).toEqual(plan);
    expect(plan.steps.map((step) => step.key)).toEqual(["intake", "market", "requirements", "design", "architecture", "build-plan", "test-plan", "review"]);
    expect(plan.steps.map((step) => step.dependsOn)).toEqual([[], ["intake"], ["market"], ["requirements"], ["design"], ["architecture"], ["build-plan"], ["test-plan"]]);
    expect(plan.steps.every((step) => ["analysis", "writing", "review"].includes(step.capability))).toBe(true);
  });
  it("presents dependent steps in their actual order even when returned alphabetically", () => {
    const steps = [{ stepKey: "architecture" }, { stepKey: "design" }, { stepKey: "intake" }, { stepKey: "requirements" }];
    const dependencies = [{ stepKey: "architecture", dependsOn: "design" }, { stepKey: "design", dependsOn: "requirements" }, { stepKey: "requirements", dependsOn: "intake" }];
    expect(orderProjectSteps(steps, dependencies).map((step) => step.stepKey)).toEqual(["intake", "requirements", "design", "architecture"]);
    expect(steps[0]!.stepKey).toBe("architecture");
    expect(orderProjectSteps(steps, [{ stepKey: "intake", dependsOn: "missing" }])).toHaveLength(steps.length);
  });
  it("keeps step names within the project contract for long titles", () => {
    const plan = gamesProjectPlan("G".repeat(150));
    expect(parseProjectPlan(plan)).toEqual(plan);
    expect(plan.steps.every((step) => step.name.length <= 160)).toBe(true);
  });
});
