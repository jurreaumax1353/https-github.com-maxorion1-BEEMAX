import type { EmergentPattern } from "./discovery.js";
export class NoveltyScorer {
  score(pattern: Pick<EmergentPattern, "sourceDomains" | "insight">, existingInsights: string[]): number {
    const text = pattern.insight.toLocaleLowerCase().trim();
    if (!text) return 0;
    const words = new Set(text.match(/[\p{L}\p{N}]{3,}/gu) ?? []);
    if (!words.size) return 0;
    const similarities = existingInsights.map((existing) => {
      const prior = new Set(existing.toLocaleLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []);
      return [...words].filter((word) => prior.has(word)).length / words.size;
    });
    const textualNovelty = similarities.length ? 1 - Math.max(...similarities) : 1;
    const domainNovelty = Math.min(1, Math.max(0, (new Set(pattern.sourceDomains).size - 1) * 0.2));
    return Number(Math.max(0, Math.min(1, textualNovelty * 0.8 + domainNovelty * 0.2)).toFixed(3));
  }
}
