# DSA lesson format, version 2

The binding rules for every rebuilt DSA chapter (`meta.ts` has
`format: 2`). The course plan is [`PLAN.md`](PLAN.md). Where this file is
silent, `client/src/learn/AUTHORING.md` still applies (where files live,
ids, animations, problems, building and verifying).

The owner's brief: simple enough for anyone, not text heavy, many
animations and questions, nothing missing. So the picture carries the idea and
the words are short; the full rigour is kept, folded under "Go deeper".

> **Every lesson also follows [`docs/teaching/FLOW.md`](../teaching/FLOW.md)** (2026-12-24). It adds the opening
> (`why`, `terms`), an example worked by hand (`steps`) before the code, and `world`, and raises the limits of §3
> for chapters with `flow: true`. Where the two differ, the flow wins.

---

## 1. The rhythm of a lesson

| # | Beat | Block | Rule |
|---|---|---|---|
| 1 | Hook | `md` | First block. A small puzzle, question or everyday picture. At most 50 words. |
| 2 | See it | `viz` (or `stage`) | The animation on a small input, right after the hook. Caption says what to watch. |
| 3 | Predict | `viz` with `ask` | At least one animation per lesson pauses and asks (see §2). |
| 4 | The idea | `idea` | One sentence to remember, up to three short points. |
| 5 | Code it | `code` | The template in all five languages (C++, Java, Python, JavaScript, C). |
| 6 | Check | `check` | 3 to 6 questions, at least two kinds. |
| 7 | Go deeper | `deeper` | Folded. Proof, cost derivation, edge cases, variants. Complete. |
| 8 | Practise | automatic | `assembleTopic` adds the lesson's judged problems. |

A lesson may repeat beats 2 to 6 for a second idea (a lesson teaches one
main idea and at most two). Pitfalls and interview notes are short `callout`s.

## 2. New blocks

```ts
// The one thing to remember.
{ t: 'idea', md: 'Binary search keeps one promise: **the answer is always inside [lo, hi]**.',
  points: ['Halve the range each step', 'Stop when the range is empty'] }

// Folded under a "Go deeper" row; holds any blocks.
{ t: 'deeper', title: 'Why it never misses the answer', blocks: [ … ] }

// An animation that pauses and asks. `at` is a step id of the animation;
// `nth` picks its n-th occurrence (1-based, default 1). `q` is a quiz
// question id of this topic. The player stops on that frame, shows the
// question under the stage, and goes on once it is answered (or skipped).
{ t: 'viz', algo: 'bs-classic', ask: [{ at: 'mid', nth: 2, q: 'bs-q-next-mid' }] }
```

## 3. The text budget (checked)

`node client/scripts/check-learn.mjs <topic>` fails a `format: 2` topic when:

- an `md` block outside `deeper` has more than **90 words**;
- a lesson has more than **420 words** of visible prose (every `md`,
  `callout`, `idea` and `steps` text outside `deeper`; code, tables and
  captions do not count);
- the first block is not an `md` hook of at most 50 words;
- a lesson other than the cheatsheet and the chapter test has no `viz` or
  `stage`;
- a lesson has no `idea`, or fewer than 3 check questions;
- no `viz` in the lesson has an `ask` (cheatsheet and test excepted);
- a `code` block lacks one of the five languages.

Words in KaTeX count as one word per formula. Tables count their cell words.

## 4. Writing simply

- Short sentences. One idea per paragraph. Plain words before terms: say
  "the middle element" before naming `mid`.
- A concrete example with real numbers before any general statement.
- Bold the one sentence a learner must remember (once per block at most).
- No filler ("in this lesson we will…", "it is important to note").
- Never cartoonish, no emoji. Indian learners first: examples can use
  familiar things (train seats, marks lists, cricket scores), never stereotypes.

## 5. Animations

As in `AUTHORING.md` §3, plus:

- Every lesson's main animation runs on a default input of 20 to 80 frames.
- Every frame's note is one sentence with the real values and the reason.
- Use the "why the naive way is slow" contrast where it teaches (the same input
  through both, frame counts compared).
- Teaching labels stay short; Nexora Motion lays everything out. Never place
  things by hand.

## 6. Questions

- At least 6 questions per lesson in the bank (checks plus the ones used by
  `ask` and the chapter test), at least six kinds across the chapter.
- Every `explain` says why the right answer is right **and** why the tempting
  wrong one is wrong.
- The chapter test is the last lesson: 15 to 25 questions drawn from the whole
  chapter, mixed kinds.

## 7. Problems

As in `AUTHORING.md` §5, plus:

- Each problem may name an animation that explains its algorithm:
  `add(…, viz='arr-kadane')` in the problem file, optionally with
  `viz_input={'arr': '…'}`. The Solve page's Solution tab plays it under the
  editorial. Every problem whose idea moves (pointers, windows, trees, graphs,
  tables) has one.
- Editorials use the headings Intuition, Approach, Why it works, Complexity,
  Pitfalls, and stay short: the animation carries the walkthrough.
- Ladder per chapter: Warm-up (800–1000), Core (1100–1500), Interview classics
  (1400–1800), Challenge (1900+).

## 8. Looking at your lessons

`node scripts/learn/lesson-shots.cjs /tmp/shots <topic>/<page> …` (after
`cd client && npx vite build`) starts its own server, signs in as an owner and
saves each lesson in light, dark and at 360 px. `--open-deeper` opens the folds;
`--play 5000` lets each animation run until its question pauses it.

## 9. Done means

Everything in `AUTHORING.md` §6, plus `check-learn.mjs` with no text-budget
errors, the chapter's row in `PLAN.md` §6 marked done, and screenshots of the
animations looked at in light and dark and at 360 px.
