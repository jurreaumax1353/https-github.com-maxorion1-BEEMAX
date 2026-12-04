import robotsParser from "robots-parser";
import { boundedJson, hashExtractedText, publicWebUrl } from "./search.js";

type ReaderEnv = { BROWSER?: Pick<BrowserRun, "quickAction">; WEB_ALLOWED_DOMAINS?: string };
type DomainState = { host: string; nextAllowedAt: number; robotsExpiresAt: number; robotsChunks: number };
const userAgent = "MAXInternet";
const minimumDelayMs = 10_000;
const maxRobotsBytes = 512_000;
const maxPageChars = 4000;

export function approvedWebUrl(value: unknown, allowed: string | undefined): string | undefined {
  const url = publicWebUrl(value);
  if (!url) return undefined;
  const host = new URL(url).hostname.toLowerCase();
  if (/%(?:2f|5c)/i.test(new URL(url).pathname)) return undefined;
  const domains = (allowed ?? "").split(",").map((part) => part.trim().toLowerCase()).filter(Boolean);
  return domains.includes(host) ? url : undefined;
}
function normalizeUnreserved(value: string): string {
  return value.replace(/%[0-9a-f]{2}/gi, (encoded) => {
    const char = String.fromCharCode(parseInt(encoded.slice(1), 16));
    return /^[a-z0-9._~-]$/i.test(char) ? char : encoded.toUpperCase();
  });
}
/** Honor the longest declared crawl delay, including conservative delays for other agents. */
function policyDelay(robots: string): number | null {
  let delay = minimumDelayMs;
  for (const line of robots.split(/\r\n|\n|\r/)) {
    const match = line.replace(/#.*$/, "").match(/^\s*crawl-delay\s*:\s*(.*?)\s*$/i);
    if (!match) continue;
    if (!/^\d+(?:\.\d+)?$/.test(match[1]!)) return null;
    const seconds = Number(match[1]);
    if (!Number.isFinite(seconds) || seconds > 86400) return null;
    delay = Math.max(delay, seconds * 1000);
  }
  return delay;
}
async function boundedText(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder(); let text = "", bytes = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > maxRobotsBytes) { await reader.cancel(); throw new Error("robots policy too large"); }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}
function selectPageText(content: string, query: string): string {
  if (content.length <= maxPageChars) return content;
  const terms = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])].slice(0, 20);
  const chunks: { text: string; index: number; score: number }[] = [];
  for (let i = 0; i < content.length; i += 800) {
    const text = content.slice(i, i + 800), lower = text.toLowerCase();
    chunks.push({ text, index: i, score: terms.reduce((score, term) => score + (lower.includes(term) ? 1 : 0), 0) });
  }
  return chunks.sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 4).sort((a, b) => a.index - b.index).map((chunk) => chunk.text).join("\n\n");
}

/** One durable object per approved host serializes robots requests and page reads. */
export class WebDomainReader {
  constructor(private readonly state: DurableObjectState, private readonly env: ReaderEnv) {}
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
    let body: { url?: unknown; query?: unknown };
    try { body = await boundedJson(new Response(request.body), 4096) as typeof body; } catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
    const url = approvedWebUrl(body.url, this.env.WEB_ALLOWED_DOMAINS);
    if (!url || typeof body.query !== "string" || body.query.length > 400 || !this.env.BROWSER) return Response.json({ error: "Page reading unavailable" }, { status: 503 });
    const query = body.query, target = new URL(url); target.hash = "";
    return this.state.blockConcurrencyWhile(async () => {
      const now = Date.now(), host = target.hostname.toLowerCase();
      let stored = await this.state.storage.get<DomainState>("state");
      if (stored && stored.host !== host) return Response.json({ error: "Invalid domain" }, { status: 400 });
      stored ??= { host, nextAllowedAt: 0, robotsExpiresAt: 0, robotsChunks: 0 };
      if (stored.nextAllowedAt > now) return Response.json({ error: "Domain is rate limited" }, { status: 429, headers: { "Retry-After": String(Math.ceil((stored.nextAllowedAt - now) / 1000)) } });
      if (stored.robotsExpiresAt <= now) {
        stored.nextAllowedAt = now + minimumDelayMs;
        await this.state.storage.put("state", stored);
        let response: Response;
        try { response = await fetch(`https://${host}/robots.txt`, { headers: { "User-Agent": userAgent }, redirect: "manual", signal: AbortSignal.timeout(5000) }); }
        catch { return Response.json({ error: "Robots policy unavailable" }, { status: 503 }); }
        if (![200, 404, 410].includes(response.status)) return Response.json({ error: "Robots policy unavailable" }, { status: 503 });
        let robots = "";
        try { if (response.status === 200) robots = await boundedText(response); } catch { return Response.json({ error: "Robots policy unavailable" }, { status: 503 }); }
        const delay = policyDelay(robots);
        if (delay === null) return Response.json({ error: "Robots policy unavailable" }, { status: 503 });
        const parts: string[] = [];
        for (let i = 0; i < robots.length; i += 16000) parts.push(robots.slice(i, i + 16000));
        for (let i = 0; i < parts.length; i++) await this.state.storage.put(`robots:${i}`, parts[i]!);
        stored = { host, nextAllowedAt: now + delay, robotsExpiresAt: now + 3_600_000, robotsChunks: parts.length };
        await this.state.storage.put("state", stored);
        return Response.json({ error: "Domain policy loaded; retry after its crawl delay" }, { status: 429, headers: { "Retry-After": String(Math.ceil(Math.max(0, stored.nextAllowedAt - Date.now()) / 1000)) } });
      }
      let robots = "";
      for (let i = 0; i < stored.robotsChunks; i++) {
        const part = await this.state.storage.get<string>(`robots:${i}`);
        if (part === undefined) return Response.json({ error: "Robots policy unavailable" }, { status: 503 });
        robots += part;
      }
      const parser = robotsParser(`https://${host}/robots.txt`, normalizeUnreserved(robots));
      if (parser.isAllowed(normalizeUnreserved(target.href), userAgent) !== true) return Response.json({ error: "Page disallowed by robots policy" }, { status: 403 });
      const delay = policyDelay(robots);
      if (delay === null) return Response.json({ error: "Robots policy unavailable" }, { status: 503 });
      stored.nextAllowedAt = now + delay;
      await this.state.storage.put("state", stored);
      try {
        const escaped = target.href.replace(/[.*+?^\${}()|[\]\\/]/g, "\\$&");
        const response = await this.env.BROWSER!.quickAction("markdown", { url: target.href,
          allowRequestPattern: [`/^${escaped}$/`], allowResourceTypes: ["document"], setJavaScriptEnabled: false, userAgent,
          gotoOptions: { waitUntil: "domcontentloaded", timeout: 7000 }, actionTimeout: 7000, cacheTTL: 0 });
        if (!response.ok) throw new Error("Page read failed");
        const data = await boundedJson(response, 262144);
        if (!data || typeof data !== "object" || (data as { success?: unknown }).success !== true || typeof (data as { result?: unknown }).result !== "string") throw new Error("Invalid page response");
        const content = (data as { result: string }).result.trim();
        if (!content) throw new Error("Page has no readable content");
        return Response.json({ pageStatus: "read", pageText: selectPageText(content, query), truncated: content.length > maxPageChars,
          contentSha256: await hashExtractedText(content), fetchedAt: new Date().toISOString() });
      } catch { return Response.json({ error: "Page reading unavailable" }, { status: 503 }); }
    });
  }
}
