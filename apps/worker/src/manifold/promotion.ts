import type { EmergentPattern, PatternEvaluation } from "./discovery.js";
import type { LearningCandidate } from "../governance/learning-gate.js";
import type { SafetyPolicy } from "../governance/safety.js";
import { evaluatePromotion } from "../governance/learning-gate.js";

export class PatternValidation {
  validate(pattern: EmergentPattern, evidenceCount: number, peerReviewed: boolean, realityValidated: boolean, policy: SafetyPolicy): PatternEvaluation {
    const candidate: LearningCandidate = { confidence: pattern.confidence, evidenceCount, peerReviewed, realityValidated };
    const decision = evaluatePromotion(candidate, policy);
    return { patternId: pattern.id, promoted: decision.allowed, evidenceCount, confidence: pattern.confidence };
  }
}

export class PatternPromotion {
  promote(pattern: EmergentPattern, evaluation: PatternEvaluation): EmergentPattern {
    if (pattern.id !== evaluation.patternId || !evaluation.promoted) throw new Error("Pattern has not passed governance validation");
    return { ...pattern, quarantined: false };
  }
}
