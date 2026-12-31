import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const source = readFileSync(new URL("../js/questions.js", import.meta.url), "utf8");
const context = {};
runInNewContext(source + "\nglobalThis.__questionBank = questionBank;", context);
const questionBank = context.__questionBank;
const categories = Object.keys(questionBank);
const questions = Object.values(questionBank).flat();

test("question bank contains all practice categories", () => {
  assert.deepEqual([...categories].sort(), ["Aptitude", "HR", "Technical"]);
});

test("every question has a unique, non-empty stable ID", () => {
  const ids = questions.map(({ id }) => id);
  assert.equal(ids.length, new Set(ids).size, "question IDs must be unique");
  assert.ok(ids.every((id) => typeof id === "string" && id.trim().length > 0));
});

test("every question has the fields required by the practice interface", () => {
  for (const question of questions) {
    assert.ok(question.topic?.trim(), `missing topic for ${question.id}`);
    assert.ok(question.question?.trim(), `missing prompt for ${question.id}`);
    assert.ok(["Beginner", "Intermediate", "Advanced"].includes(question.difficulty),
      `invalid difficulty for ${question.id}`);
    assert.ok(Array.isArray(question.options) && question.options.length >= 2,
      `invalid options for ${question.id}`);
    assert.ok(question.explanation?.trim(), `missing explanation for ${question.id}`);
  }
});

test("every correct-answer index points to an existing option", () => {
  for (const question of questions) {
    assert.ok(Number.isInteger(question.answer), `answer must be an integer for ${question.id}`);
    assert.ok(question.answer >= 0 && question.answer < question.options.length,
      `answer index is out of range for ${question.id}`);
  }
});

test("each category includes beginner, intermediate and advanced questions", () => {
  for (const [category, items] of Object.entries(questionBank)) {
    const levels = new Set(items.map(({ difficulty }) => difficulty));
    for (const level of ["Beginner", "Intermediate", "Advanced"]) {
      assert.ok(levels.has(level), `${category} is missing ${level} questions`);
    }
  }
});

test("every question has at least one searchable topic and explanation", () => {
  for (const question of questions) {
    assert.ok(question.topic.toLowerCase().length > 0);
    assert.ok(question.explanation.toLowerCase().length > 0);
  }
});


test("all application scripts have valid JavaScript syntax", () => {
  const scriptDirectory = new URL("../js/", import.meta.url);
  for (const filename of readdirSync(scriptDirectory)) {
    if (!filename.endsWith(".js")) continue;
    const scriptPath = new URL(`../js/${filename}`, import.meta.url);
    const result = spawnSync(process.execPath, ["--check", fileURLToPath(scriptPath)], {
      encoding: "utf8"
    });
    assert.equal(result.status, 0, `${filename}: ${result.stderr || result.stdout}`);
  }
});

test("Practice Module markup contains every required control exactly once", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const requiredIds = [
    "categoryLabel", "categoryPill", "questionProgress", "questionText",
    "answerOptions", "feedback", "explanation", "previousQuestion",
    "nextQuestion", "retryQuestion", "bookmarkQuestion", "showAnswer",
    "questionNavigation", "questionSearch", "difficultyFilter", "topicFilter",
    "showBookmarksOnly", "randomQuestion", "clearPracticeFilters",
    "bookmarkCount", "categoryProgress", "categoryProgressFill",
    "practiceCompletionMessage"
  ];
  for (const id of requiredIds) {
    assert.equal(ids.filter((candidate) => candidate === id).length, 1,
      `expected exactly one #${id} element in index.html`);
  }
});

test("all practice question IDs are unique across categories", () => {
  const ids = questions.map(({ id }) => id);
  assert.equal(ids.length, 52, "expected the expanded question bank to contain 52 questions");
  assert.equal(new Set(ids).size, ids.length);
});


test("question prompts are unique within each practice category", () => {
  for (const [category, items] of Object.entries(questionBank)) {
    const prompts = items.map(({ question }) => question.trim().toLowerCase());
    assert.equal(prompts.length, new Set(prompts).size,
      `duplicate question prompt found in ${category}`);
  }
});


test("every practice question provides exactly four answer choices", () => {
  for (const question of questions) {
    assert.equal(question.options.length, 4, `expected four choices for ${question.id}`);
  }
});


test("answer choices are unique within each question", () => {
  for (const question of questions) {
    const normalized = question.options.map((option) => option.trim().toLowerCase());
    assert.equal(normalized.length, new Set(normalized).size,
      `duplicate answer choice for ${question.id}`);
  }
});


test("answer choices are non-empty strings", () => {
  for (const question of questions) {
    for (const option of question.options) {
      assert.equal(typeof option, "string", `answer choice must be text for ${question.id}`);
      assert.ok(option.trim().length > 0, `blank answer choice for ${question.id}`);
    }
  }
});


test("question prompts have no leading or trailing whitespace", () => {
  for (const question of questions) {
    assert.equal(question.question, question.question.trim(),
      `question prompt contains surrounding whitespace for ${question.id}`);
  }
});


test("answer explanations have no leading or trailing whitespace", () => {
  for (const question of questions) {
    assert.equal(question.explanation, question.explanation.trim(),
      `explanation contains surrounding whitespace for ${question.id}`);
  }
});


test("question IDs use the prefix assigned to their category", () => {
  const prefixes = {Technical: "t-", Aptitude: "a-", HR: "h-"};
  for (const [category, items] of Object.entries(questionBank)) {
    for (const question of items) {
      assert.ok(question.id.startsWith(prefixes[category]),
        `unexpected ID prefix for ${category} question ${question.id}`);
    }
  }
});


test("topic labels have no leading or trailing whitespace", () => {
  for (const question of questions) {
    assert.equal(question.topic, question.topic.trim(),
      `topic contains surrounding whitespace for ${question.id}`);
  }
});


test("each practice category has at least ten questions", () => {
  for (const [category, items] of Object.entries(questionBank)) {
    assert.ok(items.length >= 10, `${category} needs at least ten practice questions`);
  }
});


test("keyboard navigation supports arrows and ignores form controls", () => {
  const script = readFileSync(new URL("../js/script.js", import.meta.url), "utf8");
  assert.match(script, /event\.key === "ArrowRight"/);
  assert.match(script, /event\.key === "ArrowLeft"/);
  assert.match(script, /INPUT\|TEXTAREA\|SELECT/);
});
