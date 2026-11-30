import { describe, expect, it } from "vitest";
import { EmbeddingService } from "../src/bemax/embeddings/service.js";
import type { EmbeddingProvider } from "../src/bemax/embeddings/provider.js";
import type { EmbeddingRepository, MemoryEmbedding } from "../src/bemax/embeddings/types.js";

class FakeProvider implements EmbeddingProvider {
  async embed(text: string): Promise<number[]> {
    const normalized = text.toLocaleLowerCase();
    // Toy semantic fixture: marketplace growth, revenue, adoption and sales share one axis.
    return [/(growth|revenue|adoption|sales|expansion)/.test(normalized) ? 1 : 0,
      /(risk|decline|loss)/.test(normalized) ? 1 : 0.1];
  }
}

class FakeRepository implements EmbeddingRepository {
  readonly data: MemoryEmbedding[] = [];
  async save(memory: MemoryEmbedding): Promise<void> {
    const index = this.data.findIndex((item) => item.memoryId === memory.memoryId && item.ownerId === memory.ownerId);
    if (index >= 0) this.data[index] = memory;
    else this.data.push(memory);
  }
  async get(memoryId: string, ownerId: string): Promise<MemoryEmbedding | null> {
    return this.data.find((item) => item.memoryId === memoryId && item.ownerId === ownerId) ?? null;
  }
  async all(ownerId: string): Promise<MemoryEmbedding[]> { return this.data.filter((item) => item.ownerId === ownerId); }
}

describe("EmbeddingService", () => {
  it("indexes and returns ranked owner-scoped semantic matches", async () => {
    const provider = new FakeProvider();
    const repository = new FakeRepository();
    const service = new EmbeddingService(provider, repository);
    await service.index("market-memory", "Marketplace revenue adoption and sales are growing", "org:one");
    await service.index("risk-memory", "Risk of revenue loss and decline", "org:one");
    await service.index("other-owner", "Marketplace growth and expansion", "org:two");

    const results = await service.search("show marketplace growth", "org:one");
    expect(results[0]?.memoryId).toBe("market-memory");
    expect(results.map((item) => item.memoryId)).not.toContain("other-owner");
  });

  it("preserves createdAt when refreshing an existing embedding", async () => {
    const repository = new FakeRepository();
    const service = new EmbeddingService(new FakeProvider(), repository);
    await service.index("memory-1", "first version", "org:one");
    const createdAt = repository.data[0]!.createdAt;
    await service.index("memory-1", "updated version", "org:one");
    expect(repository.data[0]!.createdAt).toBe(createdAt);
    expect(repository.data[0]!.updatedAt).not.toBe("");
  });
});
