---
id: closure-regular
subject: toc
chapter: regular-or-not
title: "Closure of regular languages"
order: 1
prerequisites: [dfa-design]
pyq_topics: [toc/pumping, toc/regular]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/toc/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch05_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 1.1 and 1.2; Hopcroft, Motwani and Ullman, section 4.2."
updated: "2026-12-22"
---

GATE likes one-line claims: “if $A \cup B$ is regular, then $B$ is regular”. Most of them fall to one
small counterexample. This lesson gives you the short list of true ones, and three
counterexamples that settle the rest.

## What you may always do

If $A$ and $B$ are regular, so is everything in this table. You may use these operations again and
again, **any finite number of times**.

:::table{#closure-table title="Operations that keep a language regular" depth="quick"}
| Operation | Why a machine still exists |
|:--|:--|
| $A \cup B$, $A \cap B$, $A - B$ | run both DFAs side by side |
| complement of $A$ | swap accepting and other states |
| $AB$, $A^*$ | join NFAs with ε moves |
| reversal | turn every arrow round |
| prefixes, suffixes | change where to stop, or where to start |
:::

Keep three counterexamples ready: the non-regular $a^nb^n$, everything ($\Sigma^*$), and nothing
($\varnothing$).

## Subsets and infinite unions

**Spot it:** “every subset of…”, “infinite union”, “closed under…”.

A subset can be much harder than the set around it. Even $a^nb^n$ is a subset of $\Sigma^*$. And any
language at all is an infinite union of single strings.

:::pattern{#fig-pile spec="toc-05-pile" depth="quick"}
:::

**Rule:** finite language: always regular. Subset or infinite union: no promise either way.

::::example{#ex-subset level="medium" title="A union that never ends" depth="quick"}
For each $n \ge 1$ let $L_n = \{a^n b^m : m \ge n\}$. Is each $L_n$ regular? Is their union regular?

:::step{why="n is fixed inside one piece, so it is a known constant."}
$L_n = a^n b^n b^*$. For example $L_2 = aabbb^*$. Each piece is **regular**.
:::

:::step{why="In the union n is free again, so the machine must compare two counts."}
The union is $\{a^n b^m : m \ge n \ge 1\}$. After $a^n$ the machine must remember $n$.
:::

:::answer
Every piece is regular, the union is **not**.
:::
::::

:::trick{#trick-single title="Take it apart into single strings" depth="quick"}
Every language is a union of single strings, each of them regular. So $a^nb^n$ breaks “infinite union” and “every subset” at once.

- **Works when:** the claim says “every”, “always” or “closed under”. One counterexample is enough.
- **Fails when:** the claim says “some” or “has a”. “Every language has a regular subset” is true: take $\varnothing$.
- **Example:** infinite intersections fail too: remove the strings $a^nb^n$ from $\Sigma^*$ one by one.
:::

:::trap{#trap-subset title="Finite is about the subset" depth="quick"}
“Every **finite** subset of a non-regular set is regular” is true. A finite set is always regular, wherever it comes from.
:::

:::pyq{id="cse-2021-2-cs-36" view="row" title="Undecidable subsets and finite languages" tests="fig-pile,trap-subset" depth="quick"}
:::
:::pyq{id="cse-2020-cs-8" view="row" title="Union: the parts, and infinitely many" tests="fig-pile" depth="quick"}
:::
:::pyq{id="cse-2007-cs-7" view="row" title="Four claims about subsets and unions" tests="fig-pile,trap-subset" depth="quick"}
:::
:::pyq{id="it-2006-cs-30" view="row" title="Supersets and subsets: find the false claim" tests="trap-subset" depth="quick"}
:::
:::pyq{id="cse-1998-a-41" view="row" title="Find the false claim" tests="trap-subset" depth="quick"}
:::
:::pyq{id="cse-1992-b-16" view="row" title="Three claims, with proof" tests="fig-pile" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q01" view="row" title="Which claims always hold?" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q02" view="row" title="Which endless union is not regular?" depth="quick"}
:::

## The result is regular. What about the parts?

**Spot it:** “$A \cup B$ is regular. Is $B$ regular?”

Think of $A$ as a full plate. Slide anything under it and the picture from above stays the same.

:::pattern{#fig-plate spec="toc-05-plate" depth="quick"}
:::

**Rule:** never reason backwards, unless you can **build** the unknown part from known regular parts.

::::example{#ex-backwards level="gate" title="When backwards does work" depth="quick"}
$R$ is regular, $L \cap R = \varnothing$, and $L \cup R$ is regular. Is $L$ regular?

:::step{why="Try to write L with regular languages only. Nothing of L is hidden inside R."}
$L = (L \cup R) - R$.
:::

:::step{why="Difference is on the safe list."}
Both languages on the right are regular, so $L$ is too.
:::

:::answer
**Yes, always.** Without the words “$L \cap R = \varnothing$” the answer is no.
:::
::::

:::trick{#trick-plug title="Plug in the extreme sets" depth="quick"}
Put $\Sigma^*$ for the known part of a union, and $\varnothing$ for the known part of an intersection. The unknown part can then be $a^nb^n$.

- **Works when:** the question asks what is “always” true, and the extreme set fits every condition given.
- **Fails when:** the parts may not meet, $A \cap B = \varnothing$. Then $B$ is always regular.
- **Example:** $A$ and $A - B$ are regular. Is $B$? Put $A = \varnothing$: no.
:::

:::trick{#trick-complement title="Judge the complement instead" depth="quick"}
If the complement looks easier, decide that one. $L$ is regular exactly when its complement is.

- **Works when:** the question is about “regular”.
- **Fails when:** the question says “context-free”. The strings that are **not** of the form $ww$ are context-free, but $\{ww\}$ is not.
- **Example:** $\{a^n : n \text{ is not a prime}\}$: its complement has the prime lengths, so it is not regular.
:::

:::pyq{id="cse-2026-1-cs-41" view="row" title="L₁ ∩ L₂ and L₂ are regular" tests="fig-plate,ex-backwards" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-13" view="row" title="Two regular languages and one that is not" tests="fig-plate,trick-complement" depth="quick"}
:::
:::pyq{id="cse-1999-b-54-a" view="row" title="A and A ∪ B are regular" tests="fig-plate" depth="quick"}
:::
:::pyq{id="cse-1994-b-41-b" view="row" title="L₁ and L₁ ∪ L₂ are regular" tests="fig-plate" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q03" view="row" title="Combine a non-regular language" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q04" view="row" title="Union and intersection both known" depth="quick"}
:::

## Prefix, suffix, reversal, half and repeat

**Spot it:** a new operation defined with ∃, such as $\{u : \exists v,\ uv \in L\}$.

Do not search for a formula. Take the DFA of $L$ and ask what must **change** in it.

:::pattern{#fig-edit spec="toc-05-edit" depth="quick"}
:::

Try *Half*: the double rings walk backwards while the string walks forwards. Then try *Repeat*: there
is nothing to change, because the first half can be as long as it likes.

**Rule:** guessing a missing part costs nothing. Repeating a part you have read costs memory.

::::example{#ex-repeat level="gate" title="ww in, or ww out?" depth="quick"}
$L$ is regular. Compare $R = \{ww : w \in L\}$ with $S = \{w : ww \in L\}$.

:::step{why="In R the machine reads w and must then check a second copy of it."}
With $L = a^*b$, $R = \{a^nba^nb\}$. The number $n$ must be remembered: not regular.
:::

:::step{why="In S the machine reads w once. The second reading happens on a finite table."}
Reading $w$ sends every state to some state. That is one of finitely many tables, and the table says where $ww$ ends.
:::

:::answer
$R$ can fail. $S$ is **always regular**.
:::
::::

:::trick{#trick-twice title="Is a part repeated in the result?" depth="quick"}
Look at the **new** strings. A part written twice, such as $ww$, can break it: test $L = a^*b$. A missing beginning or end does no harm.

- **Works when:** the operation is defined for every regular $L$.
- **Fails when:** the **middle** is missing and the lengths are linked. The outer thirds of $a^*bc^*$, cut with $a^*c^*$, give $a^nc^n$: not regular.
- **Example:** $\{w : ww \in L\}$: the result has $w$ once, so it is regular.
:::

:::machine{#try-prefix spec="toc-05-try-prefix" depth="quick"}
:::

:::pyq{id="cse-2019-cs-7" view="row" title="Which one is not regular?" tests="fig-edit,ex-repeat" depth="quick"}
:::
:::pyq{id="it-2006-cs-80" view="row" title="repeat, prefix, suffix, half" tests="fig-edit" depth="quick"}
:::
:::pyq{id="it-2006-cs-81" view="row" title="Pick the L that proves it" tests="ex-repeat" depth="quick"}
:::
:::pyq{id="cse-1997-b-66" view="row" title="Show it: prefixes and reversal" tests="fig-edit" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q05" view="row" title="States for the prefixes of a language" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q06" view="row" title="Four operations on one language" depth="quick"}
:::

## A regular language with a context-free one

**Spot it:** “$P$ is regular, $Q$ is context-free, which is **always** regular?”

Write each option again in the simplest way. If $Q$ drops out, the option is regular. If it stays, put
$Q = a^nb^n$ and test.

:::pattern{#fig-regions spec="toc-05-regions" depth="quick"}
:::

**Rule:** an option is safe only when $Q$ disappears from it.

::::example{#ex-pq level="medium" title="A star around the unknown" depth="quick"}
$Q$ is any language that contains both `a` and `b`, over $\{a, b\}$. Is $Q^*$ regular?

:::step{why="Look for what the star makes, whatever else Q holds."}
From `a` and `b` alone the star already builds every string.
:::

:::answer
$Q^* = \Sigma^*$. $Q$ has dropped out, so it is **always regular**.
:::
::::

:::trick{#trick-sigma title="Set P to everything" depth="quick"}
Put $P = \Sigma^*$ and $Q = a^nb^n$. Strike every option that turns into $Q$ or its complement. Prove what is left with the closure table.

- **Works when:** nothing forbids $P = \Sigma^*$. The condition $Q \subseteq P$ allows it.
- **Fails when:** $P$ is known to be finite. Then $P \cap Q$ is finite, so it is regular after all.
- **Example:** $P \cup Q$ becomes $\Sigma^*$ and survives. Proof: $Q \subseteq P$, so it is just $P$. Always regular.
:::

:::pyq{id="cse-2011-cs-24" view="row" title="P regular, Q context-free, Q inside P" tests="fig-regions" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q07" view="row" title="When the two never meet" depth="quick"}
:::

:::proof{#why-half of="“half(L) is regular”" depth="deep"}
Let $M$ be a DFA for $L$. Build a machine whose state is a pair $(q, B)$. Here $q$ is the state of $M$ after $u$. $B$ is the set of states from which **some** string of length $|u|$ is accepted.

Reading a symbol moves $q$ forward and replaces $B$ by the states with an arrow into $B$. Both depend only on the current pair. Accept when $q \in B$. With $n$ states in $M$ there are at most $n \cdot 2^n$ pairs, so this is a DFA.
:::

:::proof{#why-undecidable of="“every infinite regular language has an undecidable subset”" depth="deep"}
Let $L$ be infinite. It has uncountably many subsets. There are only countably many Turing machines, so only countably many subsets can be decided. Some subset is therefore undecidable.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Safe: ∪, ∩, −, complement, concatenation, star, reversal, prefix, suffix, half. Finitely many times.
- Finite language: always regular.
- Subset, superset, infinite union: no promise.
- Result regular says nothing about the parts, unless you can build the part from regular ones.
- Complement works in both directions.
- $\{ww : w \in L\}$ is the one that breaks.
- With $P$ and $Q$: simplify first, then test $Q = a^nb^n$.
:::
