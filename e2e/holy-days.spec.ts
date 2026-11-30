import { expect, test } from "@playwright/test";

test("lists the days of obligation for a signed-out visitor", async ({ page }) => {
  const res = await page.goto("/holy-days");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Holy days of obligation", level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Next holy day" }).locator("time")).toBeVisible();
  await expect(page.getByRole("region", { name: "After that" }).getByRole("listitem")).toHaveCount(5);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/holy-days$/);
});

test("the Sunday switch changes the calendar file", async ({ page, request }) => {
  await page.goto("/holy-days");
  const link = page.getByRole("link", { name: "Add to calendar" });
  await expect(link).toHaveAttribute("href", "/holy-days/calendar");
  await page.getByRole("switch", { name: "Include every Sunday" }).click();
  await expect(link).toHaveAttribute("href", "/holy-days/calendar?sundays=1");

  const file = await request.get("/holy-days/calendar?sundays=1");
  expect(file.headers()["content-type"]).toContain("text/calendar");
  expect(await file.text()).toContain("RRULE:FREQ=WEEKLY;BYDAY=SU");
});
