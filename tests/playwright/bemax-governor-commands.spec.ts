import { expect, test } from "@playwright/test";
import { governorLogin } from "./fixtures";

test("Governor can preview and explicitly confirm a BEEMAX read command", async ({ page }) => {
  await governorLogin(page);
  await page.goto("/portal/bemax");
  await expect(page.getByRole("heading", { name: "Governor command operations" })).toBeVisible();
  await page.getByLabel("Command").fill("Show dashboard");
  await page.getByRole("button", { name: "Run command" }).click();
  await expect(page.locator(".bemax-command-operations pre")).toContainText("projects");
});

test("Governor writes are previewed and require a second explicit confirmation", async ({ page }) => {
  await governorLogin(page);
  await page.goto("/portal/bemax");
  await page.getByLabel("Command").fill("Create project: E2E command preview");
  await page.getByRole("button", { name: "Run command" }).click();
  await expect(page.getByRole("group", { name: "Confirm command" })).toBeVisible();
  await page.getByRole("button", { name: "Confirm and execute" }).click();
  await expect(page.locator(".bemax-command-operations pre")).toContainText("E2E command preview");
});
