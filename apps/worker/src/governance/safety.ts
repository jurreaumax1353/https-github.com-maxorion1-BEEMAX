export interface SafetyPolicy {
  minimumConfidence: number;
  minimumEvidenceCount: number;
  requirePeerReview: boolean;
  requireRealityValidation: boolean;
  enableMemoryDecay: boolean;
  quarantineNovelPatterns: boolean;
}

export const DEFAULT_POLICY: Readonly<SafetyPolicy> = Object.freeze({
  minimumConfidence: 0.7,
  minimumEvidenceCount: 2,
  requirePeerReview: true,
  requireRealityValidation: true,
  enableMemoryDecay: true,
  quarantineNovelPatterns: true,
});

/** Validate policy values at configuration boundaries before using them. */
export function validateSafetyPolicy(policy: SafetyPolicy): SafetyPolicy {
  if (!Number.isFinite(policy.minimumConfidence) || policy.minimumConfidence < 0 || policy.minimumConfidence > 1) {
    throw new Error("minimumConfidence must be between 0 and 1");
  }
  if (!Number.isSafeInteger(policy.minimumEvidenceCount) || policy.minimumEvidenceCount < 0) {
    throw new Error("minimumEvidenceCount must be a non-negative integer");
  }
  if ([policy.requirePeerReview, policy.requireRealityValidation, policy.enableMemoryDecay, policy.quarantineNovelPatterns]
    .some((value) => typeof value !== "boolean")) {
    throw new Error("Safety policy flags must be booleans");
  }
  return policy;
}
