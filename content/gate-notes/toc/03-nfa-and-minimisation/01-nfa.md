---
id: nfa
subject: toc
chapter: nfa-and-minimisation
title: "NFA: many moves at once"
order: 1
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 1."
updated: "2026-12-22"
---

A DFA has one finger on the page. An NFA has as many as it needs. By the end of this lesson you can
run an NFA without drawing a tree, design one in three moves, and avoid the one swap that costs
students a mark every few years.

## Every run at once

In an NFA a state may have two arrows for one symbol, or none. The machine does not choose. It follows
**every** run at the same time.

:::machine{#fig-runs spec="toc-03-runs" depth="quick"}
:::

:::definition{#nfa-def term="NFA (nondeterministic finite automaton)" depth="quick"}
The same five things as a DFA, $(Q, \Sigma, \delta, q_0, F)$, but an arrow leads to a **set** of states:
$\delta : Q \times \Sigma \to 2^Q$. The set may be empty.

A string is accepted when **at least one** run reads all of it and ends in an accepting state.
:::

:::trap{#trap-one title="One success is enough" depth="quick"}
To accept, one run is enough, however many others fail. To reject, **every** run must fail. A run
that is stuck before the end has failed, even if it is standing on a double ring.
:::

## Which states are reachable?

**Spot it:** a figure, one string, and “the set of reachable states”.

Do not draw the tree. Keep one set. For each symbol, move **every** state in the set and collect where
they land.

:::machine{#fig-sets spec="toc-03-live-sets" depth="quick"}
:::

::::example{#ex-sets level="easy" title="A set that dies" depth="quick"}
In the machine above, is `aabb` accepted?

:::step{why="One set per symbol is all you write in the exam."}
$\{p\}$ →(a) $\{q\}$ →(a) $\{r\}$ →(b) $\{s\}$ →(b) $\varnothing$
:::

:::answer
Rejected. After `aab` the machine stood on the accepting state s, but the last `b` had nowhere to go.
:::
::::

:::trick{#trick-last-symbol title="Look at the last symbol only" depth="quick"}
A state that no arrow enters on the last symbol cannot be live at the end. Strike out every option that names it.

- **Works when:** the string is not empty and there are no ε-arrows.
- **Fails when:** an ε-arrow enters the state. Then it can be live without reading that symbol.
- **Example:** in the figure only b enters p, so p is never live after a string that ends with a.
:::

:::pyq{id="cse-2014-1-cs-16" view="row" title="Reachable states for 0011" tests="ex-sets" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q01" view="row" title="The live set after four symbols" depth="quick"}
:::

## Design by guessing

**Spot it:** “give an NFA for…”, with *ends with*, *contains*, or *k-th from the end*.

A DFA must be ready for every wrong turn. An NFA only has to describe the right one: **wait, guess,
check**.

:::machine{#fig-guess spec="toc-03-guess" depth="quick"}
:::

**Rule:** a pattern of length $n$, at the end or anywhere, needs $n + 1$ states. The k-th symbol from
the end needs $k + 1$.

::::example{#ex-guess level="medium" title="Two patterns, one waiting state" depth="quick"}
Design an NFA over $\{0, 1\}$ for strings that contain `010` or end with `11`.

:::step{why="Both plans begin with the same waiting, so they share that state."}
One start state loops on 0 and 1.
:::

:::step{why="Each guess is a chain of its own. A wrong guess dies by itself."}
Chain one checks `010` and then loops for ever. Chain two checks `11` and allows nothing after it.
:::

:::answer
$1 + 3 + 2 = 6$ states.
:::
::::

:::trick{#trick-shortest title="Shortest string plus one" depth="quick"}
Take the shortest accepted string and add 1 to its length. No NFA can have fewer states. If you can draw one with that many, stop.

- **Works when:** you have drawn a machine that reaches the number.
- **Fails when:** you use the bound alone. For lengths divisible by 3 the shortest string is ε, which gives 1, but 3 states are needed.
- **Example:** ends with `011`: shortest string 3, so at least 4 states, and the figure has 4.
:::

:::pyq{id="cse-2002-b-69-a" view="row" title="An NFA for strings ending in abb" tests="fig-guess" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q02" view="row" title="Fourth from the end" depth="quick"}
:::

## Say or compare what it accepts

**Spot it:** “which language does the NFA accept?”, or two machines and a claim about $L_1$ and $L_2$.

Ask what a **surviving run** has guessed, and which strings make that guess possible. To compare two
machines, carry both live sets along the same string.

:::machine{#fig-same spec="toc-03-same-language" depth="quick"}
:::

M guesses “this a is second from the end”. N remembers the last two symbols. Different pictures, one
language.

::::example{#ex-last level="medium" title="A guess that is always possible" depth="quick"}
Start state s loops on a and b, and has an a-arrow to t. State t loops on b and accepts. What is the
language?

:::step{why="A run in t must survive to the end, and t has no a-arrow."}
The guess is “after this a, only b's follow”.
:::

:::step{why="Now ask which strings have such an a."}
The **last** a of the string always fits. A string with no a has nothing to guess.
:::

:::answer
All strings with at least one a.
:::
::::

:::trick{#trick-middle title="Read the path between the loops" depth="quick"}
A start that loops on every symbol says “anything first”. An accepting state that loops on every symbol says “anything after”. The path between them is the pattern.

- **Works when:** both loops carry the **whole** alphabet and one plain path joins them.
- **Fails when:** a loop misses a symbol. A start that loops only on a, then a b-arrow, gives $a^*b$, not “ends with b”.
- **Example:** loop, `1`, `1`, loop means “contains `11`”.
:::

:::pyq{id="it-2008-it-36" view="row" title="Two automata, one claim is true" tests="fig-same" depth="quick"}
:::
:::pyq{id="it-2006-cs-5" view="row" title="The expression for a four-state NFA" tests="ex-last" depth="quick"}
:::
:::pyq{id="it-2005-cs-37" view="row" title="Y accepting, or Z accepting" tests="fig-same" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q03" view="row" title="What does the guess say?" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q04" view="row" title="The shortest string they disagree on" depth="quick"}
:::

## All states accepting, or the rings swapped

**Spot it:** “accepting and non-accepting states are interchanged”, or “all states are accepting”.

In an NFA one string can have a run that ends well **and** one that ends badly. Swap the rings: still one of each.

:::machine{#fig-swap spec="toc-03-swap" depth="quick"}
:::

:::trap{#trap-swap title="The swap works for a complete DFA only" depth="quick"}
Swapping the rings gives the complement when every string has **exactly one** run that reaches its end.
That is a complete DFA, and nothing else is safe.
:::

::::example{#ex-swap level="gate" title="Rejected before and after" depth="quick"}
The NFA p →(a) q →(b) r accepts only `ab`. Swap its rings. Does it accept every other string?

:::step{why="The new accepting states are p and q."}
The swapped machine accepts $\varepsilon$ and `a`.
:::

:::step{why="A string with no surviving run has no ring to swap."}
On `b` every run is stuck at once, so both machines reject it.
:::

:::answer
No. The witness is `b`. The same machine shows that making **all** states accepting does not give
$\Sigma^*$.
:::
::::

:::trick{#trick-no-arrow title="Find a symbol the start cannot read" depth="quick"}
That one symbol, as a string, is rejected whatever the rings are. It breaks “all states accept, so $\Sigma^*$” and “swap, so complement” at once.

- **Works when:** the start has no arrow for it, and no ε-arrow.
- **Fails when:** every symbol has an arrow from the start. A later state may still have a gap, so follow a path to it.
- **Example:** p →(a) q rejects `b` with any choice of rings.
:::

:::pyq{id="cse-2016-2-cs-42" view="row" title="All states accepting: two statements" tests="ex-swap" depth="quick"}
:::
:::pyq{id="cse-2003-cs-55" view="row" title="The swapped machine M₁" tests="fig-swap" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q05" view="row" title="Four claims about the swap" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q06" view="row" title="Everything accepts, yet some fail" depth="quick"}
:::

## The fewest states an NFA can have

**Spot it:** “minimum number of states in a *nondeterministic* finite automaton”, often for a finite set
of strings.

Look at the longest string. While it is read, no state may repeat. A repeat is a loop, and a loop
accepts strings that are too long.

:::machine{#fig-sub spec="toc-03-substrings" depth="quick"}
:::

**Rule:** a finite language whose longest string has length $n$ needs at least $n + 1$ states. All
substrings of $w$ need exactly $|w| + 1$.

::::example{#ex-short level="medium" title="At most three symbols" depth="quick"}
What is the fewest states for all strings over $\{a, b\}$ of length at most 3?

:::step{why="The longest string has length 3."}
At least $3 + 1 = 4$ states.
:::

:::step{why="One machine that works proves the number."}
A chain of 4 accepting states, with a and b on every arrow, does it.
:::

:::answer
4 states. A complete DFA needs 5, because it must also draw the dead state.
:::
::::

:::trick{#trick-cuts title="Cut strings into pairs" depth="quick"}
Collect pairs (x, y) with xy accepted. If mixing any two pairs gives at least one rejected string, no two pairs can share a state. So count the pairs.

- **Works when:** for every two pairs, $x_1y_2$ or $x_2y_1$ is rejected.
- **Fails when:** both mixed strings are accepted. For $a^*$ the pairs (ε, a) and (a, ε) do not prove 2 states. One is enough.
- **Example:** `01` with all its substrings: (ε, 01), (0, 1), (01, ε) force 3 states.
:::

:::pyq{id="cse-2010-cs-41" view="row" title="All substrings of w" tests="fig-sub" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q07" view="row" title="Substrings of a given string" depth="quick"}
:::

## Now build one

Pick any set of targets in each cell. If the machine is wrong, you get the shortest string it gets
wrong.

:::machine{#try-nfa spec="toc-03-try-nfa" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Run an NFA as **one set** of live states. An empty set means reject.
- Accept: one run succeeds. Reject: every run fails.
- Design: wait, guess, check. Pattern of length $n$: $n + 1$ states.
- Language: name the guess, then ask which strings allow it.
- Swapping the rings complements a complete DFA only.
- Longest string of length $n$ in a finite language: at least $n + 1$ states.
:::

Next: [arrows that read nothing](lesson:epsilon-nfa).
