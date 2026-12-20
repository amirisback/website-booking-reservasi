import { test, expect } from "@playwright/test";

test.describe("Villa Arunika Ubud Browser E2E", () => {
  test("homepage renders main heading, quick-check widget, and health endpoint", async ({
    page,
    request,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.ok()).toBe(true);
    const healthJson = await healthRes.json();
    expect(["ok", "degraded"]).toContain(healthJson.status);

    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/layanan"]').first()).toBeVisible();
    await expect(page.locator('a[href="/booking"]').first()).toBeVisible();
  });

  test("services catalog and booking lookup routes load cleanly", async ({
    page,
  }) => {
    await page.goto("/layanan");
    await expect(page.locator("h1")).toBeVisible();

    await page.goto("/cek-booking");
    await expect(page.locator("h1")).toBeVisible();
  });

  test("404 fallback page renders cleanly for unknown routes", async ({
    page,
  }) => {
    const response = await page.goto("/route-does-not-exist-404");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/"]')).toBeVisible();
  });
});
