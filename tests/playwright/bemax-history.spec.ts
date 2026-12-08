import { expect, test } from "./fixtures";

test("reopens saved chat and sources, continues it, and starts a new conversation", async ({ page, baseURL }) => {
  const old = { id: "old", title: "Earlier conversation", createdAt: "2026-01-01T10:00:00Z", updatedAt: "2026-01-01T10:00:00Z" };
  const conversations = [old];
  const histories: Record<string, unknown[]> = { old: [
    { id: "m1", role: "user", content: "Earlier question" },
    { id: "m2", role: "assistant", content: "Earlier answer", metadata: { webSources: [
      { id: "source", title: "Example source", url: "https://example.org/evidence", snippet: "Evidence excerpt", pageStatus: "not_attempted" },
      { id: "bad", title: "Unsafe source", url: "javascript:alert(1)", snippet: "Bad" },
    ] } },
  ] };
  let created = 0;
  const chatIds: string[] = [];
  await page.route("**/api/bemax/conversations**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/messages")) {
      const id = decodeURIComponent(path.split("/")[4]!);
      return route.fulfill({ json: histories[id] ?? [] });
    }
    if (request.method() === "GET") return route.fulfill({ json: conversations });
    const id = `new-${++created}`;
    const item = { ...old, id, title: "New conversation" };
    conversations.unshift(item); histories[id] = [];
    return route.fulfill({ status: 201, json: item });
  });
  await page.route("**/api/bemax/memory**", route => route.fulfill({ json: [] }));
  await page.route("**/api/bemax/chat", async (route) => {
    const body = route.request().postDataJSON() as { conversationId: string; message: string };
    chatIds.push(body.conversationId);
    histories[body.conversationId]!.push({ id: "m3", role: "user", content: body.message }, { id: "m4", role: "assistant", content: "Synthetic response" });
    await route.fulfill({ json: { response: "Synthetic response", confidence: 0.5, memoriesUsed: [] } });
  });
  await page.goto(new URL("/portal/bemax", baseURL).toString());
  const hud = page.getByRole("region", { name: "BEEMAX command surface" });
  await expect(hud.getByText("Conversation ready")).toBeVisible();
  await expect(hud.getByText("Earlier question")).toBeVisible();
  expect(created).toBe(0);
  await hud.getByText("Sources for this answer").click();
  await expect(hud.getByRole("link", { name: "Example source" })).toHaveAttribute("href", "https://example.org/evidence");
  await expect(hud.getByText("Unsafe source")).toHaveCount(0);
  await hud.getByLabel("Ask BEEMAX").fill("Hello there");
  await hud.getByRole("button", { name: "Send" }).click();
  await expect(hud.getByText("Synthetic response").first()).toBeVisible();
  expect(chatIds).toEqual(["old"]);
  await hud.getByRole("button", { name: "New conversation", exact: true }).click();
  await expect(hud.getByText("Earlier question")).toHaveCount(0);
  await hud.getByText("Recent conversations", { exact: true }).click();
  await hud.getByRole("button", { name: /Earlier conversation/ }).click();
  await expect(hud.getByText("Hello there")).toBeVisible();
  await expect(hud.getByText("Synthetic response").first()).toBeVisible();
  await hud.getByLabel("Ask BEEMAX").fill("Unsent draft survives reload");
  await hud.getByLabel("Game ID").fill("saved-tool-game");
  await page.reload();
  await expect(hud.getByText("Conversation ready")).toBeVisible();
  await expect(hud.getByText("Earlier question")).toBeVisible();
  await expect(hud.getByLabel("Ask BEEMAX")).toHaveValue("Unsent draft survives reload");
  await expect(hud.getByLabel("Game ID")).toHaveValue("saved-tool-game");
});
