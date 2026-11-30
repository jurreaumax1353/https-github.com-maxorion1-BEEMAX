export interface PlanStep { id: string; description: string; tool?: string; input?: Record<string, unknown> }
export interface Plan { goal: string; steps: PlanStep[] }

/** Creates a transparent, bounded plan; it does not execute tools. */
export function plan(goal: string, maxSteps = 8): Plan {
  const normalized = goal.trim();
  if (!normalized || normalized.length > 4_000) throw new Error("Goal must be between 1 and 4000 characters");
  const steps = normalized.split(/\n+|(?<=[.!?])\s+/).map((description) => description.trim()).filter(Boolean)
    .slice(0, Math.max(1, Math.min(Math.floor(maxSteps), 20)))
    .map((description, index) => ({ id: `step-${index + 1}`, description }));
  return { goal: normalized, steps };
}
