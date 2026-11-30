import type { BemaxToolRegistry } from "../tools/registry.js";

/** Advisory, deterministic tool selection. Selection never executes a tool. */
export class ToolSelector {
  constructor(private readonly registry: BemaxToolRegistry) {}

  select(query: string): string[] {
    const normalized = query.toLocaleLowerCase();
    if (!normalized.trim()) return [];
    const available = new Set(this.registry.list().map((tool) => tool.id));
    const selected = new Set<string>();
    if (/\b(forecast|simulate|scenario|prediction)\b/.test(normalized) && available.has("max-sim.latest")) {
      selected.add("max-sim.latest");
    }
    return [...selected];
  }
}
