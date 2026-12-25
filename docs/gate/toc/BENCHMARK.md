# Theory of Computation: the benchmark

The quality bar for every `toc` lesson, set by chapter 2 (`content/gate-notes/toc/02-finite-automata/`).
No lesson ships below it. Open the two finished lessons first (`/courses/toc/dfa` and
`/courses/toc/dfa-design`), then read this.

It outranks `docs/gate/notes-pipeline/README.md` and `content/gate-notes/_style.md` wherever they ask for
longer lessons. What to teach is in `OUTLINE.md`; who builds what is in `docs/gate/notes-pipeline/toc.md`.

**The teaching flow in `docs/teaching/FLOW.md` comes first** (2026-12-24): the opening blocks, **Picture it:** before
**Spot it:**, and higher word limits for chapters with `"flow": true`. Where it and this page differ, the flow wins.

**M** = a program measures it: `node scripts/gate-notes/toc-benchmark.mjs <chapter>`, also run by
`tests/toc-benchmark.test.js`. **R** = you read or look, and say in the pull request that you did.

## 1. The shape of a lesson

1. A promise in two or three sentences. No history, no "in this lesson".
2. The one idea, with its first figure.
3. One `##` section per category in the outline. Every category has the same eight parts, in this order:

| Part | How it is written | |
|---|---|---|
| Spot it | `**Spot it:**` and the words in a question that give the category away | M |
| The idea | One or two short paragraphs: what to remember, or what to look for | R |
| The figure | Its own animation of this category, not a picture used elsewhere | M |
| The rule | `**Rule:**` one line, when the category has a number (states, length) that GATE asks for | R |
| The trick | `:::trick`, one or two in every category, written as in §6 | M |
| One worked example | `:::example`, a twist on the figure, never a copy of a past question. Every step has a `why` | M |
| More examples | At least three folded `:::example{view="row"}`, easy to GATE level, two or more with their own figure (§5) | M |
| The questions | Past questions, newest first, then our own practice. All folded to one line | M |

4. Traps sit inside the category where they bite, at most one per category.
5. Full proofs only in `:::proof{depth="deep"}`. The lesson makes sense without them.
6. `:::summary` called "On one screen".

## 2. The numbers

| Limit | Value | |
|---|---|---|
| Words in a lesson, without proofs, tricks, folded examples, folded questions and the last line “Next: …” | 1,500 | M |
| Words in one section, without its tricks and folded examples | 200 | M |
| Tricks in a category | 1 or 2 | M |
| Folded examples in a category | at least 3: easy, medium and GATE level, in that order | M |
| Of these, with their own animated figure | at least 2 | M |
| Words in one folded example | 130 | M |
| Words in one trick | 75 in a lesson, 90 under a past question | M |
| Words in one paragraph or list item | 45 | M |
| Summary | 7 lines | M |
| Title of a folded question | 48 characters | M |
| Practice in a lesson | at least 5 | M |
| Practice in a category | 1, or 2 when it holds a past question from 2016 or later | M |
| Text of one step of a figure | 260 characters | M (build) |
| Steps in one figure | 3 to 9. Longer runs belong to the reader's own input | R |

A category that does not fit is two categories, or has a sentence too many. Cut before you split.

## 3. Wording

- Talk to one student, like a good teacher at the board. Short sentences. One idea in each.
- Say what to **do**: "keep the longest useful end", not "the longest useful end should be kept".
- Say the reason in the same breath: "a wrong first symbol can never be repaired, so it is dead".
- Name a thing once and keep the name. The course says: dead state, accepting state, arrow, symbol,
  string, witness, the string ends in q2.
- Bold only the words a student must take away. At most two bold phrases in a paragraph.
- No long dashes, no "obviously", "clearly" or "trivially" (M). No jokes, no exclamation marks, no emoji.
- Strings are written in code (`0110`), states and symbols plain, formulas in KaTeX.
- Titles say the content: "Falling back from the full match", not "Example 3".

## 4. Figures

- Every figure is drawn by the library: `:::machine{spec="…"}`, `:::viz{spec="…"}`, or a new kind (§9). Never
  an image, never hand-placed coordinates for arrows.
