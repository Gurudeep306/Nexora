---
id: operator-precedence
subject: cd
chapter: bottom-up-parsing
title: Operator precedence parsing
order: 4
prerequisites: [shift-reduce, precedence]
pyq_topics: [cd/parsing]
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every relation and run is worked out by _checks/cd/ch05_lessons.py, ch05_practice.py and ch05_tricks.py; the relations are also read off the parse trees of all short strings."
  - "GATE past questions with their official or proved keys, checked by _checks/cd/ch05_pyqs.py."
  - "Definitions checked against Aho, Sethi and Ullman, Compilers: Principles, Techniques, and Tools (first edition), section 4.6."
updated: "2026-12-24"
---

You read `2 + 3 * 4` and your eye jumps to the `*`. Then you read `2 * 3 + 4` and it stays at the front. You used no states and no items. You only compared **two neighbouring signs** and asked which one goes first.

For expressions that is enough to build a whole parser. It is the oldest and simplest of the bottom-up family.

:::why{#why-operator-precedence}
- **The problem:** expressions are everywhere, and a full LR table for them is large.
- **The obvious way:** build the item sets, the states and the table all the same.
- **Where it hurts:** by hand this is hours of work, for something your eye does in a second.
- **The idea:** for two operators with one number between them, write down once who gets the number. A small table of these answers steers the whole parse.
:::

:::viz{#story-tug-viz spec="cd-story-tug" mode="animate"}
:::

:::terms{#terms-operator-precedence}
- **Neighbours:** two tokens with at most one variable between them.
- **a ⋗ b:** a is done before b. The number between them belongs to a.
- **a ⋖ b:** a has to wait, b is done first.
- **a ≐ b:** both belong together, such as `(` and `)`.
- **Handle:** the group that is complete and is reduced now.
- **`$`:** marks both ends of the line. It always waits for everyone else.
:::

## Two numbers, two operators

Take `2 + 3 * 4` with an end mark on both sides: `$ 2 + 3 * 4 $`. Read the operators only, and compare each with the one before it.

1. `$` and `+`: the end mark waits. Go on.
2. `+` and `*`: who gets the 3? The `*`. So `+` waits. Go on.
3. `*` and `$`: nothing stronger comes. So `*` is done now: 3 * 4 = 12. The line is `$ 2 + 12 $`.
4. `+` and `$`: the same. 2 + 12 = 14. Finished.

Now `2 * 3 + 4`. At step 2 the pair is `*` and `+`. The `*` gets the 3 and is done at once: 6 + 4 = 10.

You see the rhythm. **While the new operator is stronger, wait. As soon as it is not, finish the last one.** The three signs ⋖, ≐ and ⋗ only write down these answers.

:::world{#world-operator-precedence}
- **The shunting-yard method:** Dijkstra described it in 1961. Many calculators and spreadsheets work like it.
- **Inside big compilers:** the hand-written parsers of Clang and GCC switch to an operator table when they reach an expression.
- **Its limit:** it cannot tell the minus in `a - b` from the one in `- b` without help, since it looks only at the sign.
:::

## Is this an operator grammar?

**Picture it:** in a queue with a rope post between every two people, everyone knows where one place ends. Take one post away, and two people blur into one group. The tokens are the posts, and this method sees nothing else.

**Spot it:** “operator grammar”, or “which rules violate its requirements”.

The parser looks only at tokens. So between two variables there must always be a token to look at.

:::machine{#fig-operator spec="cd-05-operator" depth="quick"}
:::

**Rule:** an operator grammar has

1. no rule `A → ε`, and
2. no right side with **two variables side by side**.

Two or more tokens side by side are fine.

::::example{#ex-operator level="easy" title="Repair a grammar" depth="quick"}
`E → E A E | ( E ) | n`, `A → + | *`. Is it an operator grammar? If not, repair it.

:::step{why="E and A touch, and A and E touch."}
`E A E` breaks the second condition.
:::

:::step{why="The operators hide in A, and A has only two rules."}
Write them in place of A: `E → E + E | E * E | ( E ) | n`.
:::

:::answer
No. After putting in the rules of A it is one, for the same language.
:::
::::

:::trap{#trap-two-names title="Two names that sound alike" depth="quick"}
An **operator grammar** has a certain shape. An **operator precedence grammar** must also give at most one relation
for each pair of tokens. `E → E + E | n` is the first but not the second.
:::

:::trick{#trick-two-capitals title="Search for two capitals" depth="quick"}
Read only the right sides. Strike a rule with two capitals side by side, and a rule with ε. Everything else passes.

- **Works when:** variables are capitals and the question says “operator grammar”.
- **Fails when:** the question says “operator precedence grammar”. `E → E * E | n` passes this test, but `*` before `*` gets two relations.
- **Example:** `A → B c D` passes, `A → c B D` does not.
:::

::::example{#ex-mixed view="row" level="easy" title="Rule by rule" adds="one bad right side spoils the whole grammar" depth="quick"}
Which rules break the conditions in `S → A - A | ( S )`, `A → B | A B`, `B → n`?

:::step{why="A minus stands between, and one variable alone touches nothing."}
`A - A`, `( S )`, `B` and `n` are allowed.
:::

:::step{why="No token stands between A and B."}
`A B` is not.
:::

:::answer
Only `A → A B`. So this is not an operator grammar.
:::

:::machine{#fig-x-mixed spec="cd-05-ex-mixed" depth="quick"}
:::
::::

::::example{#ex-repaired view="row" level="medium" title="Ambiguous, and still allowed" adds="the shape of the rules says nothing about ambiguity" depth="quick"}
Is `E → E + E | E * E | n` an operator grammar?

:::step{why="A token stands between the two E’s."}
`E + E` and `E * E` are allowed, and so is `n`.
:::

:::step{why="Only the shape is asked."}
That `n + n * n` has two parse trees does not matter here.
:::

:::answer
Yes. A person can then choose the relations by hand, and so settle the ambiguity.
:::

:::machine{#fig-x-repaired spec="cd-05-ex-repaired" depth="quick"}
:::
::::

::::example{#ex-no-eps view="row" level="gate" title="Remove the ε-rule" adds="an ε-rule can be removed without changing the language" depth="quick"}
Turn `L → n T`, `T → , n T | ε` into an operator grammar.

:::step{why="T may vanish, so write each rule once with T and once without it."}
`L → n T | n` and `T → , n T | , n`
:::

:::step{why="Every right side now has a token, and no two variables touch."}
Check both conditions again.
:::

:::answer
`L → n T | n`, `T → , n T | , n`. If ε itself is in the language, this cannot be done.
:::

:::machine{#fig-x-no-eps spec="cd-05-ex-no-eps" depth="quick"}
:::
::::

:::pyq{id="cse-2004-cs-8" view="row" title="Four rules, which break it?" tests="trick-two-capitals" depth="quick"}
:::
:::practice{id="nx-cd-05-04-q01" view="row" title="Pick the operator grammars" depth="quick"}
:::

## Parse with the relations

**Picture it:** water runs downhill and collects in the first valley. ⋖ goes down, ⋗ goes up again. What lies between a ⋖ and the first ⋗ is the valley, and that is what you reduce.

**Spot it:** the signs ⋖, ≐, ⋗, or a table with them.

Read `a` before `b`, with at most one variable between them:

- **a ⋗ b:** a is done first. The handle ends at a.
- **a ⋖ b:** b is done first. A new handle starts at b.
- **a ≐ b:** both belong to one handle.

`$` stands at both ends. It is ⋖ before a token and ⋗ after one.

:::machine{#fig-precedence spec="cd-05-precedence" depth="quick"}
:::

**Rule:** shift while the sign is ⋖ or ≐. The first ⋗ closes the handle. It starts at the nearest ⋖ before it.

::::example{#ex-relations level="medium" title="Which is reduced first?" depth="quick"}
Which operator is reduced first in `n + n * n`, if `*` binds more strongly?

:::step{why="Each n ends before its operator goes on."}
All n are reduced. The operators left are `$ + * $`.
:::

:::step{why="+ must wait for its second operand, the product."}
`$ ⋖ + ⋖ * ⋗ $`
:::

:::step{why="The first ⋗ comes after *."}
The handle is `E * E`.
:::

:::answer
`*` first, then `+`.
:::
::::

:::trap{#trap-not-order title="⋖ is not “smaller”" depth="quick"}
`( ⋖ +` does not give `+ ⋗ (`. In fact `+ ⋖ (`, because the bracket must be done first. The two tokens have changed
places, so it is a new question.
:::

:::trick{#trick-who-first title="Ask who is done first" depth="quick"}
Do not learn the table. For `a … b`, read the expression: if a can finish before b, write ⋗. If a must wait, write ⋖.

- **Works when:** precedence and associativity are known. Equal operators: ⋗ if left associative, ⋖ if right associative.
- **Fails when:** the tokens can never be neighbours. `n` before `n` has no relation, and the empty cell means error.
- **Example:** `^` before `^` is ⋖, because `2 ^ 3 ^ 2` starts with `3 ^ 2`.
:::

::::example{#ex-two-plus view="row" level="easy" title="The same operator twice" adds="a relation of a token with itself" depth="quick"}
`E → E + T | T`, `T → n`. Which plus is reduced first in `n + n + n`?

:::step{why="In E + T the left operand E can hold a plus, the right one cannot."}
The first plus is finished when the second one comes: `+ ⋗ +`.
:::

:::answer
The first one: left associative.
:::

:::machine{#fig-x-two-plus spec="cd-05-ex-two-plus" depth="quick"}
:::
::::

::::example{#ex-power view="row" level="medium" title="Right associative" adds="n ≐ ^ inside one right side" depth="quick"}
`P → n ^ P | n`. How is `n ^ n ^ n` reduced?

:::step{why="Both stand in the right side n ^ P."}
`n ≐ ^`
:::

:::step{why="After ^ a new P begins."}
`^ ⋖ n`, so everything is shifted up to the last `n`.
:::

:::answer
First `n`, then `n ^ P` twice, from the end of the string. The last power is done first.
:::

:::machine{#fig-x-power spec="cd-05-ex-power" depth="quick"}
:::
::::

::::example{#ex-bracket view="row" level="medium" title="A handle with two tokens" adds="≐ keeps a pair of brackets together" depth="quick"}
`S → ( S ) | n`. What happens at `)` in `( n )`?

:::step{why="n is done before the bracket closes."}
`n ⋗ )`: reduce `n`.
:::

:::step{why="( and ) stand in one right side."}
`( ≐ )`: shift `)`.
:::

:::step{why="The end closes the handle, back to $ ⋖ (."}
`) ⋗ $`: reduce `( S )`.
:::

:::answer
Both brackets leave in **one** reduction.
:::

:::machine{#fig-x-bracket spec="cd-05-ex-bracket" depth="quick"}
:::
::::

::::example{#ex-value view="row" level="gate" title="The table decides the value" adds="unusual relations change the result" depth="quick"}
Given `+ ⋗ *`, `* ⋖ +`, `+ ⋗ +`, `* ⋗ *`. What is the value of `2 * 3 + 4 * 5`?

:::step{why="* before + is ⋖, so + is done first."}
`3 + 4 = 7`
:::

:::step{why="What is left is 2 * 7 * 5, and * ⋗ * goes from the left."}
`2 * 7 = 14`, `14 * 5 = 70`
:::

:::answer
**70**, not 26. Use the given relations, not school rules.
:::
::::

:::practice{id="nx-cd-05-04-q02" view="row" title="The order of the handles" depth="quick"}
:::
:::practice{id="nx-cd-05-04-q03" view="row" title="Value from given relations" depth="quick"}
:::

## Fill the relation table

**Picture it:** two teams stand side by side for a photo. Who touches whom? The last of the left team and the first of the right team. TRAILING is the edge of the left group, LEADING the edge of the right group.

**Spot it:** “LEADING”, “TRAILING”, or “which relation holds between + and *”.

- **LEADING(A):** the tokens that can come first in a string made from A. One variable may stand before them.
- **TRAILING(A):** the same from the end.

:::machine{#fig-fill spec="cd-05-fill" depth="quick"}
:::

**Rule:** look at neighbours in each right side.

| Neighbours | Relation |
|---|---|
| `a b` or `a X b` | a ≐ b |
| `a X` | a ⋖ all of LEADING(X) |
| `X b` | all of TRAILING(X) ⋗ b |

::::example{#ex-fill level="medium" title="Only two cells" depth="quick"}
`E → E + T | T`, `T → T * F | F`, `F → n`. Find the relation of `+` before `*`, and of `*` before `+`.

:::step{why="+ stands before T in E + T, and T can begin with T *."}
`*` is in LEADING(T), so `+ ⋖ *`.
:::

:::step{why="+ stands after E in E + T, and E can end with * F."}
`*` is in TRAILING(E), so `* ⋗ +`.
:::

:::answer
`+ ⋖ *` and `* ⋗ +`. Two cells need two right sides, not the whole table.
:::
::::

:::trick{#trick-side title="On which side does the variable repeat?" depth="quick"}
For an operator with itself, look at its rule. The rule's own variable stands before it, `E → E + T`: `+ ⋗ +`, left associative. It stands after it, `T → F ^ T`: `^ ⋖ ^`.

- **Works when:** the variable stands on one side only.
- **Fails when:** it stands on both, as in `E → E + E`. Then both relations appear, and the grammar is not operator precedence.
- **Example:** `A → B = A` makes `=` right associative.
:::

::::example{#ex-leading view="row" level="easy" title="LEADING is not FIRST" adds="a token after one variable counts too" depth="quick"}
`T → T * F | F`, `F → n`. Find LEADING(T) and TRAILING(T).

:::step{why="In T * F one variable stands before *."}
`*` is in LEADING(T). FIRST(T) has only `n`.
:::

:::step{why="Rules that begin or end with a variable pass its tokens on."}
F gives `n` to both sets.
:::

:::answer
LEADING(T) = TRAILING(T) = { `*`, `n` }.
:::
::::

::::example{#ex-clash view="row" level="medium" title="Two relations in one cell" adds="how the method fails on a grammar" depth="quick"}
Why can `E → E + E | n` not be parsed this way?

:::step{why="+ is in LEADING(E), and + stands before E."}
`+ ⋖ +`
:::

:::step{why="+ is in TRAILING(E), and + stands after E."}
`+ ⋗ +`
:::

:::answer
The cell of `+` before `+` holds both ⋖ and ⋗. The grammar is not an operator precedence grammar.
:::

:::machine{#fig-x-clash spec="cd-05-ex-clash" depth="quick"}
:::
::::

::::example{#ex-functions view="row" level="gate" title="Two numbers for each token" adds="precedence functions replace the table" depth="quick"}
A table for 4 tokens (with `$`) has 16 cells. How can 8 numbers do the same work?

:::step{why="Give a token one number for the stack and one for the input."}
Choose f and g with f(a) < g(b) for ⋖, equal for ≐, f(a) > g(b) for ⋗.
:::

:::step{why="In E → E + T, T → T * F, F → n the smallest numbers can be found step by step."}
f: `$` 0, + 2, * 4, n 4. g: `$` 0, + 1, * 3, n 5.
:::

:::answer
$2k$ numbers for $k$ tokens. The price: empty cells also get an answer, so some errors are found later.
:::

:::machine{#fig-x-functions spec="cd-05-ex-functions" depth="quick"}
:::
::::

:::practice{id="nx-cd-05-04-q04" view="row" title="Relations of a power operator" depth="quick"}
:::
:::practice{id="nx-cd-05-04-q05" view="row" title="LEADING of the start symbol" depth="quick"}
:::

## Now choose the relations

A small grammar with a power operator. Decide for each pair.

:::machine{#try-relation spec="cd-05-try-relation" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Operator grammar: no ε-rule, no two variables side by side.
- a ⋗ b: a is done first. a ⋖ b: b is done first. a ≐ b: same handle.
- The first ⋗ closes the handle; it starts at the nearest ⋖.
- An empty cell is an error. The relations are not an order.
- Left associative: ⋗ with itself. Right associative: ⋖.
- `a X` gives ⋖ to LEADING(X); `X b` gives ⋗ from TRAILING(X).
- Two relations in one cell: not an operator precedence grammar.
:::

Next: [SLR(1)](lesson:slr), which removes most LR(0) conflicts by looking at the next token.
