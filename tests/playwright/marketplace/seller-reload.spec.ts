import { expect, test } from "../fixtures";

test("restores a seller draft for its owner and reuses the request key after an uncertain response", async ({ page, baseURL }) => {
  let owner = "alice";
  const keys: string[] = [];
  const payloads: unknown[] = [];
  await page.route("**/api/account", route => route.fulfill({ json: { id: owner, name: owner } }));
  await page.route("**/api/seller/submissions", route => {
    if (route.request().method() === "GET") return route.fulfill({ json: { items: [], uploadsEnabled: true } });
    keys.push(route.request().headers()["idempotency-key"]!);
    payloads.push(route.request().postDataJSON());
    return route.fulfill(keys.length === 1 ? { status: 503, json: { error: "Synthetic timeout" } } : { status: 201, json: { replayed: true } });
  });
  await page.goto(new URL("/sell", baseURL).toString());
  await page.getByLabel("Title").fill("Original work");
  await page.getByLabel("Description").fill("An original synthetic work.");
  await page.getByLabel("File (maximum 128 KiB)").setInputFiles({ name: "draft.txt", mimeType: "text/plain", buffer: Buffer.from("synthetic file") });
  await expect(page.getByText("Saved in this tab: draft.txt")).toBeVisible();
  await page.getByLabel("I have the rights to submit this content.").check();
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByRole("status")).toContainText("Synthetic timeout");
  owner = "bob";
  await page.reload();
  await expect(page.getByLabel("Title")).toHaveValue("");
  await expect(page.getByText("Saved in this tab: draft.txt")).toHaveCount(0);
  owner = "alice";
  await page.reload();
  await expect(page.getByLabel("Title")).toHaveValue("Original work");
  await expect(page.getByText("Saved in this tab: draft.txt")).toBeVisible();
  await expect(page.getByLabel("I have the rights to submit this content.")).toBeChecked();
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("Your submission was already received.")).toBeVisible();
  expect(keys).toHaveLength(2);
  expect(keys[1]).toBe(keys[0]);
  expect(payloads[1]).toEqual(payloads[0]);
  await page.reload();
  await expect(page.getByLabel("Title")).toHaveValue("");
});
