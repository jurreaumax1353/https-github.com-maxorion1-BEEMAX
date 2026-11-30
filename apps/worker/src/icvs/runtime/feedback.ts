import type { ICV, ICVFeedback } from "./types.js";

function score(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(`${label} must be a finite number between 0 and 1`);
  }
  return value;
}

/** Applies an observation as a modest weighted update, preserving historical signal. */
export function applyICVFeedback(icv: ICV, feedback: ICVFeedback): ICV {
  if (feedback.icvId !== icv.id) throw new Error("Feedback ICV ID does not match the target ICV");
  const observedEffectiveness = score(feedback.effectiveness, "Effectiveness");
  const observedConfidence = feedback.confidence === undefined
    ? observedEffectiveness
    : score(feedback.confidence, "Confidence");
  const currentEffectiveness = score(icv.effectiveness, "Current effectiveness");
  const currentConfidence = score(icv.confidence, "Current confidence");

  // A prior weight of four dampens single noisy observations while still allowing learning.
  const priorWeight = 4;
  const effectiveness = (currentEffectiveness * priorWeight + observedEffectiveness) / (priorWeight + 1);
  const confidence = (currentConfidence * priorWeight + observedConfidence) / (priorWeight + 1);
  const memoryIds = [...new Set([...icv.memoryIds, ...(feedback.memoryIds ?? [])])];
  const updatedAt = feedback.observedAt ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(updatedAt))) throw new Error("Feedback timestamp must be a valid date");

  return {
    ...icv,
    effectiveness: Number(effectiveness.toFixed(4)),
    confidence: Number(confidence.toFixed(4)),
    memoryIds,
    updatedAt,
  };
}

/** Returns signed deltas to support audit/event storage alongside the updated snapshot. */
export function feedbackDeltas(icv: ICV, feedback: ICVFeedback): Pick<ICV, "confidence" | "effectiveness"> {
  const updated = applyICVFeedback(icv, feedback);
  return {
    confidence: Number((updated.confidence - icv.confidence).toFixed(4)),
    effectiveness: Number((updated.effectiveness - icv.effectiveness).toFixed(4)),
  };
}
