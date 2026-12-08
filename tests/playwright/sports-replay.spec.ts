import { expect, test } from "./fixtures";

test("explores the synthetic play and selects a local video without uploading it", async ({ page, baseURL }) => {
  await page.goto(new URL("/portal/domains/max-sports", baseURL).toString());
  const lab = page.getByRole("region", { name: "See the play unfold." });
  await expect(lab.getByText("SYNTHETIC DEMONSTRATION")).toBeVisible();
  await expect(lab.getByRole("img", { name: /Synthetic basketball court/ })).toBeVisible();
  await expect(lab.locator(".replay-scene canvas, .replay-scene svg")).toBeVisible();
  await expect(page.getByText("View the latest completed scenario tree stored for a game.", { exact: false })).toBeVisible();
  await lab.getByRole("button", { name: /Teammate B/ }).click();
  await expect(lab.getByText(/Route B selected/)).toBeVisible();
  await lab.getByLabel("Demo timeline").fill("100");
  await expect(lab.getByText("8.0 / 8.0 s")).toBeVisible();
  await lab.getByRole("button", { name: "Play demo" }).click();
  await expect(lab.getByRole("button", { name: "Pause demo" })).toBeVisible();
  await lab.getByRole("button", { name: "Pause demo" }).click();
  const posts: string[] = [];
  page.on("request", request => { if (request.method() === "POST") posts.push(request.url()); });
  await lab.getByLabel("Choose video").setInputFiles({ name: "local-demo.mp4", mimeType: "video/mp4", buffer: Buffer.from("synthetic") });
  await expect(lab.getByText("local-demo.mp4")).toBeVisible();
  await expect(lab.getByLabel("Your local video")).toHaveAttribute("src", /^blob:/);
  expect(posts).toEqual([]);
  await lab.getByRole("button", { name: "Remove video" }).click();
  await expect(lab.getByLabel("Your local video")).toHaveCount(0);
  await lab.getByLabel("Choose video").setInputFiles({ name: "local-demo.mp4", mimeType: "video/mp4", buffer: Buffer.from("synthetic") });
  await expect(lab.getByText("local-demo.mp4")).toBeVisible();
});
