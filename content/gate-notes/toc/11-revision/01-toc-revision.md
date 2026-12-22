---
id: toc-revision
subject: toc
chapter: revision
title: "The whole subject on one page"
order: 1
prerequisites: [is-it-regular, is-it-context-free, chomsky-hierarchy, decision-table]
pyq_topics: []
est_minutes: 110
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and questions. Every answer is worked out by _checks/toc/ch11_practice.py and ch11_lessons.py."
  - "The closure table comes from _checks/toc/_closure.py and the decidability table from _checks/toc/_decidability.py, with a reason for each cell."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, and Hopcroft, Motwani and Ullman, Introduction to Automata Theory, Languages, and Computation."
updated: "2026-12-22"
---

You have about an hour before a test. Spend the first part on two tables and one path. Spend the rest on
mixed questions, because the exam does not tell you which chapter a question comes from.

## Read the question, pick the tool

Find the words on the left in the question. Do the thing on the right first.

:::table{#first-moves title="First moves" depth="quick"}
| The question says | First move |
|:--|:--|
| minimum number of states | [count what must be remembered](lesson:dfa-design) |
| NFA, then a set of states | [follow all live states together](lesson:subset-construction) |
| which expression is equal | [test ε and the shortest strings](lesson:regex) |
| is it regular? | [look for a count without a limit](lesson:is-it-regular) |
| what does the grammar generate? | [write the five shortest strings](lesson:grammars) |
| is it context-free? | [draw the arcs](lesson:is-it-context-free) |
| always in which class? | [climb to a class that is closed](lesson:decidable-recognisable) |
| which are decidable? | [name the machine, then the row](lesson:decision-table) |
| A reduces to B | [the hardness goes forwards](lesson:reductions) |
:::

## The closure table

**Spot it:** “which of these is always context-free?”, or $\overline{L}$, ∩ and − between two classes.

Learn only the **no** cells. Everything else is yes. Play it column by column, then try it from memory.

:::machine{#fig-closure spec="toc-11-closure" depth="quick"}
:::

**Rule:** if a class is not closed, climb to the next larger class that is.

::::example{#ex-closure level="gate" title="A difference of two classes" depth="quick"}
$L_1$ is recursive and $L_2$ is context-free. What is the smallest class certain to hold $L_1 - L_2$?

:::step{why="A difference hides a complement."}
$L_1 - L_2 = L_1 \cap \overline{L_2}$.
:::

:::step{why="CFLs are not closed under complement, so climb. Context-sensitive languages are."}
$\overline{L_2}$ is context-sensitive, so it is recursive too.
:::

:::answer
**Recursive:** an intersection of two recursive languages.
:::
::::

:::practice{id="nx-toc-11-01-q01" view="row" title="Which are always RE?" depth="quick"}
:::

## Which class? One path for every language

**Spot it:** a language in set notation or in words, and “the smallest class that contains it”.

Ask six questions in a fixed order. **The first yes is the answer.** So you never have to prove more than
one no at a time.

:::machine{#fig-path spec="toc-11-path" depth="quick"}
:::

::::example{#ex-path level="gate" title="One condition more" depth="quick"}
Find the class of $\{a^ib^jc^k : i = j\}$, and of the same set with $j = k$ added.

:::step{why="Only one pair is compared, and the change from a to b says when to pop."}
The first set needs one stack and no guess.
:::

:::step{why="Now all three counts are equal. The stack is empty when the c's arrive."}
The second set is $a^nb^nc^n$. The input's own cells are enough.
:::

:::answer
Deterministic context-free, then context-sensitive.
:::
::::

:::practice{id="nx-toc-11-01-q02" view="row" title="Match four languages with their classes" depth="quick"}
:::

## The decidability table

**Spot it:** “which of these problems are decidable?”, with grammars and machines mixed.

Two columns need no thought: everything about a DFA is decidable, and nothing here about a Turing machine is.
Look at the columns in between.

:::machine{#fig-decidable spec="toc-11-decidable" depth="quick"}
:::

::::example{#ex-decidable level="gate" title="Same words, other machine" depth="quick"}
Is it decidable whether $L(M) = \Sigma^*$, when $M$ is a DFA, a deterministic PDA, or any PDA?

:::step{why="Both machines can be complemented, and emptiness is decidable for both."}
For a DFA and a deterministic PDA: yes.
:::

:::step{why="A PDA that guesses cannot be complemented. It can accept all strings that are not a halting run."}
For any PDA: no.
:::

:::answer
Decidable, decidable, undecidable.
:::
::::

:::trap{#trap-steps title="A limit on the steps" depth="quick"}
“Halts on $w$ within 1000 steps” is decidable for every machine. Run it for 1000 steps and look.
:::

:::practice{id="nx-toc-11-01-q03" view="row" title="Count the decidable problems" depth="quick"}
:::

## Three mixed tests

**Spot it:** nothing here names the chapter. Name it yourself before you calculate.

Each test has 5 questions of 1 mark and 5 of 2 marks, in 27 minutes: GATE's own pace. Go round once for the
quick ones, then come back.

::::example{#ex-name level="easy" title="Three questions, three chapters" depth="quick"}
Name the tool only. (1) How many parse trees has `aaaa`? (2) $L$ and $\overline{L}$ are both RE. (3) A CFG and a
regular expression generate the same language.

:::step{why="Trees are counted by splitting at the root. Two RE halves make a decider."}
(1) Ambiguity: count the splits. (2) Recursive languages.
:::

:::step{why="“Same language” with an expression for all strings is the question about every string."}
(3) The decidability table, column CFG.
:::

:::answer
Ambiguity, recursive against RE, and the decidability table.
:::
::::

::::mock{#test-1 title="Test 1" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-01-q04" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q05" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q06" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q07" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q08" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q09" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q10" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q11" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q12" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q13" view="row" title="Question 10" depth="quick"}
:::
::::

::::mock{#test-2 title="Test 2" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-01-q14" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q15" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q16" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q17" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q18" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q19" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q20" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q21" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q22" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q23" view="row" title="Question 10" depth="quick"}
:::
::::

::::mock{#test-3 title="Test 3" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-01-q24" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q25" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q26" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q27" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q28" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q29" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q30" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q31" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q32" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q33" view="row" title="Question 10" depth="quick"}
:::
::::

:::summary{#summary title="On one screen" depth="quick"}
- Regular: closed under everything in the table except subset.
- DCFL: complement, ∩ regular and h⁻¹. CFL: all except ∩, complement, difference and subset.
- Recursive: all except h(L) and subset. RE: all except complement, difference and subset.
- Smallest class: six questions in order, and the first yes wins.
- CFG: membership, emptiness and finiteness are decidable. A deterministic PDA adds every string, equality and regular.
- An always-halting machine or an LBA: only membership. Any Turing machine: nothing in the table.
- A difference is an intersection with a complement. A step limit makes a question decidable.
:::
