import type { BemaxToolRegistry } from "../tools/registry.js";

/** Advisory deterministic tool selection; selecting a tool never executes it. */
export class ToolSelector {
  constructor(private readonly registry?: BemaxToolRegistry) {}

  select(query: string): string[] {
    const normalized = query.toLocaleLowerCase();
    if (!normalized.trim()) return [];
    const available = this.registry ? new Set(this.registry.list().map((tool) => tool.id)) : undefined;
    const selected: string[] = [];
    const addIfAvailable = (id: string) => {
      if (!available || available.has(id)) selected.push(id);
    };
    if (/\b(forecast|simulate|simulation|scenario|projection|future|predict)\b/.test(normalized)) addIfAvailable("max-sim.latest");
    if (/\b(portfolio|allocation|holdings)\b/.test(normalized)) addIfAvailable("portfolio");
    return [...new Set(selected)];
  }
}
