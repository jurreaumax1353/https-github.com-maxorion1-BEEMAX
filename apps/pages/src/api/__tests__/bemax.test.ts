import { afterEach, describe, expect, it, vi } from "vitest";
import { api, apiWithRetry, makeApiError } from "../client";
import { assignResearch, createResearchWorkflow, resolveResearch } from "../workflows";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("BEEMAX API reliability", () => {
  it("parses JSON error payloads", () => expect(makeApiError(401, { error: "Sign-in required" }).message).toBe("Sign-in required"));
  it("extracts text errors and does not expose HTML markup", () => {
    expect(makeApiError(502, "Upstream unavailable").message).toBe("Upstream unavailable");
    expect(makeApiError(503, "<!doctype html><title>Error</title>").message).toBe("API Error 503");
  });
  it("handles an HTML API failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>Gateway error</html>", { status: 500, headers: { "Content-Type": "text/html" } })));
    await expect(api("/api/bemax/test")).rejects.toMatchObject({ status: 500 });
  });
  it("retries a transient read and succeeds on the third attempt", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new Error("offline")).mockResolvedValue(new Response(JSON.stringify({ items: [] }), { headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(apiWithRetry("/api/bemax/memory?q=test")).resolves.toEqual({ items: [] });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
  it("stops after three failed attempts", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("offline")); vi.stubGlobal("fetch", fetchMock);
    await expect(apiWithRetry("/api/bemax/memory?q=test")).rejects.toThrow("offline");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
  it("does not retry unauthorized responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } })); vi.stubGlobal("fetch", fetchMock);
    await expect(apiWithRetry("/api/bemax/memory?q=test")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("submits an explicit research workflow once and never retries an uncertain write", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);
    await expect(createResearchWorkflow("Research regulations", "synthetic-request-1")).rejects.toThrow("offline");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/workflows");
    expect(options.method).toBe("POST");
    expect(new Headers(options.headers).get("Idempotency-Key")).toBe("synthetic-request-1");
    expect(JSON.parse(options.body as string)).toEqual({ name: "Research regulations", module: "max-sport", type: "research" });
  });
  it("retries transient resolution failures with the same idempotency key", async () => {
    vi.useFakeTimers();
    const unavailable = () => new Response(JSON.stringify({ error: "unavailable" }), { status: 503, headers: { "Content-Type": "application/json" } });
    const fetchMock = vi.fn().mockResolvedValueOnce(unavailable()).mockResolvedValueOnce(unavailable())
      .mockResolvedValueOnce(new Response(JSON.stringify({ selectedIcv: "research-icv" }), { headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const result = resolveResearch("workflow-id", "synthetic-resolve-key");
    await vi.advanceTimersByTimeAsync(5000);
    await vi.advanceTimersByTimeAsync(15000);
    await expect(result).resolves.toEqual({ selectedIcv: "research-icv" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    for (const [, options] of fetchMock.mock.calls) expect(new Headers(options.headers).get("Idempotency-Key")).toBe("synthetic-resolve-key");
  });
  it("retries assignment creation on transient failures but not conflicts", async () => {
    vi.useFakeTimers();
    const unavailable = () => new Response(JSON.stringify({ error: "unavailable" }), { status: 503, headers: { "Content-Type": "application/json" } });
    const fetchMock = vi.fn().mockResolvedValueOnce(unavailable()).mockResolvedValueOnce(unavailable())
      .mockResolvedValueOnce(new Response(JSON.stringify({ assignmentId: "a", status: "assigned" }), { headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const result = assignResearch("workflow-id", "synthetic-assign-key");
    await vi.advanceTimersByTimeAsync(5000);
    await vi.advanceTimersByTimeAsync(15000);
    await expect(result).resolves.toMatchObject({ assignmentId: "a" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    for (const [, options] of fetchMock.mock.calls) expect(new Headers(options.headers).get("Idempotency-Key")).toBe("synthetic-assign-key");
    fetchMock.mockReset().mockResolvedValue(new Response(JSON.stringify({ error: "conflict" }), { status: 409, headers: { "Content-Type": "application/json" } }));
    await expect(assignResearch("workflow-id", "synthetic-other-key")).rejects.toMatchObject({ status: 409 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
