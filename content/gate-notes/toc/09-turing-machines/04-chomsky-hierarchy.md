---
id: chomsky-hierarchy
subject: toc
chapter: turing-machines
title: The Chomsky hierarchy
order: 4
prerequisites: [decidable-recognisable]
pyq_topics: [toc/cfg]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every grammar type and count is worked out by _checks/toc/ch09_lessons.py and ch09_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg); every key derived again in _checks/toc/ch09_pyqs.py."
  - "Facts checked against Hopcroft, Motwani and Ullman, chapters 7 to 9; Linz, An Introduction to Formal Languages and Automata, chapter 11."
updated: "2026-12-22"
---

Four kinds of grammar, four kinds of machine, one map. By the end you can look at a grammar or a language and
drop it into the smallest class that holds it.

## Four types, four machines

:::table{#types title="The hierarchy" depth="quick"}
| Type | Rules look like | Languages | Machine |
|:-:|:--|:--|:--|
| 3 | $A \to aB$, $A \to a$ | regular | finite automaton |
| 2 | $A \to$ anything | context-free | pushdown automaton |
| 1 | the right side is never shorter than the left | context-sensitive | linear bounded automaton |
| 0 | any rule | RE | Turing machine |
:::

:::definition{#lba-def term="Linear bounded automaton (LBA)" depth="quick"}
A nondeterministic Turing machine that never leaves the cells of its input. It may rewrite them, but it gets no
new ones.
:::

With $q$ states, $g$ tape symbols and $n$ cells an LBA has at most $q \cdot n \cdot g^n$ configurations. A longer
branch repeats itself, so a decider can stop there. That is why **every context-sensitive language is recursive**.

Context-sensitive languages are closed under union, intersection, **complement**, concatenation and star.

## Which type is this grammar?

**Spot it:** a list of productions, and “the grammar is…”

Look at the rules one at a time. **The worst rule decides the type.**

:::machine{#fig-gates spec="toc-09-grammar-gates" depth="quick"}
:::

One exception: $S \to \varepsilon$ is allowed in type 1, if S never stands on a right side.

::::example{#ex-gates level="medium" title="Three rules, one answer" depth="quick"}
What type is $S \to aSBc \mid abc$, $\;cB \to Bc$, $\;bB \to bb$?

:::step{why="A single variable on the left is what types 2 and 3 ask for."}
$cB$ has two symbols on the left, so the grammar is not type 2.
:::

:::step{why="Compare lengths: 1 to 4, 1 to 3, 2 to 2 and 2 to 2."}
No right side is shorter than its left side.
:::

:::answer
Type 1, context-sensitive. Its language is $\{a^n b^n c^n \mid n \ge 1\}$.
:::
::::

:::trap{#trap-mixed title="Left linear mixed with right linear" depth="quick"}
$S \to aA \mid \varepsilon$ with $A \to Sb$ makes exactly $a^n b^n$. Each rule alone looks regular. Together they
are only type 2.
:::

:::trick{#trick-two-looks title="Left sides first, then lengths" depth="quick"}
Look down the left sides. Two symbols somewhere: not context-free. Then look for a rule that shrinks: type 0.

- **Works when:** the question asks for the type of the **grammar**.
- **Fails when:** it asks for the **language**. A grammar with $aB \to ab$ can still make a regular language.
- **Example:** $S \to aB,\ aB \to ab$ is type 1, but its language is only {ab}.
:::

:::pyq{id="cse-1995-a-10" view="row" title="Productions with two symbols on the left" tests="ex-gates" depth="quick"}
:::

:::note{#note-95-10 title="About GATE 1995" depth="quick"}
The rule $b\alpha \to b$ makes the string shorter, so strictly this is type 0. No option says that. The accepted
key is C, because the grammar has rules with a context on the left.
:::
:::practice{id="nx-toc-09-04-q01" view="row" title="Two linear rules together" depth="quick"}
:::
:::practice{id="nx-toc-09-04-q02" view="row" title="Which rules may a type 1 grammar have?" depth="quick"}
:::

## What does a type 1 grammar make?

**Spot it:** rules such as $cB \to Bc$, and “which language is generated?”

A rule may look at the neighbours of a variable. So letters can **pass each other**, and a letter can wait until it
stands in the right place.

:::machine{#fig-derive spec="toc-09-derive-abc" depth="quick"}
:::

Try `aabbc`: the search ends without it. Rules that never shrink leave finitely many forms to try.

::::example{#ex-derive level="medium" title="Ask what each rule is for" depth="quick"}
How many steps does $a^3b^3c^3$ take in this grammar?

:::step{why="The first rule adds one a, one B and one c. The second ends the growing."}
$S \to aSBc$ twice, $S \to abc$ once: 3 steps.
:::

:::step{why="Each B must pass every c that stands before it."}
One B passes 1 c, the other passes 2: 3 swaps. Then both B become b: 2 steps.
:::

:::answer
$3 + 3 + 2 = 8$ steps.
:::
::::

:::trick{#trick-balance title="Follow the numbers, not the rules" depth="quick"}
Write down what each rule adds: so many a, b and c. Options with other numbers are out.

- **Works when:** the options differ in how many letters they allow.
- **Fails when:** they differ only in the **order**. Then ask which swaps the rules allow.
- **Example:** $S \to aSBc$ adds one a, one b, one c. So $a^nb^nc^{2n}$ is impossible.
:::

:::practice{id="nx-toc-09-04-q07" view="row" title="Count the steps of a derivation" depth="quick"}
:::
:::practice{id="nx-toc-09-04-q08" view="row" title="Letters that swap freely" depth="quick"}
:::

## Programming-language features and their class

**Spot it:** “identifiers declared before use”, “number of parameters”, “matched parentheses”.

Turn the feature into a pattern of letters. Then ask what must be remembered.

:::machine{#fig-features spec="toc-09-language-features" depth="quick"}
:::

::::example{#ex-features level="medium" title="Opening and closing tags" depth="quick"}
In XML every opening tag needs a closing tag with the same name, and the author may invent names. Which class
describes this check?

:::step{why="The tag opened last must be closed first, so the order comes back reversed."}
The pattern is $w \ldots w^R$, not $w \ldots w$.
:::

:::answer
A stack is enough: context-free. If tags could close in the order they were opened, it would be the copy pattern
$ww$, and that needs type 1.
:::
::::

:::trick{#trick-arcs title="Draw the arcs" depth="quick"}
Join the letters that must match. Arcs that nest: context-free. Arcs that cross: context-sensitive.

- **Works when:** every letter has at most one partner.
- **Fails when:** a letter has two partners. In $a^nb^nc^n$ each b must match an a **and** a c: not context-free.
- **Example:** $ww^R$ nests. $ww$ and $a^nb^mc^nd^m$ cross.
:::

:::pyq{id="cse-2008-cs-51" view="row" title="Match features with languages" tests="fig-features" depth="quick"}
:::
:::pyq{id="cse-2002-a-43" view="row" title="What class is the C language?" tests="fig-features" depth="quick"}
:::

:::note{#note-02-43 title="About GATE 2002" depth="quick"}
Some published keys say A, because a compiler uses a context-free grammar for the syntax. Declaration before use
is part of C, and that is not context-free. So B is the accepted answer.
:::
:::practice{id="nx-toc-09-04-q03" view="row" title="Match the check with the class" depth="quick"}
:::

## The whole map

**Spot it:** a language from the usual list, and “the smallest class that contains it”.

Ask in this order. Finite memory? One stack without guessing? One stack with guessing? Only the input cells?
Always an answer? A yes when it is yes?

:::machine{#fig-map spec="toc-09-whole-map" depth="quick"}
:::

*Place them yourself* gives you a language and asks for its ring.

::::example{#ex-map level="gate" title="The square lengths" depth="quick"}
Which is the smallest class for $\{a^{n^2} \mid n \ge 1\}$?

:::step{why="Over one letter, every context-free language is regular, and regular lengths repeat with a fixed gap."}
The gaps between squares keep growing: 3, 5, 7. So it is not context-free.
:::

:::step{why="Counting to n² needs no more cells than the input has."}
An LBA can mark off 1, then 3, then 5 cells, and see whether it ends exactly.
:::

:::answer
Context-sensitive.
:::
::::

:::trap{#trap-csl title="Recursive is larger than context-sensitive" depth="quick"}
Every context-sensitive language is recursive. The converse is false: some decidable problems need far more cells
than the input has.
:::

:::trick{#trick-gaps title="One letter: look at the gaps" depth="quick"}
List the lengths. Gaps that repeat in the end: regular. Gaps that keep growing: not even context-free.

- **Works when:** the alphabet has **one** letter.
- **Fails when:** there are two letters. $a^nb^n$ has lengths 0, 2, 4, … and is not regular.
- **Example:** lengths 1, 4, 9, 16: gaps 3, 5, 7. Lengths 2, 5, 8: always 3, so regular.
:::

:::practice{id="nx-toc-09-04-q04" view="row" title="Context-sensitive but not context-free" depth="quick"}
:::
:::practice{id="nx-toc-09-04-q05" view="row" title="Which statements about the map are true?" depth="quick"}
:::
:::practice{id="nx-toc-09-04-q09" view="row" title="What stays context-sensitive?" depth="quick"}
:::
:::practice{id="nx-toc-09-04-q06" view="row" title="How long can an LBA run without looping?" depth="quick"}
:::

:::proof{#csl-proper of="some recursive language is not context-sensitive" depth="deep"}
List all type 1 grammars as $G_1, G_2, G_3, \ldots$ and all strings as $w_1, w_2, w_3, \ldots$ Let
$D = \{w_i \mid w_i \notin L(G_i)\}$.

D is recursive: find $i$, then decide whether $G_i$ makes $w_i$. This always ends, because the strings on the way
to $w_i$ are never longer than $w_i$, and there are finitely many of those.

D is not context-sensitive. If $D = L(G_k)$, then $w_k \in D$ exactly when $w_k \notin L(G_k) = D$. That is
impossible.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Type 3 regular, 2 context-free, 1 context-sensitive, 0 RE. The worst rule decides.
- Two symbols on the left: not context-free. A right side that shrinks: type 0.
- Left linear and right linear rules together: only type 2.
- Nested pairs are context-free. **Copies and crossing matches** are context-sensitive.
- An LBA uses only the input cells. Its languages are recursive, and closed under complement.
- Regular ⊂ DCFL ⊂ CFL ⊂ CSL ⊂ recursive ⊂ RE ⊂ all languages. Every step is strict.
:::
