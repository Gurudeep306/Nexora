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
If a rule writes its own brackets, as in `E → (E*E)`, the string itself shows the cut. Treat each
bracket as one operand and count only the free operators.
:::
:::pyq{id="it-2008-it-79" view="row" title="Steps and trees of one string" tests="amb-def" depth="quick"}
:::
:::pyq{id="cse-2007-cs-79" view="row" title="Trees for aabbab" tests="amb-def,fig-count" depth="quick"}
:::
:::pyq{id="it-2005-cs-83-1" view="row" title="Which string has a second tree?" tests="brackets,fig-count" depth="quick"}
:::
:::pyq{id="it-2005-cs-83-2" view="row" title="How many trees has it?" tests="fig-count" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q01" view="row" title="Two kinds of operator" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q02" view="row" title="One bracket in front" depth="quick"}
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

:::machine{#try-one-tree spec="toc-06-try-one-tree" depth="quick"}
:::
:::pyq{id="cse-2006-cs-32" view="row" title="S → SS | ab | ba | ε" tests="ex-both,fig-blocks" depth="quick"}
:::
:::pyq{id="cse-2003-cs-51" view="row" title="S → aSb | SS | ε" tests="fig-blocks" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q04" view="row" title="What proves ambiguity?" depth="quick"}
:::
:::practice{id="nx-toc-06-02-q05" view="row" title="Which grammar gives one tree?" depth="quick"}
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
- Ambiguous is about the grammar. Regular and deterministic are about the language.
- Inherently ambiguous: every grammar fails. Remember $i = j$ or $j = k$.
:::

Next: [simplify a grammar, CNF and GNF](lesson:normal-forms).
