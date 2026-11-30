import type { MemoryNode } from "../memory-graph/types.js";

export class SemanticSearch {
  search(query: string, memories: MemoryNode[]): MemoryNode[] {
    const terms = query.toLocaleLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? [];
    if (!terms.length) return [];
    return memories.filter((memory) => {
      const searchable = `${memory.label}\n${memory.content}`.toLocaleLowerCase();
      return terms.some((term) => searchable.includes(term));
    });
  }
}
