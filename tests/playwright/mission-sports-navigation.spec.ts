import { expect, test } from "./fixtures";

test("opens MAX-SPORTS from Mission Control and returns", async ({ page, baseURL }) => {
  await page.goto(new URL("/portal/mission-control", baseURL).toString());
  const workspaces = page.getByRole("navigation", { name: "Ecosystem workspaces" });
  await expect(workspaces.getByRole("link", { name: "BEEMAX" })).toHaveAttribute("href", "/portal/bemax");
  await expect(workspaces.getByRole("link", { name: "Marketplace" })).toHaveAttribute("href", "/portal/marketplace");
  await workspaces.getByRole("link", { name: "MAX-SPORTS" }).click();
  await expect(page).toHaveURL(/\/portal\/domains\/max-sports$/);
  await expect(page.getByRole("heading", { name: /See the game/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "See the play unfold." })).toBeVisible();
  await page.getByRole("link", { name: "Open scenario lab" }).click();
  await expect(page.getByRole("heading", { name: /Scenario branches/ })).toBeVisible();
  await page.getByRole("link", { name: "← Mission Control" }).click();
  await expect(page).toHaveURL(/\/portal\/mission-control$/);
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "MAX-SPORTS" })).toBeVisible();
});
