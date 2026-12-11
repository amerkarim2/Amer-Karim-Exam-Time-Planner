import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const P = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the marks of the paper and the price of one mark", () => {
  assert.equal(P.totalMarks([10, 20, 30, 40]), 100);
  assert.equal(P.totalMarks([5]), 5);
  close(P.minutesPerMark(120, [10, 20, 30, 40]), 1.2, 1e-12, "two hours for a hundred marks");
  close(P.minutesPerMark(90, [60]), 1.5, 1e-12, "ninety minutes for sixty marks");
  assert.throws(() => P.totalMarks([]), /سؤال واحد على الأقل/);
  assert.throws(() => P.totalMarks([10, 0]), /أكبر من صفر/);
  assert.throws(() => P.minutesPerMark(0, [10]), /أكبر من صفر/);
});

test("the plan for a paper", () => {
  const p = P.plan(120, [10, 20, 30, 40]);
  assert.equal(p.questions.length, 4);
  close(p.questions[0].minutes, 12, 1e-12, "ten marks of a hundred");
  close(p.questions[1].minutes, 24, 1e-12, "twenty");
  close(p.questions[2].minutes, 36, 1e-12, "thirty");
  close(p.questions[3].minutes, 48, 1e-12, "forty");
  close(p.questions[0].startAt, 0, 1e-12, "the first starts at the bell");
  close(p.questions[3].startAt, 72, 1e-12, "the last starts after the first three");
  close(p.questions[3].endAt, 120, 1e-12, "and ends with the paper");
});

test("the plan always ends exactly on time, even when the minutes do not divide", () => {
  const p = P.plan(100, [1, 1, 1]);
  const sum = p.questions.reduce(function (s, q) { return s + q.minutes; }, 0);
  close(sum, 100, 1e-9, "the minutes add up to the paper");
  close(p.questions[2].endAt, 100, 1e-9, "the last question finishes on the bell");
  assert.ok(p.questions[0].minutes > 0 && p.questions[1].minutes > 0, "nobody gets zero minutes");
  const one = P.plan(90, [5]);
  close(one.questions[0].minutes, 90, 1e-12, "a single question takes the whole paper");
});

test("whether a question ran over", () => {
  const over = P.pace(15, 10, 1.2);
  assert.equal(over.expected, 12);
  assert.equal(over.difference, 3);
  assert.equal(over.verdict, "over");
  const under = P.pace(10, 10, 1.2);
  assert.equal(under.verdict, "under");
  assert.equal(under.difference, -2);
  const even = P.pace(12, 10, 1.2);
  assert.equal(even.verdict, "on pace");
  assert.equal(even.difference, 0);
  assert.throws(() => P.pace(-1, 10, 1.2), /سالب/);
});

test("the clock time the paper finishes at", () => {
  assert.equal(P.finishAt(9, 0, 120), "11:00", "nine o'clock plus two hours");
  assert.equal(P.finishAt(11, 45, 90), "13:15", "over the midday line");
  assert.equal(P.finishAt(23, 30, 60), "00:30", "past midnight");
  assert.throws(() => P.finishAt(24, 0, 60), /من 0 لـ 23/);
  assert.throws(() => P.finishAt(9, 60, 60), /من 0 لـ 59/);
  assert.throws(() => P.finishAt(9, 0, 0), /أكبر من صفر/);
});