export class VectorSearch {
  similarity(a: number[], b: number[]): number {
    if (!a.length || a.length !== b.length || !a.every(Number.isFinite) || !b.every(Number.isFinite)) return 0;
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (let i = 0; i < a.length; i += 1) {
      const left = a[i]!;
      const right = b[i]!;
      dot += left * right;
      magA += left * left;
      magB += right * right;
    }
    if (magA === 0 || magB === 0) return 0;
    const score = dot / (Math.sqrt(magA) * Math.sqrt(magB));
    return Number.isFinite(score) ? score : 0;
  }

  rank(queryEmbedding: number[], candidates: Array<{ id: string; embedding: number[] }>): Array<{ id: string; score: number }> {
    return candidates.map((candidate) => ({ id: candidate.id, score: this.similarity(queryEmbedding, candidate.embedding) }))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  }
}
