---
id: attributes
subject: cd
chapter: syntax-directed-translation
title: Attributes on a parse tree
order: 1
prerequisites: [shift-reduce]
pyq_topics: [cd/sdt]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every value is worked out twice: by the figure engine and by _checks/cd/_lib07.py."
  - "PYQs: src/gate/questions.json (cd/sdt); every key derived again in _checks/cd/ch07_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, chapter 5."
updated: "2026-12-24"
---

A shop bill has items, item totals, a subtotal, and at the bottom one number. Nobody calculates that number in one go. Each line works out its own small part, and hands the result to the line below.

After six chapters the parser can build a tree for `2 + 3 * 4`. But a tree is not an answer. Nobody has calculated anything yet. This chapter lets the tree do it, and it works just like the bill.

:::why{#why-attributes}
- **The problem:** the parser says “correct” and gives you a tree. You wanted a value, a type, or some code.
- **The obvious way:** write a separate big program that walks through finished trees and handles every shape it meets.
- **Where it hurts:** the grammar changes, and you must change that program too. Two descriptions of one language soon disagree.
- **The idea:** the tree was built by rules. So write the small calculation **beside each rule**. Wherever the rule was used in the tree, its calculation runs.
:::

:::viz{#story-billsum-viz spec="cd-story-billsum" mode="animate"}
:::

:::terms{#terms-attributes}
- **Node:** one point of the tree. A **leaf** has nothing below it, the **root** has nothing above it.
- **Children and parent:** the nodes directly below, and the node directly above.
- **Attribute:** a note stuck on a node, such as `val = 12`.
- **Semantic rule:** the calculation written beside a grammar rule. Semantic means “about the meaning”.
- **`E1`:** the second E of a rule. The number only tells the two apart.
:::

## Work out 2 + 3 * 4 on the tree

Write a small order beside each rule. Read `E.val` as “the note named val on this E”.

| Rule | Order |
|---|---|
| `E → E1 + T` | E.val = E1.val + T.val |
| `E → T` | E.val = T.val |
| `T → T1 * F` | T.val = T1.val * F.val |
| `T → F` | T.val = F.val |
| `F → num` | F.val = the number |

Now start at the bottom of the tree. Nobody can start higher, because the notes there are still empty.

1. The three numbers write their notes: 2, 3 and 4.
2. The T above `3 * 4` finds 3 and 4 below it. Its order says multiply: **12**.
3. The E above the 2 just copies: **2**.
4. The root finds 2 and 12. Its order says add: **14**.

No part of this knew the whole expression. Each node looked only at its own children.

Change the `+` order to “write the word add”, and the same tree produces code in place of a number. **The tree gives the order of work, the rules say what the work is.**

:::world{#world-attributes}
- **A spreadsheet:** a cell with `=A1+A2` is a node, the cells it uses are its children. Change one, and the values above it are worked out again.
- **Yacc and Bison:** `$$ = $1 + $3` beside a rule is exactly such an order. `$$` is the parent, `$1` and `$3` are children.
- **Folder sizes:** the size of a folder is the sum of what lies in it. Your computer adds from the inside outwards.
:::

## A grammar that computes

:::definition{#sdd-def term="Syntax-directed definition (SDD)" depth="quick"}
A grammar where each symbol may carry **attributes**, such as `E.val`, and each rule says how to work them out. A
symbol that appears twice in a rule gets a number: in `E → E1 + T`, E is the parent and E1 is the child.

A token has its value from the scanner, as in `num.val`.
:::

An attribute is **synthesized** when a node gets it from its children. It is **inherited** when a node gets it from
its parent or its brothers. This lesson uses only synthesized ones: values rise from the leaves.

A tree with all its values written in is an **annotated parse tree**.

:::machine{#fig-idea spec="cd-07-idea" depth="quick"}
:::

Exam papers call a variable a “non-terminal”. It is the same thing.

## Compute the value at the root

**Picture it:** a family tree in which each parent adds up what the children have saved. To know the grandmother's sum you must begin with the youngest.

And if a family has the strange custom of multiplying, you multiply. The rules are what is written, not what you are used to.

**Spot it:** rules such as `E.val = E1.val * T.val`, one input, and “the value at the root of the parse tree”.

Do two things in this order. First read the **grouping** from the grammar. Then do what the **rules** say, even if `+`
is told to multiply.

:::machine{#fig-root spec="cd-07-root" depth="quick"}
:::

**Rule:** the operator further from the start symbol binds tighter. `T → T1 & F` groups from the left, `T → F & T1`
from the right.

::::example{#ex-root level="medium" title="Subtract at the top, multiply from the right" depth="quick"}
```
S → S1 @ T { S.v = S1.v - T.v }      S → T { S.v = T.v }
T → F ~ T1 { T.v = F.v * T1.v }      T → F { T.v = F.v }
F → num    { F.v = num.val }
```
Find S.v for `20 @ 2 ~ 3 @ 5`.

:::step{why="~ is made in T, which is below S."}
Bracket the tighter operator first: `20 @ (2 ~ 3) @ 5`.
:::

:::step{why="S → S1 @ T repeats S on the left."}
Group @ from the left: `(20 @ (2 ~ 3)) @ 5`.
:::

:::answer
$(20 - 2 \cdot 3) - 5 = 9$.
:::
::::

:::trick{#trick-brackets title="Brackets first, tree never" depth="quick"}
Do not draw the tree. Put brackets in the input, replace each symbol by its operation, and compute.

- **Works when:** every unit rule only copies, as in `E → T { E.val = T.val }`.
- **Fails when:** a unit rule does something. With `E → T { E.val = 2 * T.val }` the input `2 + 3 + 4` gives 11, not 9.
- **Example:** `8 & 2 # 3` in the figure above becomes $(8 - 2) \cdot 3 = 18$.
:::
:::trick{#trick-chain title="A chain is count times step plus end" depth="quick"}
For `D → m D1 { D.val = 5 + D1.val }` and `D → ε { D.val = c }`, write $5k + c$ for $k$ letters m.

- **Works when:** the rule adds the same number for each letter.
- **Fails when:** it multiplies. `D.val = 2 * D1.val` over 3 letters gives $2^3 c$, not $6 + c$.
- **Example:** end value −5 and `mmm`: $5 \cdot 3 - 5 = 10$.
:::

::::example{#ex-swapped view="row" level="easy" title="A plus that multiplies" adds="the printed symbol may mean another operation" depth="quick"}
In the usual E, T, F grammar the rule for `+` **multiplies** and the rule for `*` **adds**. What is the value of `2 + 3 * 4`?

:::step{why="The grammar did not change, and it makes * in T, below E."}
Group as always: `2 + (3 * 4)`.
:::

:::step{why="The rule in braces decides the operation."}
`3 * 4` means $3 + 4 = 7$. Then `2 + 7` means $2 \cdot 7$.
:::

:::answer
**14**. The grammar gives the brackets, the rules give the arithmetic.
:::

:::machine{#mv-swapped spec="cd-07-ex-swapped" depth="quick"}
:::
::::

::::example{#ex-right view="row" level="medium" title="Minus from the right" adds="right recursion changes the value" depth="quick"}
`T → F - T1 { T.val = F.val - T1.val }`, `T → F { T.val = F.val }`, `F → num { F.val = num.val }`. Find T.val for `9 - 4 - 2`.

:::step{why="The variable T comes back at the right end of the rule."}
Group from the right: `9 - (4 - 2)`.
:::

:::answer
$9 - 2 = 7$. Ordinary arithmetic would give 3.
:::

:::machine{#mv-right spec="cd-07-ex-right" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="medium" title="Two chains, two kinds of growth" adds="an ε-rule gives the starting value" depth="quick"}
```
S → A B    { S.val = A.val * B.val }
A → a A1   { A.val = A1.val + 3 }    A → ε { A.val = 1 }
B → b B1   { B.val = 2 * B1.val }    B → ε { B.val = 1 }
```
Find S.val for `aabb`.

:::step{why="Two letters add 3 each to the end value 1."}
$A.val = 1 + 3 + 3 = 7$
:::

:::step{why="Two letters double the end value 1 twice."}
$B.val = 1 \cdot 2 \cdot 2 = 4$
:::

:::answer
$7 \cdot 4 = 28$. The ε at the end of a chain is a node too, and its value counts.
:::

:::machine{#mv-chain spec="cd-07-ex-chain" depth="quick"}
:::
::::

::::example{#ex-unit view="row" level="gate" title="A unit rule that is no copy" adds="how often a unit rule is used" depth="quick"}
`E → E1 + T { E.val = E1.val + T.val }`, `E → T { E.val = 2 * T.val }`, `T → num { T.val = num.val }`. Find E.val for `2 + 3 + 4`.

:::step{why="The left-recursive list has one last E, and only that one uses E → T."}
`E → T` is used once, for the first number: $2 \cdot 2 = 4$.
:::

:::step{why="The other numbers come in as T."}
$4 + 3 + 4 = 11$
:::

:::answer
**11**. Doubling every number would give 18, doubling none 9.
:::

:::machine{#mv-unit spec="cd-07-ex-unit" depth="quick"}
:::
::::

::::example{#ex-find-x view="row" level="gate" title="The root is known, a leaf is not" adds="the question asked backwards" depth="quick"}
In the figure's grammar `#` multiplies, `&` subtracts and `&` binds tighter. The root of `x & 3 # 7 & 2` holds 20. What is x?

:::step{why="& is lower in the grammar."}
Bracket: `(x & 3) # (7 & 2)`.
:::

:::step{why="Now it is an equation."}
$(x - 3) \cdot 5 = 20$
:::

:::answer
$x = 7$.
:::
::::

:::pyq{id="cse-2024-1-cs-27" view="row" title="The value of MMLK" tests="trick-chain,fig-root" depth="quick"}
:::
:::pyq{id="cse-2022-cs-55" view="row" title="Two operators, six numbers" tests="fig-root,trick-brackets" depth="quick"}
:::
:::pyq{id="cse-2004-cs-45" view="row" title="The value at the root" tests="fig-root,trick-brackets" depth="quick"}
:::
:::pyq{id="cse-2000-b-19-a" view="row" title="A tree with an odd minus" tests="ex-right,trick-brackets" depth="quick"}
:::
:::practice{id="nx-cd-07-01-q01" view="row" title="Three operators, one value" depth="quick"}
:::
:::practice{id="nx-cd-07-01-q02" view="row" title="Letters worth points" depth="quick"}
:::
:::practice{id="nx-cd-07-01-q03" view="row" title="Which inputs give 12?" depth="quick"}
:::

## Numbers bit by bit

**Picture it:** somebody reads a number to you digit by digit: “four… two… seven”. You think 4, then 42, then 427. At each new digit you multiply by ten and add. With bits you multiply by two.

**Spot it:** a grammar for binary numbers, a point or `#` in the middle, and `val`, often with `len`.

A list that grows at its end reads a number as you do: each new bit doubles what stood before. After the point the
same integer is made, then divided. For that the tree must know **how many** bits there were.

:::machine{#fig-bits spec="cd-07-bits" depth="quick"}
:::

**Rule:** fraction part $= \dfrac{val}{2^{len}}$. So `.011` is $3 / 2^3 = 0.375$.

::::example{#ex-front-bit level="medium" title="The new bit comes in front" depth="quick"}
The grammar is `L → B L1` and `L → B`: the list grows at its **front**. Write rules so that `L.val` is the usual binary value.

:::step{why="In 110 the first bit is worth 4 because two bits follow it."}
The bit B is worth $2^{len}$, where len is the length of L1.
:::

:::step{why="Both attributes come from the children."}
`L.val = B.val * 2 ^ L1.len + L1.val` and `L.len = L1.len + 1`.
:::

:::step{why="A list of one bit has no bits after it."}
`L → B`: `L.val = B.val` and `L.len = 1`.
:::

:::answer
Check with `110`: $1 \cdot 4 + (1 \cdot 2 + 0) = 6$.
:::
::::

:::trick{#trick-read-number title="Recognise the number, skip the tree" depth="quick"}
Check two rules: `2 * I1.val + B.val` before the point, halving or $2^{len}$ after it. Then just read the binary number.

- **Works when:** the list before the point grows at its end and the one after it is divided once per bit.
- **Fails when:** the recursion is on the other side: `I → B I1 { I.val = B.val + 2 * I1.val }` reads `110` backwards, as 3.
- **Example:** `101#01` is $5 + \frac14 = 5.25$.
:::

::::example{#ex-base3 view="row" level="easy" title="Three digits instead of two" adds="another base changes only the factor" depth="quick"}
`N → N1 D { N.val = 3 * N1.val + D.val }`, `N → D { N.val = D.val }`, and D is a digit 0, 1 or 2. Find N.val for `120`.

:::step{why="The first digit starts the list."}
$1$
:::

:::step{why="Each further digit multiplies by 3 and adds."}
$3 \cdot 1 + 2 = 5$, then $3 \cdot 5 + 0 = 15$
:::

:::answer
**15**, the number 120 in base 3.
:::

:::machine{#mv-base3 spec="cd-07-ex-base3" depth="quick"}
:::
::::

::::example{#ex-halves view="row" level="medium" title="Halving without a length" adds="right recursion can do the division on the way" depth="quick"}
`F → B F1 { F.val = (B.val + F1.val) / 2 }`, `F → B { F.val = B.val / 2 }`. Find F.val for `101`.

:::step{why="The innermost F is the last bit."}
Last bit: $1 / 2 = 0.5$
:::

:::step{why="Every F above halves once more."}
$(0 + 0.5)/2 = 0.25$, then $(1 + 0.25)/2 = 0.625$
:::

:::answer
**0.625**, which is .101 in binary. No `len` is needed, because the bit nearest the point is halved last.
:::

:::machine{#mv-halves spec="cd-07-ex-halves" depth="quick"}
:::
::::

::::example{#ex-zeros view="row" level="gate" title="Does a last zero matter?" adds="val and len change, the quotient does not" depth="quick"}
A scheme computes `val` and `len` of the bits after the point and divides by $2^{len}$. Compare `0.1` and `0.10`.

:::step{why="One bit against two bits."}
`0.1`: val 1, len 1. `0.10`: val 2, len 2.
:::

:::step{why="A zero at the end doubles val and doubles the divisor."}
$1/2 = 2/4$
:::

:::answer
Both give **0.5**. Without `len` they would look different, 1 and 2. A zero **before** the 1 does matter: `0.01` is 0.25.
:::

:::machine{#mv-zeros spec="cd-07-ex-zeros" depth="quick"}
:::
::::

::::example{#ex-mirror view="row" level="gate" title="Which number is this?" adds="recursion on the wrong side reads backwards" depth="quick"}
`I → B I1 { I.val = B.val + 2 * I1.val }`, `I → B { I.val = B.val }`. What does it compute for `110`?

:::step{why="The first bit is added without any doubling."}
The first bit is worth 1, the second 2, the third 4.
:::

:::step{why="This is the value of the string from its end to its start."}
$1 + 2 \cdot (1 + 2 \cdot 0) = 3$
:::

:::answer
**3**, the value of `011`, the input reversed.
:::

:::machine{#mv-mirror spec="cd-07-ex-mirror" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-50" view="row" title="The value of 10#011" tests="fig-bits,ex-halves,trick-read-number" depth="quick"}
:::
:::pyq{id="cse-1999-b-57" view="row" title="Write the rules, S-attributed" tests="fig-bits" depth="quick"}
:::
:::pyq{id="cse-1998-b-75" view="row" title="Only synthesized attributes" tests="fig-bits" depth="quick"}
:::
:::practice{id="nx-cd-07-01-q04" view="row" title="A number with a point in base 4" depth="quick"}
:::
:::practice{id="nx-cd-07-01-q05" view="row" title="Bits after the point, with a weight" depth="quick"}
:::

## Write your own attribute

**Picture it:** you want to know how many people live in a tall building. You ask each floor, each floor asks each flat.

Everyone adds what they were told and what they know themselves. To design an attribute is to decide what everyone passes on.

**Spot it:** “modify the rules, without changing the grammar, to find the number of …”.

For each rule ask: what do my children already know, and what do **I** add?

:::machine{#build-count spec="cd-07-choose" depth="quick"}
:::

**Rule:** to count, add up the children, then add what this rule itself brings: 1 or 0.

Now try your own rules on any input:

:::machine{#fig-own spec="cd-07-own" depth="quick"}
:::

::::example{#ex-height level="medium" title="The height of the tree" depth="quick"}
Add an attribute `h` to `E → E1 + T`, `E → T`, `T → num`: the number of edges on the longest path from the node down to a token.

:::step{why="num is one edge below T."}
`T → num { T.h = 1 }`
:::

:::step{why="A path through a unit rule gets one edge longer."}
`E → T { E.h = T.h + 1 }`
:::

:::step{why="Only the longer of the two paths counts."}
`E → E1 + T { E.h = max(E1.h, T.h) + 1 }`
:::

:::answer
For `1 + 2 + 3`: the first E has 2, then 3, then **4**.
:::
::::

:::trick{#trick-count-uses title="Count reductions from the lists" depth="quick"}
Each use of a rule is one reduction. A level such as `E → E1 + T`, `E → T` uses one rule **per item** of its list.

- **Works when:** there are no brackets, so each level is a set of plain lists.
- **Fails when:** the grammar has `F → ( E )`. It starts new lists inside: `(a)` in the E, T, F grammar takes 6 reductions, not 3.
- **Example:** `a + b * c`: 2 items for E, 1 + 2 for T, 3 for F, so 8 reductions.
:::

::::example{#ex-plus view="row" level="easy" title="How many plus signs?" adds="count only at the rule that writes the sign" depth="quick"}
Give rules for `E → E1 + T`, `E → T`, `T → id` so that `E.n` is the number of plus signs.

:::step{why="No other rule writes a plus."}
`E → E1 + T { E.n = E1.n + 1 }`
:::

:::step{why="A single T holds none."}
`E → T { E.n = 0 }`
:::

:::answer
`a + b + c` gives 2. T needs no attribute at all.
:::

:::machine{#mv-plus spec="cd-07-ex-plus" depth="quick"}
:::
::::

::::example{#ex-odd view="row" level="medium" title="Is the number of 1s odd?" adds="an attribute can be true or false" depth="quick"}
`S → S1 0`, `S → S1 1`, `S → ε`. Let `S.odd` be true when the string has an odd number of 1s.

:::step{why="The empty string has zero 1s."}
`S → ε { S.odd = false }`
:::

:::step{why="A 0 changes nothing, a 1 turns the answer round."}
`S → S1 0 { S.odd = S1.odd }` and `S → S1 1 { S.odd = not S1.odd }`
:::

:::answer
`1011` gives true. The attribute does the work of a two-state DFA.
:::

:::machine{#mv-odd spec="cd-07-ex-odd" depth="quick"}
:::
::::

::::example{#ex-longest view="row" level="gate" title="The longest run of 1s" adds="a second attribute that only helps the first" depth="quick"}
Same grammar. Find `S.best`, the length of the longest block of 1s. Is one attribute enough?

:::step{why="From best alone nobody knows whether the next 1 makes that block longer."}
No. Add `S.run`, the number of 1s at the very end.
:::

:::step{why="A 0 ends the block and keeps the record."}
After 0: `run = 0`, `best` stays.
:::

:::step{why="A 1 makes the last block longer, and it may be a new record."}
After 1: `run = S1.run + 1`, `best = max(S1.best, run)`.
:::

:::answer
Two attributes. `11011` gives best 2.
:::

:::machine{#mv-longest spec="cd-07-ex-longest" depth="quick"}
:::
::::

::::example{#ex-uses view="row" level="gate" title="Reductions for a + b * c" adds="reductions are the inner nodes of the tree" depth="quick"}
Grammar: `E → E + T`, `E → T`, `T → T * F`, `T → F`, `F → id`. How many reductions does a bottom-up parser make for `a + b * c`?

:::step{why="One F → id for each name."}
F: 3
:::

:::step{why="The lists of T are a, and b * c."}
T: $1 + 2 = 3$
:::

:::step{why="The list of E has two items."}
E: 2
:::

:::answer
$3 + 3 + 2 = 8$, one for each inner node of the parse tree.
:::

:::machine{#mv-uses spec="cd-07-ex-uses" depth="quick"}
:::
::::

:::pyq{id="cse-2000-b-19-b" view="row" title="Count the reductions with an attribute" tests="build-count,trick-count-uses" depth="quick"}
:::
:::practice{id="nx-cd-07-01-q06" view="row" title="What does this attribute count?" depth="quick"}
:::
:::practice{id="nx-cd-07-01-q07" view="row" title="Reductions for a longer input" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- Grammar first, rules second: the grammar gives the brackets, the braces give the operation.
- Further from the start symbol binds tighter. Left recursion groups from the left, right recursion from the right.
- A chain that adds: letters times step, plus the value at ε.
- Binary list growing at its end: `2 * val + bit`. After the point: $val / 2^{len}$.
- A synthesized attribute comes from the children, an inherited one from the parent or the brothers.
- To count, add the children and what the rule itself brings. Reductions = inner nodes of the tree.
:::

Next: [actions that print](lesson:translation-order).
