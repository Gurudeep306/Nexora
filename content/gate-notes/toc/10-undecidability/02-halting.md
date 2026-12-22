---
id: halting
subject: toc
chapter: undecidability
title: "The halting problem"
order: 2
prerequisites: [countability, decidable-recognisable]
pyq_topics: [toc/tm]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 4.2 and 5.1."
updated: "2026-12-22"
---

Some programs stop and some run for ever. No program can tell the two apart in every case, and you
can prove it in six lines. Every other undecidable problem in GATE is this one in different clothes.

## One question, two sides

Given a machine $M$ and an input $w$: does $M$ halt on $w$? The **universal machine** reads the pair
$\langle M, w\rangle$ and runs $M$ on $w$ step by step, the way your computer runs any program.

If $M$ halts, the universal machine sees it and says yes. If $M$ loops, it waits for ever. So the
yes side can be confirmed, and that is exactly what **RE** means.

:::trap{#trap-halt-re title="Undecidable does not mean “not RE”" depth="quick"}
Halting is **RE**: run $M$ and wait. It is not recursive. Only the no side is out of reach.
:::

## The proof by contradiction

**Spot it:** “suppose a function HALTS exists”, a function applied to itself, “show a contradiction”.

Suppose a judge $H$ answers correctly for every machine. Build $D$: it asks $H$ about a machine
running on its own code, and then **does the opposite**. Now give $D$ its own code.

:::machine{#fig-halt spec="toc-10-halt" depth="quick"}
:::

::::example{#ex-halt level="medium" title="The four lines to write in the exam" depth="quick"}
Prove that no $H$ decides halting.

:::step{why="State what is supposed."}
Suppose $H(M, w)$ always stops and says correctly whether $M$ halts on $w$.
:::

:::step{why="Build the machine that disagrees."}
Let $D(M)$ loop if $H(M, M)$ says halts, and halt if it says loops.
:::

:::step{why="Feed it to itself."}
$D$ halts on $D$ exactly when $H$ says that it loops.
:::

:::answer
So $H$ is wrong about the pair $(D, D)$. No such $H$ exists.
:::
::::

:::note{#note-1999-58 title="About GATE 1999" depth="quick"}
Its function FUNNY does not loop. It returns the opposite **value** instead. The plan is the same: feed FUNNY to itself, and its value must equal its own opposite.
:::
:::pyq{id="cse-1999-b-58-a" view="row" title="FUNNY, part one" tests="ex-halt,note-1999-58" depth="quick"}
:::
:::pyq{id="cse-1999-b-58-b" view="row" title="FUNNY, part two" tests="ex-halt,note-1999-58" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q01" view="row" title="A judge that may stay silent" depth="quick"}
:::

## “Loops for ever” is not even RE

**Spot it:** the opposite question: “does $M$ loop on $w$?”, “never halts”, “is it partially decidable?”

If a problem and its complement are both RE, run the two recognisers **in turns**. One of them must
say yes, so the problem is decidable.

:::machine{#fig-turns spec="toc-10-turns" depth="quick"}
:::

**Rule:** RE but undecidable means that the complement is **not RE**.

::::example{#ex-loops level="gate" title="Place the complement" depth="quick"}
$X$ = “$M$ loops on $w$”. Is $X$ recursive, RE or neither?

:::step{why="A recursive set has a recursive complement: swap yes and no."}
If $X$ were recursive, halting would be too. So $X$ is undecidable.
:::

:::step{why="Halting is RE. Test whether X can be RE as well."}
If $X$ were RE, both sides would be RE, and halting would be decidable again.
:::

:::answer
$X$ is **not RE**.
:::
::::

:::pyq{id="cse-2001-b-55-a" view="row" title="Problem X, part one" tests="ex-loops" depth="quick"}
:::
:::pyq{id="cse-2001-b-55-b" view="row" title="Problem X, part two" tests="ex-loops,fig-turns" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q02" view="row" title="Sort four sets of pairs" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q03" view="row" title="How long the pair must run" depth="quick"}
:::

## Which language features make halting hard?

**Spot it:** a list of constructs, and “which must be left out so that termination can be decided?”

A program can run for ever only if some line can run without a limit. Go through the constructs and
ask that of each one.

:::machine{#fig-features spec="toc-10-features" depth="quick"}
:::

**Rule:** remove unbounded loops, backward jumps and recursion. What is left always ends.

::::example{#ex-features level="easy" title="A small language" depth="quick"}
A language has assignment, if, forward goto and while. What must go?

:::step{why="Ask of each: can it make a line run again and again without a limit?"}
Assignment and if run once. A forward goto only skips. A while can go round for ever.
:::

:::answer
Only **while**.
:::
::::

:::trap{#trap-memory title="Finite memory changes the answer" depth="quick"}
With a fixed number of bits a program has finitely many configurations. If one repeats, the program loops. So halting is decidable for it, whatever its loops are.
:::
:::pyq{id="cse-1999-a-30" view="row" title="Eight constructs" tests="ex-features" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q04" view="row" title="Pick the safe language" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q05" view="row" title="Five lines and three bits" depth="quick"}
:::

## Now you be the judge

:::machine{#try-judge spec="toc-10-try-judge" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Halting is RE and not recursive.
- The proof: build $D$ that does the opposite of what $H$ says about it.
- “Loops on $w$” is not RE.
- A set and its complement both RE: the set is recursive.
- Bounded loops, forward jumps and calls without recursion always end.
- A fixed amount of memory makes halting decidable: look for a repeated configuration.
:::

Next: [reductions](lesson:reductions), which carry this result to other problems.