- **At rest it shows the finished picture** when it builds something, and the start when it runs something.
  A student who never presses Play still learns from it.
- Each step has a title that names the move and a text that gives the **reason**. "Read 1: 01011 has no end that
  starts 0101, so go back to ε", not "now we add an arrow".
- **The student can put in their own case**: another string, another pattern, another number. What they see is
  then worked out live by the same code that drew the first one.
- One accent at a time: the arrow being taken. The current state is filled ink. Dead states are dashed.
  Green and red appear only for a verdict.
- A state's name is its memory (`ends in 0`, `2,1`, `✓1`), never q0, q1, unless reading names is the exercise.
- Build it yourself: at least one per lesson where the student makes something. The check is exact, and a wrong
  answer gets the **shortest string it gets wrong**, which they can watch.
- Nothing plays before it is asked to.
- No text in a figure says left, right, up, down or “top row”: on a phone the drawing turns. Name the state instead.

## 5. Questions

- Every past question the outline gives the category, once, by its bank id: `:::pyq{id="…" view="row" title="…" tests="…"}`.
  The title says what is asked and does not give the answer away.
- A flaw in a printed question is said plainly in a `:::note` beside it (see GATE 2005 in `dfa`).
- Our own questions are new cases, in GATE's words and GATE's types. Mix MCQ, MSQ and NAT as GATE does.
- Every practice question has a full solution of 2 to 4 steps, the idea in one line, and `common_wrong`: the wrong
  answers students really give, with the reason (M).

### More examples

The open lesson shows one worked example in each category. Everything else a student may want to see is one line
that opens in place, so the page stays short and holds as many examples as the topic deserves:

```
::::example{#ex-ends-overlap view="row" level="medium" title="A pattern that overlaps itself" adds="a full match can still be half of the next one" depth="quick"}
How many states for the strings over $\{a, b\}$ that end with `aa`, and where does the last state go on a?

:::step{why="aaa also ends with aa."}
From `aa`, reading a keeps the last two symbols `aa`: a loop.
:::

:::answer
**3 states**, and the accepting state loops on a.
:::

:::machine{#fig-ends-overlap spec="toc-02-ends-aa" depth="quick"}
:::
::::
```

- **At least three in every category**, in the order easy, medium, GATE level (M). More is better, while each one is new.
- **Each teaches something new.** `adds="…"` says what, in one line, and is shown at the end as “New here”. No two in a
  lesson may add the same (M). Changing the numbers is not a new example. Good reasons for another one: an edge case (ε,
  one symbol, an empty set), the same words with one word changed, two ideas together, a second method, a case where the
  usual rule fails, a question asked backwards, a third alphabet symbol.
- **At least two of them move** (M): a figure of **this** example, built or run with its own machine, tree, tape or stack.
  Put it in the problem when the question is about the figure. Put it after the `:::answer` when it shows the
  solution; it then appears with the answer.
- Steps are revealed one at a time, so write each step as the next thing the student would do. Its `why` appears
  **under** the step: write a reason, not a question that the step answers.
- Place them after the trick and before the past questions.
- **Every answer is worked out by program**, with `@proves("ex-id")` in `_checks/toc/`, the same way as a trick. `finish()`
  fails while one is missing (M).

## 6. Tricks

A trick is a faster way to the **same** answer, that a student can use under exam pressure. It looks the same
everywhere, and it always says where it breaks.

In a lesson, after the rule or the example it speeds up:

```
:::trick{#trick-no-op title="Delete what does nothing" depth="quick"}
If a block of symbols brings **every** state back to itself, strike it out of the string.

- **Works when:** you have checked the block from every state, not only from the start.
- **Fails when:** one state does not come back. Then the block matters.
- **Example:** in the even or odd machine `0` and `11` do nothing, so `11010` becomes `1`: odd.
:::
```

Under a past question, in the `shortcut` field of its solution (`src/gate/solutions/<paper>.json`, your own question
ids only). The question is the example, so the first paragraph uses the trick **on this question**, down to the answer:

