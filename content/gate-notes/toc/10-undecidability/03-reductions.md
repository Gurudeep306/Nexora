---
id: reductions
subject: toc
chapter: undecidability
title: "Reductions: which way does it go?"
order: 3
prerequisites: [halting]
pyq_topics: [toc/tm]
est_minutes: 35
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 5.1 and 5.3."
updated: "2026-12-22"
---

A reduction turns one question into another. It is how one undecidable problem proves the next, and
GATE asks about its direction again and again. Get the arrow right and these are quick marks.

## A ≤ B in one sentence

$A \le B$ means: **whoever can answer $B$ can answer $A$.** A computable function $f$ turns each $w$
into $f(w)$, and the answer never changes: $w \in A$ exactly when $f(w) \in B$.

So $B$ is at least as hard as $A$. Read “$\le$” as “is no harder than”.

## What follows from A ≤ B?

**Spot it:** “reduces to”, “$\le_m$”, and options that say recursive, RE, undecidable.

Easy facts about $B$ come **back** to $A$. Hard facts about $A$ go **on** to $B$. The other two
directions tell you nothing.

:::machine{#fig-reduce spec="toc-10-reduce" depth="quick"}
:::

**Rule:** easy comes back, hard goes on.

::::example{#ex-direction level="gate" title="Two arrows" depth="quick"}
HALT $\le P$, and $Q \le R$ with $R$ recursive. What do you know about $P$ and $Q$?

:::step{why="First arrow: the hard one is on the left."}
HALT is undecidable, so $P$ is undecidable. It may or may not be RE.
:::

:::step{why="Second arrow: the easy one is on the right."}
$R$ is recursive, so $Q$ is recursive.
:::

:::answer
$P$ is **undecidable** and $Q$ is **recursive**.
:::
::::

:::trick{#complement-both title="Complement both sides" depth="quick"}
$A \le_m B$ gives $\overline{A} \le_m \overline{B}$, with the same $f$. Do this when a question mixes a language with a complement.
:::
:::pyq{id="cse-2016-1-cs-44" view="row" title="Four languages, two arrows" tests="ex-direction,complement-both" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-16" view="row" title="Which statement is false?" tests="fig-reduce" depth="quick"}
:::
:::pyq{id="cse-2005-cs-45" view="row" title="One easy, one hard, one unknown" tests="ex-direction" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q01" view="row" title="What does the arrow give you?" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q02" view="row" title="An arrow that cannot exist" depth="quick"}
:::

## Build the machine for a reduction

**Spot it:** “to prove it undecidable, reduce from halting; describe the machine you construct”.

You want to show that a property of machines is undecidable. From $\langle M, w\rangle$ build a new
machine $N$ that has the property **exactly when $M$ halts on $w$**.

:::machine{#fig-assemble spec="toc-10-assemble" depth="quick"}
:::

$N$ is only **written down**, never run. Writing it takes finite time, so the translation always
stops, even when $M$ loops.

::::example{#ex-build level="medium" title="Accepts the string 11" depth="quick"}
Show that “$N$ accepts `11`” is undecidable.

:::step{why="Use the frame: do work that ends only if M halts, then do what the property asks."}
On input $x$: run $M$ on $w$. If it stops, accept $x$.
:::

:::step{why="Check both cases."}
$M$ halts: $N$ accepts everything, `11` too. $M$ loops: $N$ accepts nothing.
:::

:::answer
$N$ accepts `11` exactly when $M$ halts on $w$. So the question is **undecidable**.
:::
::::

:::pyq{id="cse-2002-b-62-a" view="row" title="Always outputs 1: the first step" tests="fig-assemble" depth="quick"}
:::
:::pyq{id="cse-2002-b-62-b" view="row" title="Always outputs 1: the second step" tests="fig-assemble" depth="quick"}
:::
:::pyq{id="cse-2002-b-62-c" view="row" title="Always outputs 1: the key property" tests="ex-build" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q03" view="row" title="Read what N accepts" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q04" view="row" title="A machine with a stopwatch" depth="quick"}
:::

## Does M ever enter state q?

**Spot it:** a machine, a state and an input: “does the computation visit $q$?”

This is halting in disguise. Send every missing move to a new state $q$. Then “$M$ halts” and “$M$
enters $q$” are one event.

:::machine{#fig-enter spec="toc-10-enter-state" depth="quick"}
:::

::::example{#ex-enter level="easy" title="Place it" depth="quick"}
Is “$M$ on $w$ enters $q$” recursive, RE or neither?

:::step{why="Hard side: halting reduces to it."}
So it is undecidable.
:::

:::step{why="Easy side: can a yes be seen?"}
Run $M$ on $w$ and watch for $q$. A yes is seen when it happens.
:::

:::answer
**Undecidable but RE.**
:::
::::

:::trap{#trap-bounded title="Two versions that are decidable" depth="quick"}
“Enters $q$ **within 100 steps**”: run 100 steps and look. “A **DFA** enters $q$ on $w$”: the run ends with $w$.
:::
:::pyq{id="cse-2001-a-32" view="row" title="Does the run visit q?" tests="ex-enter" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q05" view="row" title="Four questions about a state" depth="quick"}
:::

## Now assemble it yourself

:::machine{#try-order spec="toc-10-try-order" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $A \le B$: whoever answers $B$ can answer $A$.
- $B$ recursive or RE: so is $A$.
- $A$ undecidable or not RE: so is $B$.
- $A$ easy, or $B$ hard: nothing follows.
- To prove $B$ undecidable, start from a known hard problem and arrive at $B$.
- Frame for $N$: run $M$ on $w$, then do what the property asks.
:::

Next: [Rice’s theorem](lesson:rice), which does all these reductions at once.
