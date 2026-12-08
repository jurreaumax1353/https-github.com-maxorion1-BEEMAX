import { describe, expect, it } from "vitest";
import { analyzeSportsForm } from "../analytics/sports-form.js";

describe("sports form analysis", () => {
  it("compares the supplied margins and keeps the team identity", () => {
    expect(analyzeSportsForm({ name: "  Example team  " }, { scored: 10, conceded: 20 }, { scored: 30, conceded: 21 })).toEqual({
      team: { name: "Example team" },
      earlier: { scored: 10, conceded: 20, margin: -10 },
      recent: { scored: 30, conceded: 21, margin: 9 },
      marginChange: 19,
    });
  });

  it("reports a falling or unchanged margin without assigning a prediction", () => {
    expect(analyzeSportsForm({ name: "Test" }, { scored: 6, conceded: 3 }, { scored: 1, conceded: 3 }).marginChange).toBe(-5);
    expect(analyzeSportsForm({ name: "Test" }, { scored: 0, conceded: 0 }, { scored: 1, conceded: 1 }).marginChange).toBe(0);
  });

  it("rejects incomplete, invalid or unbounded inputs", () => {
    const valid = { scored: 1, conceded: 0 };
    for (const invalid of [-1, 0.5, 1000, NaN, Infinity])
      expect(() => analyzeSportsForm({ name: "Test" }, valid, { ...valid, scored: invalid })).toThrow(RangeError);
    expect(() => analyzeSportsForm({ name: " " }, valid, valid)).toThrow(TypeError);
    expect(() => analyzeSportsForm({ name: "x".repeat(81) }, valid, valid)).toThrow(TypeError);
  });
});
