# The teaching flow

How every lesson of every subject explains its topic. Where another guide asks for a shorter opening or a lower word limit,
this page wins. Everything else in those guides stays.

**In this round** (owner, 2026-12-24): the subjects that are already built, which are DSA, Operating Systems, Digital Logic, Compiler
Design, Theory of Computation and Computer Networks. **Not in this round, do not touch their files:** Databases, Discrete Mathematics,
the programming languages course, the AI courses and How Software Works. They are not built or half built, and take up this flow when
they are written. To hand the work to another agent, give it [`PROMPT.md`](PROMPT.md).

## 1. What the owner asked for (2026-12-24)

- The animations and the question links are good. The **explanation** is not: lessons jump straight to the algorithm, the rule or
  the question.
- Every topic answers **why it exists, how it came about, when it is used**, and only then how it works.
- It starts from a **real problem in the real world**, and builds from scratch to the core concept.
- A first-time reader understands it. Someone who has forgotten it gets all of it back.
- Point by point, never big paragraphs. Also never terse: "to the point" is what we are moving away from.
- A **proper example of how everything works**, on real values. Not a basic lesson: the full depth stays, and grows.
- **Improve what exists, do not rewrite it.** Keep what is good, add what is missing.

**The test of a lesson:** cover everything below the opening. Can a student who has never heard the word say what goes wrong
without this idea, and guess roughly what the idea will be? If not, the opening is not finished.

## 2. The flow

| # | Step | What the reader gets | DSA block | Notes block |
|---|---|---|---|---|
| 1 | **Hook** | One scene from life, with a question they want answered | first `md` | first paragraph |
| 2 | **Why it exists** | The problem, the obvious way, where it hurts, the idea | `why` | `:::why` |
| 3 | **Words you need** | Each new word in plain language, before it is used | `terms` | `:::terms` |
| 4 | **Picture it** | The idea seen on something familiar, before any notation | `viz`, `stage` | `:::intuition`, a figure |
| 5 | **How to think of it** | The questions that lead from the problem to the method | `think` | `**Picture it:**`, `:::derivation` |
| 6 | **How it works, by hand** | One real example worked step by step, with its values | `steps`, `viz` | `:::example`, a figure |
| 7 | **The key idea** | The one sentence to keep | `idea` | `:::definition`, **Rule:** |
| 8 | **The formal part** | The algorithm, code, formula or theorem | `code` | theorem, derivation, trick |
| 9 | **Where you meet it** | Real systems that use it, and how | `world` | `:::world` |
| 10 | **Questions** | Checks and past questions | `check` | pyq, practice |
| 11 | **Full depth** | Proofs, edge cases, variants | `deeper` | `:::proof`, more sections |

- Steps 1, 2, 3 come in this order, before any definition, formula, code or question. Step 9 goes where it helps most: often
  right after the picture.
- **A second idea in the same lesson gets the same care in small**: what the first idea could not do, the picture, then the method.
  It never starts with its rule.
- **The first lesson of a subject** opens with the subject itself: what the world does without it, what it is made of, and
  the order the chapters take. **The first lesson of a chapter** does the same for the chapter.
- **Each lesson takes over from the last one.** Say what the reader can do already, and what still goes wrong.

## 3. The opening blocks

**Why it exists** is always four beats:

| Beat | Answers | Example: hashing |
|---|---|---|
| The problem | Who needs what, with numbers | A college has 10,000 students. The gate must find one roll number while the student walks through. |
| The obvious way | What anyone would try first | Read the list from the top until the number turns up. |
| Where it hurts | What it costs, with numbers | Up to 10,000 looks for one student, and 500 students arrive in ten minutes. |
| The idea | The turn that fixes it, in plain words | Let the number itself say which drawer to open. Then one look is enough. |

In DSA:

```ts
{ t: 'why', problem: '…', first: '…', hurts: '…', idea: '…' },
{ t: 'terms', items: [{ term: 'Bucket', md: 'One drawer of the table. It can hold several keys.' }] },
{ t: 'world', items: [{ place: 'Database index', md: 'Finds a row by its key without reading the table.' }] },
{ t: 'examples', items: [{ title: 'Lockers', ask: '10 lockers, key 47. Which one?', work: ['The rule is key mod 10.', '47 mod 10 = 7.'], answer: 'locker 7' }] },
```

**How to think of it yourself** (`think`, DSA). The owner, 2026-12-24: "how we get into the algo … the concepts that build the way we
should think, not just the rectification of the algorithm". It is the path from the problem to the method, as a chain of questions a
person can ask on paper. It comes before the key idea and the code, so the algorithm arrives as the last answer, never as a given.

```ts
{ t: 'think', items: [
  { ask: 'What does the obvious way do again and again?', md: 'It reads names that cannot be the answer. After "M" it still looks at "A".' },
  { ask: 'What do I know that I am not using?', md: 'The list is sorted. One look tells me on which side the name lies.' },
  { ask: 'Which look teaches me the most?', md: 'The middle one. Whatever it says, half of the list is gone.' },
  { ask: 'So what is the method?', md: 'Look in the middle, keep the half that can hold the name, repeat. That is **binary search**.' },
] },
```

