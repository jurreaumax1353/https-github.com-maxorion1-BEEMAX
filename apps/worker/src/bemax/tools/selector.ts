import type { BemaxToolRegistry } from "./registry.js";

/** Query-to-tool hints are advisory; the executor still validates approvals and actor identity. */
export class ToolSelector {
  constructor(private readonly registry?: BemaxToolRegistry) {}

  select(query: string): string[] {
    const lower = query.toLocaleLowerCase();
    const available = this.registry ? new Set(this.registry.list().map((tool) => tool.id)) : undefined;
    const selected: string[] = [];
    const add = (id: string) => { if (!available || available.has(id)) selected.push(id); };
    if (/\b(forecast|simulate|simulation|scenario|projection|future|predict)\b/.test(lower)) add("max-sim.latest");
    if (/\b(portfolio|allocation|holdings)\b/.test(lower)) add("portfolio");
    return [...new Set(selected)];
  }
}
