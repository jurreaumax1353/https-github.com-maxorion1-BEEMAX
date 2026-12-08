import { expect, test } from "./fixtures";

test("opens Marketplace from BEEMAX and keeps BEEMAX available on the operations page", async ({ page, baseURL }) => {
  await page.goto(new URL("/portal/bemax", baseURL).toString());
  await page.getByLabel("Ask BEEMAX").fill("Open Marketplace");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page).toHaveURL(/\/portal\/marketplace$/);
  await expect(page.getByRole("heading", { name: /Made\. Released\. Discovered/ })).toBeVisible();
  const storefront = page.getByRole("link", { name: /Open Marketplace storefront/ });
  await expect(storefront).toHaveAttribute("href", "https://market-place.maxjurrreau1350.workers.dev/");
  await expect(storefront).toHaveAttribute("target", "_blank");
  await page.getByRole("button", { name: "Ask BEEMAX" }).click();
  const panel = page.getByRole("region", { name: "BEEMAX in Marketplace" });
  await expect(panel.getByText("BEEMAX does not automatically receive Marketplace data.", { exact: false })).toBeVisible();
  await panel.getByLabel("Ask BEEMAX").fill("Help me plan a Marketplace release");
  await panel.getByRole("button", { name: "Hide BEEMAX" }).click();
  await panel.getByRole("button", { name: "Ask BEEMAX" }).click();
  await expect(panel.getByLabel("Ask BEEMAX")).toHaveValue("Help me plan a Marketplace release");
});
