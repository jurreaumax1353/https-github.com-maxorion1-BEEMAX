import { expect, test } from "./fixtures";

test("sends a reviewed MAX-GAMES project to factory intake", async ({ page, baseURL }) => {
  const projectId = "synthetic-project", productId = "synthetic-product";
  let linked = false;
  await page.route(/\/api\/projects(?:\/|\?|$)/, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/projects") return route.fulfill({ json: { items: [{ id: projectId, name: "Selene", module: "max-games", status: "completed", actor: "dev-bypass" }], hasMore: false, nextCursor: null } });
    if (url.pathname.endsWith("/factory-handoff")) {
      expect(route.request().method()).toBe("POST");
      expect(route.request().postDataJSON()).toEqual({ name: "Selene", description: "A reviewed fictional interactive narrative." });
      linked = true;
      return route.fulfill({ status: 201, json: { projectId, productId, replayed: false } });
    }
    return route.fulfill({ json: { id: projectId, name: "Selene", module: "max-games", status: "completed", actor: "dev-bypass", factoryHandoff: linked ? { productId, createdAt: "2026-12-06T00:00:00Z" } : null, steps: [], dependencies: [], events: [] } });
  });
  await page.goto(new URL("/portal/mission-control", baseURL).toString());
  const projects = page.locator("section").filter({ has: page.getByRole("heading", { name: "Projects", exact: true }) }).last();
  await projects.getByRole("button", { name: "Selene" }).click();
  const handoff = projects.getByRole("region", { name: "Factory handoff" });
  await handoff.getByLabel("Product brief").fill("A reviewed fictional interactive narrative.");
  await handoff.getByRole("button", { name: "Send to Product Factory" }).click();
  await expect(projects.getByRole("link", { name: "Open product" })).toHaveAttribute("href", `/portal/products/${productId}`);
});

test("creates a reviewed-step game planning project", async ({ page, baseURL }) => {
  let posted: { module: string; steps: Array<{ key: string; dependsOn: string[] }> } | null = null;
  await page.route(/\/api\/projects(?:\/|\?|$)/, async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      posted = request.postDataJSON();
      return route.fulfill({ status: 201, json: { id: "game-plan", name: "Selene & The Wanderer", module: "max-games", status: "queued", actor: "dev-bypass", factoryHandoff: null, steps: [], dependencies: [], events: [] } });
    }
    if (new URL(request.url()).pathname === "/api/projects") return route.fulfill({ json: { items: [], hasMore: false, nextCursor: null } });
    return route.fulfill({ json: { id: "game-plan", name: "Selene & The Wanderer", module: "max-games", status: "queued", actor: "dev-bypass", factoryHandoff: null, steps: [], dependencies: [], events: [] } });
  });
  await page.goto(new URL("/portal/mission-control", baseURL).toString());
  const projects = page.locator("section").filter({ has: page.getByRole("heading", { name: "Projects", exact: true }) }).last();
  await projects.getByLabel("Domain").selectOption("max-games");
  await projects.getByLabel("Project objective").fill("Selene & The Wanderer");
  await projects.getByRole("button", { name: "Create game planning project" }).click();
  await expect(projects.getByRole("heading", { name: "Selene & The Wanderer · queued" })).toBeVisible();
  expect(posted).toMatchObject({ module: "max-games" });
  expect(posted!.steps.map((step) => step.key)).toEqual(["intake", "market", "requirements", "design", "architecture", "build-plan", "test-plan", "review"]);
});
