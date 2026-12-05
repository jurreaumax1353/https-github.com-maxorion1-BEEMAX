import { describe, expect, it } from "vitest";
import { demoPlayers, demoState } from "../../apps/pages/src/components/sports-replay/demo-play";

describe("synthetic sports replay", () => {
  it("contains two teams and keeps the ball with the handler before the pass", () => {
    expect(demoPlayers.filter(p => p.team === "offense")).toHaveLength(5);
    expect(demoPlayers.filter(p => p.team === "defense")).toHaveLength(5);
    const state = demoState(0.4, "A");
    expect(state.ball).toEqual(state.handler);
  });
  it("ends at the selected teammate without inventing probabilities", () => {
    const a = demoState(1, "A"), b = demoState(1, "B");
    expect(a.ball).toEqual(a.target);
    expect(b.ball).toEqual(b.target);
    expect(a.target).not.toEqual(b.target);
    expect(a).not.toHaveProperty("probability");
  });
  it("clamps timeline values to the supported interval", () => {
    expect(demoState(-5, "A")).toEqual(demoState(0, "A"));
    expect(demoState(4, "B")).toEqual(demoState(1, "B"));
  });
});
