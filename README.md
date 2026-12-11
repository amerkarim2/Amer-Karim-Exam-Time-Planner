# Amer Karim - Exam Time Planner

The minutes each question of a paper deserves, from the marks it carries, and a running clock for the
whole paper: when each question should start and when it should be done. Plus a check on a single
question to see whether it ran over its share.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **The price of a mark**: the exam time divided by the marks on the paper, so two hours for a hundred
  marks is 1.2 minutes a mark.
- **The plan**: each question's minutes in proportion to its marks, with the start and finish time of
  each one measured from the bell. A paper of 10, 20, 30 and 40 marks in two hours gives 12, 24, 36 and
  48 minutes, starting at 0, 12, 36 and 72.
- **The plan always ends on the bell**: when the minutes do not divide evenly the last question takes
  whatever is left, so three equal questions in a hundred minutes come out 33.3, 33.3 and 33.4 and add
  up to exactly 100 rather than 99.9.
- **The clock time it finishes at**: the start time plus the paper, rolling over midday and over
  midnight.
- **Whether a question ran over**: what it should have taken against what it did take, with the
  difference signed and a verdict of over, under or on pace.
- Refusals: an exam time of zero or less, an empty list of questions, a question worth zero marks, a
  negative time spent, and a start hour or minute outside the clock.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/exam-time-planner.test.mjs` - the suite.

## License

MIT, Amer Karim.