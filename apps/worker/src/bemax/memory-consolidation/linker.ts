import type { MemoryLink, MemoryNode } from "./types.js";

export class MemoryLinker {
  link(memories: MemoryNode[]): MemoryLink[] {
    if (memories.length > 100) throw new Error("Linking accepts at most 100 memory nodes");
    const links: MemoryLink[] = [];
    for (let i = 0; i < memories.length; i += 1) {
      for (let j = i + 1; j < memories.length; j += 1) {
        const source = memories[i]!;
        const target = memories[j]!;
        if (source.ownerId === target.ownerId && source.type === target.type) {
          links.push({ sourceId: source.id, targetId: target.id, relationship: "relates" });
        }
      }
    }
    return links;
  }
}
