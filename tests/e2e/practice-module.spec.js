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
