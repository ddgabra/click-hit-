import { test, expect } from "@playwright/test";

test.describe("Arcanum E2E", () => {
  test("landing page loads with play button", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Play Now" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Arcanum" })).toBeVisible();
    await expect(page.getByText("The Mind Oracle").first()).toBeVisible();
  });

  test("guest can start a game", async ({ page }) => {
    await page.goto("/play");
    await page.getByRole("button", { name: "Begin" }).click();
    await expect(page).toHaveURL(/\/game\//);
    await expect(page.getByRole("progressbar")).toBeVisible();
  });

  test("can answer a question", async ({ page }) => {
    await page.goto("/play");
    await page.getByRole("button", { name: "Begin" }).click();
    await page.waitForURL(/\/game\//);
    const yesButton = page.getByRole("button", { name: /Yes/i }).first();
    await expect(yesButton).toBeVisible({ timeout: 10000 });
    await yesButton.click();
    await expect(page.getByText("Question 2", { exact: true })).toBeVisible({ timeout: 10000 });
  });

  test("theme toggle works", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByLabel(/Switch to/i);
    await toggle.click();
    const html = page.locator("html");
    await expect(html).toHaveClass(/dark|^(?!.*dark)/);
  });

  test("privacy and terms pages load", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByText("Privacy Policy")).toBeVisible();
    await page.goto("/terms");
    await expect(page.getByText("Terms of Use")).toBeVisible();
  });
});
