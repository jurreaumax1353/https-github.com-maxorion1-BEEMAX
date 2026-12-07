import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures";

test("draws, undoes and prepares artwork for an explicit seller submission", async ({ page, baseURL }) => {
  let uploaded: Record<string, unknown> | undefined;
  await page.route("**/api/account", route => route.fulfill({ json: { id: "synthetic-owner", name: "Synthetic" } }));
  await page.route("**/api/seller/submissions", async route => {
    if (route.request().method() === "GET") return route.fulfill({ json: { items: [], uploadsEnabled: true } });
    uploaded = route.request().postDataJSON() as Record<string, unknown>;
    return route.fulfill({ status: 201, json: { replayed: false, item: { id: "synthetic" } } });
  });
  await page.goto(new URL("/art/studio", baseURL).toString());
  await expect(page.getByRole("heading", { name: "Make something yours." })).toBeVisible();
  const surface = page.locator("canvas");
  await expect(surface).toBeVisible();
  const pixel = () => surface.evaluate((el: HTMLCanvasElement) => Array.from(el.getContext("2d")!.getImageData(100,100,1,1).data));
  expect(await pixel()).toEqual([255,255,255,255]);
  const box = (await surface.boundingBox())!;
  await page.mouse.move(box.x + box.width * 100 / 640, box.y + box.height * 100 / 480);
  await page.mouse.down(); await page.mouse.up();
  expect(await pixel()).not.toEqual([255,255,255,255]);
  await page.getByRole("button", { name: "Undo" }).click();
  expect(await pixel()).toEqual([255,255,255,255]);
  await surface.focus();
  await page.keyboard.press("Space");
  const center = await surface.evaluate((el: HTMLCanvasElement) => Array.from(el.getContext("2d")!.getImageData(320,240,1,1).data));
  expect(center).not.toEqual([255,255,255,255]);
  await page.getByRole("button", { name: "Prepare for review" }).click();
  await expect(page).toHaveURL(/\/sell$/);
  await expect(page.getByText("MAX-ART image ready for review.", { exact: false })).toBeVisible();
  expect(uploaded).toBeUndefined();
  await page.getByLabel("Title").fill("A sketch");
  await page.getByLabel("Description").fill("An original local sketch.");
  await page.getByLabel("I have the rights to submit this content.").check();
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("Submission received for review.")).toBeVisible();
  expect(uploaded).toMatchObject({ title: "A sketch", category: "art", fileName: "max-art.png", rightsConfirmed: true });
  expect(uploaded?.contentBase64).toMatch(/^iVBORw0KGgo/);
  await expect(page.getByText("MAX-ART image ready for review.", { exact: false })).toHaveCount(0);
});

test("restores the canvas after reload", async ({ page, baseURL }) => {
  await page.goto(new URL("/art/studio", baseURL).toString());
  const canvas = page.locator("canvas");
  await expect(page.getByRole("button", { name: "Download PNG" })).toBeEnabled();
  await canvas.click({ position: { x: 100, y: 100 } });
  const point = await canvas.evaluate((el: HTMLCanvasElement) => ({ x: Math.floor(100 * el.width / el.clientWidth), y: Math.floor(100 * el.height / el.clientHeight) }));
  const original = await canvas.evaluate((el: HTMLCanvasElement, point) => Array.from(el.getContext("2d")!.getImageData(point.x, point.y, 1, 1).data), point);
  expect(original).not.toEqual([255, 255, 255, 255]);
  await page.reload();
  await expect(page.getByRole("button", { name: "Download PNG" })).toBeEnabled();
  const pixel = await canvas.evaluate((el: HTMLCanvasElement, point) => Array.from(el.getContext("2d")!.getImageData(point.x, point.y, 1, 1).data), point);
  expect(pixel).not.toEqual([255, 255, 255, 255]);
});

test("keeps large artwork in the studio instead of submitting it", async ({ page, baseURL }) => {
  await page.goto(new URL("/art/studio", baseURL).toString());
  await page.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d")!;
    const pixels = ctx.createImageData(canvas.width,canvas.height);
    crypto.getRandomValues(pixels.data.subarray(0,65536));
    for (let i=65536; i<pixels.data.length; i+=65536) crypto.getRandomValues(pixels.data.subarray(i,Math.min(i+65536,pixels.data.length)));
    ctx.putImageData(pixels,0,0);
  });
  await page.getByRole("button", { name: "Prepare for review" }).click();
  await expect(page.getByRole("status")).toContainText("over the 128 KiB submission limit");
  await expect(page).toHaveURL(/\/art\/studio$/);
});

test("downloads a PNG without contacting Marketplace services", async ({ page, baseURL }) => {
  let apiRequests = 0;
  page.on("request", request => { if (new URL(request.url()).pathname.startsWith("/api/")) apiRequests++; });
  await page.goto(new URL("/art/studio", baseURL).toString());
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("max-art.png");
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  const bytes = await readFile(filePath!);
  expect([...bytes.subarray(0, 8)]).toEqual([137,80,78,71,13,10,26,10]);
  expect(apiRequests).toBe(0);
});

test("keeps prepared artwork downloadable when the seller is signed out", async ({ page, baseURL }) => {
  await page.route("**/api/seller/submissions", route => route.fulfill({ status: 401, json: { error: "Sign in" } }));
  await page.goto(new URL("/art/studio", baseURL).toString());
  await page.getByRole("button", { name: "Prepare for review" }).click();
  await expect(page.getByText("Sign in to manage submissions.", { exact: false })).toBeVisible();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download prepared PNG" }).click();
  expect((await downloaded).suggestedFilename()).toBe("max-art.png");
  await expect(page.getByText("MAX-ART image ready for review.", { exact: false })).toBeVisible();
});
