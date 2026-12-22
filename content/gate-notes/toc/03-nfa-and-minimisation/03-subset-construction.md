---
id: subset-construction
subject: toc
chapter: nfa-and-minimisation
title: NFA to DFA, and what it costs
order: 3
prerequisites: [nfa, epsilon-nfa]
pyq_topics: [toc/regular]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 1.1 and 1.2."
updated: "2026-12-22"
---

Every NFA has a DFA that accepts the same strings. The price is states: sometimes none, sometimes
exponentially many. This lesson gives you the table that does the conversion, and the two facts that
answer every GATE question about its size.

## The sets come back

Run an NFA on longer and longer strings and watch the live set.

:::machine{#fig-repeat spec="toc-03-sets-repeat" depth="quick"}
:::

Only three sets ever appear: $\{p\}$, $\{p, q\}$ and $\{p, r\}$. An NFA with $n$ states has only $2^n$
subsets, so the sets must repeat. **Make each set one state, and the machine is a DFA.**

## Do the conversion

**Spot it:** an NFA, and “give an equivalent DFA” or “how many states does the DFA have?”

Write one row per set, starting from the ε-closure of the start state. Add a row only for a set that
**appears**. Never list all $2^n$.

:::machine{#fig-subset spec="toc-03-subset" depth="quick"}
:::

**Rule:** a set accepts when it holds at least one accepting state. The empty set is the dead state.

::::example{#ex-table level="medium" title="Three rows and it is done" depth="quick"}
NFA over $\{a, b\}$: p →(a) p, p →(a) q, q →(b) p. The start p is the only accepting state. Convert it.

:::step{why="p has no b-arrow, so b leads to the empty set."}
Row $\{p\}$: on a $\{p, q\}$, on b $\varnothing$.
:::

:::step{why="Move p and q together, then collect."}
Row $\{p, q\}$: on a $\{p, q\}$, on b $\{p\}$.
:::

:::step{why="From no state you reach no state."}
Row $\varnothing$: on a $\varnothing$, on b $\varnothing$.
:::

:::answer
3 states out of 4 possible sets. $\{p\}$ and $\{p, q\}$ accept. The language: every b comes right after
an a.
:::
::::

:::pyq{id="cse-2002-b-69-b" view="row" title="A DFA for strings ending in abb" tests="fig-subset" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q01" view="row" title="Count the rows" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q02" view="row" title="The first row, with ε" depth="quick"}
:::

## The k-th symbol from the end

**Spot it:** “third symbol from the right is 1”, or an expression like $(a+b)^*b(a+b)$.

Reading left to right, you never know when the end comes. So a DFA must keep the last $k$ symbols
**all the time**. An NFA just guesses.

:::machine{#fig-window spec="toc-03-window" depth="quick"}
:::

**Rule:** k-th symbol from the end: NFA $k + 1$ states, minimal DFA $2^k$ states.

::::example{#ex-window level="gate" title="Three letters, still a power of two" depth="quick"}
Over $\{a, b, c\}$, the third symbol from the end is c. How many states has the minimal DFA?

:::step{why="The question never asks whether a symbol is a or b."}
For each of the last 3 symbols, remember only “c” or “not c”.
:::

:::step{why="Two choices for each of three places."}
$2^3 = 8$ windows.
:::

:::answer
8 states, not $3^3 = 27$.
:::
::::

:::pyq{id="cse-2017-1-cs-22" view="row" title="The DFA for (a+b)*b(a+b)" tests="fig-window" depth="quick"}
:::
:::pyq{id="cse-1991-b-17-b" view="row" title="Third symbol from the right" tests="fig-window,why-window" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q03" view="row" title="Fourth from the end" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q04" view="row" title="The last two are equal" depth="quick"}
:::

## What must be true of the two sizes?

**Spot it:** “an NFA with $n$ states, a minimal DFA with $m$ states. Which is *necessarily* true?”

Test each claim on a small pair. One pair that breaks it is enough.

:::machine{#fig-sizes spec="toc-03-sizes" depth="quick"}
:::

**Rule:** $1 \le m \le 2^n$. Nothing more is certain.

:::trap{#trap-sizes title="Two things that are easy to forget" depth="quick"}
$2^n$ already **counts the empty set**, so the dead state adds nothing. And the minimal DFA can be
**smaller** than the NFA, because nobody said the NFA was the smallest one.
:::

::::example{#ex-sizes level="gate" title="Which sizes are impossible?" depth="quick"}
An NFA has 5 states. Can its minimal DFA have 1, 5, 25 or 33 states?

:::step{why="The only hard limit is the number of subsets."}
$2^5 = 32$, so 33 is impossible.
:::

:::step{why="A wasteful NFA for all strings has as many states as you like."}
1 is possible. So are 5 and 25: they lie inside the limit.
:::

:::answer
Only 33 is impossible.
:::
::::

:::pyq{id="cse-2026-1-cs-16" view="row" title="Six states: which sizes cannot happen?" tests="ex-sizes" depth="quick"}
:::
:::pyq{id="cse-2025-1-cs-18" view="row" title="Which statements are false?" tests="trap-sizes" depth="quick"}
:::
:::pyq{id="cse-2018-cs-6" view="row" title="k against n: necessarily true" tests="fig-sizes" depth="quick"}
:::
:::pyq{id="it-2008-it-6" view="row" title="m against n: necessarily true" tests="fig-sizes" depth="quick"}
:::
:::pyq{id="cse-2001-a-6" view="row" title="The maximum for N states" tests="trap-sizes" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q05" view="row" title="Four states: which sizes can happen?" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q06" view="row" title="When the NFA is the smallest" depth="quick"}
:::

## Now build one

:::machine{#try-subset spec="toc-03-try-subset" depth="quick"}
:::

:::proof{#why-window of="2ᵏ states for the k-th symbol from the end" depth="deep"}
Take two different windows of length $k$. They differ at some place $i$, counted from the left: one has
the wanted symbol there and the other does not. Append any $i - 1$ symbols to both.

Now place $i$ has become the k-th from the end. One string is accepted and the other is rejected, so the
two windows need two states. All $2^k$ windows are needed.
:::

:::summary{#summary title="On one screen" depth="quick"}
- One row per set of live states. Start with the **closure** of the start state.
- A set accepts when it holds one accepting state. $\varnothing$ is the dead state.
- k-th from the end: NFA $k + 1$, DFA $2^k$, for any alphabet.
- Sizes: $1 \le m \le 2^n$, and the empty set is already counted.
- “Necessarily true” means no pair of machines breaks it. Look for one that does.
:::

Next: [combine two DFAs and compare them](lesson:product-and-complement).
