import { describe, expect, it } from "vitest";
import { VectorSearch } from "../src/bemax/embeddings/vector-search.js";

describe("VectorSearch", () => {
  it("scores identical vectors as one", () => {
    expect(new VectorSearch().similarity([1, 0], [1, 0])).toBeCloseTo(1);
  });

  it("scores orthogonal vectors as zero and rejects incompatible dimensions", () => {
    const search = new VectorSearch();
    expect(search.similarity([1, 0], [0, 1])).toBeCloseTo(0);
    expect(search.similarity([1, 0], [1])).toBe(0);
  });

  it("ranks most similar candidates first deterministically", () => {
    const ranked = new VectorSearch().rank([1, 0], [
      { id: "b", embedding: [0, 1] },
      { id: "c", embedding: [1, 0] },
      { id: "a", embedding: [1, 0] },
    ]);
    expect(ranked.map(({ id }) => id)).toEqual(["a", "c", "b"]);
  });
});
