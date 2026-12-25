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

You have a row of cards and a rule book that says which two neighbours may be glued together, and what the glued piece is then called. Can the whole row become one piece with the name S? You could try all orders. Or you begin small and write everything down once.

:::why{#why-cyk}
- **The problem:** given a grammar and a string, a program must say yes or no: can this grammar make it?
- **The obvious way:** begin with S and try all rules until the string appears.
- **Where it hurts:** at every step there are several choices, and the number of tries grows terribly with the length. The same small piece is examined again and again.
- **The idea:** go **from small to large**. Find out once for every piece of the string which variables can make it, and write that into a table. A longer piece is always two shorter ones side by side, and those are already in the table.
:::

:::viz{#story-cards-viz spec="toc-06-story-cards" mode="animate"}
:::

:::terms{#terms-cyk}
- **CYK:** the first letters of Cocke, Younger and Kasami, who found the method in the 1960s.
- **Piece (substring):** some neighbouring symbols of the string.
- **Cell:** the place in the table for one piece. It holds all variables that can make this piece.
- **Cut:** a way to divide a piece into a left and a right part.
- **Membership:** the question whether a string belongs to a language.
:::

:::world{#world-cyk}
- **Language processing:** programs that analyse human sentences use tables of this kind, because such grammars are ambiguous and every reading is wanted.
- **RNA in biology:** which parts of a folded molecule pair up is computed with a close relative of this table.
- **Not in most compilers:** they use grammars of a special kind that can be read in one pass, which is faster. Compiler Design shows how.
:::

You know this way of working if you have met dynamic programming: solve every small problem once, keep the answer, and build the large one from it.

## One cell for every piece

For the string `abc` there are 6 pieces: `a`, `b`, `c`, then `ab`, `bc`, and at last `abc`. That is all there is to find out. Each piece gets one cell, and short ones come first.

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

::::example{#ex-count-cells view="row" level="easy" title="How many cells, how many cuts?" adds="counting cells and cuts" depth="quick"}
How many cells has the table for a string of length 5? How many cuts are tried for the top cell?

:::step{why="There are 5 pieces of length 1, 4 of length 2, and so on."}
$5 + 4 + 3 + 2 + 1 = 15$ cells.
:::

:::step{why="The whole string can be cut after 1, 2, 3 or 4 symbols."}
4 cuts for the top cell.
:::

:::answer
15 cells and 4 cuts. In general $n(n+1)/2$ cells and $n - 1$ cuts at the top.
:::

:::machine{#mv-count-cells spec="toc-06-ex-count-cells" depth="quick"}
:::
::::

::::example{#ex-other-pieces view="row" level="medium" title="The table answers more questions" adds="reading the answer for every piece" depth="quick"}
`S → AB |⁠ AX`, `X → SB`, `A → a`, `B → b`, string `aabb`. The table is filled. Which **pieces** of the string are in the language too?

:::step{why="Each cell belongs to one piece, and S in it means that S makes that piece."}
Look for S in the table.
:::

:::step{why="No other piece has equal numbers of a's and b's."}
It stands in the cell of `ab`, and at the top.
:::

:::answer
`ab` and `aabb`. One table answers the question for all 10 pieces.
:::

:::machine{#mv-other-pieces spec="toc-06-ex-other-pieces" depth="quick"}
:::
::::

::::example{#ex-not-start view="row" level="gate" title="The top cell is full, and still no" adds="a full top cell without S" depth="quick"}
`S → AB`, `A → BA |⁠ a`, `B → b`. Is `bba` generated?

:::step{why="B → b and A → a."}
Bottom row: B, B, A.
:::

:::step{why="BB is no right side. BA is one, of A."}
`bb`: nothing. `ba`: A.
:::

:::step{why="The cut b·ba gives BA. The cut bb·a gives nothing."}
Top cell: A.
:::

:::answer
**No.** The top cell holds A, not S. Only the start symbol counts there.
:::

:::machine{#mv-not-start spec="toc-06-ex-not-start" depth="quick"}
:::
::::

## Fill the table

**Picture it:** a pyramid of stones. The lowest row lies on the ground. Each higher stone rests on stones that are already there, so you never have to go back.

**Spot it:** a grammar in CNF, a string, and “which variables are in this cell?”

Bottom row: every variable with a rule for that symbol. Higher cells: for each cut, take one variable
from each piece and look for the pair on a right side.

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

**Rule:** a string of length $n$ has $\frac{n(n+1)}{2}$ cells and
$\frac{n^3 - n}{6}$ cuts. For a fixed grammar the time is $O(n^3)$ and the space is $O(n^2)$.

:::trick{#trick-empty title="An empty cell kills its cut" depth="quick"}
Look at the bottom rows first. If a piece has no variable, **skip** every cut that uses it.

- **Works when:** one of the two pieces of that cut is empty.
- **Fails when:** you call the longer cell empty too. In the example `bc` is empty, but `ab` with `c` still makes `abc`.
- **Example:** for `abc` above, `bc` is empty, so the cut a·bc needs no work. Only ab·c is left.
:::

::::example{#ex-two-in-one view="row" level="easy" title="Two variables in one cell" adds="cells with more than one variable" depth="quick"}
`S → AB |⁠ a`, `A → a`, `B → AS |⁠ b`. What is in the table for `aa`?

:::step{why="Both have a rule for a."}
Both bottom cells hold S and A.
:::

:::step{why="Every variable on the left goes with every variable on the right. Only AS is a right side."}
Try SS, SA, AS and AA for the top cell.
:::

:::answer
Top cell: {B}. So `aa` is not generated, but `B` could use it in a longer string.
:::

:::machine{#mv-two-in-one spec="toc-06-ex-two-in-one" depth="quick"}
:::
::::

::::example{#ex-try view="row" level="medium" title="Fill it yourself" adds="a table to fill yourself" depth="quick"}
`S → AB |⁠ SS`, `A → a`, `B → SB |⁠ b`. Fill the table for `aabb`.

:::machine{#mv-try spec="toc-06-ex-try" depth="quick"}
:::

:::step{why="A → a and B → b."}
Bottom row: A, A, B, B.
:::

:::step{why="AB is a right side of S. AA and BB are not."}
Length 2: nothing, S, nothing.
:::

:::step{why="The cut ab·b gives SB."}
Length 3: nothing, then B for `abb`.
:::

:::step{why="The cut a·abb gives AB."}
Top cell: S.
:::

:::answer
S is at the top: `aabb` is generated.
:::
::::

::::example{#ex-two-cuts view="row" level="gate" title="The same variable by two cuts" adds="what the table says about ambiguity" depth="quick"}
`S → SS |⁠ a`. What does the table for `aaa` say about ambiguity?

:::step{why="The pair is SS."}
Both cells of length 2 hold S.
:::

:::step{why="S and S again."}
The cut a·aa gives S.
:::

:::step{why="So the top cell is reached in two ways."}
The cut aa·a gives S too.
:::

:::answer
S comes from **two cuts**, so `aaa` has two parse trees. The cell itself shows S only once.
:::

:::machine{#mv-two-cuts spec="toc-06-ex-two-cuts" depth="quick"}
:::
::::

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

Next: [a machine with a stack](lesson:pda).
