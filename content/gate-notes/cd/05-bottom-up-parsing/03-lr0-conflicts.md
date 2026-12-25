---
id: lr0-conflicts
subject: cd
chapter: bottom-up-parsing
title: LR(0) tables and conflicts
order: 3
prerequisites: [lr0-items]
pyq_topics: [cd/parsing]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every conflict, table and run is worked out by _checks/cd/ch05_lessons.py, ch05_practice.py and ch05_tricks.py."
  - "GATE past questions with their official keys, checked by _checks/cd/ch05_pyqs.py."
  - "Definitions checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, sections 4.5 and 4.6."
updated: "2026-12-24"
---

You know now in which state the parser is. But what does it **do** there? Read on, or put things together?

For most states the marks give one clear answer. For some they give two, and a machine with two orders at once stands still.

:::why{#why-lr0-conflicts}
- **The problem:** the parser must turn a set of items into one move, for every token that may come.
- **The obvious way:** if a rule is complete, reduce. If not, read on.
- **Where it hurts:** a set can hold a complete rule **and** one that wants to go on. `T` is a complete sum, and also the start of `T + E`.
- **The idea:** write the move of every state into a table and look for places with two entries. No such place: the parser runs. If there is one, you know exactly where one more piece of knowledge is needed.
:::

:::viz{#story-order-viz spec="cd-story-order" mode="animate"}
:::

:::terms{#terms-lr0-conflicts}
- **Finished item:** the dot is at the end, as in `E → T •`. The rule is complete.
- **ACTION:** the part of the table that says shift, reduce, accept or error.
- **GOTO:** the part that says which state follows after a reduction.
- **Conflict:** two actions in one place of the table.
- **LR(0):** the parser that never looks at the next token when it reduces. The 0 is the number of tokens it looks ahead.
:::

## See a conflict happen

The rules: `E → T + E | T` and `T → n`. The parser has read one n and turned it into T. Its state holds two items:

- `E → T •`: the T alone is a complete E. This says **reduce**.
- `E → T • + E`: the T may be the beginning of a sum. This says **shift** when a `+` comes.

Now take two inputs.

1. **Input `n`:** nothing follows. Reducing is right.
2. **Input `n + n`:** a `+` follows. If the parser reduces now, E lies on the pile and `+` comes. But no rule has a `+` behind an E. The parse is lost. Shifting was right.

So the right move depends on the next token. An LR(0) parser does not look at it when it reduces. The state gives two orders for `+`, and that is a **shift-reduce conflict**.

You already see the cure: one look at the next token would settle it. That is the subject of the next chapter. Here you learn to find such places.

:::world{#world-lr0-conflicts}
- **Bison prints it:** “1 shift/reduce conflict”. It is among the first messages people see when they write their own grammar.
- **A waiter at your table:** the plate is empty. Take it away, or are you waiting for a second helping? One look at you decides.
- **Morse code:** a single dot is the letter E, and also the start of I, S and H. The pause after it tells which.
:::

## What a set tells the parser

| The set holds | The action |
|---|---|
| `A → α • t β` with a token `t` | shift, on `t` only |
| `A → α •` | reduce by this rule, on **every** token and on `$` |
| `S' → S •` | accept, on `$` only |
| `A → α • B β` with a variable `B` | no action; it gives a GOTO entry |

LR(0) has zero tokens of lookahead. So a finished item reduces without asking which token comes next.

A grammar is **LR(0)** when no set has a conflict.

## Which conflict is in this set?

**Picture it:** two bosses give you orders. If only one speaks, there is no trouble. If both say the same, there is none either. Trouble begins when, for the same situation, one says “go” and the other “stop”.

**Spot it:** a printed set of items, and “shift-reduce” or “reduce-reduce” in the options.

- **Shift-reduce:** a finished item, and a token behind another dot.
- **Reduce-reduce:** two finished items.

:::machine{#fig-set spec="cd-05-set" depth="quick"}
:::

**Rule:** a conflict is two actions for the **same token**. Two shifts are never a conflict: both items move into one set.

::::example{#ex-set level="medium" title="Three items" depth="quick"}
A set holds `A → x •`, `B → x •` and `A → x • y`. Which conflicts has it in LR(0)?

:::step{why="Both finished items reduce on every token."}
Two reductions everywhere: reduce-reduce.
:::

:::step{why="The dot before y also asks for a shift."}
On `y` there is a shift too: shift-reduce.
:::

:::answer
Both kinds. On any token but `y`, only reduce-reduce.
:::
::::

:::trap{#trap-variable title="A dot before a variable" depth="quick"}
`S → A • B` does not shift. B is never in the input; it appears on the stack after a reduction. The rules of B,
which the closure adds, do the shifting.
:::

:::trick{#trick-finished-first title="Look for a finished item first" depth="quick"}
No dot at the end, no conflict: stop reading. One dot at the end: look for a token behind another dot.

- **Works when:** the method is LR(0) and the set is complete.
- **Fails when:** the method is SLR(1). `E → T •` with `T → T • * n` is a conflict in LR(0), but not in SLR(1), because `*` cannot follow E.
- **Example:** `S → a • b`, `S → a • c`: no finished item, so no conflict.
:::

:::trick{#trick-named-token title="A token is named: read one column" depth="quick"}
If the question says “on input x”, ask each item only what it does on x.

- **Works when:** the question names the token.
- **Fails when:** it asks about the whole set. `S → a • b` with `A → a •` is quiet on `c`, and still has a conflict on `b`.
- **Example:** `E → T •`, `T → T • * n` on `+`: only the first item answers, so no conflict there.
:::

::::example{#ex-alone view="row" level="easy" title="One finished item, alone" adds="reducing everywhere is fine when nothing else wants to act" depth="quick"}
Has the set with the single item `S → ( S ) •` a conflict?

:::step{why="It is finished."}
It reduces on every token.
:::

:::step{why="No other item is there to disagree."}
Each cell has one action.
:::

:::answer
No conflict.
:::

:::machine{#fig-x-alone spec="cd-05-ex-alone" depth="quick"}
:::
::::

::::example{#ex-accept view="row" level="medium" title="Accept is not a reduction" adds="the item of S′ acts on $ only" depth="quick"}
The added rule is `S' → E`. A set holds `S' → E •` and `E → E • + T`. Is there a conflict?

:::step{why="The first item belongs to the added rule."}
It accepts, and only on `$`.
:::

:::step{why="The second item wants +."}
It shifts on `+`.
:::

:::answer
No. The two cells are different. With an ordinary `S → E •` in its place it would be a shift-reduce conflict.
:::

:::machine{#fig-x-accept spec="cd-05-ex-accept" depth="quick"}
:::
::::

::::example{#ex-goto-only view="row" level="medium" title="Two dots before variables" adds="many items can live together without any conflict" depth="quick"}
A set holds `S → A • B`, `S → A • C`, `B → • b`, `C → • c`. Is there a conflict?

:::step{why="B and C are variables."}
The first two items give only GOTO entries.
:::

:::step{why="b and c are different columns."}
The other two shift, each on its own token.
:::

:::answer
No conflict.
:::

:::machine{#fig-x-goto-only spec="cd-05-ex-goto-only" depth="quick"}
:::
::::

::::example{#ex-kernel view="row" level="gate" title="The closure is not written out" adds="a conflict can hide in the closure" depth="quick"}
A state is given by its moved items `A → a •` and `S → a • B`, where `B → b`. Is there a conflict?

:::step{why="B stands behind a dot, and the closure was left out."}
Add `B → • b`.
:::

:::step{why="Now b is behind a dot, beside a finished item."}
On `b`: shift, or reduce by `A → a`.
:::

:::answer
Yes, **shift-reduce**. Complete the set before you judge it.
:::

:::machine{#fig-x-kernel spec="cd-05-ex-kernel" depth="quick"}
:::
::::

::::example{#ex-eps-set view="row" level="gate" title="Finished from the start" adds="an ε-item is a finished item" depth="quick"}
A set holds `A → a • A`, `A → • a A`, `A → •`. Is there a conflict?

:::step{why="Nothing stands behind its dot."}
`A → •` is finished: reduce by `A → ε` on every token.
:::

:::step{why="A token stands behind the dot of A → • a A."}
Shift on `a`.
:::

:::answer
**Shift-reduce** on `a`.
:::

:::machine{#fig-x-eps-set spec="cd-05-ex-eps-set" depth="quick"}
:::
::::

:::pyq{id="cse-2014-1-cs-34" view="row" title="Two items, one named token" tests="trick-named-token" depth="quick"}
:::
:::practice{id="nx-cd-05-03-q01" view="row" title="Which conflicts has this set?" depth="quick"}
:::

## Count all the conflicts of a grammar

**Picture it:** a safety check in a building. You do not test every wall, only the rooms with a gas pipe. In a set without a finished item nothing can go wrong, so you walk past it.

**Spot it:** “number of shift-reduce conflicts”, or “is this grammar LR(0)?”

Build the sets and ask each one. You may skip every set that has no finished item.

:::machine{#fig-scan spec="cd-05-scan" depth="quick"}
:::

**Rule:** count table cells, unless the question counts states. A shift-reduce conflict is one cell for each token to
shift; a reduce-reduce conflict fills the whole row.

::::example{#ex-scan level="medium" title="How many shift-reduce conflicts?" depth="quick"}
`S → a S b | ε`, LR(0).

:::step{why="The closure of S' → • S has S → • beside S → • a S b."}
I₀: conflict on `a`.
:::

:::step{why="S is behind the dot again after a."}
The set after `a`: conflict on `a`.
:::

:::step{why="The sets after S, a S and a S b have no finished item beside a token."}
No more conflicts.
:::

:::answer
**2**. With `S → a S b | a b` there is none: that grammar is LR(0).
:::
::::

:::trick{#trick-eps-beside title="Follow the ε-rule" depth="quick"}
Let A have an ε-rule and another rule that starts with a token. Every set with A behind a dot has a shift-reduce conflict. Count those sets.

- **Works when:** the other rule starts with a token.
- **Fails when:** it starts with a variable. `S → S a | ε` has no conflict at all.
- **Example:** `S → A b`, `A → a A | ε`: A is awaited at the start and after `a`. 2 conflicts.
:::

:::trick{#trick-begins-another title="One right side begins another" depth="quick"}
If one right side of a variable, not ε, is the beginning of another one, the grammar is not LR(0). The short one is finished while the long one goes on.

- **Works when:** you want a quick “no”.
- **Fails when:** you read it as a “yes”. `S → A c | B d`, `A → a`, `B → a` has no such pair, but a reduce-reduce conflict.
- **Example:** `B → b B | b`: after `b`, reduce or shift.
:::

::::example{#ex-common-start view="row" level="easy" title="One rule begins like another" adds="the smallest grammar that is not LR(0)" depth="quick"}
How many conflicts has `S → a | a b`?

:::step{why="Both items move on a."}
After `a`: `S → a •` and `S → a • b`.
:::

:::answer
**1**, shift-reduce on `b`. The grammar has only two strings and still is not LR(0).
:::

:::machine{#fig-x-common-start spec="cd-05-ex-common-start" depth="quick"}
:::
::::

::::example{#ex-two-sets view="row" level="medium" title="One cause, two sets" adds="the same pair of items can clash in several sets" depth="quick"}
How many conflicts has `E → E + T | T`, `T → T * n | n`?

:::step{why="T was read as the first term."}
GOTO(I₀, T): `E → T •` and `T → T • * n`, a conflict on `*`.
:::

:::step{why="T was read after +."}
After `E + T`: `E → E + T •` and `T → T • * n`, again on `*`.
:::

:::answer
**2**. Both disappear in SLR(1), because `*` cannot follow E.
:::

:::machine{#fig-x-two-sets spec="cd-05-ex-two-sets" depth="quick"}
:::
::::

::::example{#ex-rr-eps view="row" level="medium" title="Two empty rules" adds="reduce-reduce before anything is read" depth="quick"}
`S → A a | B b`, `A → ε`, `B → ε`. Where is the conflict?

:::step{why="Both variables stand behind a dot in I₀."}
`A → •` and `B → •` are both in I₀.
:::

:::step{why="Each reduces on every token."}
Reduce-reduce on `a`, on `b` and on `$`.
:::

:::answer
One set, **3** cells. The next token would settle it, but LR(0) does not look.
:::

:::machine{#fig-x-rr-eps spec="cd-05-ex-rr-eps" depth="quick"}
:::
::::

::::example{#ex-left-eps view="row" level="medium" title="An ε-rule without a conflict" adds="left recursion saves the ε-rule" depth="quick"}
Is `S → S a | ε` LR(0)? And `S → a S | ε`?

:::step{why="Only variables stand behind the dots of S' → • S and S → • S a."}
First grammar, I₀: `S → •` is the only item that acts. No conflict.
:::

:::step{why="Here the token a stands behind the dot of S → • a S."}
Second grammar, I₀: shift or reduce on `a`.
:::

:::answer
The first **is** LR(0), the second is not. Both make the same strings.
:::

:::machine{#fig-x-left-eps spec="cd-05-ex-left-eps" depth="quick"}
:::
::::

::::example{#ex-ambiguous view="row" level="gate" title="An ambiguous grammar" adds="a conflict that no lookahead can repair" depth="quick"}
How many conflicts has `E → E + E | n`, and does a stronger LR method help?

:::step{why="After E + E the second E can also be the start of the next sum."}
`E → E + E •` and `E → E • + E`: a conflict on `+`.
:::

:::step{why="n + n + n has two parse trees, and both moves lead to one."}
The next token `+` is right for both moves.
:::

:::answer
**1**, and no LR method helps. An [ambiguous grammar](lesson:toc/ambiguity) has a conflict in every LR table.
:::

:::machine{#fig-x-ambiguous spec="cd-05-ex-ambiguous" depth="quick"}
:::
::::

::::example{#ex-eps-chain view="row" level="gate" title="ε-rules one after another" adds="each variable that may be empty adds its own conflict" depth="quick"}
`S → A B c`, `A → a | ε`, `B → b | ε`. How many shift-reduce conflicts?

:::step{why="A is awaited in I₀ only."}
I₀: `A → •` beside `A → • a`.
:::

:::step{why="B is awaited after A only."}
After `A`: `B → •` beside `B → • b`.
:::

:::step{why="c stands behind the dot, and nothing is finished there."}
After `A B` there is no conflict.
:::

:::answer
**2**.
:::

:::machine{#fig-x-eps-chain spec="cd-05-ex-eps-chain" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-31" view="row" title="Shift-reduce conflicts in the table" tests="trick-eps-beside,trick-begins-another" depth="quick"}
:::
:::practice{id="nx-cd-05-03-q02" view="row" title="Count for two lists" depth="quick"}
:::
:::practice{id="nx-cd-05-03-q03" view="row" title="Which grammars are LR(0)?" depth="quick"}
:::

## Write the table and run it

**Picture it:** the map of a town is exact, but a taxi driver wants short orders: “at 5, turn left, go to 8”. The table is the map in such orders. It holds nothing new, it is only quicker to use.

**Spot it:** a table with entries like `s5` and `r2`, and a question about the stack or a missing entry.

ACTION has a column for each token and `$`. GOTO has a column for each variable. Each arrow of the automaton is one entry.

:::machine{#fig-build spec="cd-05-build" depth="quick"}
:::

The stack holds **states**. Each state stands for the symbol that led to it.

- **s5:** push state 5 and read on.
- **r2**, rule `A → β`: pop one state for each symbol of β. Look at the state now on top, find its GOTO on A, and push that.

:::machine{#fig-table spec="cd-05-table" depth="quick"}
:::

::::example{#ex-run level="medium" title="One reduction, step by step" depth="quick"}
In the table above the stack is `0 2 4 5` and the next token is `$`. Rule 1 is `S → ( S )`. What is the stack after the move?

:::step{why="State 5 is a finished set: its row holds r1."}
Reduce by `S → ( S )`, 3 symbols.
:::

:::step{why="One state goes for each symbol."}
Pop 5, 4 and 2. State 0 is on top.
:::

:::step{why="GOTO(0, S) = 1."}
Push 1.
:::

:::answer
`0 1`. The next move is accept.
:::
::::

:::trick{#trick-pop title="Cover, then read" depth="quick"}
For a reduction by a rule of length $k$, cover the last $k$ states with your finger. The state you now see gives the row, the variable gives the column of GOTO.

- **Works when:** the stack is written with states only.
- **Fails when:** symbols and states are written in turn, as in `0 ( 2 S 4 ) 5`. Then cover $2k$ entries.
- **Example:** `0 2 2 3`, rule `S → a`: cover 3, see 2, push GOTO(2, S) = 4.
:::

:::trick{#trick-full-rows title="Is it an LR(0) table?" depth="quick"}
Look at the rows with reductions. One rule in **every** ACTION cell of the row: LR(0). Empty cells in it: a method that looks ahead.

- **Works when:** some row with a reduction has an empty cell.
- **Fails when:** the variable can be followed by everything. `S → S a | a` has the same table in LR(0) and SLR(1).
- **Example:** row 5 above has r1 under `(`, `)`, `a` and `$`.
:::

::::example{#ex-short-run view="row" level="easy" title="The shortest run" adds="accept is a move of its own, without a push" depth="quick"}
`L → L , n | n` reads `n`. Name all moves.

:::step{why="State 0 has a shift on n."}
Shift `n`.
:::

:::step{why="The set of L → n • reduces on everything."}
Reduce by `L → n`, then GOTO(0, L).
:::

:::answer
Shift, reduce, accept: **3** moves.
:::

:::machine{#fig-x-short-run spec="cd-05-ex-short-run" depth="quick"}
:::
::::

::::example{#ex-late-error view="row" level="medium" title="Reduce first, notice later" adds="LR(0) may reduce once more before it reports an error" depth="quick"}
The same parser reads `n n`. When does it find the error?

:::step{why="L → n • reduces on every token, also on the wrong one."}
After the first `n` it reduces to L, although `n` cannot come next.
:::

:::step{why="The set after L knows only a comma and the end."}
Its cell for `n` is empty: error.
:::

:::answer
After one useless reduction. But the wrong token itself is **never shifted**.
:::

:::machine{#fig-x-late-error spec="cd-05-ex-late-error" depth="quick"}
:::
::::

::::example{#ex-pop-none view="row" level="medium" title="A reduction that pops nothing" adds="an ε-reduction makes the stack higher" depth="quick"}
`S → A b`, `A → ε` reads `b`. What does the first move do to the stack?

:::step{why="I₀ holds A → •, so its row is full of this reduction."}
Reduce by `A → ε`. Its right side has 0 symbols: pop nothing.
:::

:::step{why="State 0 is still on top."}
Push GOTO(0, A).
:::

:::answer
The stack grows from 1 state to **2**, and no token has been read.
:::

:::machine{#fig-x-pop-none spec="cd-05-ex-pop-none" depth="quick"}
:::
::::

::::example{#ex-deep-stack view="row" level="gate" title="How high does the stack grow?" adds="the largest number of states on the stack" depth="quick"}
`S → a S | b` reads `a a a b`. How many states are on the stack at most, with state 0?

:::step{why="a S can be reduced only when its S is there."}
All four tokens are shifted first.
:::

:::step{why="There is always one state more than symbols."}
4 symbols and state 0.
:::

:::answer
**5**. For $k$ letters a it is $k + 2$: right recursion needs a high stack.
:::

:::machine{#fig-x-deep-stack spec="cd-05-ex-deep-stack" depth="quick"}
:::
::::

::::example{#ex-cells view="row" level="gate" title="Fill in the missing entries" adds="single cells without building the whole table" depth="quick"}
`L → L , n` (rule 1), `L → n` (rule 2). In the LR(0) table, state 3 holds `L → L , • n` and state 4 holds `L → L , n •`. What is in row 3 under `n`, and in row 4 under `n`?

:::step{why="The dot stands before n."}
Row 3: shift, into the set where the dot has passed `n`. That is state 4.
:::

:::step{why="State 4 is finished, and LR(0) fills the whole row."}
Row 4: reduce by rule 1.
:::

:::answer
**s4** and **r1**. In an SLR(1) table the second cell would be empty.
:::
::::

:::practice{id="nx-cd-05-03-q04" view="row" title="The stack after a reduction" depth="quick"}
:::
:::practice{id="nx-cd-05-03-q05" view="row" title="The moves of a whole run" depth="quick"}
:::

## Now judge the sets

The grammar is `S → A b | c B`, `A → a A | a`, `B → D | F`, `D → x`, `F → x`. Work out each set and name its conflict,
if there is one.

:::machine{#try-sort spec="cd-05-try-sort" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A finished item reduces on every token in LR(0).
- Shift-reduce: a finished item beside a token behind a dot. Reduce-reduce: two finished items.
- No finished item, no conflict. Take the closure before you judge.
- An ε-rule beside a token rule clashes in every set that waits for its variable.
- An ambiguous grammar has a conflict in every LR method.
- Reduce: pop one state for each symbol, then GOTO from the state you now see.
- States on the stack = symbols + 1.
:::

Next: [operator precedence parsing](lesson:operator-precedence).
