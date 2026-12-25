---
id: post-correspondence
subject: toc
chapter: undecidability
title: "Post’s correspondence problem"
order: 6
prerequisites: [reductions, ambiguity]
pyq_topics: []
est_minutes: 35
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 5.2."
  - "Undecidability of two-grammar questions: Hopcroft, Motwani and Ullman, Introduction to Automata Theory, section 9.4 and 9.5."
updated: "2026-12-22"
---

A game for a rainy afternoon: dominoes with a word on top and a word below. Lay them in a row so that the top and the bottom read the same. A child understands the rules in one minute. And yet there is no program that can say for every set whether it can be done.

:::why{#why-post-correspondence}
- **The problem:** why can nobody decide whether a grammar is ambiguous? The halting question talks about machines, not about grammars.
- **The obvious way:** build a grammar directly from a Turing machine.
- **Where it hurts:** that is long, and you must do it again for each question about grammars.
- **The idea:** put a simple game in the middle. Emil Post found it in 1946. A machine can be written as dominoes, and dominoes can be written as grammars. So the difficulty travels from one to the next.
:::

:::viz{#story-tiles-viz spec="toc-10-story-tiles" mode="animate"}
:::

:::terms{#terms-post-correspondence}
- **Tile:** a pair of strings, one on top and one below.
- **Match:** a row of tiles in which both lines read the same.
- **Debt:** the piece by which one line is ahead.
- **Index:** the number of a tile.
- **Disjoint:** having no string in common.
- **PCP:** the short name of this game, Post's correspondence problem.
:::

:::world{#world-post-correspondence}
- **A bridge for proofs:** whoever wants to show that a question about strings or grammars is undecidable often starts from this game and not from a machine.
- **Many puzzles are like this:** the rules are easy, and a solution can be checked in a moment. To know that there is **none** is the hard part.
:::

## The game

**Try it with** 1 = (`ab`, `a`) and 2 = (`b`, `bb`). Lay 1: on top `ab`, below `a`. The top is ahead by `b`. Now lay 2: on top `abb`, below `abb`. A match.

You get a few tiles. Each has a string on top and one below. Lay tiles in a row, using each as often
as you like. You have a **match** when the top and the bottom spell the same string.

Is there a match? No program can answer that for every set of tiles. The dominoes can be made to spell
out a run of a Turing machine, so a match exists exactly when the machine accepts.

## Match the dominoes

**Picture it:** two people walk side by side, and one is always a little ahead. Only a step that lets the other catch up may come next.

**Spot it:** pairs of strings $(t_1, b_1), (t_2, b_2), \dots$ and “find a sequence of indices”.

Work from the left. At every moment one row is ahead, and the part that sticks out is a debt. The next
tile must start to repay it.

:::machine{#fig-dominoes spec="toc-10-dominoes" depth="quick"}
:::

**Rule:** start with a tile where one string is a beginning of the other. Follow the debt.

::::example{#ex-match level="easy" title="A match of two" depth="quick"}
Tiles: 1 = (`ab`, `a`), 2 = (`b`, `bb`). Find a match.

:::step{why="The two rows must agree from the first letter on."}
Tile 1: the top is ahead by `b`. Tile 2 could also start, with the bottom ahead by `b`.
:::

:::step{why="The row that is behind must be given exactly the letters it is missing."}
After tile 1 the bottom needs a `b`. Tile 2 gives it `bb` and gives the top `b`.
:::

:::answer
**1, 2**: both rows spell `abb`.
:::
::::

:::trick{#trick-ends title="Check the two ends and the lengths" depth="quick"}
Some tile must be able to come **first** (one string begins the other). Some tile must be able to come **last** (one ends the other). The lengths must be able to **balance**.

- **Works when:** one check fails. Then there is no match.
- **Fails when:** all three pass and you answer “match”. (`a`, `ab`), (`ab`, `b`) passes them all, and has no match.
- **Example:** (`ab`, `b`), (`ba`, `a`): neither tile can come first, so no match.
:::
:::trick{#one-letter title="One letter: only lengths" depth="quick"}
If every string is made of a’s, write top minus bottom for each tile. There is a match when some value is 0, or when one is positive and another negative.

- **Works when:** all tiles use one and the same letter.
- **Fails when:** there are two letters. (`a`, `ab`), (`ab`, `b`) has $-1$ and $+1$, and no match.
- **Example:** lengths (3, 1) and (2, 5): $+2$ and $-3$. Three of the first and two of the second balance.
:::
::::example{#ex-no-start level="easy" title="No way to begin" view="row" adds="no first tile means no match" depth="quick"}
Tiles: 1 = (`ab`, `ba`), 2 = (`b`, `ab`), 3 = (`ba`, `a`). Is there a match?

:::step{why="A match has a first tile, and one of its strings must begin with the other."}
In tile 1, a stands over b. In tiles 2 and 3, b stands over a.
:::

:::step{why="So the first letters always differ."}
No row of tiles can even start.
:::

:::answer
**No match**, and you need not look further.
:::
::::

::::example{#ex-longer-match level="medium" title="Follow the debt" view="row" adds="following the debt through five tiles" depth="quick"}
Tiles: 1 = (`a`, `ab`), 2 = (`b`, `ca`), 3 = (`ca`, `a`), 4 = (`abc`, `c`). Find a match.

:::step{why="A first tile whose two strings start with different letters can never be repaired."}
In tiles 2, 3 and 4 the first letters differ. So tile 1: the bottom is ahead by `b`.
:::

:::step{why="The next top must begin with the debt."}
Tile 2 leaves the bottom ahead by `ca`. Tile 3 leaves `a`. Tile 1 leaves `ab`.
:::

:::step{why="A match is complete when neither row is ahead."}
Tile 4 adds `abc` on top and `c` below. The bottom was ahead by `ab`, so both rows end together.
:::

:::answer
**1, 2, 3, 1, 4**: both rows spell `abcaaabc`.
:::

:::machine{#fig-longer-match spec="toc-10-ex-longer-match" depth="quick"}
:::
::::

::::example{#ex-never-ends level="gate" title="All checks pass, still no match" view="row" adds="the quick checks can all pass without a match" depth="quick"}
Tiles: 1 = (`a`, `ab`), 2 = (`ab`, `b`). Show that there is no match.

:::step{why="A match can be ruled out quickly only when one of these three checks fails."}
Tile 1 can come first, tile 2 can come last, and the lengths differ by $-1$ and $+1$.
:::

:::step{why="Whatever one row is ahead by, the next tile must supply in the other row."}
Only tile 1 can come first. The bottom is ahead by `b`, so the next top must begin with b.
:::

:::step{why="Without a tile that fits, the row that is behind can never catch up."}
Both tops begin with a.
:::

:::answer
**No match.** The debt decides, not the quick checks.
:::

:::machine{#fig-never-ends spec="toc-10-ex-never-ends" depth="quick"}
:::
::::

:::practice{id="nx-toc-10-06-q01" view="row" title="Which set has a match?" depth="quick"}
:::
:::practice{id="nx-toc-10-06-q02" view="row" title="The shortest match" depth="quick"}
:::
:::practice{id="nx-toc-10-06-q03" view="row" title="Tiles with one letter" depth="quick"}
:::

## From dominoes to grammars

**Picture it:** two people tell the same story. One uses only the words on top, the other only those below. Each adds the list of the tiles they used. If both texts are equal, they have found a match.

**Spot it:** “are two CFGs disjoint?”, “is the CFG ambiguous?”, and you want the reason.

Give each row its own grammar. Every rule writes the string of tile $i$ on the left and the number
$i$ on the right. The numbers record which tiles were used.

:::machine{#fig-twin spec="toc-10-twin" depth="quick"}
:::

::::example{#ex-grammar level="gate" title="Two facts from one construction" depth="quick"}
Why does this make both questions undecidable?

:::step{why="A string in both languages has the same numbers and the same letters."}
So $L(G_1) \cap L(G_2) \ne \emptyset$ exactly when the tiles have a match.
:::

:::step{why="With the rules S → S₁ and S → S₂, a string of both grammars gets one parse tree from each."}
A string made in both ways has two parse trees. Each grammar alone gives only one. So the joined grammar is ambiguous exactly when there is a match.
:::

:::answer
A decider for **either** question would decide the domino game.
:::
::::

:::trick{#trick-read-back title="Read the numbers backwards" depth="quick"}
A string of $G_1$ is letters, then numbers. The numbers from **right to left** are the tiles in the order in which they were laid.

- **Works when:** the rules write the number at the right end: $S \to t_i\, S\, i$.
- **Fails when:** the rules write it on the left: $S \to i\, S\, t_i$. Then the numbers are in order, and it is the tiles’ strings that come out backwards.
- **Example:** numbers `231` at the end mean tile 1, then 3, then 2.
:::
::::example{#ex-write-string level="easy" title="Write the string" view="row" adds="from a row of tiles to the string of the grammar" depth="quick"}
Tiles: 1 = (`ab`, `a`), 2 = (`b`, `bb`). Which strings do $G_1$ and $G_2$ give for the order 1, 2?

:::step{why="Each rule puts its top before S and its number after S, so the numbers come out backwards."}
$G_1$: `ab` and `b`, then 2 and 1: `abb21`.
:::

:::step{why="The second grammar has the same rules with the bottoms in place of the tops."}
$G_2$: `a` and `bb`, then 2 and 1: `abb21`.
:::

:::answer
Both give `abb21`. A common string is a match.
:::

:::machine{#fig-write-string spec="toc-10-ex-write-string" depth="quick"}
:::
::::

::::example{#ex-one-tree level="medium" title="One grammar alone" view="row" adds="each grammar alone is unambiguous" depth="quick"}
$G_1$ has the rules $S \to t_i S i$ and $S \to t_i i$. Can $G_1$ on its own be ambiguous?

:::step{why="Every rule writes its own tile number at the right end, outside everything that follows."}
The last symbol of the string is the number of the first rule used. There is no choice.
:::

:::step{why="What is left was made by the same kind of rule, so the same reading works again."}
The next number from the right gives the next rule, and so on to the last.
:::

:::answer
**No**, even if two tiles have the same top. So two trees in the joined grammar mean one from $G_1$ and one from $G_2$.
:::
::::

::::example{#ex-finite-common level="gate" title="Finite, or infinite?" view="row" adds="one match gives infinitely many" depth="quick"}
Is “$L(G_1) \cap L(G_2)$ is infinite” decidable for two CFGs?

:::step{why="Two matches side by side still have equal rows."}
Lay a match twice: it is a match again. So with one match there are infinitely many.
:::

:::step{why="A match laid twice is a match again, so one common string brings infinitely many."}
For the grammars of the tiles, the intersection is either empty or infinite. It is infinite exactly when there is a match.
:::

:::answer
**Undecidable**: it would decide the domino game.
:::

:::machine{#fig-finite-common spec="toc-10-ex-finite-common" depth="quick"}
:::
::::

:::practice{id="nx-toc-10-06-q04" view="row" title="Read a match from a string" depth="quick"}
:::
:::practice{id="nx-toc-10-06-q05" view="row" title="What is undecidable here?" depth="quick"}
:::

## Find one yourself

:::machine{#try-dominoes spec="toc-10-try-dominoes" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A match: one sequence of tiles, the same string on top and below.
- Undecidable in general, but RE: try all sequences, shorter ones first.
- Decidable when there is only one letter.
- A match is a string common to two grammars, so “disjoint?” is undecidable for CFGs.
- Join the two grammars, and ambiguity is undecidable too.
:::

Next: [the whole subject on one page](lesson:toc-revision).
