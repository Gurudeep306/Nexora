---
id: cyk
subject: toc
chapter: context-free-grammars
title: "CYK: does the grammar generate this string?"
order: 4
prerequisites: [normal-forms]
pyq_topics: [toc/cfg]
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and count is worked out by _checks/toc/ch06_lessons.py and ch06_practice.py."
  - "Facts checked against Hopcroft, Motwani and Ullman, Introduction to Automata Theory, Languages, and Computation, chapter 7; Sipser, chapter 7."
updated: "2026-12-22"
---

Searching from the top can run into thousands of lines. The CYK table never does. It answers “can
this grammar make this string?” for every CFG, in a fixed number of cells. No past question in our
set asks for the table itself. It is here because it shows that membership in a CFL can be decided,
and quickly.

## One cell for every piece

The grammar must be in CNF. Then a piece longer than one symbol is always made by a rule `A → BC`: a
left part from B and a right part from C. Both parts are shorter, so their cells are already full.

:::machine{#fig-cyk spec="toc-06-cyk" depth="quick"}
:::

**The whole string is one cell.** If the start variable stands in the top cell, the string is
generated.

:::trap{#trap-cuts title="Try every cut" depth="quick"}
A piece of length 3 has two cuts: 1 + 2 and 2 + 1. Stopping at the first cut that works can miss
another variable, and that variable may be the one a higher cell needs.
:::

## Fill the table

**Spot it:** a grammar in CNF, a string, and “which variables are in this cell?”

Bottom row: every variable with a rule for that symbol. Higher cells: for each cut, take one variable
from the left piece and one from the right piece, and look for the pair on a right side.

::::example{#ex-cell level="gate" title="One cell with two cuts" depth="quick"}
`S → AB |⁠ SC`, `A → a`, `B → b`, `C → AB |⁠ c`. Which variables make `abc`?

:::step{why="Bottom row first."}
a: A. b: B. c: C.
:::

:::step{why="Length 2 has one cut. Look for the pairs A B and B C."}
`ab`: AB is a right side of S and of C, so both. `bc`: none.
:::

:::step{why="Length 3 has two cuts: a·bc and ab·c."}
a·bc: nothing. ab·c: the pairs SC and CC. Only SC is a right side, of S.
:::

:::answer
Only S. So `abc` is generated.
:::
::::

:::machine{#try-table spec="toc-06-try-cyk" depth="quick"}
:::

**Rule:** a string of length $n$ has $\frac{n(n+1)}{2}$ cells, and all of them together have
$\frac{n^3 - n}{6}$ cuts. For a fixed grammar the time is $O(n^3)$ and the space is $O(n^2)$.

:::trick{#trick-empty title="An empty cell kills its cut" depth="quick"}
Look at the bottom rows first. If a piece has no variable, **skip** every cut that uses it.

- **Works when:** one of the two pieces of that cut is empty.
- **Fails when:** you call the longer cell empty too. In the example `bc` is empty, but `ab` with `c` still makes `abc`.
- **Example:** for `abc` above, `bc` is empty, so the cut a·bc needs no work. Only ab·c is left.
:::

:::practice{id="nx-toc-06-04-q01" view="row" title="Which variable makes abb?" depth="quick"}
:::
:::practice{id="nx-toc-06-04-q02" view="row" title="How many cells?" depth="quick"}
:::
:::practice{id="nx-toc-06-04-q03" view="row" title="How many cuts in all?" depth="quick"}
:::
:::practice{id="nx-toc-06-04-q04" view="row" title="Cells that are not empty" depth="quick"}
:::
:::practice{id="nx-toc-06-04-q05" view="row" title="The top cell from the cells below" depth="quick"}
:::
:::practice{id="nx-toc-06-04-q06" view="row" title="What is true of CYK?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Bring the grammar to CNF first. CYK works for every CFG, ambiguous or not.
- Bottom row: single symbols. Then longer pieces, always from shorter ones.
- In each cell try every cut and collect every variable.
- The answer is one cell: is the start variable at the top?
- $\frac{n(n+1)}{2}$ cells and $O(n^3)$ time for a fixed grammar.
:::
