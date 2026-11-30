import type { ICVLifecycleState } from "./types.js";
import type { ICVRegistry } from "./registry.js";

export class ICVLifecycle {
  constructor(private readonly registry: ICVRegistry) {}
  transition(icvId: string, next: ICVLifecycleState) { return this.registry.transition(icvId, next); }
  canExecute(icvId: string): boolean { return this.registry.get(icvId)?.state === "deployed"; }
}
