import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
});

test("loads the Practice Module with a question and answer options", async ({ page }) => {
  await expect(page.locator("#questionText")).not.toContainText("Loading question");
  await expect(page.locator("#answerOptions .option")).toHaveCount(4);
  await expect(page.locator("#questionProgress")).toContainText("Question 1");
  await expect(page.locator("#retryQuestion")).toBeHidden();
});

test("does not render test history", async ({ page }) => {
  await expect(page.locator("#mockHistoryPanel")).toHaveCount(0);
  await expect(page.getByText("Test history", { exact: true })).toHaveCount(0);
});

test("does not show the time-based greeting", async ({ page }) => {
  await expect(page.locator("#welcomeGreeting")).toHaveCount(0);
});

test("moves between questions with Previous and Next", async ({ page }) => {
  const first = await page.locator("#questionText").innerText();
  await page.locator("#nextQuestion").click();
  await expect(page.locator("#questionProgress")).toContainText("Question 2");
  await page.locator("#previousQuestion").click();
  await expect(page.locator("#questionText")).toHaveText(first);
});

test("filters questions by search and restores them when cleared", async ({ page }) => {
  await page.locator("#questionSearch").fill("no-such-practice-question");
  await expect(page.locator("#questionText")).toHaveText("No questions match these filters.");
  await page.locator("#clearPracticeFilters").click();
  await expect(page.locator("#answerOptions .option")).toHaveCount(4);
});

test("adds a bookmark and persists it after reload", async ({ page }) => {
  await page.locator("#bookmarkQuestion").click();
  await expect(page.locator("#bookmarkCount")).toHaveText("1");
  await page.reload();
  await expect(page.locator("#bookmarkCount")).toHaveText("1");
  await page.locator("#showBookmarksOnly").click();
  await expect(page.locator("#answerOptions .option")).toHaveCount(4);
});

test("shows the current question explanation", async ({ page }) => {
  await page.locator("#showAnswer").click();
  await expect(page.locator("#explanation")).toBeVisible();
  await expect(page.locator("#explanation")).toContainText("Explanation:");
});

test("switches categories and supports keyboard navigation", async ({ page }) => {
  await page.locator('.category-card[data-category="Aptitude"]').click();
  await expect(page.locator("#categoryPill")).toHaveText("Aptitude");
  const first = await page.locator("#questionText").innerText();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#questionProgress")).toContainText("Question 2");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#questionText")).toHaveText(first);
});

test("toggles dark mode and stores the selected theme", async ({ page }) => {
  await page.locator("#themeToggle").click();
  await expect(page.locator("body")).toHaveClass(/dark-mode/);
  expect(await page.evaluate(() => localStorage.getItem("prepReadyTheme"))).toBe("dark");
});

test("keeps profile and recent activity readable in dark mode", async ({ page }) => {
  await page.locator("#themeToggle").click();
  await expect(page.locator(".profile-panel")).toHaveCSS("background-color", "rgb(36, 38, 58)");
  await expect(page.locator("#profileName")).toHaveCSS("color", "rgb(241, 242, 248)");
  await expect(page.locator(".activity-panel")).toHaveCSS("background-color", "rgb(36, 38, 58)");
  await expect(page.locator(".activity-empty")).toHaveCSS("background-color", "rgb(48, 50, 73)");
  await expect(page.locator(".activity-empty")).toHaveCSS("color", "rgb(181, 185, 202)");
});

test("shows the correct login action for the current session", async ({ page }) => {
  await expect(page.locator("#loginLink")).toBeVisible();
  await expect(page.locator("#logoutButton")).toBeHidden();

  await page.evaluate(() => sessionStorage.setItem("prepReadyLoggedIn", "true"));
  await page.reload();

  await expect(page.locator("#loginLink")).toBeHidden();
  await expect(page.locator("#logoutButton")).toBeVisible();
});

test("logs out and clears the session", async ({ page }) => {
  await page.evaluate(() => sessionStorage.setItem("prepReadyLoggedIn", "true"));
  await page.reload();
  await expect(page.locator("#logoutButton")).toBeVisible();

  await page.locator("#logoutButton").click();
  await expect(page).toHaveURL(/login\.html$/);
  await expect(page.locator("#loginForm")).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("prepReadyLoggedIn"))).toBeNull();
});
