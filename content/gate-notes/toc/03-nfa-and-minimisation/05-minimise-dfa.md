---
id: minimise-dfa
subject: toc
chapter: nfa-and-minimisation
title: Minimise a DFA
order: 5
prerequisites: [subset-construction]
pyq_topics: [toc/regular]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 1, and Hopcroft and Ullman, section 3.4."
updated: "2026-12-22"
---

Two states are worth keeping apart only if some string can tell them apart. That one sentence gives you
the smallest DFA, and there is only one. This lesson turns it into a table you can fill in two minutes.

## The same future

Put a token on each of two states and let both read the same string. If one ends in a double ring and the
other does not, the string **separates** them.

:::machine{#fig-future spec="toc-03-same-future" depth="quick"}
:::

:::definition{#equiv-def term="Distinguishable and equivalent states" depth="quick"}
Two states are **distinguishable** when at least one string is accepted from one of them and rejected from
the other. If no string does that, they are **equivalent** and can be merged.
:::

## Minimise a given DFA

**Spot it:** a figure, and “the minimum state automaton”, or “is this DFA minimal?”

Begin with the coarsest split and refine it. Two states stay together only while every symbol sends them
to the **same group**.

:::machine{#fig-min spec="toc-03-minimise" depth="quick"}
:::

:::trap{#trap-first title="Two steps before the table" depth="quick"}
Remove states that **no string reaches** first. Then split accepting states from the rest. Skip either one
and the count is wrong.
:::

::::example{#ex-min level="medium" title="Four states, one too many" depth="quick"}
The start is P and only S accepts.

|  | a | b |
|:-:|:-:|:-:|
| → P | Q | R |
| Q | Q | S |
| R | Q | R |
| **S** | Q | R |

:::step{why="All four are reached. Accepting against the rest."}
$\{S\}$ and $\{P, Q, R\}$.
:::

:::step{why="On b, Q goes to S. P and R stay inside their own group."}
$\{S\}$, $\{Q\}$, $\{P, R\}$.
:::

:::step{why="P and R have the same row, so no symbol can split them."}
Nothing changes in the next round. Stop.
:::

:::answer
3 states: PR, Q and S. The language is “ends with `ab`”.
:::
::::

:::trick{#trick-twins title="Merge twin rows first" depth="quick"}
Two rows that are equal, with the same answer, are one state. Merge them, rename, and look for new twins. Often the table is finished.

- **Works when:** both states accept or both reject.
- **Fails when:** you stop when no twins are left. In a ring of 4 where 0 and 2 accept, no rows are equal, yet 2 states are enough.
- **Example:** in the example above, P and R are twins: 3 states at once.
:::

:::pyq{id="cse-2013-cs-33" view="row" title="Four statements about one DFA" tests="fig-min,trap-first" depth="quick"}
:::
:::pyq{id="cse-2011-cs-45" view="row" title="Pick the minimal machine" tests="ex-min" depth="quick"}
:::
:::pyq{id="cse-2007-cs-75" view="row" title="How many states remain?" tests="trap-first,ex-min" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q01" view="row" title="Six states, one table" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q02" view="row" title="Which states merge?" depth="quick"}
:::

## The table of pairs

**Spot it:** “table-filling method”, “mark the distinguishable pairs”, or a triangle of boxes.

This is the same idea, kept pair by pair. Mark a box when some string tells the two states apart. Work in
rounds, and stop when a round adds no mark.

:::machine{#fig-pairs spec="toc-03-pair-table" depth="quick"}
:::

**Rule:** $n$ states give $n(n-1)/2$ boxes. A box marked in round $r$ has a shortest separating string of
length $r$.

::::example{#ex-pairs level="medium" title="Three states, three boxes" depth="quick"}
Over $\{a\}$: A → B → C → C, start A, and only C accepts. Fill the table.

:::step{why="Exactly one of the two accepts."}
Round 0 marks AC and BC.
:::

:::step{why="On a, A and B go to B and C, and BC is marked."}
Round 1 marks AB. Its shortest string is `a`.
:::

:::answer
No box is empty, so the 3-state DFA is already minimal.
:::
::::

:::trick{#trick-groups title="Count groups, not empty boxes" depth="quick"}
Collect the states of the empty boxes into groups. A group of $g$ states leaves $g(g-1)/2$ boxes empty and saves $g - 1$ states.

- **Works when:** the table is finished, with no new mark in the last round.
- **Fails when:** you subtract one state per empty box. Three equal states leave 3 empty boxes but save only 2 states.
- **Example:** 6 states and empty boxes AB, AC, BC: one group of 3, so $6 - 2 = 4$ states.
:::

:::practice{id="nx-toc-03-05-q08" view="row" title="How many boxes, how many marks?" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q09" view="row" title="From empty boxes to states" depth="quick"}
:::

## Are these two states distinguishable?

**Spot it:** “states 3 and 4 are distinguishable”, inside a list of statements.

You do not need the whole table. Follow the **pair** of states. Stop when exactly one accepts, or when no
new pair appears.

:::machine{#fig-tokens spec="toc-03-tokens" depth="quick"}
:::

::::example{#ex-pair level="medium" title="A ring of six" depth="quick"}
States 0 to 5 form a ring on the symbol a. States 0 and 3 accept. Compare 1 with 4, and 1 with 2.

:::step{why="Both tokens move one place at a time and stay three apart."}
From 1 and 4: (2, 5), (3, 0), (4, 1). The last pair is the first one again, and the answers never differ.
:::

:::step{why="One step is enough for the other pair."}
From 1 and 2, reading `a` gives 2 and 3. Only 3 accepts.
:::

:::answer
1 and 4 are equivalent. 1 and 2 are distinguishable, by `a`.
:::
::::

:::trick{#trick-count title="Give every state a number" depth="quick"}
Ask what the machine counts, and write the remainder on each state. If only the remainder decides acceptance, states with equal remainders are equivalent.

- **Works when:** every arrow for a symbol adds the **same** amount, in every state.
- **Fails when:** one arrow breaks the pattern, or the accepting remainders repeat. Then follow the pair.
- **Example:** the ring of six has the remainders 0, 1, 2, 0, 1, 2. So 1 and 4 are equal.
:::

:::pyq{id="cse-2024-1-cs-40" view="row" title="Five states, which claims are false?" tests="fig-tokens,ex-pair" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q03" view="row" title="The shortest separating string" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q04" view="row" title="Pairs that can merge" depth="quick"}
:::

## What the smallest size tells you

**Spot it:** “L has a minimal DFA with $k$ states. Which language must also have $k$?”

Try each change on a tiny language. Only the complement keeps the size for **every** L.

:::machine{#fig-change spec="toc-03-change" depth="quick"}
:::

**Rule:** $L$ and $\overline{L}$ have minimal DFAs of the same size.

::::example{#ex-size level="gate" title="Take away the empty string" depth="quick"}
L is the set of even lengths over $\{a\}$: 2 states. How many states does $L - \{\varepsilon\}$ need?

:::step{why="The start state must now reject, but the strings aa, aaaa and so on must still be accepted."}
The start can no longer be the “even” state.
:::

:::step{why="Leave the ring alone and put a new start in front of it."}
A new start that rejects, then the old ring of 2.
:::

:::answer
3 states. One string changed, and the size changed with it.
:::
::::

:::trick{#trick-tiny title="Try the empty language and one string" depth="quick"}
For “must have $k$ states”, test $\varnothing$ (1 state) and $\{ab\}$ (4 states). A claim that fails on one of them is dead.

- **Works when:** the claim is about **every** regular language.
- **Fails when:** the claim says *can*. Then one language where it holds is enough.
- **Example:** remove `ab` from $\{ab\}$: 4 becomes 1. Add `ab` to $\varnothing$: 1 becomes 4.
:::

:::pyq{id="cse-2021-2-cs-9" view="row" title="Which language keeps k states?" tests="fig-change" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-8" view="row" title="Two states over one letter" tests="ex-size" depth="quick"}
:::
:::note{#note-00-28 title="About GATE 2000" depth="quick"}
D is the accepted key, and the other options are plainly wrong. Strictly, $\{\varepsilon\}$ and $a^+$ also
have 2-state minimal DFAs, so “either odd or even” is not the full list.
:::
:::practice{id="nx-toc-03-05-q05" view="row" title="Add the empty string" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q06" view="row" title="Three states over one letter" depth="quick"}
:::

## Minimise a machine that writes output

**Spot it:** a state table with a next state **and an output** in each cell. In recent papers this
comes under Digital Logic.

There are no accepting states, so the first split is by the **output row**. After that, refine as before.

:::machine{#fig-writer spec="toc-03-minimise-writer" depth="quick"}
:::

::::example{#ex-writer level="medium" title="Four rows, three states" depth="quick"}
Each cell is next state / output.

|  | 0 | 1 |
|:-:|:-:|:-:|
| A | B/0 | C/0 |
| B | A/0 | C/0 |
| C | D/0 | C/1 |
| D | B/0 | D/0 |

:::step{why="Compare what the rows write: 00, 00, 01, 00."}
$\{A, B, D\}$ and $\{C\}$.
:::

:::step{why="On 1, A and B go to C, but D stays in its own group."}
$\{A, B\}$, $\{D\}$, $\{C\}$.
:::

:::answer
3 states. On 0, A and B only trade places, so nothing splits them.
:::
::::

:::trick{#trick-bounds title="Two quick limits" depth="quick"}
Count the different **output rows**: at least that many states. Merge equal full rows until none are left: at most that many. If the two meet, stop.

- **Works when:** the two numbers are the same.
- **Fails when:** they differ. In the example above the limits are 2 and 4, and the answer is 3. Refine.
- **Example:** 4 states that write 00, 01, 10 and 11 can never merge.
:::

:::pyq{id="cse-2025-1-cs-49" view="row" title="Eight states, one input, one output" tests="fig-writer,trick-bounds" depth="quick"}
:::
:::pyq{id="cse-1997-b-70-b" view="row" title="The minimal state table" tests="ex-writer" depth="quick"}
:::
:::pyq{id="cse-1997-b-70-a" view="row" title="The equivalence partition" tests="ex-writer" depth="quick"}
:::
:::pyq{id="cse-1996-a-48" view="row" title="The minimised sequential machine" tests="ex-writer" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q07" view="row" title="States left after merging" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q10" view="row" title="Limits from the output rows" depth="quick"}
:::

## Now build one

:::machine{#try-min spec="toc-03-try-minimise" depth="quick"}
:::

:::proof{#why-unique of="the refined machine is the smallest" depth="deep"}
In the refined machine every state is reached, by some string $x_i$, and every two states are separated,
by some string $z$. Take any DFA for the same language with fewer states.

Two of the strings $x_i, x_j$ must end in one state of it. Then it gives $x_i z$ and $x_j z$ the same answer.
But exactly one of them is in the language. So no smaller DFA exists.
:::

:::summary{#summary title="On one screen" depth="quick"}
- First remove unreachable states. Then split accepting from the rest.
- A group splits when one symbol sends its states to **different groups**.
- Table of pairs: mark in rounds. Empty boxes merge, group by group.
- One pair: follow both tokens until exactly one accepts, or the pairs repeat.
- Complement keeps the size. Adding or removing one string may change it.
- Machine with outputs: the first split is by output row.
:::

Next: [machines that write](lesson:machines-with-output).
