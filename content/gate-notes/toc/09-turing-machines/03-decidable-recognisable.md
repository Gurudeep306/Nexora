---
id: decidable-recognisable
subject: toc
chapter: turing-machines
title: Recursive and recursively enumerable languages
order: 3
prerequisites: [turing-machine]
pyq_topics: [toc/pumping, toc/tm]
est_minutes: 80
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Closure facts come from one table with a reason per cell, _checks/toc/_closure.py."
  - "PYQs: src/gate/questions.json (toc/pumping, toc/tm); every key derived again in _checks/toc/ch09_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapters 3 and 4; Hopcroft, Motwani and Ullman, chapters 8 and 9."
updated: "2026-12-22"
---

Some machines always answer. Others only ever say yes, and stay silent when the answer is no. That one
difference decides more than twenty past questions. This lesson turns each of them into a short check.

## Two kinds of yes

:::definition{#rec-re term="Recursive and RE" depth="quick"}
**Recursive (decidable):** some machine says yes on L, no outside L, and always halts.

**Recursively enumerable, RE (recognisable):** some machine says yes on L and on nothing else. Outside L it
may run for ever.
:::

Every recursive language is RE. Not every RE language is recursive: “M halts on w” is the standard example,
because you can run M and wait, but you never know when to stop waiting.

:::trap{#trap-not title="“Not recursive” is not “not RE”" depth="quick"}
Undecidable means not recursive. Such a language may still be RE. Read which of the two words the option uses.
:::

## L and its complement

**Spot it:** L and $\overline{L}$ in one question, or “which pair is impossible?”

:::machine{#fig-both spec="toc-09-both-sides" depth="quick"}
:::

**Rule:** L and $\overline{L}$ both RE means **both are recursive**. Only three pairs exist.

:::table{#pairs title="The only possible pairs" depth="quick"}
| L | its complement |
|:--|:--|
| recursive | recursive |
| RE, not recursive | not RE |
| not RE | not RE, or RE and not recursive |
:::

::::example{#ex-both level="gate" title="One set, two halves" depth="quick"}
$H$ is RE and not recursive. $L = \{0w \mid w \in H\} \cup \{1w \mid w \notin H\}$. Is L RE?

:::step{why="Strings that start with 1 ask the silent question."}
A machine for L would also recognise $\overline{H}$, which is not RE. So L is not RE.
:::

:::step{why="In the complement, the two halves change places."}
$\overline{L}$ asks about $\overline{H}$ on strings that start with 0. So it is not RE either.
:::

:::answer
Neither L nor $\overline{L}$ is RE.
:::
::::

:::trick{#trick-wait title="Wait for a yes on each side" depth="quick"}
Ask twice: if the answer is yes, will I see it one day? If it is no, will I see that? Two times yes: recursive. Only the first: RE.

- **Works when:** for a “never” you can name a known hard question, such as “runs for ever”.
- **Fails when:** a step limit is in the question. “M halts on w within 100 steps” is recursive.
- **Example:** “M halts on w”: a yes shows itself, a no does not. RE, not recursive.
:::

:::pyq{id="cse-2022-cs-13" view="row" title="Four claims about subsets and complements" tests="pairs,fig-both" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-35" view="row" title="Which pair is impossible?" tests="pairs" depth="quick"}
:::
:::pyq{id="cse-2008-cs-13" view="row" title="Both sides are RE" tests="fig-both" depth="quick"}
:::
:::pyq{id="cse-2005-cs-56" view="row" title="Two languages, two complements" tests="pairs" depth="quick"}
:::
:::pyq{id="cse-2003-cs-54" view="row" title="A bit that chooses the question" tests="ex-both" depth="quick"}
:::
:::pyq{id="cse-2002-a-39" view="row" title="Which class keeps its complements?" tests="pairs" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q01" view="row" title="Two machines, one move each" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q02" view="row" title="L is not RE. What about the other side?" depth="quick"}
:::

## Closure of recursive and RE languages

**Spot it:** “closed under”, or $L_1 - L_2$ with recursive and RE languages.

Wire the old machines into a new box. If you can always light its lamps from theirs, the class is closed.

:::machine{#fig-closure spec="toc-09-closure" depth="quick"}
:::

**Rule:** recursive: closed under union, intersection, complement, difference, concatenation, star. RE: all of
these **except complement and difference**.

One surprise: replace letters by strings, and allow erasing (a **homomorphism**). RE stays closed. **Recursive does
not**: erasing can delete the step count that made the question decidable. Going backwards ($h^{-1}$) is safe for both.

::::example{#ex-closure level="medium" title="A difference is a hidden complement" depth="quick"}
$R$ is recursive, $E$ is RE and not recursive. Which of $E - R$ and $R - E$ must be RE?

:::step{why="A − B is A ∩ B̄, so look at the class of B̄."}
$E - R = E \cap \overline{R}$. The complement of $R$ is recursive, so this is RE.
:::

:::step{why="The complement of E is not RE, so nothing is promised."}
$R - E = R \cap \overline{E}$. Take $R = \Sigma^*$ and you get $\overline{E}$ itself.
:::

:::answer
Only $E - R$ must be RE.
:::
::::

:::trick{#trick-bar title="Look for the hidden bar" depth="quick"}
Write $A - B$ as $A \cap \overline{B}$. A bar over a language that is only RE breaks the promise.

- **Works when:** the barred language is RE and not recursive.
- **Fails when:** the barred language is recursive. Its complement is recursive, so nothing breaks.
- **Example:** $E - R$ stays RE. $R - E$ does not.
:::

:::pyq{id="cse-2018-cs-7" view="row" title="The set of all RE languages is…" tests="fig-closure" depth="quick"}
:::
:::pyq{id="cse-2013-cs-17" view="row" title="Four statements on power and closure" tests="fig-closure" depth="quick"}
:::
:::pyq{id="cse-2010-cs-17" view="row" title="Which one is not guaranteed?" tests="ex-closure" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q03" view="row" title="What must stay RE?" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q04" view="row" title="Cutting an RE set out of a recursive one" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q12" view="row" title="Union and intersection are recursive" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q13" view="row" title="After erasing letters" depth="quick"}
:::

## Mixing regular, CFL, recursive and RE

**Spot it:** $L_1$ regular, $L_2$ context-free, $L_3$ recursive, and four combinations.

Two steps. First replace every complement by its class. Then **climb**: find the smallest class that holds both
operands and is closed under the operation.

:::machine{#fig-mix spec="toc-09-mix" depth="quick"}
:::

**Rule:** with a **regular** partner, union, intersection and “minus regular” stay in the class of the other language.

::::example{#ex-mix level="gate" title="Two traps in one line" depth="quick"}
$L_1$ is context-free, $L_2$ is recursive. What is certain about $\overline{L_1} \cap L_2$?

:::step{why="CFLs are not closed under complement, so step up."}
$\overline{L_1}$ need not be context-free, but it is recursive, because every CFL is.
:::

:::step{why="Now both sides are recursive, and recursive is closed under intersection."}
recursive ∩ recursive
:::

:::answer
It is recursive. “Context-free” is not certain.
:::
::::

:::trick{#trick-dangers title="Larger class, three dangers" depth="quick"}
Take the larger of the two classes. Doubt it only if you see CFL ∩ CFL, a bar over a CFL, or a bar over RE.

- **Works when:** the classes are regular, CFL, recursive and RE, with ∪, ∩, · and bars.
- **Fails when:** a **deterministic** CFL is there. Even the union of two need not be a DCFL.
- **Example:** regular ∪ recursive: recursive. CFL · CFL: CFL. CFL ∩ CFL: danger.
:::

:::pyq{id="cse-2025-2-cs-20" view="row" title="Match the class with its closure" tests="fig-mix" depth="quick"}
:::
:::pyq{id="cse-2023-cs-14" view="row" title="Intersection in four classes" tests="fig-mix" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-18" view="row" title="Four languages, four combinations" tests="ex-mix" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-3" view="row" title="A CFL and an RE language" tests="ex-mix" depth="quick"}
:::
:::pyq{id="cse-2006-cs-33" view="row" title="Which statement is false?" tests="fig-mix" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q05" view="row" title="The smallest class you can promise" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q06" view="row" title="Four classes, four claims" depth="quick"}
:::

## Listing a language, and listing it in order

**Spot it:** “enumerates”, “lists the strings”, “in lexicographic order”.

:::machine{#fig-print spec="toc-09-printers" depth="quick"}
:::

A machine that prints L is called an **enumerator** for L.

**Rule:** a list in any order means **RE**. A list in length order means **recursive**.

::::example{#ex-print level="medium" title="When may you stop looking?" depth="quick"}
A printer lists L in length order. Is `0110` in L?

:::step{why="Every later string is at least as long as the last one printed."}
Wait until `0110` appears, or a string of length 5 appears.
:::

:::step{why="If L is finite, the printer may fall silent before that. But every finite language is regular."}
So L is recursive in both cases.
:::

:::answer
The wait always ends, so the question is decided.
:::
::::

:::trick{#trick-stop title="Ask when you may stop waiting" depth="quick"}
In a list, look for the moment after which your string can no longer come. If there is one, the language is recursive.

- **Works when:** the list is in length order.
- **Fails when:** it is in dictionary order: a, aa, aaa, … never lets b come.
- **Example:** printed so far: ab, ba, aaa. Then bb will never come.
:::

:::pyq{id="cse-2004-cs-89" view="row" title="Pairs taken from a list" tests="fig-print,ex-print" depth="quick"}
:::
:::pyq{id="cse-2003-cs-15" view="row" title="Listed in lexicographic order" tests="ex-print" depth="quick"}
:::

:::note{#note-03-15 title="About GATE 2003" depth="quick"}
Read “lexicographic” as length order: shorter strings first. In plain dictionary order, infinitely many strings
(a, aa, aaa, …) can stand before b, and the wait need not end.
:::
:::practice{id="nx-toc-09-03-q07" view="row" title="Which lists let you say no?" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q14" view="row" title="Print only what is longer" depth="quick"}
:::

## Computable functions and their graphs

**Spot it:** a function $f$, and a language such as $\{x\#f(x)\}$.

:::machine{#fig-graph spec="toc-09-graph" depth="quick"}
:::

**Rule:** for a function defined on **every** input: $f$ computable ⟺ its graph is recursive.

::::example{#ex-graph level="medium" title="Only a yes-machine for the graph" depth="quick"}
$f$ is defined everywhere, and you have a machine that only says yes for $x\#f(x)$. Can you compute $f(x)$?

:::step{why="One candidate may keep the machine silent, so never wait for a single one."}
Run it on every $x\#y$ in turns: one move each, then two moves each, and so on.
:::

:::step{why="f(x) exists, so exactly one candidate gets a yes."}
Wait for that yes and print its $y$.
:::

:::answer
Yes. So for such an $f$, “the graph is RE” already gives “the graph is recursive”.
:::
::::

:::trick{#trick-total title="Defined everywhere? Then RE is enough" depth="quick"}
For a function defined on every input, three things are the same: $f$ computable, graph RE, graph recursive.

- **Works when:** the question says “total”, or gives a value for every input.
- **Fails when:** $f$ may be undefined. Then the graph can be RE and not recursive.
- **Example:** $f(x) = 0$ only when program x halts. The graph is as hard as halting.
:::

:::pyq{id="cse-2017-1-cs-39" view="row" title="f is computable if and only if…" tests="fig-graph,ex-graph" depth="quick"}
:::

:::note{#note-17-39 title="About GATE 2017" depth="quick"}
The key is A, so mark A. The example above shows that B is true as well, because the question says that $f$ is
total. A is the stronger statement.
:::
:::practice{id="nx-toc-09-03-q08" view="row" title="The set of all outputs" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q09" view="row" title="When f may be undefined" depth="quick"}
:::

## Decidable although nobody knows the answer

**Spot it:** “nobody knows yet whether…”, or a set about the digits of $\pi$.

:::machine{#fig-switch spec="toc-09-nobody-knows" depth="quick"}
:::

“Decidable” asks whether a decider **exists**, not whether we can point to it. One fixed yes or no can always
be built into a machine.

::::example{#ex-switch level="medium" title="A set that depends on π" depth="quick"}
$L = \{1^n \mid \pi$ has at least $n$ successive 7s somewhere in its digits$\}$. Is L regular?

:::step{why="A run of n sevens contains a run of n − 1 sevens."}
So L has no holes: it is all of $1^*$, or it stops at some largest $n$.
:::

:::answer
Both are regular. Nobody knows which one it is, and L is regular anyway.
:::
::::

:::trick{#trick-cases title="Solve it once for yes, once for no" depth="quick"}
Suppose the unknown fact is true and name the class of L. Then suppose it is false. The larger class is certain.

- **Works when:** the fact is one fixed yes or no, the same for every input.
- **Fails when:** the fact changes with the input, as in “program x halts”.
- **Example:** L is $\Sigma^*$ or ∅. Both are regular, so L is regular.
:::

:::pyq{id="cse-2003-cs-13" view="row" title="A language built on P = NP" tests="fig-switch" depth="quick"}
:::
:::pyq{id="cse-1994-b-41-a" view="row" title="Blocks of 5s in π" tests="ex-switch" depth="quick"}
:::

:::note{#note-94-41 title="Why GATE 1994 is different" depth="quick"}
There a block is **maximal**: exactly $x$ fives, with other digits around it. Then holes are possible. You can
search the digits and wait, so S is RE, and nothing more is known.
:::
:::practice{id="nx-toc-09-03-q10" view="row" title="Is there life on Mars?" depth="quick"}
:::

## Subsets of RE languages, and NP

**Spot it:** “every subset of…”, or “a language in NP”.

A subset can be anything. $\Sigma^*$ is regular, and **every** language is a subset of it. NP is the opposite
case: only finitely many certificates have to be tried, so the search ends.

:::machine{#fig-cert spec="toc-09-certificates" depth="quick"}
:::

::::example{#ex-subset level="easy" title="Smaller is not simpler" depth="quick"}
H is RE and not recursive. Name a regular set above H and a regular set inside it.

:::step{why="Being a subset says nothing about the pattern of what was left out."}
$H \subseteq \Sigma^*$, and $\varnothing \subseteq H$.
:::

:::answer
So H sits between two regular languages, and neither of them makes it recursive.
:::
::::

:::trick{#trick-subset title="“Every subset”: try Σ*" depth="quick"}
$\Sigma^*$ is regular and has **all** languages as subsets. So “every subset of a … language is …” is false.

- **Works when:** the class holds an infinite language such as $\Sigma^*$.
- **Fails when:** the sentence says “finite”. Every subset of a finite set is finite, so regular.
- **Example:** “every subset of a regular set is regular” fails: $a^nb^n$ is inside $\Sigma^*$.
:::

:::pyq{id="cse-2015-2-cs-21" view="row" title="NP and decidable" tests="fig-cert" depth="quick"}
:::
:::pyq{id="cse-2008-cs-48" view="row" title="Which statement is false?" tests="ex-subset" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q11" view="row" title="Subsets, finite sets and NP" depth="quick"}
:::

## Now build a decider

Both answers are needed. A machine that only says yes is not enough here.

:::machine{#try-decider spec="toc-09-try-decider" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- L and $\overline{L}$ both RE: both recursive. RE but not recursive: $\overline{L}$ is **not RE**.
- RE is not closed under complement and difference. Recursive fails only when letters are erased.
- Mixing: complement first, then climb to the smallest class that is closed.
- Listed in any order: RE. Listed in length order: recursive.
- $f$ defined everywhere: computable ⟺ its graph is recursive.
- One unknown yes or no never makes a language undecidable.
- A subset can be worse than the set. Everything in NP is recursive.
:::

Next: [the whole map of classes](lesson:chomsky-hierarchy)
