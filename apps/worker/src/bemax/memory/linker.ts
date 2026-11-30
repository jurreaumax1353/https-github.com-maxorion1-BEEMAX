import type { MemoryGraph } from "../memory-graph/graph.js";
import type { MemoryNode } from "../memory-graph/types.js";

const STOP_WORDS = new Set(["about", "after", "again", "also", "because", "before", "being", "between", "could", "does", "from", "have", "into", "more", "most", "other", "should", "their", "there", "these", "they", "this", "through", "under", "very", "what", "when", "where", "which", "while", "with", "would"]);

function terms(node: MemoryNode): Set<string> {
  return new Set(`${node.label} ${node.content}`.toLocaleLowerCase().match(/[\p{L}\p{N}]{4,}/gu)?.filter((word) => !STOP_WORDS.has(word)) ?? []);
}

/** Links same-owner memories that share sufficiently distinctive terms. */
export class MemoryLinker {
  constructor(private readonly graph: MemoryGraph) {}

  async linkRelated(nodes: MemoryNode[], minimumSharedTerms = 2): Promise<number> {
    if (nodes.length > 100) throw new Error("Linking accepts at most 100 memory nodes at a time");
    const threshold = Math.max(1, Math.min(Math.floor(minimumSharedTerms), 10));
    let linksCreated = 0;
    for (let left = 0; left < nodes.length; left += 1) {
      for (let right = left + 1; right < nodes.length; right += 1) {
        const a = nodes[left]!;
        const b = nodes[right]!;
        if (a.ownerId !== b.ownerId) continue;
        const termsA = terms(a);
        const shared = [...terms(b)].filter((term) => termsA.has(term));
        if (shared.length < threshold) continue;
        await this.graph.link(a.ownerId, a.id, b.id, "related_to");
        linksCreated += 1;
      }
    }
    return linksCreated;
  }
}
