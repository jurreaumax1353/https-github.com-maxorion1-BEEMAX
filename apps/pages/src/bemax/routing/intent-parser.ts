import type { PortalIntent } from "./types";

const navigationTargets: Array<{ target: string; patterns: RegExp[] }> = [
  { target: "marketplace", patterns: [/\bmarketplace\b/i] },
  { target: "governance", patterns: [/\bgovernance\b/i, /\bgovernance alerts?\b/i] },
  { target: "products", patterns: [/\bproducts?\b/i, /\bicvs?\b/i] },
  { target: "analytics", patterns: [/\banalytics\b/i] },
  { target: "forecasting", patterns: [/\bforecasting\b/i] },
  { target: "runtime", patterns: [/\bruntime\b/i] },
  { target: "ecosystem", patterns: [/\becosystem\b/i] },
  { target: "institute", patterns: [/\binstitute\b/i] },
  { target: "portfolio", patterns: [/\bportfolio\b/i] },
  { target: "bemax", patterns: [/\bbemax\b/i, /\bbeemax\b/i] },
];

export function parseIntent(query: string): PortalIntent {
  const normalized = query.trim();
  const lower = normalized.toLowerCase();

  // Distinguish a request to run a scenario from a request to open the forecasting page.
  if (/\b(run|simulate|start)\b.*\b(forecast|simulation|scenario)\b/i.test(normalized) ||
      /\b(simulate|run simulation)\b/i.test(normalized)) {
    return { type: "simulate", target: "max-sim", confidence: 0.95, originalQuery: query };
  }

  const explicitNavigation = /\b(open|show|view|go to|navigate to)\b/i.test(normalized);
  if (explicitNavigation) {
    for (const route of navigationTargets) {
      if (route.patterns.some((pattern) => pattern.test(lower))) {
        return { type: "navigate", target: route.target, confidence: 0.95, originalQuery: query };
      }
    }
    if (/\b(max[- ]sports|sports)\b/i.test(normalized)) {
      return { type: "query", target: "", confidence: 0.5, originalQuery: query };
    }
  }

  return { type: "query", target: "", confidence: 0.5, originalQuery: query };
}
