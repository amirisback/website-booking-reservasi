import { test, expect } from "@playwright/test";

test.describe("Next.js App Browser E2E", () => {
  test("homepage renders main heading, demo link, and health endpoint", async ({
    page,
    request,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.ok()).toBe(true);
    const healthJson = await healthRes.json();
    expect(["ok", "degraded"]).toContain(healthJson.status);

    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("link", { name: "Demo Page" })).toBeVisible();
  });

  test("404 fallback page renders cleanly for unknown routes", async ({
    page,
  }) => {
    const response = await page.goto("/route-does-not-exist-404");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/"]')).toBeVisible();
  });

  test("demo encryption page obfuscates ID via Server Actions", async ({
    page,
  }) => {
    await page.goto("/demo-encryption");
    await expect(page.locator("h1")).toBeVisible();

    const sqidsInput = page.getByPlaceholder(/12345/);
    await sqidsInput.fill("12345");
    await page
      .getByRole("button", { name: /Samarkan ID|Obfuscate ID/i })
      .click();
    await expect(page.getByText("Encoded")).toBeVisible();
  });
});
