import { expect, test } from "./fixtures";

test("BEEMAX opens and runs a local comparison without calling a provider", async ({ page, baseURL }) => {
  await page.goto(new URL("/portal/bemax", baseURL).toString());
  const hud = page.getByRole("region", { name: "BEEMAX command surface" });
  await expect(hud.getByText("Conversation ready")).toBeVisible();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  page.on("request", request => requests.push(request.url()));
  await hud.getByLabel("Ask BEEMAX").fill("run MAX-SIM comparison");
  await hud.getByRole("button", { name: "Send" }).click();
  await expect(hud.getByText(/Choose your assumptions/)).toBeVisible();
  const lab = hud.getByRole("region", { name: "What-if lab" });
  await lab.getByLabel("Option A success chance (%)").fill("0");
  await lab.getByLabel("Option B success chance (%)").fill("100");
  await lab.getByLabel("Number of trials").fill("100");
  await lab.getByRole("button", { name: "Run comparison" }).click();
  await expect(lab.getByText("0 successes · 0.0%", { exact: false })).toBeVisible();
  await expect(lab.getByText("100 successes · 100.0%", { exact: false })).toBeVisible();
  await expect(lab.getByText(/Inputs are assumptions, not real-world predictions/)).toBeVisible();
  expect(requests).toEqual([]);
  await hud.getByRole("button", { name: "Close MAX-SIM comparison" }).click();
  await expect(lab).toHaveCount(0);
});
