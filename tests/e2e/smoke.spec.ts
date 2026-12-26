import { expect, test } from "@playwright/test";

// UI is known-stale (see docs/issues-known.md); these specs only assert the
// shell loads and protected APIs reject anonymous calls. Tighten as UI is fixed.
test("home loads with a heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
});
test("login and registro render a form", async ({ page }) => {
  for (const route of ["/login", "/registro"]) {
    const res = await page.goto(route);
    expect(res?.status(), route).toBe(200);
    await expect(page.locator("form").first()).toBeVisible();
  }
});
test("public listing routes render their shell", async ({ page }) => {
  for (const route of ["/proyectos", "/vacantes"]) {
    const res = await page.goto(route);
    expect(res?.status(), route).toBe(200);
    await expect(page.locator("body")).toContainText(/\S/);
  }
});
test("security headers deny framing", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
});
test("auth API rejects anonymous calls", async ({ request }) => {
  const res = await request.get("/api/auth/me");
  expect([401, 403]).toContain(res.status());
});
