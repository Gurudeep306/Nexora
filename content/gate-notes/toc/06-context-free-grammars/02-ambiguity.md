---
id: ambiguity
subject: toc
chapter: context-free-grammars
title: Parse trees and ambiguity
order: 2
prerequisites: [grammars]
pyq_topics: [toc/cfg]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every tree count and every shortest string is worked out by _checks/toc/ch06_lessons.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg); every key derived again in _checks/toc/ch06_pyq.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 2; Hopcroft, Motwani and Ullman, chapter 5."
updated: "2026-12-22"
---

What is $8 - 4 - 2$? You say 2. Somebody else first takes 2 from 4 and gets $8 - 2 = 6$. Both read the same signs. They grouped them in another way. A computer that charges your account must not leave this open.

:::why{#why-ambiguity}
- **The problem:** a program does not only have to be correct. It has to **mean** one thing. The meaning comes from how the parts are grouped.
- **The obvious way:** write a short grammar that makes all correct formulas, such as `E → E-E |⁠ number`.
- **Where it hurts:** it makes the right strings, but some of them in two ways. Two groupings, two results, and the grammar does not say which one counts.
- **The idea:** draw how a string was built, as a **tree**. If a string has two trees, the grammar is to blame. Often you can write another grammar for the same strings that allows only one tree.
:::

:::viz{#story-minus-viz spec="toc-06-story-minus" mode="animate"}
:::

:::terms{#terms-ambiguity}
- **Parse tree:** a drawing of a derivation. On top stands S. Under each variable stand the symbols that replaced it.
- **Leaf:** the lowest signs. Read from left to right, they are the string.
- **Precedence:** which operator is done first. In $2 + 3 \cdot 4$ it is the multiplication.
- **Associativity:** how equal operators are grouped. Minus groups from the left: $(8-4)-2$.
- **Ambiguous:** with two meanings.
:::

:::world{#world-ambiguity}
- **Compilers:** they turn a program into such a tree and calculate from the bottom up. Another tree gives another program.
- **“if a then if b then x else y”:** to which `if` does the `else` belong? Languages such as C and Java settle it with an extra rule: to the nearest one.
- **Everyday language:** “old men and women” may mean old men and old women, or old men and all women.
:::

## Two derivations are not yet two trees

**Picture it:** you dress a child with a jumper and socks. Jumper first or socks first, at the end the child wears the same. The order of the work is not the result. A tree shows only the result.

A **parse tree** records which rule replaced which variable. It does not record the order.

:::machine{#fig-orders spec="toc-06-two-orders" depth="quick"}
:::

To compare fairly, fix the order: always replace the first variable. That is a **leftmost**
derivation, and each parse tree has exactly one.

:::definition{#amb-def term="Ambiguous grammar" depth="quick"}
A grammar is **ambiguous** when some string has two different parse trees. The same thing in other
words: two different leftmost derivations, or two different rightmost ones.
:::

:::trap{#trap-orders title="Leftmost against rightmost proves nothing" depth="quick"}
A leftmost and a rightmost derivation of one string almost always look different. They can still
draw the same tree. Compare leftmost with leftmost.
:::

::::example{#ex-two-ways view="row" level="easy" title="Two derivations, one tree" adds="the smallest case with two orders" depth="quick"}
`S → AB`, `A → a`, `B → b`. How many derivations and how many trees has `ab`?

:::step{why="After S ⇒ AB either variable can go first."}
There are 2 derivations: over `aB` or over `Ab`.
:::

:::step{why="Both derivations replace the same variables by the same rules."}
There is 1 tree.
:::

:::answer
2 derivations, 1 parse tree, 1 leftmost derivation. **Not** ambiguous.
:::

:::machine{#mv-two-ways spec="toc-06-ex-two-ways" depth="quick"}
:::
::::

::::example{#ex-interleave view="row" level="medium" title="Count all the orders" adds="counting the orders with a binomial" depth="quick"}
`S → AB`, `A → aA |⁠ a`, `B → bB |⁠ b`. How many derivations has `aabb`, in any order?

:::step{why="S has only one rule."}
The first step is `S ⇒ AB`.
:::

:::step{why="aa and bb each take one long rule and one short rule."}
A needs 2 steps and B needs 2 steps.
:::

:::step{why="The steps of A and B can be mixed in any way, but each keeps its own order."}
Choose 2 of the 4 places for A: $\binom{4}{2} = 6$.
:::

:::answer
6 derivations, but only **1** parse tree. Counting derivations says nothing about ambiguity.
:::

:::machine{#mv-interleave spec="toc-06-ex-interleave" depth="quick"}
:::
::::

::::example{#ex-definition view="row" level="gate" title="Which statement proves ambiguity?" adds="which pair of derivations is a proof" depth="quick"}
For some string $w$: (1) two derivations, (2) two leftmost derivations, (3) one leftmost and one different rightmost derivation. Which one proves that the grammar is ambiguous?

:::step{why="Two derivations can be two orders of one tree."}
(1) proves nothing.
:::

:::step{why="Each tree has exactly one leftmost derivation, so two of them mean two trees."}
(2) is a proof.
:::

:::step{why="One tree with two variables side by side already has different ones."}
(3) proves nothing.
:::

:::answer
Only **(2)**. Two rightmost derivations would prove it too.
:::

:::machine{#mv-definition spec="toc-06-ex-definition" depth="quick"}
:::
::::

## How many parse trees?

**Picture it:** a chocolate bar in a row of pieces. Where do you break first? Then you break both parts again, each in its own ways. The last operator to be calculated is the first break.

**Spot it:** a grammar such as `E → E+E |⁠ id`, one long string, “how many parse trees?”

Ask which operator stands at the **top** of the tree. It cuts the string in two. Multiply the
trees of the two sides, and add over all possible tops.

:::machine{#fig-count spec="toc-06-count-trees" depth="quick"}
:::

**By hand for three operators,** as in `i+i+i+i`:

- Top is the first `+`: the left side has 0 operators, 1 tree. The right side has 2, and so 2 trees. $1 \cdot 2 = 2$.
- Top is the second: 1 on each side. $1 \cdot 1 = 1$.
- Top is the third: as in the first case, $2 \cdot 1 = 2$. Together 5.

**Rule:** with $n$ operators and no brackets the counts are $1, 2, 5, 14, 42$ for
$n = 1, 2, 3, 4, 5$. These are the Catalan numbers.

::::example{#ex-count level="medium" title="No operator to see" depth="quick"}
`S → SS |⁠ a`. How many parse trees has `aaaa`?

:::step{why="Each use of S → SS is one join, like an operator."}
Four a's need 3 joins.
:::

:::step{why="Top cut after 1, 2 or 3 symbols."}
$1 \cdot 2 + 1 \cdot 1 + 2 \cdot 1 = 5$
:::

:::answer
**5** parse trees.
:::
::::

:::trick{#brackets title="Brackets leave no choice" depth="quick"}
Treat each bracket that a rule writes as **one operand**. Count only the operators in the same chain and read off 1, 2, 5, 14.

- **Works when:** the brackets are part of the rule, as in `E → (E*E)`, and their insides have one tree.
- **Fails when:** a bracket has a choice inside it. Then multiply: `(id+id+id*id)+id+id` has 2 · 2 = 4 trees.
- **Example:** `id+(id*id)+id` has two operators in the chain, so 2 trees.
:::

::::example{#ex-left-right view="row" level="easy" title="A free choice at every step" adds="powers of 2 instead of the 1, 2, 5, 14 pattern" depth="quick"}
`S → aS |⁠ Sa |⁠ a`. How many parse trees has `aaaa`?

:::step{why="It writes one a, at the left or at the right."}
Each step but the last has 2 choices.
:::

:::step{why="The last a comes from S → a."}
Four a's need 3 steps with a choice.
:::

:::answer
$2 \cdot 2 \cdot 2 = 8$ trees. In general $2^{n-1}$ for $n$ a's.
:::

:::machine{#mv-left-right spec="toc-06-ex-left-right" depth="quick"}
:::
::::

::::example{#ex-two-rules view="row" level="medium" title="The same piece from two rules" adds="two trees without any repeated variable" depth="quick"}
`S → AB |⁠ aaB`, `A → a |⁠ Aa`, `B → b`. How many parse trees has `aab`?

:::step{why="A makes aa in one way only."}
`S → AB` gives 1 tree.
:::

:::step{why="The two a's are written at once."}
`S → aaB` gives 1 tree.
:::

:::answer
2 trees, so the grammar is ambiguous. No variable is repeated in a rule here: look for **two ways to the same piece**.
:::

:::machine{#mv-two-rules spec="toc-06-ex-two-rules" depth="quick"}
:::
::::

::::example{#ex-one-loose view="row" level="gate" title="Only one level is loose" adds="a strict level next to a loose one" depth="quick"}
`E → E+E |⁠ T`, `T → T*i |⁠ i`. How many parse trees has `i+i*i+i+i`?

:::step{why="T comes back only on the left, so the product has no choice."}
`i*i` has 1 tree.
:::

:::step{why="E stands on both sides of +, so every + can be the top one."}
4 blocks with 3 plus signs have 5 trees.
:::

:::answer
$5 \cdot 1 = 5$ trees. Count each level alone, then multiply.
:::

:::machine{#mv-one-loose spec="toc-06-ex-one-loose" depth="quick"}
:::
::::

::::example{#ex-nested-choice view="row" level="gate" title="Choices inside and outside" adds="rows inside rows" depth="quick"}
`S → SS |⁠ (S) |⁠ ()`. How many parse trees has `(()()())()()`?

:::step{why="The parts are (()()()), () and (). Three in a row can be grouped from the left or from the right."}
Outside: 3 parts, so 2 ways.
:::

:::step{why="It holds ()()(). This choice does not depend on the outer one."}
Inside the first part: 3 parts, so 2 ways.
:::

:::answer
$2 \cdot 2 = 4$ trees.
:::

:::machine{#mv-nested-choice spec="toc-06-ex-nested-choice" depth="quick"}
:::
::::

:::pyq{id="it-2008-it-79" view="row" title="Steps and trees of one string" tests="amb-def" depth="quick"}
:::
:::pyq{id="cse-2007-cs-79" view="row" title="Trees for aabbab" tests="amb-def,fig-count" depth="quick"}
:::
:::pyq{id="cse-2002-b-70-a" view="row" title="All the trees of i + j * k" tests="fig-count" depth="quick"}
:::
:::pyq{id="cse-2001-b-66-b" view="row" title="All the trees of abab" tests="fig-count,amb-def" depth="quick"}
:::
:::pyq{id="it-2005-cs-83-1" view="row" title="Which string has a second tree?" tests="brackets,fig-count" depth="quick"}
:::
:::pyq{id="it-2005-cs-83-2" view="row" title="How many trees has it?" tests="fig-count" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q01" view="row" title="Two kinds of operator" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q02" view="row" title="One bracket in front" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q09" view="row" title="Count the derivations, not the trees" depth="quick"}
:::

## The smallest string with two trees

**Picture it:** two roads leave a village and meet again. To show that there are two ways, you walk to the first place where they meet. You need not go on to the city.

**Spot it:** “find the shortest string with two parse trees”.

Look for one piece that two different choices can make. Then finish everything around it as cheaply
as possible.

:::machine{#fig-else spec="toc-06-whose-else" depth="quick"}
:::

This is the dangling else of every programming language. The rule “an else belongs to the nearest
free if” chooses one tree.

::::example{#ex-smallest level="medium" title="Left first or right first" depth="quick"}
`S → aS |⁠ Sb |⁠ c`. Find the shortest string with two parse trees.

:::step{why="Length 1 is only c. Length 2 is ac or cb, each made by one rule."}
No string of length 1 or 2 has a choice.
:::

:::step{why="An a on the left and a b on the right can come in either order."}
`acb`: use `aS` and then `Sb`, or `Sb` and then `aS`.
:::

:::answer
`acb`. The two top nodes use different rules, so the trees differ.
:::
::::

:::trick{#trick-meet title="Where can two choices meet?" depth="quick"}
Take two right sides of one variable. Write what each forces at the ends. The shortest string that fits **both** is the answer.

- **Works when:** the two trees differ at the top.
- **Fails when:** both use the same rule there. In `S → SS |⁠ a` the choices never meet, but `aaa` has two trees.
- **Example:** `S → aS |⁠ Sba |⁠ c`: a in front, or `ba` at the end. They meet in `acba`.
:::

::::example{#ex-empty-meets view="row" level="easy" title="Nothing, in two ways" adds="ε as the shortest witness" depth="quick"}
`S → A |⁠ B`, `A → aA |⁠ ε`, `B → bB |⁠ ε`. What is the shortest string with two trees?

:::step{why="S only chooses between them, so a common string has two trees."}
Look for a string that both A and B make.
:::

:::step{why="A makes only a's and B only b's. Zero a's and zero b's are the same string."}
Take zero symbols: ε.
:::

:::answer
**ε**: over A or over B. Always test the empty string first.
:::

:::machine{#mv-empty-meets spec="toc-06-ex-empty-meets" depth="quick"}
:::
::::

::::example{#ex-one-or-two view="row" level="medium" title="One step of two, or two of one" adds="one rule doing the work of another used twice" depth="quick"}
`S → aS |⁠ aaS |⁠ b`. What is the shortest string with two trees?

:::step{why="Both ways leave the same S."}
Write two a's: `aaS` once, or `aS` twice.
:::

:::step{why="It is the shortest way to end."}
Finish with `S → b`.
:::

:::answer
`aab`. With $n$ a's the number of trees is the number of ways to write $n$ with 1's and 2's: 1, 2, 3, 5, 8.
:::

:::machine{#mv-one-or-two spec="toc-06-ex-one-or-two" depth="quick"}
:::
::::

::::example{#ex-pair-meets view="row" level="gate" title="Two languages meet later" adds="an overlap that starts later than the shortest strings" depth="quick"}
`S → A |⁠ B`, `A → aAb |⁠ ab`, `B → aB |⁠ aC`, `C → bbC |⁠ bb`. What is the shortest string with two trees?

:::step{why="Equal numbers of a's and b's."}
List what A makes: `ab`, `aabb`, `aaabbb`, …
:::

:::step{why="At least one a, then an even number of b's, at least two."}
List what B makes: `abb`, `aabb`, `aaabb`, …
:::

:::step{why="S chooses between A and B, so a common string has two trees."}
Take the first string in both lists: `aabb`.
:::

:::answer
`aabb`. An overlap can start **after** the shortest strings, so test more than one.
:::

:::machine{#mv-pair-meets spec="toc-06-ex-pair-meets" depth="quick"}
:::
::::

:::pyq{id="cse-1996-a-35" view="row" title="Why is if-then-else ambiguous?" tests="fig-else" depth="quick"}
:::
:::pyq{id="cse-1997-a-55-b" view="row" title="Two ways to make the same pairs" tests="ex-smallest" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q03" view="row" title="One a or two at a time" depth="quick"}
:::

## Is it ambiguous, and what does that say?

**Picture it:** a town may have a bad map. That says nothing bad about the town. The grammar is the map, the language is the town.

**Spot it:** several statements together: ambiguous, regular, accepted by a DPDA.

Three signs settle most grammars: a rule with the same variable at both ends (`S → SS`,
`E → E+E`), recursion on the left **and** on the right, or a variable that can turn back into itself.

:::machine{#fig-blocks spec="toc-06-blocks" depth="quick"}
:::

**Rule:** ambiguity belongs to the **grammar**. Regular, deterministic and context-free belong to the
**language**. Judge them separately.

::::example{#ex-both level="gate" title="Ambiguous, and still regular" depth="quick"}
`S → aS |⁠ Sa |⁠ a`. Is the grammar ambiguous? Is its language regular?

:::step{why="Recursion on both sides: look at a short string."}
`aa` comes from `aS` and from `Sa`. Two trees.
:::

:::step{why="The language is about the strings, not about the grammar that makes them."}
One or more a's: $a^+$.
:::

:::answer
Ambiguous grammar, regular language. `S → aS |⁠ a` makes the same language with one tree each.
:::
::::

:::trick{#trick-first title="Different first symbols: one tree" depth="quick"}
If every right side starts with its **own terminal**, the string itself names the rule. So there is only one tree.

- **Works when:** every right side starts with a terminal, different for each rule of the variable.
- **Fails when:** there is also an ε-rule. `S → aSbS |⁠ bS |⁠ ε` starts with a and b, and `abb` still has two trees.
- **Example:** `S → aSS |⁠ b`: a or b decides each step, so it is unambiguous.
:::
:::trick{#trick-both-ends title="The same variable at both ends" depth="quick"}
A rule that starts **and** ends with its own variable gives two trees. No search is needed.

- **Works when:** that variable can finish and can be reached.
- **Fails when:** it cannot finish. In `S → a |⁠ A`, `A → AA` the variable A never ends, and `a` has one tree.
- **Example:** `S → SbS |⁠ a`: `ababa` can be cut at either b.
:::

:::machine{#try-one-tree spec="toc-06-try-one-tree" depth="quick"}
:::
::::example{#ex-forced view="row" level="easy" title="No choice, no ambiguity" adds="how to argue that a grammar is not ambiguous" depth="quick"}
Is `S → aSb |⁠ ab` ambiguous?

:::step{why="Two trees need a step where both could lead to the same string."}
Compare the two rules at each step.
:::

:::step{why="Each use adds one pair, and the last rule adds one. The length leaves no choice."}
$a^n b^n$ needs the first rule exactly $n - 1$ times.
:::

:::answer
**No.** Every string has one tree.
:::

:::machine{#mv-forced spec="toc-06-ex-forced" depth="quick"}
:::
::::

::::example{#ex-repair-order view="row" level="medium" title="Fix the order, fix the grammar" adds="repairing by fixing one order" depth="quick"}
`S → aS |⁠ aSb |⁠ ε` is ambiguous. Repair it without changing the language.

:::step{why="That gives two trees."}
See what is free: in `aab` the lone a can come before or after the pair.
:::

:::step{why="After T no lone a can be written."}
Fix one order, lone a's first: `S → aS |⁠ T`
:::

:::step{why="Now every string tells how often each rule is used."}
Then pairs only: `T → aTb |⁠ ε`
:::

:::answer
`S → aS |⁠ T`, `T → aTb |⁠ ε`. The language $\{a^i b^j \mid i \ge j\}$ stays the same.
:::

:::machine{#mv-repair-order spec="toc-06-ex-repair-order" depth="quick"}
:::
::::

::::example{#ex-nfa view="row" level="gate" title="Right-linear and ambiguous" adds="the link between ambiguity and accepting paths of an NFA" depth="quick"}
`S → aS |⁠ bS |⁠ aA`, `A → aA |⁠ bA |⁠ ε`. Is it ambiguous? Is the language regular?

:::step{why="Every rule writes one symbol and has its variable at the right end."}
The language is regular: strings with at least one a.
:::

:::step{why="S may leave at the first a or at the second."}
`aa` has two trees.
:::

:::answer
Ambiguous **and** regular. It is an NFA with two accepting paths. The grammar of a DFA is never ambiguous.
:::

:::machine{#mv-nfa spec="toc-06-ex-nfa" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-15" view="row" title="Two trees, or only one?" tests="trick-first,amb-def" depth="quick"}
:::
:::pyq{id="cse-2026-2-cs-19" view="row" title="Which of the four is ambiguous?" tests="trick-first,trick-both-ends" depth="quick"}
:::
:::pyq{id="cse-2006-cs-32" view="row" title="S → SS | ab | ba | ε" tests="ex-both,fig-blocks" depth="quick"}
:::
:::pyq{id="cse-2003-cs-51" view="row" title="S → aSb | SS | ε" tests="fig-blocks" depth="quick"}
:::
:::pyq{id="cse-1999-a-40" view="row" title="Recursive on the left and on the right" tests="trick-both-ends" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q04" view="row" title="What proves ambiguity?" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q05" view="row" title="Which grammar gives one tree?" depth="quick"}
:::

## Which operator is done first?

**Picture it:** an office with floors. A letter for the ground floor passes the upper floors first. What is written on the lowest floor is glued together first, because the tree is calculated from below.

**Spot it:** “precedence”, “left associative”, or “make the grammar unambiguous”.

`E → E+E |⁠ E*E |⁠ id` leaves two choices open. Give each operator **its own variable**, and let each
rule repeat on **one side** only. Then one tree is left.

**On values, `2+3*4`:** with `E → E+T |⁠ T` and `T → T*F |⁠ F`, the `*` can only stand under a T. So `3*4` is a piece of its own under the plus. The result is $2 + 12 = 14$, and the grouping $(2+3) \cdot 4 = 20$ has no tree.

:::machine{#fig-operators spec="toc-06-operators" depth="quick"}
:::

**Rule:** the farther from the start variable an operator is written, the earlier it is done. A rule
that repeats on the left groups from the left.

::::example{#ex-operators level="gate" title="One value from one grammar" depth="quick"}
`E → T+E |⁠ T`, `T → T-F |⁠ F`, and F is a digit. What is `7-2+6-3-1`?

:::step{why="T is one level deeper than E, so − is done before +."}
Two parts: `7-2` and `6-3-1`.
:::

:::step{why="T → T-F repeats on the left."}
`6-3-1` is (6 − 3) − 1 = 2, and `7-2` is 5.
:::

:::answer
5 + 2 = **7**.
:::
::::

:::trick{#trick-brackets-in title="Bracket level by level" depth="quick"}
Draw no tree. Put brackets around the strongest operator first, and treat each bracket as **one number**. Then go to the next level.

- **Works when:** every operator has its own level.
- **Fails when:** two operators share a level. In `8-3+2`, bracketing + first gives 3. Both group together from the left: 7.
- **Example:** * before −, and − from the right: `9-4-2*1` is 9 − (4 − (2)) = 7.
:::
::::example{#ex-right view="row" level="easy" title="From the right" adds="one operator, read from the right" depth="quick"}
`E → d-E |⁠ d`. What is the value of `9-5-2`?

:::step{why="E comes back on the right, so the right part is one unit."}
First $5 - 2 = 3$.
:::

:::step{why="The first − is at the top of the tree."}
Then $9 - 3 = 6$.
:::

:::answer
**6**. School order gives 2.
:::

:::machine{#mv-right spec="toc-06-ex-right" depth="quick"}
:::
::::

::::example{#ex-swapped view="row" level="medium" title="+ before *" adds="+ deeper than *" depth="quick"}
`E → E*T |⁠ T`, `T → T+F |⁠ F`, `F → d`. What is the value of `2*3+4*2`?

:::step{why="+ is written by T, deeper than E."}
First $3 + 4 = 7$.
:::

:::step{why="* is written by E, which comes back on the left."}
Then $2 \cdot 7 = 14$ and $14 \cdot 2 = 28$.
:::

:::answer
**28**. School order gives 14.
:::

:::machine{#mv-swapped spec="toc-06-ex-swapped" depth="quick"}
:::
::::

::::example{#ex-same-level view="row" level="medium" title="Two operators in one level" adds="two operators on one level" depth="quick"}
`E → E-T |⁠ E+T |⁠ T`, `T → T*F |⁠ F`, `F → d`. What is the value of `9-4+2*3`?

:::step{why="* is deepest."}
First $2 \cdot 3 = 6$.
:::

:::step{why="+ and − are both written by E, so they are done together from the left."}
Then $9 - 4 = 5$, and $5 + 6 = 11$.
:::

:::answer
**11**. If + were done before − it would be $9 - 10 = -1$.
:::

:::machine{#mv-same-level spec="toc-06-ex-same-level" depth="quick"}
:::
::::

::::example{#ex-mixed-sides view="row" level="gate" title="Each level has its own side" adds="three levels with different directions" depth="quick"}
`E → T-E |⁠ T`, `T → T*F |⁠ F`, `F → P+F |⁠ P`, `P → d`. What is the value of `9-2*1+2-1`?

:::step{why="+ is deepest."}
First $1 + 2 = 3$.
:::

:::step{why="* is one level higher."}
Then $2 \cdot 3 = 6$.
:::

:::step{why="− is weakest, and E comes back on the right, so the last − is done first."}
Then $6 - 1 = 5$, and last $9 - 5 = 4$.
:::

:::answer
**4**. Read each level alone: how deep it is, and on which side its variable returns.
:::

:::machine{#mv-mixed-sides spec="toc-06-ex-mixed-sides" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-23" view="row" title="A value from a table of four operators" tests="trick-brackets-in" depth="quick"}
:::
:::pyq{id="cse-2018-cs-38" view="row" title="Read the rules from a tree" tests="ex-operators" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-45" view="row" title="A value from a table of three operators" tests="trick-brackets-in" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-17" view="row" title="Left or right associative?" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-2011-cs-27" view="row" title="Which tree is right?" tests="trick-brackets-in" depth="quick"}
:::
:::pyq{id="it-2007-cs-9" view="row" title="A grammar and its repaired version" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-2002-b-70-b" view="row" title="No levels: what is the precedence?" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-2002-b-70-c" view="row" title="Repair the expression grammar" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-21" view="row" title="One operator behind its operand" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-1997-a-6" view="row" title="Two operators, two sides" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-1991-b-10-a" view="row" title="Minus and divide" tests="fig-operators" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q07" view="row" title="What is the value?" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q08" view="row" title="Which grammar repairs it?" depth="quick"}
:::

## When no grammar can help

**Picture it:** two clubs, and one person who is a member of both. Whoever sorts people by club finds this person twice. For most pairs of clubs you can make three lists instead. For a few languages nobody can.

**Spot it:** “is the **language** inherently ambiguous?”

Usually a better grammar removes the second tree. A few languages have no such grammar.

:::definition{#inherent term="Inherently ambiguous language" depth="quick"}
A context-free language for which **every** grammar is ambiguous.
:::

:::machine{#fig-overlap spec="toc-06-overlap" depth="quick"}
:::

**Rule:** a regular language is never inherently ambiguous, and neither is the language of a DPDA.
The one example to remember is $\{a^i b^j c^k \mid i = j \text{ or } j = k\}$.

::::example{#ex-inherent level="gate" title="An “or” that is harmless" depth="quick"}
Is $\{a^n b^n \mid n \ge 1\} \cup \{a^{2n} b^n \mid n \ge 1\}$ inherently ambiguous?

:::step{why="Trouble needs a string that belongs to both parts."}
$n$ or $2n$ a's before $n$ b's: never both.
:::

:::step{why="The two parts share no string, so one choice at the start fits each string."}
`S → X |⁠ Y`, `X → aXb |⁠ ab`, `Y → aaYb |⁠ aab`. One tree per string.
:::

:::answer
**No.** If two parts overlap, try to cut them into parts that do not.
:::
::::

:::trick{#trick-overlap title="Test the “or” for strings in both parts" depth="quick"}
Find the strings that satisfy **both** conditions. If there are none, give each part its own grammar, and every string has one tree.

- **Works when:** the parts do not meet and each has a grammar with one tree.
- **Fails when:** the parts meet and you say “inherently ambiguous” at once. For $i = j$ or $k = l$ they meet, but three separate cases cure it.
- **Example:** $\{a^n b^n\} \cup \{a^n b^{2n}\}$ with $n \ge 1$: no string is in both, so not inherently ambiguous.
:::

::::example{#ex-not-inherent view="row" level="easy" title="Ambiguous grammar, harmless language" adds="clearing a language with one better grammar" depth="quick"}
`S → aSb |⁠ ab |⁠ ε` is ambiguous. Is the language inherently ambiguous?

:::step{why="It comes from S → ab, or from aSb with S empty."}
`ab` has two trees.
:::

:::step{why="S → aSb | ε makes the same strings, each in one way."}
Drop the rule `S → ab`.
:::

:::answer
**No.** One unambiguous grammar is enough to clear the language.
:::

:::machine{#mv-not-inherent spec="toc-06-ex-not-inherent" depth="quick"}
:::
::::

::::example{#ex-same-pair view="row" level="medium" title="Two conditions on the same pair" adds="an “or” on one pair of letters, cut into parts that do not meet" depth="quick"}
$\{a^i b^j c^k \mid i = j \text{ or } i = 2j\}$ is a union that overlaps. Is it inherently ambiguous?

:::step{why="i = j and i = 2j together give i = j = 0."}
The two parts meet only in strings of c's.
:::

:::step{why="If the second part starts at aab, no string belongs to both."}
Give those strings to the first part only.
:::

:::answer
**No.** `S → XC |⁠ YC`, `X → aXb |⁠ ε`, `Y → aaYb |⁠ aab`, `C → cC |⁠ ε` has one tree for every string.
:::

:::machine{#mv-same-pair spec="toc-06-ex-same-pair" depth="quick"}
:::
::::

::::example{#ex-three-cases view="row" level="gate" title="Which one is inherently ambiguous?" adds="telling the inherently ambiguous language from two that look like it" depth="quick"}
(1) $\{a^i b^j c^k \mid i = j\}$, (2) $\{a^i b^j c^k \mid i = j \text{ or } j = k\}$, (3) $\{w \mid \#a = \#b\}$.

:::step{why="A deterministic machine with a stack reads each of them, and such a language always has an unambiguous grammar."}
(1) and (3) are not.
:::

:::step{why="Both equalities use b. For aⁿbⁿcⁿ both are true, and it is proved that no grammar can avoid two trees for some of these strings."}
(2) is.
:::

:::answer
Only **(2)**. Two equalities that share a letter, joined by “or”, are the classic sign.
:::

:::machine{#mv-three-cases spec="toc-06-ex-three-cases" depth="quick"}
:::
::::

:::pyq{id="cse-1998-b-66-c" view="row" title="i = j or k = l" tests="ex-inherent,fig-overlap" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q06" view="row" title="Which have a grammar with one tree?" depth="quick"}
:::

:::note{#undecidable title="No program can decide it" depth="quick"}
No algorithm says for every CFG whether it is ambiguous. GATE asks about small grammars, where one
short string settles it.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Two trees for one string means ambiguous. Compare leftmost with leftmost.
- Trees with $n$ free operators: 1, 2, 5, 14, 42. Brackets remove the choice.
- Smallest string: find one piece that two choices make, and finish the rest cheaply.
- Signs: `S → SS`, recursion on both sides, a variable that turns back into itself.
- Ambiguous is about the grammar. Inherently ambiguous is about the language: $i = j$ or $j = k$.
:::

Next: [simplify a grammar, CNF and GNF](lesson:normal-forms).
