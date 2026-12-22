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

A string can be right and still have two meanings. A compiler must know which one you meant, and so
must you in the exam. By the end of this lesson you can count parse trees without drawing them all,
and settle every “is it ambiguous?” question.

## Two derivations are not yet two trees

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

## How many parse trees?

**Spot it:** a grammar such as `E → E+E |⁠ id`, one long string, “how many parse trees?”

Ask which operator stands at the **top** of the tree. It cuts the string in two. Multiply the
trees of the two sides, and add over all possible tops.

:::machine{#fig-count spec="toc-06-count-trees" depth="quick"}
:::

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

:::pyq{id="cse-1996-a-35" view="row" title="Why is if-then-else ambiguous?" tests="fig-else" depth="quick"}
:::
:::pyq{id="cse-1997-a-55-b" view="row" title="Two ways to make the same pairs" tests="ex-smallest" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q03" view="row" title="One a or two at a time" depth="quick"}
:::

## Is it ambiguous, and what does that say?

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

:::step{why="Now forget the grammar and look at the strings."}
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

**Spot it:** “precedence”, “left associative”, or “make the grammar unambiguous”.

`E → E+E |⁠ E*E |⁠ id` leaves two choices open. Give each operator **its own variable**, and let each
rule repeat on **one side** only. Then one tree is left.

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

:::step{why="Write one grammar for each part and choose at the start."}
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
