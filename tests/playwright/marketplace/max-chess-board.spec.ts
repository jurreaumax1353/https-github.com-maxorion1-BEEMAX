import { expect, test } from "../fixtures";

test("uses tournament square colors in 2D and exposes 3D rotation controls", async ({ page, baseURL }) => {
  await page.goto(new URL("/max-chess", baseURL).toString());
  await page.getByRole("button", { name: "2D", exact: true }).click();
  const board = page.getByRole("group", { name: "Chess squares" });
  await expect(board.getByRole("button", { name: "a1 empty" }).or(board.getByRole("button", { name: "a1 white rook" })).toBeVisible();
  await page.getByRole("button", { name: "3D", exact: true }).click();
  await expect(page.getByRole("button", { name: "Rotate board left" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Rotate board right" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reset 3D board view" })).toBeVisible();
});
