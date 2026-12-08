import { expect, test } from "./fixtures";

test("records a sourced game and displays it after reload", async ({ page, baseURL }) => {
  let items: unknown[] = [];
  let submitted: Record<string, unknown> | undefined;
  await page.route("**/api/sports/observations", async (route) => {
    if (route.request().method() === "POST") {
      expect(route.request().headers()["idempotency-key"]).toMatch(/^[!-~]{8,255}$/);
      submitted = route.request().postDataJSON() as Record<string, unknown>;
      const observation = { ...submitted, id: "synthetic-game", recordedAt: "2024-01-08T00:00:00.000Z" };
      items = [observation];
      await route.fulfill({ status: 201, json: { observation, replayed: false } });
    } else await route.fulfill({ status: 200, json: { items } });
  });
  await page.goto(new URL("/portal/domains/max-sports", baseURL).toString());
  const panel = page.getByRole("region", { name: "Sourced game records" });
  await panel.getByLabel("Game date").fill("2024-01-07");
  await panel.getByLabel("Home team").fill("Example home");
  await panel.getByLabel("Away team").fill("Example away");
  await panel.getByLabel("Home score").fill("21");
  await panel.getByLabel("Away score").fill("14");
  await panel.getByLabel("Source URL").fill("https://example.org/game");
  await panel.getByRole("button", { name: "Record final score" }).click();
  await expect(panel.getByText("Game recorded.")).toBeVisible();
  await expect(panel.getByText("NFL: Example away at Example home")).toBeVisible();
  expect(submitted).toMatchObject({ homeScore: 21, awayScore: 14, sourceUrl: "https://example.org/game" });
  await page.reload();
  await expect(panel.getByText("NFL: Example away at Example home")).toBeVisible();
});

test("retains an interrupted observation and its idempotency key", async ({ page, baseURL }) => {
  const keys: string[] = [];
  await page.route("**/api/sports/observations", async route => {
    if (route.request().method() === "GET") return route.fulfill({ json: { items: [] } });
    keys.push(route.request().headers()["idempotency-key"]!);
    if (keys.length === 1) return route.fulfill({ status: 503, json: { error: "Synthetic outage" } });
    return route.fulfill({ status: 201, json: { replayed: true, observation: { ...route.request().postDataJSON(), id: "synthetic", recordedAt: "2024-01-08T00:00:00Z" } } });
  });
  await page.goto(new URL("/portal/domains/max-sports", baseURL).toString());
  const panel = page.getByRole("region", { name: "Sourced game records" });
  await panel.getByLabel("Game date").fill("2024-01-07");
  await panel.getByLabel("Home team").fill("Example home");
  await panel.getByLabel("Away team").fill("Example away");
  await panel.getByLabel("Home score").fill("21");
  await panel.getByLabel("Away score").fill("14");
  await panel.getByLabel("Source URL").fill("https://example.org/game");
  await panel.getByRole("button", { name: "Record final score" }).click();
  await expect(panel.getByRole("alert")).toContainText("Synthetic outage");
  await page.reload();
  await expect(panel.getByLabel("Home team")).toHaveValue("Example home");
  await panel.getByRole("button", { name: "Record final score" }).click();
  await expect(panel.getByText("Existing record recovered.")).toBeVisible();
  expect(keys).toHaveLength(2);
  expect(keys[1]).toBe(keys[0]);
  await expect(panel.getByLabel("Home team")).toHaveValue("");
});