- 3 to 6 questions, each with its answer in 50 words or fewer. Each question follows from the answer before it.
- The questions are ones that work on **other** problems too: What is repeated? What do I know and not use? What must I remember?
  What is the smallest case? What can never be the answer? What if it were sorted? What is true after every step?
- The answers use the lesson's own problem and its numbers. A wrong first try is welcome: say what broke, and what that taught.
- The last answer states the method in plain words and names it.
- It does not repeat `why` (what goes wrong without the idea). It shows how someone gets from there to the method.

**More examples** (`examples`, DSA): two or more small problems from different settings, each with other numbers. The question always
shows; the working opens on a tap, so the reader can try first. It does not count towards the length of the lesson.

In the notes, one list, each row starting with its label in bold:

```
:::why{#why-hashing}
- **The problem:** …
- **The obvious way:** …
- **Where it hurts:** …
- **The idea:** …
:::

:::terms{#terms-hashing}
- **Bucket:** one drawer of the table. It can hold several keys.
:::

:::world{#world-hashing}
- **Database index:** finds a row by its key without reading the table.
:::
```

In a notes section that has **Spot it:**, one or two lines starting with `**Picture it:**` come first: what this looks like in life, and
why the question comes up at all.

## 4. Writing it

- **Points, not paragraphs.** One idea per line or short paragraph. A long paragraph becomes a list, a table or a figure.
- **Whole sentences.** A point is a sentence with its reason, not a label. "The queue keeps the order people came in, so nobody is
  overtaken", not "Queue: FIFO".
- **Numbers from the first line.** "10,000 students", not "a lot of data".
- **Everyday first, name second.** Describe the thing, then say what it is called.
- **True examples.** A real-world row says what really happens in such a system. Check it, and leave out what you cannot check.
  No invented statistics, no claims about how a named company builds something without a source.
- **One picture all the way.** The scene of the hook returns in the figure, the worked example and the summary.
- **Say when not to use it.** What it cannot do, and what is used then.
- Simple English, no jokes, no "obviously", no "in this lesson we will".

## 5. Figures and real-world scenes

- Keep the existing animations. Give each one a caption that says what to watch and why it matters.
- Where the lesson has no picture of the *problem*, add one: the obvious way running, and its cost counted.
- A real-world scene uses the course's own drawing library with real labels (stations, students, print jobs, web pages), and
  the real algorithm runs on it. Never decoration, never a stock photo.
- `docs/ui/motion-library.md` says how to draw. Look at each new figure in light, dark and at 360 px.

**A story animation in every DSA lesson** (owner, 2026-12-24: "a lot of examples, diagrams, real world use cases … what DSA actually is
from scratch"). It shows the everyday problem of the lesson, not the algorithm again: people in a queue, a floor to tile, a lost disk.
Write it with `story()` from `client/src/learn/content/dsa/story.ts` in the chapter's `stories.ts`:

- The values are really computed from the inputs, and each step says what happens in everyday words.
- Plain steps are enough as its code; the lesson's own animation shows the program.
- Small default input (names of three letters, at most 10 cells across), so it reads on a phone.
- One cell at most is `active`, and a result that must stand out is `window` or `active` (`done` is drawn faint).
- It goes right after the words when it shows the problem, or before `world` when it shows a use.

## 6. Improving a lesson that exists

1. Read it as someone who has never heard of the topic. Mark each word used before it is explained, and each rule given before its reason.
2. Keep ids, figures, questions, problems, proofs and page addresses. Progress, links and highlights hang on them.
3. Add the opening. Move the first definition, formula or code below it.
4. Break heavy paragraphs into points, without losing what they say. Nothing correct is thrown away: extra depth goes under
   "Go deeper" or a proof.
5. Give each concept one example worked by hand, on real values. Recompute every number, by program where the subject has checks.
6. Add a picture of the problem where there is none.
7. Read it once more from the top, then run the checks.

## 7. What is checked

A chapter turns the checks on when it is done: `flow: true` in its `meta.ts` (DSA) or `"flow": true` in its `_meta.json` (notes).

| | DSA | Notes |
|---|---|---|
| Command | `cd client && node scripts/check-learn.mjs <chapter>` | `node scripts/gate-notes/flow-check.mjs <subject> <NN>` |
| Hook | first block, up to 60 words | |
| Opening blocks together | 340 words | 380 words |
| One beat or row | 45 words | 60 words |
| `terms` | 2 to 6 rows | 2 to 8 rows |
| `world` | 2 to 4 rows | 2 to 5 rows |
| With `flow: 'full'` | also a story animation, a `think` block (3 to 6 questions, before the first `idea` and `code`) and 2 or more `examples` in every lesson | |
| Order | `why`, `terms` and a `steps` block (3 steps or more) before the first `code`; `why` before `idea` | `why`, `terms` before the first definition, rule, formula, example or question |
| One text block or paragraph | 90 words | 60 words (`toc`, `cd`, `cn`: 45) |
| Whole lesson | 1,200 visible words | `toc`, `cd`, `cn`: 2,400 without the opening, 320 in a section. Others: no limit |

Cheatsheets, chapter tests and revision pages of DSA are exempt. `tests/teaching-flow.test.js` holds every notes chapter that turned
the checks on. The limits stop heavy text; they are not a length to fill.

The program cannot tell whether the explanation is good. Say in the pull request that you read each lesson against the test in §1.
