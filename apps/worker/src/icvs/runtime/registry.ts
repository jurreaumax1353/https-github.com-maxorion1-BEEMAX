import type { ICV, ICVRegistration, ICVLifecycleState } from "./types.js";

export class ICVRegistry {
  private readonly records = new Map<string, ICVRegistration>();
  register(icv: ICV): ICVRegistration {
    if (!icv.id.trim() || !icv.name.trim() || this.records.has(icv.id)) throw new Error("Invalid or duplicate ICV");
    if (![icv.confidence, icv.effectiveness].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)) throw new Error("ICV scores must be between 0 and 1");
    const record = { ...icv, state: "registered" as const };
    this.records.set(icv.id, record);
    return record;
  }
  get(id: string): ICVRegistration | undefined { return this.records.get(id); }
  list(): ICVRegistration[] { return [...this.records.values()].map((icv) => ({ ...icv })); }
  update(icv: ICV): void {
    const existing = this.records.get(icv.id);
    if (!existing) throw new Error("ICV is not registered");
    this.records.set(icv.id, { ...icv, state: existing.state });
  }
  transition(id: string, state: ICVLifecycleState): ICVRegistration {
    const icv = this.records.get(id);
    if (!icv) throw new Error("ICV is not registered");
    const allowed: Record<ICVLifecycleState, ICVLifecycleState[]> = {
      registered: ["training", "suspended"], training: ["validated", "suspended"],
      validated: ["certified", "training", "suspended"], certified: ["deployed", "suspended"],
      deployed: ["suspended", "training"], suspended: ["training", "registered"],
    };
    if (state !== icv.state && !allowed[icv.state].includes(state)) throw new Error(`Invalid ICV transition ${icv.state} -> ${state}`);
    const updated = { ...icv, state, updatedAt: new Date().toISOString() };
    this.records.set(id, updated);
    return updated;
  }
}
