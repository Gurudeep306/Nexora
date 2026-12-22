---
id: rice
subject: toc
chapter: undecidability
title: "Rice’s theorem and the step-limit trap"
order: 4
prerequisites: [reductions]
pyq_topics: [toc/tm, toc/turing]
est_minutes: 35
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm, toc/turing); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 5.1 and problem 5.28."
updated: "2026-12-22"
---

GATE shows a set of machine codes and asks: decidable, only RE, or not even RE? Two questions settle
it. Is the condition about the language or about the machine? And can a yes be seen after finite time?

## The two questions

Underline the condition. If two machines with the **same language** always get the same answer, it is
about $L(M)$. If they can differ, it is about the machine: its steps, states or tape.

- About $L(M)$: Rice’s theorem says undecidable. One question is left: is it RE?
- About a limited number of steps: run it and look. Decidable.

## A property of the language: undecidable, and is it RE?

**Spot it:** $L(M)$ is empty, is finite, is regular, contains a given string, has at least 21 members.

**Rice’s theorem:** if a property depends only on $L(M)$, and some Turing machines have it while
others do not, then it is undecidable.

:::machine{#fig-sort spec="toc-10-rice-sort" depth="quick"}
:::

**Rule:** RE only if a finite run can prove yes. “Contains” and “at least” can. “Empty”, “finite”,
“infinite”, “regular”, “equal” and “all strings” cannot.

::::example{#ex-rice level="gate" title="Three conditions" depth="quick"}
Place each: $L(M)$ contains `101`; $L(M)$ is finite; $M$ has 5 states.

:::step{why="Ask first: language or machine?"}
The first two are about $L(M)$, and some machines have them while others do not. Undecidable. The third is about the machine: count.
:::

:::step{why="Then ask: can a yes be seen?"}
`101` accepted: yes, by running $M$ on it. Finite: no run can show that nothing more will come.
:::

:::answer
**RE only**, **not RE**, and **decidable**.
:::
::::

:::pyq{id="cse-2022-cs-36" view="row" title="Four questions about machines" tests="ex-rice,trick-limit" depth="quick"}
:::
:::pyq{id="cse-2020-cs-26" view="row" title="L1 to L4" tests="ex-rice,trick-limit" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-35" view="row" title="A string of one given length" tests="fig-sort" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q01" view="row" title="Does Rice apply?" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q02" view="row" title="How many are RE?" depth="quick"}
:::

## A property of the first k steps: decidable

**Spot it:** a number next to “steps”: “takes at least 2016 steps on some input”.

In $k$ steps the head reads at most $k$ cells. So $M$ cannot tell a long input from its first $k$
symbols, and **finitely many inputs stand for all of them**. Run each for $k$ steps.

:::machine{#fig-limit spec="toc-10-step-limit" depth="quick"}
:::

**Rule:** “on some input” and “on all inputs” are both decidable when the number of steps is fixed.

::::example{#ex-limit level="medium" title="How many inputs?" depth="quick"}
Over $\{0,1\}$, does $M$ make at least 3 steps on every input?

:::step{why="Only the first 3 cells can matter."}
Try every string of length 0, 1, 2 and 3.
:::

:::step{why="Count them."}
$1 + 2 + 4 + 8 = 15$ runs, each stopped after 3 steps.
:::

:::answer
15 short runs answer it: **decidable**.
:::
::::

:::trick{#trick-limit title="Is there a limit in the question?" depth="quick"}
“Reaches $q$ in exactly 100 steps”, “more than 2021 steps”, “uses at most 50 cells”: a limit, so decidable. “Ever halts”, “accepts $\varepsilon$”, “accepts all strings”: no limit, so undecidable.
:::
:::trap{#trap-length title="Length 50 is not 50 steps" depth="quick"}
“Accepts some string **of length 50**” has no limit on steps: undecidable. “Accepts some string **within 50 steps**” has one: decidable.
:::
:::pyq{id="cse-2021-1-cs-39" view="row" title="More than 2021 steps" tests="ex-limit,trick-limit" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-44" view="row" title="At least 2016 steps" tests="ex-limit,trick-limit" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q03" view="row" title="Which ones have a limit?" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q04" view="row" title="Count the runs" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q05" view="row" title="Two conditions with the number 50" depth="quick"}
:::

## Sort six yourself

:::machine{#try-rice spec="toc-10-try-rice" depth="quick"}
:::

::::proof{#why-rice of="Rice’s theorem" depth="deep"}
Let $P$ be a property of RE languages that some have and some do not. Say $\emptyset$ does not have
it; otherwise use the opposite property. Pick a machine $T$ whose language has $P$.

From $\langle M, w\rangle$ build $N$: on input $x$, run $M$ on $w$. If it stops, run $T$ on $x$ and do
what $T$ does.

If $M$ halts on $w$, then $L(N) = L(T)$, which has $P$. If $M$ loops, then $L(N) = \emptyset$, which
does not. So a decider for $P$ would decide halting.
::::

:::summary{#summary title="On one screen" depth="quick"}
- Same language, different answers possible: it is about the machine, and Rice says nothing.
- About $L(M)$, true for some and false for others: undecidable.
- Then RE only if a finite run can prove yes: “contains”, “at least”.
- Empty, finite, infinite, regular, equal, all strings: not RE.
- A fixed number of steps: decidable, for some input and for all inputs.
- A fixed number of tape cells: decidable, because configurations repeat.
:::

Next: [the full table](lesson:decision-table), with grammars and finite automata beside Turing machines.
