---
id: product-and-complement
subject: toc
chapter: nfa-and-minimisation
title: Product, complement and containment
order: 4
prerequisites: [dfa-design]
pyq_topics: [toc/regular]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 1.1 and 4.1."
updated: "2026-12-22"
---

Two DFAs can run side by side on the same string. That one trick gives you *and*, *or* and *but not*.
Together with the complement, it also decides whether one language lies inside another.

## Two fingers, one pair

:::machine{#fig-together spec="toc-03-together" depth="quick"}
:::

Each finger obeys its own machine. **A state of the new machine is a pair**: where the first finger is,
and where the second is.

## Build the product machine

**Spot it:** two DFAs, and “the automaton for $L(M) \cap L(N)$”, or “the product automaton”.

Start both together. Add a pair only when it **appears**.

:::machine{#fig-product spec="toc-03-product" depth="quick"}
:::

**Rule:** at most $m \cdot n$ pairs. For all three languages the arrows are the same.

| Language | A pair accepts when |
|---|---|
| $L(M) \cap L(N)$ | both parts accept |
| $L(M) \cup L(N)$ | at least one part accepts |
| $L(M) - L(N)$ | the first accepts, the second does not |

:::trap{#trap-pairs title="Reached pairs only, then minimise" depth="quick"}
$m \cdot n$ is a limit, not the answer. Drop pairs no string reaches. For the **minimal** DFA, merge too.
:::

::::example{#ex-union level="medium" title="From four pairs to two states" depth="quick"}
M: ends in a. N: ends in b. Each has 2 states. How many has the minimal DFA for the union?

:::step{why="After any symbol, exactly one of the two accepts."}
Reached pairs: (no, no) at the start, (yes, no) after a, (no, yes) after b.
:::

:::step{why="Both later pairs accept, and lead only to accepting pairs."}
They are equivalent. Merge them.
:::

:::answer
2 states: every string except $\varepsilon$.
:::
::::

:::trick{#trick-words title="Say both conditions in words first" depth="quick"}
Read each small DFA as a sentence. If both cannot be true together, the intersection is empty: 1 state.

- **Works when:** each machine is small enough to name.
- **Fails when:** they only sound opposite. “Starts with a” and “ends with b” both hold for `ab`.
- **Example:** “even length” and “odd length” never meet.
:::

:::pyq{id="cse-2015-1-cs-52" view="row" title="Minimal DFA for an intersection" tests="trap-pairs,ex-union" depth="quick"}
:::
:::pyq{id="cse-2008-cs-49" view="row" title="Pick the product Z × Y" tests="fig-product" depth="quick"}
:::
:::note{#note-08-49 title="About GATE 2008" depth="quick"}
A misprint in the paper: row S of the accepted option, A, should read a → P, b → Q.
:::
:::pyq{id="it-2007-cs-50" view="row" title="The machine for L(P) ∩ L(Q)" tests="fig-product" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q01" view="row" title="How many pairs are reached?" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q02" view="row" title="Which pairs get a ring?" depth="quick"}
:::

## Complement by swapping the rings

**Spot it:** “final and non-final states are interchanged”, for a **DFA**.

In a complete DFA every string ends in exactly one state. Swap the rings, and every string changes its
answer.

:::machine{#fig-complement spec="toc-03-complement" depth="quick"}
:::

**Rule:** the minimal DFA of the complement has the same number of states.

:::trap{#trap-complete title="Complete it first" depth="quick"}
A missing arrow is a hidden dead state. **Draw it before you swap**, because after the swap that state
accepts.
:::

::::example{#ex-comp level="easy" title="Does not start with 01" depth="quick"}
The minimal DFA for “starts with `01`” has 4 states, one of them dead. What does it become after the swap?

:::step{why="Same circles, same arrows."}
Still 4 states. The trap that accepted now rejects, and the dead state now accepts.
:::

:::step{why="Always test the empty string."}
The start state now accepts, so $\varepsilon$ is accepted. It does not start with `01`, so that is right.
:::

:::answer
The 4-state minimal DFA for “does not start with `01`”.
:::
::::

:::trick{#trick-flip-one title="One string must change its answer" depth="quick"}
Take the shortest string the old DFA accepts. The complement must reject it. Strike out every option that keeps it.

- **Works when:** the machine is a **complete** DFA.
- **Fails when:** an arrow is missing or the machine is an NFA. A string can then be rejected before and after the swap.
- **Example:** “starts with `01`”: `01` itself must be rejected by the right option.
:::

:::pyq{id="it-2008-it-32" view="row" title="Interchange final and non-final" tests="fig-complement" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q03" view="row" title="Everything except one string" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q04" view="row" title="Swapped too early" depth="quick"}
:::

## Is one language inside the other?

**Spot it:** “decide whether $L(M_1) \subseteq L(M_2)$”, or “are the two machines equivalent?”

Hunt for the opposite: one string that $M_1$ accepts and $M_2$ rejects. That is a **bad pair** in the
product, and there are finitely many pairs to look at.

:::machine{#fig-inside spec="toc-03-inside" depth="quick"}
:::

**Rule:** $L_1 \subseteq L_2$ exactly when $L_1 \cap \overline{L_2} = \varnothing$. Equal means both
directions hold.

::::example{#ex-inside level="medium" title="Multiples of 4 and even lengths" depth="quick"}
$L_1$: length divisible by 4. $L_2$: even length. Is $L_1 \subset L_2$, strictly?

:::step{why="The first part counts 0 to 3, the second even or odd."}
Reached pairs: (0, even), (1, odd), (2, even), (3, odd). $L_1$ accepts only in (0, even), and there
$L_2$ accepts too. So $L_1 \subseteq L_2$.
:::

:::step{why="Strict needs a string of the second language outside the first."}
In (2, even) only $L_2$ accepts. The shortest string that gets there has length 2.
:::

:::answer
Yes, strictly. The witness is `aa`.
:::
::::

:::trick{#trick-short-first title="Try the shortest strings first" depth="quick"}
Run the few shortest strings of $L_1$ on $M_2$. One that is rejected ends the question: not contained.

- **Works when:** the answer turns out to be **no**.
- **Fails when:** all of them pass. That proves nothing yet: check the pairs.
- **Example:** ends with `b` inside contains `ab`? The shortest string is `b`, and it fails at once.
:::

:::pyq{id="cse-1999-b-54-b" view="row" title="An algorithm for strict subset" tests="ex-inside" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q05" view="row" title="Which test decides it?" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q06" view="row" title="The shortest counterexample" depth="quick"}
:::

## Do two DFAs accept the same language?

**Spot it:** “are $M_1$ and $M_2$ equivalent?”, or options that say $L_1 = L_2$.

Start both machines together and walk through the pairs. Both must accept or both must reject, in **every**
pair you reach.

:::machine{#fig-equal spec="toc-03-equal" depth="quick"}
:::

**Rule:** there are at most $m \cdot n$ pairs. If the languages differ, some string shorter than $m \cdot n$
shows it.

::::example{#ex-equal level="medium" title="Rings of 2 and 4" depth="quick"}
Over $\{a\}$, M is a ring of 2 states, accepting in state 0. N is a ring of 4, accepting in states 0 and 2. Same
language?

:::step{why="Both tokens move one place at a time."}
Pairs: (0, 0), (1, 1), (0, 2), (1, 3), and then (0, 0) again.
:::

:::step{why="Compare the answers in each pair."}
Both accept, both reject, both accept, both reject.
:::

:::answer
Yes, the same language: even lengths. N was only drawn larger than it needs to be.
:::
::::

:::trick{#trick-sizes title="Compare the minimal sizes" depth="quick"}
Minimise both. Different sizes mean different languages, with no string to look for.

- **Works when:** both are complete DFAs and **both** are minimised.
- **Fails when:** the sizes are equal. “Even number of a’s” and “odd number of a’s” both need 2 states.
- **Example:** a minimal DFA with 3 states can never equal one with 4.
:::

:::practice{id="nx-toc-03-04-q07" view="row" title="The witness between two machines" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q08" view="row" title="What proves that they are equal?" depth="quick"}
:::

## Now build one

:::machine{#try-product spec="toc-03-try-product" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Product: a state is a **pair**. Move both parts, add only pairs that appear.
- And, or, minus: same arrows, different rings.
- $m \cdot n$ is the limit. The minimal DFA can be much smaller, even 1 state.
- Complement: complete the DFA, then swap. The size stays the same.
- Equal: both parts give the same answer in every pair you reach.
- $L_1 \subseteq L_2$: no reachable pair where $M_1$ accepts and $M_2$ does not.
:::

Next: [shrink a DFA to its smallest size](lesson:minimise-dfa).
