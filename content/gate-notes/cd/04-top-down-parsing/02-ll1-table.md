---
id: ll1-table
subject: cd
chapter: top-down-parsing
title: The LL(1) table
order: 2
prerequisites: [first-follow]
pyq_topics: [cd/parsing]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and every run is worked out by _checks/cd/ch04_lessons.py, _examples04.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch04_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 4.4."
updated: "2026-12-24"
---

In the last lesson you made two lists for each variable. They answer every question, but you still have to think each time: is the token in this list, can that one vanish?

A program that parses a million tokens should not think. It should look something up.

So we do all the thinking in advance and write the answers into a table. After that the parser needs only one look for each step.

:::why{#why-ll1-table}
- **The problem:** at every step the parser asks the same kind of question: this variable is on top, that token is next, which rule?
- **The obvious way:** compute FIRST and FOLLOW of the rules at that moment and compare.
- **Where it hurts:** the same few questions are answered again and again, for every token of every program ever compiled.
- **The idea:** there are only so many pairs of a variable and a token. Answer each pair **once** and write it into a grid.
:::

:::viz{#story-timetable-viz spec="cd-story-timetable" mode="animate"}
:::

:::terms{#terms-ll1-table}
- **Stack:** a pile where you add and take only at the top. Here it holds what the parser still expects to find.
- **Cell `M[A, t]`:** the place in row A and column t.
- **Match:** the token on top of the stack equals the next token of the input. Both are done with.
- **Leftmost derivation:** always replace the first variable from the left.
- **Move:** one step of the parser, a match or a replacement.
:::

## Use a table before you build one

The grammar is `S → a S b | ε`: some a's, then as many b's. Here is its finished table.

| | a | b | $ |
|---|---|---|---|
| **S** | `S → a S b` | `S → ε` | `S → ε` |

Now parse `a b`. The stack starts with S, and `$` lies under it.

1. Top S, next token a. The cell says `S → a S b`. Take S off and put a, S, b on, with a on top.
2. Top a, next token a. They match. Both go.
3. Top S, next token b. The cell says `S → ε`. Take S off and put nothing on.
4. Top b, next token b. They match.
5. The stack is down to `$`, and so is the input. Accepted, in 4 moves.

Where did step 3 come from? S cannot start with b. But S can vanish, and b can stand after S. That is `FOLLOW` at work: **the table is the two lists, written in another form.**

The stack is a list of promises. After step 1 it says: I still owe an a, an S and a b, in this order.

:::world{#world-ll1-table}
- **ANTLR and JavaCC:** build top-down parsers from a grammar. They may look at more than one token when one is not enough.
- **A railway timetable, a multiplication table:** thinking done once, looked up many times. Programmers call it a lookup table.
- **Teaching and small tools:** formats such as JSON have LL(1) grammars, so a table with a few rows reads them.
:::

## What the table says

One row per variable, one column per token, and a column for `$`. The cell `M[A, t]` answers: **A is on top
and t comes next, which rule do I use?** An empty cell means the input is wrong.

:::definition{#ll1-def term="LL(1)" depth="quick"}
**L**: the input is read from **l**eft to right. **L**: the parser follows a **l**eftmost derivation. **1**: it looks at
**one** token. A grammar is LL(1) when no cell of its table holds two rules.
:::

## Fill the whole table

**Picture it:** you put guests' name cards on tables. You do not walk from chair to chair asking who sits there. You take one card at a time and place it wherever that guest belongs. Here each rule is a card.

**Spot it:** “construct the LL(1) parsing table”, or “how many entries are not empty?”

Go rule by rule, not cell by cell. For the rule `A → α`, stay in row A:

1. Put it under every token of `FIRST(α)`.
2. If α can vanish, put it under everything in `FOLLOW(A)` too, `$` included.

:::machine{#fig-table spec="cd-04-table" depth="quick"}
:::

::::example{#ex-table level="medium" title="Three rules, four columns" depth="quick"}
`S → ( S ) S | x | ε`. Which cells are filled?

:::step{why="The first two rules start with a token, so each has one column."}
`M[S, (]` holds `S → ( S ) S`, and `M[S, x]` holds `S → x`.
:::

:::step{why="ε starts with nothing, so it needs FOLLOW(S) = {$, )}."}
`M[S, )]` and `M[S, $]` hold `S → ε`.
:::

:::answer
**4** cells, one for each column. No cell is shared, so the grammar is LL(1).
:::
::::

:::trap{#trap-eps title="ε is not a column" depth="quick"}
An ε-rule never goes under its FIRST set. It goes under FOLLOW, because the next token belongs to
whatever comes **after** the variable.
:::

:::trick{#trick-count-cells title="Count without drawing" depth="quick"}
Add up, over all rules, the size of FIRST of the right side, without ε. For a rule that can vanish, add the FOLLOW symbols that are not counted yet.

- **Works when:** the grammar is LL(1), so no two rules meet in a cell.
- **Fails when:** two rules share a cell. Then the sum is larger than the number of filled cells.
- **Example:** `S → a S b | ε`: 1 for the first rule and 2 for ε, so 3 cells.
:::

:::trick{#trick-check-row title="Check a row against two sets" depth="quick"}
The filled columns of row A are exactly `FIRST(A)` without ε, plus `FOLLOW(A)` if A can vanish. Use it to check a finished row.

- **Works when:** you want to know **which** cells are filled.
- **Fails when:** you want to know **what** is in them. Two rules in one cell still look like one filled cell.
- **Example:** `FIRST(E') = {+, ε}`, `FOLLOW(E') = {$, )}`: three filled cells.
:::

::::example{#ex-table-no-eps view="row" level="easy" title="No ε, no FOLLOW" adds="without vanishing rules, FIRST is enough" depth="quick"}
`S → a S | b A`, `A → c | d A`. How many cells are filled?

:::step{why="Every rule starts with its own token, and nothing vanishes."}
One cell per rule.
:::

:::answer
**4** cells. The column `$` stays empty.
:::

:::machine{#mv-table-no-eps spec="cd-04-ex-table-no-eps" depth="quick"}
:::
::::

::::example{#ex-table-words view="row" level="medium" title="A declaration" adds="tokens can be words; the method does not change" depth="quick"}
`D → int L`, `L → id R`, `R → ; id R | ε`. Fill the row of R.

:::step{why="The first rule of R starts with the token ;."}
`M[R, ;] = R → ; id R`
:::

:::step{why="R stands at the end of L, and L at the end of D."}
`FOLLOW(R) = {$}`, so `M[R, $] = R → ε`.
:::

:::answer
Two cells. The columns `int` and `id` stay empty in this row.
:::

:::machine{#mv-table-words spec="cd-04-ex-table-words" depth="quick"}
:::
::::

::::example{#ex-table-unit view="row" level="medium" title="A rule that vanishes without showing ε" adds="a rule can need FIRST and FOLLOW together" depth="quick"}
`S → A d`, `A → B C`, `B → b | ε`, `C → c | ε`. Where does `A → B C` go?

:::step{why="B gives b. B can vanish, so C gives c."}
Under `b` and `c`.
:::

:::step{why="Both can vanish, so the whole right side can. FOLLOW(A) = {d}."}
Under `d` as well.
:::

:::answer
Under **b, c and d**. No ε is printed in this rule, and it still needs FOLLOW.
:::

:::machine{#mv-table-unit spec="cd-04-ex-table-unit" depth="quick"}
:::
::::

::::example{#ex-table-count view="row" level="gate" title="How many cells are filled?" adds="counting filled cells rule by rule" depth="quick"}
`S → ( L ) | a`, `L → S R`, `R → ; S R | ε`. How many cells of the LL(1) table are not empty?

:::step{why="FIRST of each right side: {(}, {a}, {(, a}, {;}."}
That makes 1 + 1 + 2 + 1 = 5 cells.
:::

:::step{why="R ends L, and after L stands )."}
`FOLLOW(R) = {)}`, so ε takes 1 cell.
:::

:::answer
**6** of the 15 cells.
:::

:::machine{#mv-table-count spec="cd-04-ex-table-count" depth="quick"}
:::
::::

:::pyq{id="cse-2001-b-64-b" view="row" title="The table of a small expression grammar" tests="ex-table,fig-table" depth="quick"}
:::
:::pyq{id="cse-1998-b-74-b" view="row" title="A program with begin and end" tests="ex-table-words" depth="quick"}
:::
:::pyq{id="cse-1995-b-56" view="row" title="Nine rules, five variables" tests="ex-table,ex-table-unit" depth="quick"}
:::
:::practice{id="nx-cd-04-02-q01" view="row" title="Count the filled cells" depth="quick"}
:::

## Fill the missing entries

**Picture it:** you want to know one departure, not the whole timetable. So you ask only about that hour and that direction. A question with two missing cells wants two short answers, not the full grid.

**Spot it:** a table with E1, E2 or numbered cells, and four options.

You need the asked cells, not the table. Read `M[A, t]` as a question to each rule of A: **can you put t at
the front? If not, can you vanish, and can t follow A?**

:::machine{#fig-ask spec="cd-04-ask" depth="quick"}
:::

::::example{#ex-ask level="gate" title="Two cells, no table" depth="quick"}
`S → A b | c S`, `A → a A | ε`. Find `M[S, b]` and `M[A, b]`.

:::step{why="A b starts with a. A can vanish, so b can be at the front as well."}
`M[S, b] = S → A b`. The other rule starts with c.
:::

:::step{why="a A cannot start with b. ε can be used if b follows A, and it does."}
`M[A, b] = A → ε`.
:::

:::answer
`S → A b` and `A → ε`. No other set was needed.
:::
::::

:::trick{#trick-given-cells title="The printed cells already tell you FOLLOW" depth="quick"}
A printed `A → ε` under t says: t is in `FOLLOW(A)`. An empty printed cell in that row says: that token is not.

- **Works when:** the printed cell holds ε itself, or a rule that can vanish and cannot start with t.
- **Fails when:** the cell holds a rule that starts with t. It says nothing about FOLLOW.
- **Example:** `R → ε` is printed under f only, `$` is empty: so `FOLLOW(R)` has f and not `$`.
:::

:::trick{#trick-climb title="Climb from the token" depth="quick"}
Find the rule that begins with t. Then climb: which rules begin with its variable, and so on? All of them stand in the column of t.

- **Works when:** nothing in front of t can vanish.
- **Fails when:** it can. In `S → A c`, `A → ε`, c starts S, though no rule begins with it.
- **Example:** `S → A x | B y`, `A → p`, `B → q`: under q stand `B → q` and `S → B y`.
:::

::::example{#ex-cell-blank view="row" level="easy" title="Is this cell empty?" adds="an empty cell needs two times no" depth="quick"}
`S → a A b`, `A → a A | ε`. What is in `M[A, $]`?

:::step{why="a A starts with a, and it cannot vanish."}
The first rule says no.
:::

:::step{why="After A there is always a b."}
`FOLLOW(A) = {b}` has no `$`, so ε says no.
:::

:::answer
**Empty**: an error. ε-rules do not go under `$` by habit.
:::

:::machine{#mv-cell-blank spec="cd-04-ex-cell-blank" depth="quick"}
:::
::::

::::example{#ex-cell-through view="row" level="medium" title="The token comes from the third symbol" adds="a rule can enter a cell through two vanishing symbols" depth="quick"}
`S → A B c | d`, `A → a | ε`, `B → b | ε`. What is in `M[S, c]`?

:::step{why="A can vanish and B can vanish, so c can be at the front."}
`S → A B c` says yes.
:::

:::answer
`S → A B c`. The parser then removes A and B with their ε-rules, both also under c.
:::

:::machine{#mv-cell-through spec="cd-04-ex-cell-through" depth="quick"}
:::
::::

::::example{#ex-cell-two view="row" level="medium" title="Two rules want one cell" adds="the right answer can be a pair of rules" depth="quick"}
`S → a S A | ε`, `A → a | b`. What is in `M[S, a]`?

:::step{why="a S A starts with a."}
The first rule goes in.
:::

:::step{why="After S stands A, which starts with a or b. So a is in FOLLOW(S)."}
`S → ε` goes in as well.
:::

:::answer
**Both rules.** Do not stop at the first one you find: an option with two rules can be the key.
:::

:::machine{#mv-cell-two spec="cd-04-ex-cell-two" depth="quick"}
:::
::::

::::example{#ex-cell-four view="row" level="gate" title="Four numbered cells" adds="check the cell that separates the options" depth="quick"}
`S → x A y | B`, `A → z A | ε`, `B → w S | ε`. Fill `M[S, w]`, `M[S, $]`, `M[A, y]` and `M[B, y]`.

:::step{why="B starts with w, and B can vanish. FOLLOW(S) = {$}."}
`M[S, w]` and `M[S, $]` both hold `S → B`.
:::

:::step{why="y stands right after A."}
`M[A, y]` holds `A → ε`.
:::

:::step{why="B stands only at the end of S, so only $ follows it."}
`M[B, y]` is empty.
:::

:::answer
`S → B`, `S → B`, `A → ε`, empty.
:::

:::machine{#mv-cell-four spec="cd-04-ex-cell-four" depth="quick"}
:::
::::

:::machine{#try-cell spec="cd-04-cell" depth="quick"}
:::

:::pyq{id="cse-2024-2-cs-30" view="row" title="Four numbered cells, two ε-rules" tests="fig-ask,trick-given-cells" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-31" view="row" title="Which cells stay blank?" tests="fig-ask,ex-cell-four" depth="quick"}
:::
:::pyq{id="cse-2012-cs-53" view="row" title="Entries E1, E2 and E3" tests="ex-cell-two" depth="quick"}
:::
:::pyq{id="cse-2006-cs-58" view="row" title="Two cells of a product grammar" tests="ex-ask" depth="quick"}
:::
:::pyq{id="cse-2003-cs-56" view="row" title="The row of the else-part" tests="ex-cell-two" depth="quick"}
:::
:::practice{id="nx-cd-04-02-q02" view="row" title="One cell, four candidates" depth="quick"}
:::
:::practice{id="nx-cd-04-02-q03" view="row" title="Which cells hold ε?" depth="quick"}
:::
:::practice{id="nx-cd-04-02-q04" view="row" title="A partly filled table" depth="quick"}
:::

## Run the parser

**Picture it:** a shopping list on which one line says “things for a cake”. When you reach that line, you replace it by flour, eggs and sugar.

When you reach a real article, you put it in the basket and cross it out. That is all the parser does.

**Spot it:** “what is on the stack after…”, “how many moves?”, or “where is the error found?”

Two moves only. Top is a **token**: it must equal the next token, and both go. Top is a **variable**: replace it by
the rule in its cell, with the first symbol on top.

:::machine{#fig-run spec="cd-04-run" depth="quick"}
:::

::::example{#ex-run level="medium" title="The whole run on one line each" depth="quick"}
`S → a S b | ε`, input `a b`. The top is written first.

:::step{why="M[S, a] holds the first rule."}
`S $` becomes `a S b $`. Match `a`, and `S b $` is left.
:::

:::step{why="b is in FOLLOW(S), so M[S, b] holds the ε-rule."}
S leaves. `b $` is left. Match `b`.
:::

:::answer
`$` against `$`: accepted, after 2 rules and 2 matches.
:::
::::

:::trick{#trick-count-moves title="Count moves from the tree" depth="quick"}
Moves = tokens matched + rules used, and the rules used are the inner nodes of the parse tree.

- **Works when:** the input is accepted, and accepting at `$` is not counted as a move.
- **Fails when:** the input has an error. The parser stops earlier, so follow the run.
- **Example:** `S → a S b | ε` on `a a b b`: 4 matches and 3 rules, 7 moves.
:::

:::trick{#trick-stack-form title="Read tokens plus stack" depth="quick"}
Write the tokens already matched, then the stack from the top. You get the current leftmost form. So derive on paper and cut off what was matched.

- **Works when:** you read the stack from the **top**.
- **Fails when:** you read it from the bottom. Then the form comes out backwards.
- **Example:** matched `a a`, form `a a S b b`: the stack is `S b b $`.
:::

::::example{#ex-run-error view="row" level="easy" title="Two kinds of error" adds="an error is an empty cell or a wrong token" depth="quick"}
`S → a S b | c`. Where do `a b` and `a c c` fail?

:::step{why="After a, the top is S and the next token is b."}
`M[S, b]` is empty.
:::

:::step{why="After a c, the top is the token b, and the next token is c."}
They are not equal.
:::

:::answer
The first by an **empty cell**, the second by a **mismatch**. Both stop at the first token that cannot be right.
:::

:::machine{#mv-run-error spec="cd-04-ex-run-error" depth="quick"}
:::
::::

::::example{#ex-run-stack view="row" level="medium" title="What is on the stack now?" adds="the stack holds what is still to come" depth="quick"}
`S → a S b | c`, input `a a c b b`. What is on the stack right after the second a is matched?

:::step{why="The leftmost form at that moment is a a S b b."}
Cut off the matched `a a`.
:::

:::answer
`S b b $`, S on top. It is a promise: one S, then two b's, then the end.
:::

:::machine{#mv-run-stack spec="cd-04-ex-run-stack" depth="quick"}
:::
::::

::::example{#ex-run-moves view="row" level="medium" title="Count the moves" adds="one more rule than matches in a list" depth="quick"}
`S → a S | b`. How many moves for `a a a b`, without the final accept?

:::step{why="Each token is matched once."}
4 matches.
:::

:::step{why="Each S in the tree uses one rule, and each rule writes one token."}
4 rules.
:::

:::answer
**8** moves. For $n$ tokens it is $2n$.
:::

:::machine{#mv-run-moves spec="cd-04-ex-run-moves" depth="quick"}
:::
::::

::::example{#ex-run-panic view="row" level="medium" title="Go on after an error" adds="panic mode: skip to a token that can follow" depth="quick"}
`S → A ;`, `A → id | ( A )`, input `( ) ;`. The cell `M[A, )]` is empty. How does the parser go on?

:::step{why="In panic mode it skips tokens until one from a chosen set comes, often FOLLOW(A) = {), ;}."}
`)` is in the set already, so nothing is skipped.
:::

:::step{why="The parser acts as if A had been there."}
It reports the error and removes A from the stack.
:::

:::answer
It matches `)` and `;` as usual. One mistake gives **one** message, and the rest is still checked.
:::
::::

::::example{#ex-run-height view="row" level="gate" title="How high does the stack get?" adds="nesting costs stack, a chain does not" depth="quick"}
`S → a S b S | ε`. How many symbols, with `$`, does the stack hold at most on `a b a b`, and on `a a b b`?

:::step{why="Using the long rule puts a S b S above what is left of the stack."}
On `a b a b`: 5 with `$`. When the second pair begins, the first is gone, so 5 again.
:::

:::step{why="On a a b b the second a comes while b S of the first is still waiting."}
Then the stack holds 4 + 2 + 1.
:::

:::answer
**5** and **7**.
:::

:::machine{#mv-run-height spec="cd-04-ex-run-height" depth="quick"}
:::
::::

:::practice{id="nx-cd-04-02-q05" view="row" title="The stack in the middle of a run" depth="quick"}
:::
:::practice{id="nx-cd-04-02-q06" view="row" title="Rules used for a sum" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- `M[A, t]`: A on top, t next, which rule?
- A rule goes under FIRST of its right side. If the right side can vanish, also under FOLLOW of its variable.
- Asked for a cell? Ask each rule of that variable: can t be at your front, or can you vanish before t?
- Two rules in one cell: not LL(1). An empty cell: an error in the input.
- Printed ε-cells show FOLLOW for free.
- Run: match equal tokens, or replace the variable. Matched tokens plus stack is the leftmost form.
- Moves = tokens + inner nodes of the tree.
:::

Next: [is this grammar LL(1)?](lesson:is-it-ll1)
