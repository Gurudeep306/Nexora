---
id: toc-tricks
subject: toc
chapter: revision
title: "Every trick on one page"
order: 2
prerequisites: [toc-revision]
pyq_topics: []
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Written from the lessons by _checks/toc/ch11_trick_page.py. Each trick is proved in its own chapter's chNN_tricks.py."
updated: "2026-12-22"
---

A trick saves a minute only if you know when it fails. Read a title and say the move aloud, then the case where
it breaks. If you cannot, open it: you land on the trick, beside its example.

## Strings and languages

| Lesson | The fast way |
|:--|:--|
| Strings, languages and the operations on them | [Read set notation with small numbers](lesson:strings-languages#read-sets) |
|   | [Two blocks of letters: multiply](lesson:strings-languages#two-blocks) |
|   | [Write 0 and 1](lesson:strings-languages#zero-one) |
|   | [Break the claim with one short string](lesson:strings-languages#take-shortest) |
|   | [Is the cut forced?](lesson:strings-languages#forced-cut) |
|   | [Or cut from the right](lesson:strings-languages#cut-from-right) |
| Powers, laws and counting | [When L is drawn as a machine](lesson:language-laws#machine-lengths) |
|   | [No ε? Then it does not settle](lesson:language-laws#no-eps-no-stop) |
|   | [Write it from right to left](lesson:language-laws#read-back) |
|   | [Test with tiny sets](lesson:language-laws#test-small) |
|   | [A star over a mixture](lesson:language-laws#sandwich) |
|   | [All strings up to length n](lesson:language-laws#one-less) |
|   | [A letter comes back: double, then take back](lesson:language-laws#double-take-back) |
|   | [Let small numbers pick the recurrence](lesson:language-laws#test-recurrence) |
|   | [First symbol free, then one less](lesson:language-laws#first-then-less) |

## Finite automata

| Lesson | The fast way |
|:--|:--|
| Read and run a DFA | [Delete what does nothing](lesson:dfa#trick-no-op) |
|   | [Kill options with short strings](lesson:dfa#kill-options) |
|   | [Look at the arrows out of the double ring](lesson:dfa#trick-exit) |
|   | [Count the smaller side](lesson:dfa#count-free) |
|   | [No 11: add the last two counts](lesson:dfa#trick-fibonacci) |
|   | [Fixed detail, factor gone](lesson:dfa#trick-same-machine) |
|   | [How long must you test?](lesson:dfa#trick-long-enough) |
| Design a minimal DFA: every category | [Fixed start: add the parts](lesson:dfa-design#trick-add-parts) |
|   | [Where can an arrow land?](lesson:dfa-design#trick-land-on) |
|   | [Several endings: count their starts](lesson:dfa-design#trick-several-endings) |
|   | [As many 01 as 10](lesson:dfa-design#trick-01-10) |
|   | [Several copies: walk the path again](lesson:dfa-design#trick-copies) |
|   | [Runs: k + 2](lesson:dfa-design#trick-runs) |
|   | [Length first, then add one](lesson:dfa-design#trick-free-test) |
|   | [Count the factors without a star](lesson:dfa-design#trick-factors) |
|   | [Finite language: longest string + 2](lesson:dfa-design#trick-longest) |
|   | [Two counts: can one number decide?](lesson:dfa-design#trick-one-number) |
|   | [One count: write the row of verdicts](lesson:dfa-design#trick-verdict-row) |
|   | [Multiply the live parts, add one](lesson:dfa-design#trick-live-parts) |
|   | [Fill the table by counting](lesson:dfa-design#trick-count-table) |
|   | [Take out the common factor](lesson:dfa-design#trick-common-factor) |
|   | [Can every symbol be undone?](lesson:dfa-design#trick-undo) |
|   | [The shortest string gives a floor](lesson:dfa-design#trick-floor) |

## Regular or not?

| Lesson | The fast way |
|:--|:--|
| Closure of regular languages | [Complement works both ways](lesson:closure-regular#trick-complement) |
| Myhill–Nerode: states are classes of strings | [It never gets stuck](lesson:myhill-nerode#trick-mn) |

## Context-free grammars

| Lesson | The fast way |
|:--|:--|
| Parse trees and ambiguity | [Brackets leave no choice](lesson:ambiguity#brackets) |

## Pushdown automata

| Lesson | The fast way |
|:--|:--|
| Read, run and design a PDA | [Three ways GATE writes one move](lesson:pda#labels) |

## Undecidability

| Lesson | The fast way |
|:--|:--|
| Countable and uncountable | [Test the options in this order](lesson:countability#kill-codes) |
| Reductions: which way does it go? | [Complement both sides](lesson:reductions#complement-both) |
| Rice’s theorem and the step-limit trap | [Is there a limit in the question?](lesson:rice#trick-limit) |
| Decidable or not: the full table | [The answer is always yes](lesson:decision-table#always-yes) |
|   | [A grammar against a regex R](lesson:decision-table#regex-side) |
|   | [LBAs, deciders and deterministic PDAs](lesson:decision-table#other-classes) |
| Post’s correspondence problem | [One letter only: easy](lesson:post-correspondence#one-letter) |

## Revision

| Lesson | The fast way |
|:--|:--|
| The whole subject on one page | [Meet a regular language, keep the class](lesson:toc-revision#keep-class) |
|   | [Put in ∅ and Σ*](lesson:toc-revision#all-or-nothing) |
|   | [Count the comparisons](lesson:toc-revision#count-comparisons) |
|   | [One letter: regular or not context-free](lesson:toc-revision#one-letter) |
|   | [One given word? Run it](lesson:toc-revision#run-on-one) |
|   | [“Every string” is “the complement is empty”](lesson:toc-revision#flip-to-empty) |
|   | [Let short strings choose](lesson:toc-revision#short-first) |

:::summary{#summary title="Before you use one" depth="quick"}
- Read **Works when** as a condition. Check it on the question first.
- **Fails when** names the look-alike that GATE likes to ask.
- Two tricks that disagree mean that one condition was not met.
- No trick in sight? Write the shortest strings.
:::

## When a trick fails

**Spot it:** the question looks like one you know, with one word changed: another alphabet, a limit, a condition that repeats.

Say the condition of the trick before you use it. If one word of the question breaks it, go back to the definition.

:::machine{#fig-from-end spec="toc-11-from-end"}
:::

**Rule:** no condition, no trick.

::::example{#ex-one-letter level="medium" title="One letter less" depth="quick"}
“The third symbol from the end is a” needs $2^3 = 8$ states over $\{a,b\}$. How many over $\{a\}$ alone?

:::step{why="$2^k$ counts the possible last k symbols. One letter gives only one kind of symbol."}
The condition of the trick is gone.
:::

:::step{why="Over one letter, only the length is left to remember."}
The string needs length 3 or more: lengths 0, 1, 2 and “3 or more”.
:::

:::answer
**4** states, not 8.
:::
::::

:::trick{#smallest-case title="Try the rule on the smallest cases" depth="quick"}
Not sure of a counting rule? Work out sizes 1 to 4 by hand and compare.

- **Works when:** you want to throw a rule out. One wrong case is enough.
- **Fails when:** you stop while the rule still fits, and take that for a proof.
- **Example:** “divisible by $n$ needs $n$ states”, in binary, fits $n = 1, 2, 3$. At $n = 4$ the DFA has 3 states.
:::

::::example{#ex-not-double view="row" level="easy" title="From 3 states to 8?" adds="2ⁿ is a limit, not the answer" depth="quick"}
An NFA for “ends with ab” has 3 states. How many states has the smallest DFA?

:::step{why="$2^3$ is the most that three states can need. It is not the size of this DFA."}
Do not write 8.
:::

:::step{why="Remember only how much of ab is matched at the end."}
Nothing, a, or ab.
:::

:::answer
**3** states.
:::

:::machine{#fig-ex-not-double spec="toc-11-ex-ends-ab" depth="quick"}
:::
::::

::::example{#ex-one-inside view="row" level="medium" title="By 4 and by 2" adds="multiply only when the counts do not depend on each other" depth="quick"}
How many states has the smallest DFA for strings over $\{a,b\}$ whose number of a’s is divisible by 4 and by 2?

:::step{why="Multiplying suits two separate counts. Here both count the same a’s."}
Do not write $4 \cdot 2 = 8$.
:::

:::step{why="A number divisible by 4 is always even."}
The second condition adds nothing.
:::

:::answer
**4** states.
:::

:::machine{#fig-ex-one-inside spec="toc-11-ex-four-two" depth="quick"}
:::
::::

::::example{#ex-short-arc view="row" level="gate" title="Crossing arcs, but one is short" adds="a limit on one count removes its arc" depth="quick"}
$L = \{a^nb^mc^nd^m \mid n \le 2,\ m \ge 0\}$. The arcs a–c and b–d cross. Is $L$ context-free?

:::step{why="Crossing arcs matter only when both counts can grow."}
$n$ is 0, 1 or 2, so the states can remember it.
:::

:::step{why="The stack is free for the other pair."}
Push the b’s, read $n$ c’s with the states, pop with the d’s.
:::

:::answer
**Yes**, and even deterministic. Without the limit on $n$ it is not.
:::
::::

Test 4 has ten such questions. In each one, a trick you know gives a wrong answer.

::::mock{#test-4 title="Test 4" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-02-q01" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q02" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q03" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q04" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q05" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q06" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q07" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q08" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q09" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q10" view="row" title="Question 10" depth="quick"}
:::
::::
