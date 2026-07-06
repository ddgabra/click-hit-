import { test, expect } from "@playwright/test";

test.describe("Arcanum E2E", () => {
  test("landing page loads with play button", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Play", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Arcanum" })).toBeVisible();
    await expect(page.getByText("The Mind Oracle").first()).toBeVisible();
  });

  test("can start a game flow", async ({ page }) => {
    await page.goto("/play");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL(/\/play\/ready/);
    await page.getByRole("button", { name: /I'm Ready/i }).click();
    await expect(page).toHaveURL(/\/game/);
    await expect(page.getByRole("progressbar")).toBeVisible();
  });

  test("can answer a question with Yes", async ({ page }) => {
    await page.goto("/play");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: /I'm Ready/i }).click();
    await page.waitForURL(/\/game/);
    const yesButton = page.getByRole("button", { name: /^Yes/ });
    await expect(yesButton).toBeVisible({ timeout: 10000 });
    await yesButton.click();
    await expect(page.getByRole("progressbar")).toBeVisible({ timeout: 10000 });
  });

  test("theme toggle works", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByLabel(/Switch to/i);
    await toggle.click();
    const html = page.locator("html");
    const classList = await html.getAttribute("class");
    expect(classList).toBeTruthy();
  });

  test("how to play and privacy pages load", async ({ page }) => {
    await page.goto("/how-to-play");
    await expect(page.getByRole("heading", { name: "How to Play" })).toBeVisible();
    await page.goto("/privacy");
    await expect(page.getByRole("heading", { name: "Privacy Policy" })).toBeVisible();
  });
});