```json
"shortcut": "`aa` and `bb` bring every state back to itself, so strike them out. `abbaba` becomes `ba`: accepted. …\n\n- **Works when:** …\n- **Fails when:** …"
```

- The first paragraph is the move: what to do, in one to three sentences. The title says it in a few words.
- **Works when:** the condition to check first. **Fails when:** the nearest look-alike question where a student would
  use it and get a **wrong** answer, with the right answer if there is room. Never write "never" or "always works".
- The three labels, in this order, each once, one line each (M). Under a past question there is no **Example:** line.
- **Every past question you embed has one** (M). If no real shortcut exists, give the fastest check that kills the
  wrong options or confirms the answer. Do not repeat the solution's steps with fewer words.
- Do not call a rule a trick. "$\lvert w\rvert + 1$ states" is the rule; "count the different prefixes when there are
  several endings" is a trick.
- **Every trick is proved by program**, both that it works and that it fails where it says. Write one function per trick
  in `_checks/toc/chNN_tricks.py` with `@proves("trick-id")`, or `@proves("cse-2003-cs-50")` for a past question
  (`_checks/toc/_tricks.py`). The check fails while a trick or an embedded past question has no proof (M).

## 7. Truth

- **Nothing is typed that a program can work out.** `_checks/toc/chNN_*.py` derives every past-question key, every
  practice answer, every state count and every worked example from the **words** of the question. Chapter 2 has
  three such files; copy their shape.
- Use `_checks/toc/toclib.py`: `smallest(alphabet, rule)` builds the minimal DFA from a plain-words test,
  `witness(a, b)` finds the shortest string that tells two machines apart, plus `product_of`, `equal`, `count`,
  `minimal`, `complement`, and NFAs with ε. Your chapter's own tools go in `_checks/toc/_libNN.py`.
- A rule that is stated for all n is tested for many n, not for one.
- A figure that takes parameters is tested for **every** value a student can set, by brute force
  (`tests/automata.test.js`).
- If your answer and the bank's key differ, stop. Prove it, write it in `_errata/toc-NN.md`, and tell the owner.

## 8. Before the pull request

Run, and paste the results:

```bash
python3 scripts/gate-notes/run_checks.py toc
node scripts/gate-notes/toc-benchmark.mjs NN
npm run notes:build && npm run notes:check
node --test tests/automata.test.js tests/toc-benchmark.test.js
cd client && npx tsc -b && npx oxlint src
```

Then open every lesson in the real reader and look at **every figure**, at 1280 px and at 360 px, in light and in
dark, and once with reduced motion:

- [ ] No arrow runs through a state, no label sits on anything, no text is under 11 px.
- [ ] Nothing scrolls sideways at 360 px.
- [ ] Every row opens, every question can be answered, and every solution is right.
- [ ] Tab reaches every control, arrow keys change tabs, Enter opens a row, and axe finds 0 problems.
- [ ] Read the lesson aloud once. Cut every sentence you would skip.
- [ ] Put it beside chapter 2. If yours looks heavier or plainer, it is not finished.

## 9. A drawing the library does not have yet

Automata (DFA, NFA, ε-moves) are ready: a machine with several targets or ε-arrows runs as a **set** of states in
`:::machine` today. See `docs/ui/automata.md`.

For a parse tree, a stack, matching arcs, a two-way tape or a reduction, add a kind the same way:

1. A folder `client/src/motion/<name>/` with four small files: the **rules** (pure, no drawing: run it, check it),
   the **frames** (from the rules to a list of steps with a title and a reason), the **stage** (draws one frame and
   plays the change), and the **spec** (what an author writes, and the check that refuses a bad one).
2. Show it in the library's `Figure` through its `draw` prop. You get Play, the scrubber, keys, speed, full
   screen and reduced motion without writing them.
3. Reuse `Tape`, `RunRow` and the styles in `automata.css` (`am-seg`, `am-btn`, `am-input`, `am-result`), so every
   chapter's controls look the same.
4. Register it with a few lines: the block in `scripts/build-gate-notes.js`, its slot in `NotesContent.tsx`.
5. Test it as in `tests/automata.test.js`: the rules against brute force, the steps against the finished picture,
   and the layout at 292 px and 640 px.
