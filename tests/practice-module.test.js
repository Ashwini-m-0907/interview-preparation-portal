import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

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
