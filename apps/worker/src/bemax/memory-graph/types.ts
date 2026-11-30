export type MemoryNodeType = "conversation" | "evidence" | "decision" | "task" | "portfolio" | "entity" | "risk" | "opportunity" | "brief";

export interface MemoryNode {
  id: string;
  ownerId: string;
  type: MemoryNodeType;
  label: string;
  content: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface MemoryEdge {
  id: string;
  ownerId: string;
  sourceId: string;
  targetId: string;
  relation: string;
  createdAt: string;
}
