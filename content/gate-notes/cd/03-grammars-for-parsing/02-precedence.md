---
id: precedence
subject: cd
chapter: grammars-for-parsing
title: Precedence and associativity
order: 2
prerequisites: [ambiguity]
pyq_topics: [cd/parsing]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every value, every tree and every grammar is worked out by _checks/cd/ch03_lessons.py, ch03_examples.py and ch03_tricks.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch03_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, chapters 2 and 4."
updated: "2026-12-24"
---

What is `2 + 3 * 4`? You say 14 at once. At school someone told you that multiplication goes first. Who tells the compiler?

Nobody. It has no such rule inside. It follows the **tree**, and the tree comes from the grammar. So the school rule must be hidden in the shape of the grammar rules.

In the last lesson the shape left a choice open. Now we use the shape to make the choice.

:::why{#why-precedence}
- **The problem:** an expression has several operators, and the order in which they are done changes the value: 14 or 20.
- **The obvious way:** ask programmers to put brackets round everything, as in `((a * b) + (c * d))`.
- **Where it hurts:** nobody wants to read that. And one forgotten pair gives a wrong value without any error message.
- **The idea:** give each strength of operator its **own variable**. What binds tighter is built deeper in the tree, and what is deeper is done first.
:::

:::viz{#story-bill-viz spec="cd-story-bill" mode="animate"}
:::

:::terms{#terms-precedence}
- **Operand:** what an operator works on. In `3 * 4` the operands are 3 and 4.
- **Precedence:** which of two **different** operators takes the operand between them. `*` beats `+`.
- **Associativity:** which of two **equal** operators takes it. Left: `8 - 3 - 2` is (8 - 3) - 2.
- **Root:** the top of the tree. Its operator is done last.
- **Level:** operators of the same strength, such as `+` and `-`.
:::

:::machine{#fig-lower spec="cd-03-lower-first" depth="quick"}
:::

After this lesson you can read both from a grammar or a tree, work out a value with any strange
table, and write a table into a grammar.

## Make the grammar obey the school rule

Start from the bad grammar `E → E + E | E * E | num` and the line `2 + 3 * 4`. Both trees are possible. We want only the one with `*` below `+`.

1. **Think of a sum as a list of terms.** 2 is a term, `3 * 4` is a term. So a sum is: a sum, plus, a term. Write `E → E + T | T`.
2. **Think of a term as a list of factors.** `T → T * F | F`. A term knows `*` and has never heard of `+`.
3. **A factor is a number:** `F → num`.
4. **Try the wrong tree.** For (2 + 3) * 4 a term would have to contain a `+`. No rule of T or F can make one. The wrong tree cannot be built any more.
5. **Try three equal operators.** In `E → E + T` only the left side may hold another sum. So `8 + 3 + 2` groups from the left, with no second way.
6. **And when you do want the sum first?** Add `F → ( E )`. A bracket packs a whole sum into one factor.

Two facts came out, and everything below is made of them. **How deep** a variable sits decides precedence. **On which side** it comes back decides associativity.

:::world{#world-precedence}
- **A pocket calculator:** many cheap ones do `2 + 3 * 4` key by key and show 20. Scientific ones follow precedence and show 14.
- **Spreadsheets:** in Excel `=-2^2` gives 4, in Python `-2**2` gives -4. The two languages put the minus on different levels.
- **C manuals:** print a precedence table with 15 levels. In a grammar, each level is one more variable.
:::

## Read precedence from a grammar

**Picture it:** a company chart. The boss stands on top and signs last, after everybody below has finished. The farther down someone sits, the earlier the work is done. Read a grammar like such a chart: the start variable is the boss.

**Spot it:** “which operator has higher precedence?”, “`+` is left associative, `*` is …”.

Two questions, and no tree is needed.

- **Which variable writes the operator?** The farther it is from the start, the lower the operator
  sits in the tree, and the earlier it is done.
- **On which side does that variable come back?** That side is grouped first.

:::machine{#fig-ladder spec="cd-03-ladder" depth="quick"}
:::

**Rule:** farther from the start = higher precedence. `A → A op B` is left associative,
`A → B op A` is right associative, `A → A op A` fixes nothing.

::::example{#ex-value-of level="medium" title="A value from the rules" depth="quick"}
`E → T - E |⁠ T`, `T → T + F |⁠ F`, and F is a number. What is `9 - 2 + 1 - 4`?

:::step{why="E is the start and writes −. T is one step farther and writes +."}
`+` is done before `-`: `9 - 3 - 4`.
:::

:::step{why="In T - E the variable E comes back on the right."}
`-` groups from the right: $9 - (3 - 4)$.
:::

:::answer
$9 - (-1) = \mathbf{10}$. School order gives 4.
:::
::::

:::trick{#trick-writer title="Name the writer of each operator" depth="quick"}
Write each operator beside the variable that writes it. Same variable: same level. Different variables: the one nearer to `id` is done first.

- **Works when:** a variable returns to an earlier one only inside a bracket.
- **Fails when:** it returns without a bracket. With `F → E` added, all levels fall together.
- **Example:** `S → S # A |⁠ A`, `A → B @ A |⁠ B`: `@` before `#`.
:::
:::trick{#trick-side title="Cover the operator, look at the sides" depth="quick"}
In the rule, compare the two neighbours of the operator with the left side. The neighbour that is the **same variable** shows the grouping.

- **Works when:** exactly one neighbour is the same.
- **Fails when:** both are. `P → P + P` fixes no side, and `id + id + id` has two trees.
- **Example:** `P → Q + P`: P stands on the right, so + is right associative.
:::

::::example{#ex-writer view="row" level="easy" title="Three operators, three writers" adds="an operator with one operand, written behind it" depth="quick"}
`S → S # A |⁠ A`, `A → B @ A |⁠ B`, `B → B ! |⁠ id`. Order the operators and give their sides.

:::step{why="S writes #, A writes @, B writes !."}
B is farthest from the start: `!` first, then `@`, then `#`.
:::

:::step{why="S comes back on the left of #, A on the right of @."}
`#` is left associative and `@` is right associative.
:::

:::answer
`!`, then `@` from the right, then `#` from the left. For `!` there is no side: it has one operand.
:::

:::machine{#mv-writer spec="cd-03-ex-writer" depth="quick"}
:::
::::

::::example{#ex-power view="row" level="easy" title="A power groups from the right" adds="a right associative operator with a value" depth="quick"}
`T → F ^ T |⁠ F`, F is a number and `^` is “to the power of”. What is `2 ^ 3 ^ 2`?

:::step{why="T comes back on the right of ^."}
The right part is one unit: $3^2 = 9$.
:::

:::step{why="The first ^ is at the top of the tree, so it is done last."}
$2^9 = 512$
:::

:::answer
**512**. From the left it would be $8^2 = 64$.
:::

:::machine{#mv-power spec="cd-03-ex-power" depth="quick"}
:::
::::

::::example{#ex-shared-level view="row" level="medium" title="Two operators on one level" adds="equal precedence, settled by the side" depth="quick"}
`E → E + T |⁠ E - T |⁠ T`, T is a number. What is `8 - 3 + 2`?

:::step{why="E writes both + and −."}
They have the same precedence.
:::

:::step{why="Both rules repeat on the left."}
Work from the left: $(8 - 3) + 2$.
:::

:::answer
**7**. If `+` were done first, it would be 3. “+ before −” is a common mistake.
:::

:::machine{#mv-shared-level spec="cd-03-ex-shared-level" depth="quick"}
:::
::::

::::example{#ex-sign view="row" level="medium" title="A minus in front" adds="a sign with one operand against a power" depth="quick"}
`F → - F |⁠ P`, `P → id ^ F |⁠ id`. What does `- a ^ b` mean?

:::step{why="F writes the sign, P writes the power, and P is farther from the start."}
The power is done first.
:::

:::step{why="Behind ^ the rule allows F again, so a sign may stand there."}
`a ^ - b` is allowed too, and means $a^{-b}$.
:::

:::answer
$-(a^b)$, as in mathematics and in Python.
:::

:::machine{#mv-sign spec="cd-03-ex-sign" depth="quick"}
:::
::::

::::example{#ex-two-sides view="row" level="gate" title="One level, two sides" adds="a level that repeats on both sides" depth="quick"}
`E → E + T |⁠ T - E |⁠ T`, `T → id`. Which operator is stronger?

:::step{why="E writes both operators, so they share a level."}
Neither has higher precedence.
:::

:::step{why="+ repeats on the left and − on the right: the second sign of ambiguity."}
`id - id + id` can have `-` or `+` at the top.
:::

:::answer
**Neither, and the grammar is ambiguous.** Operators that share a level must also share the side.
:::

:::machine{#mv-two-sides spec="cd-03-ex-two-sides" depth="quick"}
:::
::::

:::pyq{id="cse-2014-2-cs-17" view="row" title="Left or right associative?" tests="trick-side" depth="quick"}
:::
:::pyq{id="cse-2002-b-70-b" view="row" title="No levels: what is the precedence?" tests="fig-ladder" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-21" view="row" title="Three operators, two writers" tests="trick-writer" depth="quick"}
:::
:::pyq{id="cse-1997-a-6" view="row" title="Two operators, two sides" tests="trick-side" depth="quick"}
:::
:::pyq{id="cse-1991-b-10-a" view="row" title="Minus and divide" tests="trick-writer,fig-ladder" depth="quick"}
:::
:::practice{id="nx-cd-03-02-q01" view="row" title="Order three operators" depth="quick"}
:::

## Read it from a parse tree, or draw the tree

**Picture it:** a finished building tells you what was built first: the lowest floor. You need no plan and no builder. In the same way a finished tree tells you the order of the operators, even when nobody shows you the grammar.

**Spot it:** a picture of a tree with operators, or “which tree represents the expression?”

The same two facts, seen in the picture. The **lower** operator is done earlier. An operator that
hangs under **itself** shows its side.

:::machine{#fig-from-tree spec="cd-03-from-tree" depth="quick"}
:::

**Rule:** `op` under `op` on the left branch: left associative. On the right branch: right
associative. To draw a tree, start at the root: it is the operator done **last**.

::::example{#ex-read-tree level="medium" title="Two facts from one tree" depth="quick"}
A tree means `a % ((b @ c) % d)`. What does it say about `%` and `@`?

:::step{why="b @ c hangs under the second %."}
`@` is lower than `%`, so it has higher precedence.
:::

:::step{why="The second % hangs on the right branch of the first."}
`%` is right associative.
:::

:::answer
`@` before `%`, and `%` from the right. About the side of `@` the tree says **nothing**: it occurs once.
:::
::::

:::trick{#trick-root title="Find the root first" depth="quick"}
Look for the weakest operator outside all brackets. Left associative: the **last** one is the root. Right associative: the **first** one. Compare only the roots of the options, then go down one level.

- **Works when:** operators of the same level share a side.
- **Fails when:** you count an operator inside a bracket. In `( a - b ) * c` the root is `*`.
- **Example:** `a - b * c - d`: the last `-` is the root.
:::
:::trick{#trick-chain-itself title="Follow one operator down its own chain" depth="quick"}
Find two equal operators, one right under the other. The branch that leads down is the side.

- **Works when:** the operator occurs twice in one chain.
- **Fails when:** it occurs once, or a bracket put it there. The tree of `a - ( b - c )` leans to the right although `-` is left associative.
- **Example:** `#` hangs on the right of `#`: right associative.
:::

::::example{#ex-draw-tree view="row" level="easy" title="Draw it from the table" adds="from a table to a tree" depth="quick"}
`^` is stronger and right associative, `+` is weaker. Draw the tree of `a ^ b ^ c + d`.

:::step{why="+ is the weakest operator."}
The root is `+`, with `d` on its right.
:::

:::step{why="^ is right associative, so the first ^ is on top of the second."}
The left part is `a ^ (b ^ c)`.
:::

:::answer
`(a ^ (b ^ c)) + d`
:::

:::machine{#mv-draw-tree spec="cd-03-ex-draw-tree" depth="quick"}
:::
::::

::::example{#ex-root view="row" level="medium" title="The last weak operator is the root" adds="finding the root without drawing" depth="quick"}
`*` before `-`, both left associative. What are the root and its left child for `a - b * c - d`?

:::step{why="− is weakest and groups from the left, so the last one is done last."}
Root: the second `-`, with `d` on its right.
:::

:::step{why="The same step for a - b * c: the only − is its root."}
Left child: the first `-`.
:::

:::answer
Both are `-`. The tree is `(a - (b * c)) - d`, with `*` lowest.
:::

:::machine{#mv-root spec="cd-03-ex-root" depth="quick"}
:::
::::

::::example{#ex-bracket-tree view="row" level="medium" title="Lower because of a bracket" adds="when lower does not mean stronger" depth="quick"}
In a tree `+` hangs under `*`. Must `+` have the higher precedence?

:::step{why="A bracket also pushes an operator down, and the brackets are not drawn in an operator tree."}
The line can be `( a + b ) * c`, with the usual precedence.
:::

:::step{why="Without brackets only the precedence or the side can put + there."}
With no bracket in the line, lower does mean done first by the rules.
:::

:::answer
**No.** Read the expression too: only operators without a bracket between them tell something.
:::

:::machine{#mv-bracket-tree spec="cd-03-ex-bracket-tree" depth="quick"}
:::
::::

::::example{#ex-silent-tree view="row" level="gate" title="What this tree cannot say" adds="separating what is shown from what is only possible" depth="quick"}
The tree of `a # b @ c # d` has the first `#` at the root, the second `#` on its right, and `@` below that. Which statements follow? (1) `@` is stronger. (2) `#` is right associative. (3) `@` is left associative.

:::step{why="b @ c is one unit between two # signs."}
(1) follows.
:::

:::step{why="The second # hangs on the right branch of the first."}
(2) follows.
:::

:::step{why="@ occurs only once, so it never hangs under itself."}
(3) can be true or false.
:::

:::answer
Only **(1) and (2)**.
:::

:::machine{#mv-silent-tree spec="cd-03-ex-silent-tree" depth="quick"}
:::
::::

:::pyq{id="cse-2018-cs-38" view="row" title="Read the rules from a tree" tests="trick-chain-itself,fig-from-tree" depth="quick"}
:::
:::pyq{id="cse-2011-cs-27" view="row" title="Which tree is right?" tests="trick-root" depth="quick"}
:::
:::practice{id="nx-cd-03-02-q02" view="row" title="What follows from the tree?" depth="quick"}
:::
:::practice{id="nx-cd-03-02-q03" view="row" title="Which operator is the root?" depth="quick"}
:::

## Evaluate with a strange table

**Picture it:** a card game with house rules: tonight the 7 beats the ace. Everybody who plays by habit loses. These questions change the strength of the operators on purpose, so lay your habit aside and follow the printed table.

**Spot it:** a table of precedence and associativity that is not the usual one, and “the value is ___”.

The table is given so that your habit is wrong. Finish **one level completely**, then write the
shorter line and take the next level.

:::machine{#fig-evaluate spec="cd-03-evaluate" depth="quick"}
:::

**Rule:** strongest level first. Inside a level go from the side the table names. A bracket comes
before everything.

::::example{#ex-strange level="gate" title="Plus, then minus, then times" depth="quick"}
`+` is highest and left, `-` is middle and right, `*` is lowest and left. Find `2 * 9 - 4 - 1 + 2`.

:::step{why="+ is strongest."}
`1 + 2 = 3`, so the line is `2 * 9 - 4 - 3`.
:::

:::step{why="− is next, and it groups from the right."}
$9 - (4 - 3) = 8$, so the line is `2 * 8`.
:::

:::answer
**16**. School order gives 15.
:::
::::

:::trick{#trick-alternate title="Minus from the right: signs take turns" depth="quick"}
A chain of `-` from the right is `+ - + - …`: $a - (b - (c - d)) = a - b + c - d$. A chain of `/` from the right is $\frac{a \cdot c}{b \cdot d}$ in the same way.

- **Works when:** the chain has only this operator.
- **Fails when:** another operator of the same level is mixed in. `9 - 4 + 2 - 1` from the right is $9 - (4 + (2 - 1)) = 4$.
- **Example:** `9 - 4 - 7 - 6`: 9 − 4 + 7 − 6 = 6.
:::
:::trick{#trick-rewrite title="Rewrite the line once per level" depth="quick"}
Work out **all** operators of the strongest level, write the new shorter line, and only then look at the next level. Four levels: four short lines.

- **Works when:** each operator has its own level.
- **Fails when:** two operators share a level and you take them one after the other. `8 - 3 + 2` on one level from the left is 7, not 3.
- **Example:** + before *: `2 * 3 + 1 * 2` becomes `2 * 4 * 2` = 16.
:::

::::example{#ex-two-levels view="row" level="easy" title="+ before *" adds="only the order changed" depth="quick"}
`+` is stronger than `*`, both left associative. Find `2 * 3 + 1 * 2`.

:::step{why="+ is stronger."}
`3 + 1 = 4`, so the line is `2 * 4 * 2`.
:::

:::step{why="Only * is left, from the left."}
$8 \cdot 2 = 16$
:::

:::answer
**16**. School order gives 8.
:::

:::machine{#mv-two-levels spec="cd-03-ex-two-levels" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="easy" title="The minus goes first" adds="splitting the line at the weak operator" depth="quick"}
`-` is stronger than `+`. Find `6 - 2 + 5 - 1`.

:::step{why="+ is weakest, so it cuts the line into two parts."}
`6 - 2` and `5 - 1`.
:::

:::step{why="Each part is worked out alone, and + comes last."}
$4 + 4 = 8$
:::

:::answer
**8**. It equals the school value here. Such a question does not test the table, so do not trust a value because it “looks right”.
:::

:::machine{#mv-swap spec="cd-03-ex-swap" depth="quick"}
:::
::::

::::example{#ex-divide-right view="row" level="medium" title="Division from the right" adds="a right associative division" depth="quick"}
`/` is stronger and **right** associative. Find `24 / 6 / 2 - 1`.

:::step{why="/ is stronger, and its right part is one unit."}
$6 / 2 = 3$, then $24 / 3 = 8$.
:::

:::step{why="Only − is left."}
$8 - 1 = 7$
:::

:::answer
**7**. From the left it is $24 / 6 / 2 - 1 = 1$. Switch the table in the figure and compare.
:::

:::machine{#mv-divide-right spec="cd-03-ex-divide-right" depth="quick"}
:::
::::

::::example{#ex-four-levels view="row" level="gate" title="Four levels" adds="the full size of an exam question" depth="quick"}
Strongest first: `-` right, `+` left, `/` right, `*` right. Find `2 * 4 + 9 - 4 - 1 / 8 / 4`.

:::step{why="The signs take turns: 9 − 4 + 1."}
`-` from the right: $9 - (4 - 1) = 6$. Line: `2 * 4 + 6 / 8 / 4`.
:::

:::step{why="+ is next."}
Line: `2 * 10 / 8 / 4`.
:::

:::step{why="/ from the right."}
$10 / (8 / 4) = 5$. Line: `2 * 5`.
:::

:::answer
**10**
:::

:::machine{#mv-four-levels spec="cd-03-ex-four-levels" depth="quick"}
:::
::::

::::example{#ex-find-table view="row" level="gate" title="Which table gives 7?" adds="the question backwards: from the value to the table" depth="quick"}
`9 - 4 - 1 * 2` has the value 7. Which table was used? I: `*`, then `-` left. II: `*`, then `-` right. III: `-` left, then `*`. IV: `-` right, then `*`.

:::step{why="* first turns the line into 9 − 4 − 2."}
I: $5 - 2 = 3$. II: $9 - 2 = 7$.
:::

:::step{why="− first leaves one number times 2, which is even."}
III: $4 \cdot 2 = 8$. IV: $6 \cdot 2 = 12$.
:::

:::answer
**II**. The value 7 is odd, so III and IV fall without any work.
:::

:::machine{#mv-find-table spec="cd-03-ex-find-table" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-23" view="row" title="A value from a table of four operators" tests="trick-rewrite,trick-alternate" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-45" view="row" title="A value from a table of three operators" tests="trick-rewrite" depth="quick"}
:::
:::practice{id="nx-cd-03-02-q04" view="row" title="What is the value?" depth="quick"}
:::
:::practice{id="nx-cd-03-02-q05" view="row" title="Two operators on one level" depth="quick"}
:::

## Repair the expression grammar

**Picture it:** a ladder. The weakest operator stands on the top step, next to the start. Each step down leads to a stronger one, and on the ground lie the numbers. A tree is built by climbing down, so it cannot mix the steps.

**Spot it:** “make the grammar unambiguous”, “write a grammar in which `*` has higher precedence”.

Each level of the table becomes one variable, and it comes back on one side.

:::machine{#fig-levels spec="cd-03-levels" depth="quick"}
:::

**Rule:** weakest level at the start. Left associative: `A → A op B |⁠ B`. Right associative:
`A → B op A |⁠ B`. The last variable writes `( E )` and `id`.

::::example{#ex-write-table level="gate" title="Three levels, two sides" depth="quick"}
Write a grammar: `#` weakest and left, `&` stronger and left, `^` strongest and right.

:::step{why="# is weakest, so the start variable writes it, and it repeats on the left."}
`E → E # T |⁠ T`
:::

:::step{why="& is next, also on the left."}
`T → T & P |⁠ P`
:::

:::step{why="^ repeats on the right, so P stands behind it."}
`P → F ^ P |⁠ F`
:::

:::answer
These three, and `F → ( E ) |⁠ id` for the operands.
:::
::::

:::trick{#trick-template title="Fill in the ladder" depth="quick"}
Write the operators from weakest to strongest, one variable for each line. Put the variable of the line on the side of its associativity.

- **Works when:** every operator is left or right associative.
- **Fails when:** an operator must not be repeated. For `a < b` once use `C → E < E |⁠ E`: no C comes back.
- **Example:** `+` left, `*` right: `E → E + T |⁠ T`, `T → F * T |⁠ F`.
:::
:::trick{#trick-two-tests title="Two strings test any repaired grammar" depth="quick"}
Try `id + id * id` and `id + id + id`. The first tests the levels, the second the side.

- **Works when:** each has one tree and it means what the table says.
- **Fails when:** two operators share a level. Then test `id - id + id` as well.
- **Example:** `E → E + E |⁠ T`, `T → T * F |⁠ F` passes the first and fails the second.
:::

::::example{#ex-other-way view="row" level="easy" title="* from the right" adds="one level that turns its side" depth="quick"}
`*` is stronger and **right** associative, `+` is left associative. Write the rules of E and T.

:::step{why="+ is weakest and left associative."}
`E → E + T |⁠ T`
:::

:::step{why="For * the variable T must come back on the right."}
`T → F * T |⁠ F`
:::

:::answer
`E → E + T |⁠ T`, `T → F * T |⁠ F`, `F → id`.
:::

:::machine{#mv-other-way spec="cd-03-ex-other-way" depth="quick"}
:::
::::

::::example{#ex-brackets-in view="row" level="easy" title="Where does the bracket go?" adds="the way back to the start" depth="quick"}
In `E → E + T |⁠ T`, `T → T * F |⁠ F` add brackets. Which variable gets the rule, and what stands inside?

:::step{why="A bracket is one unit for every operator around it, like id."}
The strongest variable gets it: `F → ( … ) |⁠ id`.
:::

:::step{why="Inside a bracket any expression is allowed, a weak operator too."}
Inside stands the start variable: `( E )`.
:::

:::answer
`F → ( E ) |⁠ id`. This way back to E does not disturb the levels, because the bracket closes it.
:::

:::machine{#mv-brackets-in spec="cd-03-ex-brackets-in" depth="quick"}
:::
::::

::::example{#ex-share view="row" level="medium" title="Five operators, three levels" adds="several operators in one rule" depth="quick"}
`^` strongest and right. `*` and `/` share a level, `+` and `-` share the weakest, both left. How many variables and rules do you need?

:::step{why="Operators of one level go into the same variable, one rule for each."}
`E → E + T |⁠ E - T |⁠ T` and `T → T * P |⁠ T / P |⁠ P`
:::

:::step{why="^ repeats on the right."}
`P → F ^ P |⁠ F`, and `F → ( E ) |⁠ id`
:::

:::answer
**4** variables and **10** rules.
:::

:::machine{#mv-share spec="cd-03-ex-share" depth="quick"}
:::
::::

::::example{#ex-compare view="row" level="gate" title="A comparison, once" adds="an operator that must not be repeated" depth="quick"}
`<` is weaker than `+` and `a < b < c` must be an error. Write the grammar.

:::step{why="< is the weakest operator, so the start variable writes it."}
Start with C.
:::

:::step{why="If C came back on either side, a second < would be possible."}
Both sides are the next level: `C → E < E |⁠ E`.
:::

:::answer
`C → E < E |⁠ E`, `E → E + T |⁠ T`, `T → id`. Such an operator is called **non-associative**.
:::

:::machine{#mv-compare spec="cd-03-ex-compare" depth="quick"}
:::
::::

:::machine{#task-levels spec="cd-03-write-levels" depth="quick"}
:::

:::pyq{id="cse-2002-b-70-c" view="row" title="Repair the expression grammar" tests="trick-template,fig-levels" depth="quick"}
:::
:::practice{id="nx-cd-03-02-q06" view="row" title="Which grammar fits the table?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Farther from the start variable = lower in the tree = done earlier.
- The variable comes back on the left: left associative. On the right: right associative.
- In a tree, an operator under itself shows its side. An operator that occurs once shows none.
- Value: finish one level, rewrite the line, go on. Read the given table, not the one from C.
- Minus from the right: the signs take turns.
- Repair: one variable for each level, weakest at the start, back on one side only.
:::

Next: [left recursion and left factoring](lesson:grammar-repair).
