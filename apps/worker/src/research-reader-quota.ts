type QuotaEnv = { RESEARCH_READER_DAILY_LIMIT?: string };

export function researchReaderDailyLimit(raw = "0"): number | undefined {
  const limit = /^\d{1,5}$/.test(raw) ? Number(raw) : NaN;
  return Number.isSafeInteger(limit) && limit >= 0 && limit <= 10000 ? limit : undefined;
}

/** A single named Durable Object counts attempted reader calls across all domains. */
export class ResearchReaderQuota {
  constructor(private readonly state: DurableObjectState, private readonly env: QuotaEnv) {}

  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/reserve") return new Response(null, { status: 404 });
    const limit = researchReaderDailyLimit(this.env.RESEARCH_READER_DAILY_LIMIT);
    if (limit === undefined) return new Response(null, { status: 503 });
    return this.state.blockConcurrencyWhile(async () => {
      const now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
      const previous = await this.state.storage.get<{ day: string; used: number }>("quota");
      if (previous && (typeof previous.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(previous.day) || previous.day > day ||
          !Number.isSafeInteger(previous.used) || previous.used < 0)) return new Response(null, { status: 503 });
      const used = previous?.day === day ? previous.used : 0;
      if (used >= limit) {
        const seconds = Math.max(1, Math.ceil((Date.parse(`${day}T00:00:00.000Z`) + 86_400_000 - now) / 1000));
        return new Response(null, { status: 429, headers: { "Retry-After": String(seconds) } });
      }
      await this.state.storage.put("quota", { day, used: used + 1 });
      return new Response(null, { status: 204 });
    });
  }
}
