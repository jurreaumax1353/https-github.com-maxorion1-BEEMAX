import { expect, test } from "./fixtures";

test("keeps BEEMAX commands accessible without runtime status inside the HUD", async ({ page, baseURL }) => {
  await page.goto(new URL("/portal/bemax", baseURL).toString());
  const hud = page.getByRole("region", { name: "BEEMAX command surface" });
  await expect(hud.getByRole("region", { name: "Runtime status" })).toHaveCount(0);
  await expect(hud.getByRole("heading", { name: "BEEMAX", exact: true })).toBeVisible();
  await hud.getByLabel("Ask BEEMAX").fill("Open MAX-SPORTS");
  await hud.getByRole("button", { name: "Send" }).click();
  await expect(page).toHaveURL(/\/portal\/domains\/max-sports$/);
  await expect(page.getByRole("heading", { name: "See the play unfold." })).toBeVisible();
});
