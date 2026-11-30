import type { MemoryGraph } from "../memory-graph/graph.js";
import type { MemoryNode as GraphMemoryNode } from "../memory-graph/types.js";
import type { MemoryNode, MemoryRepository, MemoryRelationship } from "./types.js";

/** Persistence adapter using Portal's existing owner-scoped D1 memory graph tables. */
export class D1MemoryRepository implements MemoryRepository {
  constructor(private readonly graph: MemoryGraph) {}

  async saveMemory(memory: MemoryNode): Promise<void> {
    const graphNode: Omit<GraphMemoryNode, "id" | "createdAt"> = {
      ownerId: memory.ownerId,
      type: memory.type,
      label: memory.title,
      content: memory.summary,
      metadata: { confidence: memory.confidence, sourceMessageIds: memory.sourceMessageIds ?? [], source: "conversation-consolidation" },
    };
    await this.graph.addNode(graphNode);
  }

  async saveLink(ownerId: string, sourceId: string, targetId: string, relationship: MemoryRelationship): Promise<void> {
    await this.graph.link(ownerId, sourceId, targetId, relationship);
  }

  async related(id: string, ownerId: string): Promise<MemoryNode[]> {
    const neighbors = await this.graph.neighbors(id, ownerId);
    return neighbors.map(({ node }) => ({ id: node.id, ownerId: node.ownerId,
      type: node.type as MemoryNode["type"], title: node.label, summary: node.content,
      confidence: typeof node.metadata?.confidence === "number" ? node.metadata.confidence : 0.5 }));
  }
}
