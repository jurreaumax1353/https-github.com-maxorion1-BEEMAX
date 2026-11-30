import type { SafetyPolicy } from "./safety.js";
import { validateSafetyPolicy } from "./safety.js";

export interface LearningCandidate {
  confidence: number;
  evidenceCount: number;
  peerReviewed: boolean;
  realityValidated: boolean;
}

export type PromotionRejectionReason =
  | "invalid_candidate"
  | "confidence_below_threshold"
  | "insufficient_evidence"
  | "peer_review_required"
  | "reality_validation_required";

export interface PromotionDecision {
  allowed: boolean;
  reasons: PromotionRejectionReason[];
}

export function evaluatePromotion(candidate: LearningCandidate, policy: SafetyPolicy): PromotionDecision {
  validateSafetyPolicy(policy);
  const reasons: PromotionRejectionReason[] = [];
  if (!Number.isFinite(candidate.confidence) || candidate.confidence < 0 || candidate.confidence > 1 ||
    !Number.isSafeInteger(candidate.evidenceCount) || candidate.evidenceCount < 0 ||
    typeof candidate.peerReviewed !== "boolean" || typeof candidate.realityValidated !== "boolean") {
    reasons.push("invalid_candidate");
    return { allowed: false, reasons };
  }
  if (candidate.confidence < policy.minimumConfidence) reasons.push("confidence_below_threshold");
  if (candidate.evidenceCount < policy.minimumEvidenceCount) reasons.push("insufficient_evidence");
  if (policy.requirePeerReview && !candidate.peerReviewed) reasons.push("peer_review_required");
  if (policy.requireRealityValidation && !candidate.realityValidated) reasons.push("reality_validation_required");
  return { allowed: reasons.length === 0, reasons };
}

/** Boolean convenience API for promotion workflows. */
export function allowPromotion(candidate: LearningCandidate, policy: SafetyPolicy): boolean {
  return evaluatePromotion(candidate, policy).allowed;
}
