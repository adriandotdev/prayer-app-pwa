import { expect, test } from "@playwright/test";

// A fixed clock: Friday, December 18, 2026, the third Mass.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 9, 0));
});

test("marks a Mass and keeps the intention across a reload", async ({ page }) => {
  await page.goto("/simbang-gabi");
  await expect(page.getByRole("heading", { name: "Mass 3 of 9" })).toBeVisible();

  const third = page.getByRole("button", { name: /^Mass 3,/ });
  await third.click();
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /^Mass 5,/ })).toBeDisabled();
  await page.getByRole("textbox", { name: "Your intention" }).fill("For my family");

  await page.reload();
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("textbox", { name: "Your intention" })).toHaveValue("For my family");
  await expect(page.getByText("1 of 9 marked")).toBeVisible();
});

test("works offline after a visit", async ({ page, context }) => {
  await page.goto("/simbang-gabi");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Simbang Gabi", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Mass 3 of 9" })).toBeVisible();
});
