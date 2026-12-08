import { expect, test } from "./fixtures";

test("creates and restores a world with its guide memory and time", async ({ page, baseURL }) => {
  await page.goto(new URL("/portal/domains/max-games", baseURL).toString());
  const lab = page.getByRole("region", { name: "World lab" });
  const worldName = `Test world ${Date.now()}`;
  await lab.getByLabel("World name").fill(worldName);
  await lab.getByLabel("Player name").fill("Explorer");
  await page.reload();
  await expect(lab.getByLabel("World name")).toHaveValue(worldName);
  await expect(lab.getByLabel("Player name")).toHaveValue("Explorer");
  await lab.getByRole("button", { name: "Create world" }).click();
  await expect(lab.getByText("World hour:")).toContainText("8");
  await lab.getByRole("button", { name: "Help guide" }).click();
  await expect(lab.getByText(/remember your help/)).toBeVisible();
  await lab.getByRole("button", { name: "Advance one hour" }).click();
  await expect(lab.getByText("World hour:")).toContainText("9");
  await lab.getByRole("button", { name: "Enable BEEMAX guide" }).click();
  await expect(lab.getByRole("button", { name: "Ask BEEMAX guide" })).toBeVisible();
  await page.route("**/api/proof-worlds/*/agent", async (route) => route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "BEEMAX guide provider is not configured" }) }));
  await lab.getByRole("button", { name: "Ask BEEMAX guide" }).click();
  await expect(lab.getByRole("alert")).toContainText("not configured");
  await page.reload();
  await lab.getByLabel("Choose a world").selectOption({ label: worldName });
  await expect(lab.getByText("World hour:")).toContainText("9");
  await expect(lab.getByText(/remember your help/)).toBeVisible();
  await expect(lab.getByRole("button", { name: "Ask BEEMAX guide" })).toBeVisible();
  await lab.getByRole("button", { name: "3D view" }).click();
  const canvas = lab.getByLabel("3D view of the fictional world").locator("canvas");
  const fallback = lab.getByText("3D is unavailable in this browser. The map remains available.");
  await expect(canvas.or(fallback)).toBeVisible();
  if (await fallback.isVisible()) {
    await lab.getByRole("button", { name: "2D map" }).click();
    await expect(lab.getByRole("img", { name: /Map:/ })).toBeVisible();
  }
});
