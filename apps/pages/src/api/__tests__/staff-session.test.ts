import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, revokeStaffSession, setStaffSession, setStaffToken } from "../client";

beforeEach(() => { vi.stubGlobal("window", new EventTarget()); });
afterEach(() => { setStaffToken(""); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("staff session client", () => {
  it("shares a token refresh across concurrent requests", async () => {
    setStaffSession("old-access", "old-refresh", "session-id", 1);
    const fetchMock = vi.fn(async (url: string, options: RequestInit) => {
      if (url === "/api/auth/refresh") return json({ accessToken: "new-access", refreshToken: "new-refresh", sessionId: "session-id", expiresIn: 900 });
      expect(new Headers(options.headers).get("Authorization")).toBe("Bearer new-access");
      return json({ ok: true });
    });
    vi.stubGlobal("fetch", fetchMock);
    await Promise.all([api("/api/session"), api("/api/session")]);
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/auth/refresh")).toHaveLength(1);
  });
  it("reuses a refresh idempotency key after an uncertain network failure", async () => {
    setStaffSession("old-access", "old-refresh", "session-id", 1);
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(json({ accessToken: "new-access", refreshToken: "new-refresh", sessionId: "session-id", expiresIn: 900 }))
      .mockResolvedValueOnce(json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(api("/api/session")).rejects.toThrow("offline");
    await expect(api("/api/session")).resolves.toEqual({ ok: true });
    const first = new Headers(fetchMock.mock.calls[0]![1].headers).get("Idempotency-Key");
    expect(new Headers(fetchMock.mock.calls[1]![1].headers).get("Idempotency-Key")).toBe(first);
  });
  it("reuses a sign-out idempotency key after an uncertain response", async () => {
    setStaffSession("access", "refresh", "session-id", 900);
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(revokeStaffSession()).rejects.toThrow("offline");
    await revokeStaffSession();
    expect(new Headers(fetchMock.mock.calls[0]![1].headers).get("Idempotency-Key"))
      .toBe(new Headers(fetchMock.mock.calls[1]![1].headers).get("Idempotency-Key"));
  });
  it("does not replay an unkeyed mutation after refreshing an expired access token", async () => {
    setStaffSession("old-access", "old-refresh", "session-id", 900);
    const fetchMock = vi.fn().mockResolvedValueOnce(json({ error: "expired" }, 401))
      .mockResolvedValueOnce(json({ accessToken: "new-access", refreshToken: "new-refresh", sessionId: "session-id", expiresIn: 900 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(api("/api/action", { method: "POST", body: "{}" })).rejects.toThrow("Please repeat");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
