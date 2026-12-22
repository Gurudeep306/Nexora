---
id: decision-table
subject: toc
chapter: undecidability
title: "Decidable or not: the full table"
order: 5
prerequisites: [rice]
pyq_topics: [toc/tm]
est_minutes: 40
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapters 4 and 5."
  - "Equality of deterministic PDAs: G. Senizergues, 1997. Regularity of a deterministic PDA's language: R. E. Stearns, 1967."
updated: "2026-12-22"
---

Thirteen past questions ask the same thing: which of these problems is decidable? You need one table
of seven rows. Do not learn it as a table. Learn the reason in each row, and it writes itself.

## Three columns, two extremes

For a **DFA** everything on the list is decidable: you can always build the product or the complement
and look at the graph. For a **Turing machine** everything on it is undecidable.

So only the middle column needs thought. A **CFG** gives three yes answers, and the rest are no.

## Membership, emptiness, finiteness, equality and the rest

**Spot it:** a list of problems on DFAs, CFGs and Turing machines, and “which are undecidable?”

:::machine{#fig-table spec="toc-10-table" depth="quick"}
:::

**Rule for a CFG:** membership, emptiness and finiteness are decidable. All strings, equality,
subset, empty intersection, regular and ambiguous are not.

::::example{#ex-table level="gate" title="Four problems, one minute" depth="quick"}
Which are decidable? (1) A CFG is ambiguous. (2) $L(G)$ is infinite. (3) Two NFAs are equal. (4) A Turing machine accepts $w$.

:::step{why="Name the column first, then the row."}
(1) CFG, ambiguity: no. (2) CFG, finiteness: yes.
:::

:::step{why="An NFA belongs to the DFA column."}
(3) Yes. (4) Turing machine: no.
:::

:::answer
**(2) and (3).**
:::
::::

:::pyq{id="cse-2025-2-cs-15" view="row" title="Two grammars and a regex" tests="ex-table,regex-side" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-12" view="row" title="Two DFAs, two PDAs" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-2018-cs-36" view="row" title="Four problems, the last one hides an answer" tests="fig-table,always-yes" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-41" view="row" title="R, G and M" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-17" view="row" title="NFAs, CFGs and a TM" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-35" view="row" title="Four problems on one CFG" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-2013-cs-41" view="row" title="A CFG, a TM and two automata" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-2012-cs-24" view="row" title="Closed under complement?" tests="always-yes" depth="quick"}
:::
:::pyq{id="cse-2008-cs-10" view="row" title="Four problems, I to IV" tests="always-yes,fig-table" depth="quick"}
:::
:::pyq{id="cse-2007-cs-6" view="row" title="CFGs and FSAs" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-9" view="row" title="P1 and P2" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-1997-a-45" view="row" title="Which one is not decidable?" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-1996-a-9" view="row" title="Which statement is false?" tests="fig-table" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q01" view="row" title="Six problems on grammars" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q02" view="row" title="Count the decidable ones" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q03" view="row" title="One grammar, one regex" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q04" view="row" title="Beyond the three columns" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q05" view="row" title="A question that answers itself" depth="quick"}
:::

## The four places where marks are lost

:::trick{#always-yes title="The answer is always yes" depth="quick"}
“$L$ is regular. Is $\overline{L}$ regular?” The class is closed under complement, so the answer is yes for every input: decidable. “$L$ is a CFL. Is $\overline{L}$ a CFL?” Sometimes yes, sometimes no, and it is undecidable.
:::

:::trick{#regex-side title="A grammar against a regex R" depth="quick"}
Ask whether the question turns into **emptiness**. $L(G) \subseteq L(R)$ does, and so does $L(G) \cap L(R) = \emptyset$: both decidable. $L(G) = L(R)$ and $L(R) \subseteq L(G)$ do not: with $R$ for all strings they ask whether $L(G) = \Sigma^*$.
:::

:::trick{#other-classes title="LBAs, deciders and deterministic PDAs" depth="quick"}
**LBA, or a machine that always halts:** membership is decidable, and the other rows are not. **Deterministic PDA:** as for a CFG, but all strings, equality and regular become decidable too.
:::

:::trap{#trap-one-instance title="Hard in general, easy for you" depth="quick"}
“Undecidable” means that no single program answers for **every** input. You may still settle one given grammar by hand.
:::

## Fill it in from memory

:::machine{#try-table spec="toc-10-try-table" depth="quick"}
:::

::::proof{#why-universal of="the row L = Σ* for a CFG" depth="deep"}
Write a whole run of $M$ on $w$ as one string: configuration, separator, next configuration, and so
on. A string fails to be a halting run if the start is wrong, the end is wrong, or one step is wrong.

A PDA can guess which of these faults is present and check it with one stack, if every second
configuration is written backwards. So the strings that are **not** halting runs form a CFL.

That CFL is all of $\Sigma^*$ exactly when $M$ never halts on $w$. A decider for $L(G) = \Sigma^*$ would
decide halting.
::::

:::summary{#summary title="On one screen" depth="quick"}
- DFA, NFA, regex, regular grammar: everything is decidable.
- CFG, PDA: membership, emptiness, finiteness. Nothing else in the table.
- Turing machine: nothing in the table.
- LBA and machines that always halt: membership only.
- Deterministic PDA: also all strings, equality and regular.
- $L(G) \subseteq L(R)$ and $L(G) \cap L(R) = \emptyset$ are decidable, $L(G) = L(R)$ is not.
- A question whose answer is always yes is decidable.
:::

Next, beyond the syllabus: [Post’s dominoes](lesson:post-correspondence), where the two-grammar rows come from.
