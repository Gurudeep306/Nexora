---
id: post-correspondence
subject: toc
chapter: undecidability
title: "Post’s correspondence problem"
order: 6
prerequisites: [reductions, ambiguity]
pyq_topics: []
est_minutes: 25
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

This lesson is beyond the GATE syllabus. It answers one question the table leaves open: **why** are
ambiguity and the intersection of two CFGs undecidable? The reason is a game with dominoes.

## The game

You get a few tiles. Each has a string on top and one below. Lay tiles in a row, using each as often
as you like. You have a **match** when the top and the bottom spell the same string.

Is there a match? No program can answer that for every set of tiles. The dominoes can be made to spell
out a run of a Turing machine, so a match exists exactly when the machine accepts.

## Match the dominoes

**Spot it:** pairs of strings $(t_1, b_1), (t_2, b_2), \dots$ and “find a sequence of indices”.

Work from the left. At every moment one row is ahead, and the part that sticks out is a debt. The next
tile must start to repay it.

:::machine{#fig-dominoes spec="toc-10-dominoes" depth="quick"}
:::

**Rule:** start with a tile where one string is a beginning of the other. Follow the debt.

::::example{#ex-match level="easy" title="A match of two" depth="quick"}
Tiles: 1 = (`ab`, `a`), 2 = (`b`, `bb`). Find a match.

:::step{why="Which tile can come first?"}
Tile 1: the top is ahead by `b`. Tile 2 could also start, with the bottom ahead by `b`.
:::

:::step{why="Repay the debt."}
After tile 1 the bottom needs a `b`. Tile 2 gives it `bb` and gives the top `b`.
:::

:::answer
**1, 2**: both rows spell `abb`.
:::
::::

:::trick{#one-letter title="One letter only: easy" depth="quick"}
If every string is made of a’s, only lengths matter. There is a match exactly when some tile is balanced, or one tile has a longer top and another a longer bottom. So this case is **decidable**.
:::
:::practice{id="nx-toc-10-06-q01" view="row" title="Which set has a match?" depth="quick"}
:::
:::practice{id="nx-toc-10-06-q02" view="row" title="The shortest match" depth="quick"}
:::
:::practice{id="nx-toc-10-06-q03" view="row" title="Tiles with one letter" depth="quick"}
:::

## From dominoes to grammars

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

:::step{why="Join the two grammars with S → S₁ | S₂."}
A string made in both ways has two parse trees. Each grammar alone gives only one. So the joined grammar is ambiguous exactly when there is a match.
:::

:::answer
A decider for **either** question would decide the domino game.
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
