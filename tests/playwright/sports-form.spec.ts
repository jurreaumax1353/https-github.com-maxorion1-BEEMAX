import { expect, test } from "./fixtures";

test("compares user-entered game scores locally and clears stale results", async ({ page, baseURL }) => {
  await page.goto(new URL("/portal/domains/max-sports", baseURL).toString());
  const form = page.getByRole("region", { name: "Team form" });
  await form.getByLabel("Team name").fill("Example Eagles");
  await form.getByLabel("Earlier game: points scored").fill("14");
  await form.getByLabel("Earlier game: points conceded").fill("21");
  await form.getByLabel("Recent game: points scored").fill("28");
  await form.getByLabel("Recent game: points conceded").fill("17");
  const requests: string[] = [];
  page.on("request", (request) => { if (request.method() === "POST") requests.push(request.url()); });
  await form.getByRole("button", { name: "Analyze form" }).click();
  await expect(form.getByRole("heading", { name: "Example Eagles" })).toBeVisible();
  await expect(form.getByText("Earlier margin: -7 · Recent margin: +11")).toBeVisible();
  await expect(form.getByText("Change in margin: +18 points")).toBeVisible();
  await page.reload();
  await expect(form.getByLabel("Team name")).toHaveValue("Example Eagles");
  await expect(form.getByText("Change in margin: +18 points")).toBeVisible();
  await form.getByLabel("Recent game: points scored").fill("27");
  await expect(form.getByText("Change in margin: +18 points")).toHaveCount(0);
  expect(requests).toEqual([]);
});
