---
id: chomsky-hierarchy
subject: toc
chapter: turing-machines
title: The Chomsky hierarchy
order: 4
prerequisites: [decidable-recognisable, grammars]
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

A city has a bicycle path, a street and a motorway. Everything that may use the path may also use the street. For a letter you do not need a lorry. You have met five kinds of machines by now, and the question is always the same: what is the **smallest** one that does the job?

:::why{#why-chomsky-hierarchy}
- **The problem:** you have many classes, each with its own machine and its own grammar. How do they fit together?
- **The obvious way:** always take the strongest one.
- **Where it hurts:** the stronger the machine, the less you can find out about it. For a DFA every question has an answer. For a Turing machine hardly any has.
- **The idea:** put them inside each other, from small to large. In the 1950s Noam Chomsky did this with grammars: the more a rule is allowed to do, the larger the class.
:::

:::viz{#story-ladder-viz spec="toc-09-story-ladder" mode="animate"}
:::

:::terms{#terms-chomsky-hierarchy}
- **Type 3, 2, 1, 0:** four kinds of grammars. The smaller the number, the more is allowed.
- **Context:** the neighbours of a variable. In type 1 a rule may look at them.
- **LBA:** a Turing machine that has only as much paper as the input is long.
- **CSL:** a context-sensitive language, the kind an LBA accepts.
- **Production:** another word for a rule.
- **Strict:** the larger class really holds more.
:::

:::world{#world-chomsky-hierarchy}
- **A compiler climbs this ladder:** words are found with type 3, sentences with type 2, and “is the name declared?” needs more, so it uses a table.
- **Search in a text** is type 3 and therefore quick.
- **Data files:** the nesting of JSON is type 2. “The same key must not appear twice” is not.
:::

**The chapter so far:** the machine, its variants and its two kinds of yes. This lesson puts everything since Chapter 1 on one map.

## Four types, four machines

**One difference in each step:**

- Type 3 may only add letters at one end. So states are enough.
- Type 2 may grow in the middle. So something must be remembered, in a pile.
- Type 1 may look at neighbours, but never shrink. So the paper of the input is enough.
- Type 0 may do everything, shrink too. So nobody knows how much paper is needed on the way.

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

**Picture it:** a chain is as weak as its weakest link. A grammar is as free as its freest rule.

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

:::step{why="The lengths go from 1 to 4, 1 to 3, 2 to 2 and 2 to 2."}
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

::::example{#ex-gates-regular view="row" level="easy" title="Variable at the end" adds="mixing single letters and right-linear rules" depth="quick"}
What type is $S \to aS \mid bA$, $\;A \to b$? What does it generate?

:::step{why="Every rule has one variable on the left and at most one on the right, at the right end."}
Type 3.
:::

:::step{why="S adds a’s until it turns into bA, and A can only become b."}
Some a’s, then b, then b.
:::

:::answer
Type 3, and the language is $a^*bb$.
:::

:::machine{#fig-ex-gates-regular spec="toc-09-gates-regular" depth="quick"}
:::
::::

::::example{#ex-gates-empty view="row" level="medium" title="A rule with ε" adds="context-free grammars may shrink a variable" depth="quick"}
$S \to aSb \mid \varepsilon$ shrinks S to nothing. Is this grammar type 2, type 1 or type 0?

:::step{why="One variable on every left side is all that type 2 asks."}
So it is type 2.
:::

:::step{why="Type 1 allows S → ε only if S is on no right side."}
As written, it is not type 1. An equal grammar is: $S \to A \mid \varepsilon$, $A \to aAb \mid ab$.
:::

:::answer
Type 2. The **languages** still sit inside each other.
:::

:::machine{#fig-ex-gates-empty spec="toc-09-gates-empty" depth="quick"}
:::
::::

::::example{#ex-gates-shrink view="row" level="gate" title="One rule out of four" adds="one shrinking rule outweighs all the others" depth="quick"}
What type is $S \to aSB \mid ab$, $\;aB \to Ba$, $\;bB \to b$?

:::step{why="Two symbols stand on a left side."}
Not type 2 or 3.
:::

:::step{why="This rule makes the string shorter, and type 1 never allows that."}
bB → b goes from 2 symbols to 1.
:::

:::answer
Type 0. With $bB \to bb$ instead it would be type 1.
:::

:::machine{#fig-ex-gates-shrink spec="toc-09-gates-shrink" depth="quick"}
:::
::::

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

**Picture it:** people stand in the wrong order in a row. Two neighbours may change places. After enough changes everybody stands where they should.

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

::::example{#ex-derive-regular view="row" level="easy" title="Big rules, small language" adds="the type of the grammar is not the type of the language" depth="quick"}
$S \to aB$, $\;aB \to aaB \mid ab$. The grammar is type 1. What does it generate?

:::step{why="The second rule adds one a in front of B. The third ends it."}
a, aa, aaa, … and then one b.
:::

:::answer
$a^nb$ with $n \ge 1$. The language is **regular**.
:::

:::machine{#fig-ex-derive-regular spec="toc-09-derive-regular" depth="quick"}
:::
::::

::::example{#ex-derive-loose view="row" level="medium" title="A rule without its context" adds="what a missing context lets through" depth="quick"}
In the grammar for $a^nb^nc^n$ the last rule $bB \to bb$ is replaced by $B \to b$. The first rules are $S \to aSBc \mid aBc$, with $cB \to Bc$. Which strings of length 6 come out?

:::step{why="B may now turn into b before it has passed the c."}
From aaBcBc, turn both at once: `aabcbc`.
:::

:::step{why="The second B may also pass the c first, as in the old grammar."}
`aabbcc`
:::

:::answer
Both. The context b was there to force the order.
:::

:::machine{#fig-ex-derive-loose spec="toc-09-derive-loose" depth="quick"}
:::
::::

::::example{#ex-derive-count view="row" level="gate" title="How many orders are possible?" adds="count the strings of a loose grammar" depth="quick"}
The grammar $S \to aSBc \mid aBc$, $\;cB \to Bc$, $\;B \to b$ makes strings with 3 a’s. How many different ones?

:::step{why="It starts as aaa BcBcBc, and a B only ever moves left past a c."}
Read from the left, there are never more c’s than b’s.
:::

:::step{why="The b’s and c’s behave like opening and closing brackets."}
3 pairs of brackets: 5 ways.
:::

:::answer
**5** strings, from `aaabbbccc` to `aaabcbcbc`.
:::
::::

:::practice{id="nx-toc-09-04-q07" view="row" title="Count the steps of a derivation" depth="quick"}
:::
:::practice{id="nx-toc-09-04-q08" view="row" title="Letters that swap freely" depth="quick"}
:::

## Programming-language features and their class

**Picture it:** do you need the thing you stored last, or the one you stored first? In the first case a pile is enough. In the second it is not.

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

::::example{#ex-scanner view="row" level="easy" title="Comments, flat and nested" adds="nesting is where regular ends" depth="quick"}
A comment runs from `/*` to the first `*/`. Which class finds it? What changes if comments may stand inside comments?

:::step{why="Flat: only “inside or outside” must be remembered."}
Regular.
:::

:::step{why="Nested: the depth must be counted, without a limit."}
Not regular. One counter is enough.
:::

:::answer
Flat: regular. Nested: deterministic context-free.
:::

:::machine{#fig-ex-scanner spec="toc-09-scanner" depth="quick"}
:::
::::

::::example{#ex-nested view="row" level="medium" title="One counter for the depth" adds="the counter may never go below zero" depth="quick"}
Write ( for `/*` and ) for `*/`. Two tests decide whether the nesting is right. Which?

:::step{why="A closing sign needs an open comment."}
The counter never falls below 0.
:::

:::step{why="Every comment must be closed."}
At the end it is 0.
:::

:::answer
Both are needed: `)(` ends at 0 but fails the first test, `(()` fails the second.
:::

:::machine{#fig-ex-nested spec="toc-09-nested" depth="quick"}
:::
::::

::::example{#ex-crossing view="row" level="gate" title="Two procedures, two calls" adds="crossing pairs can be split into two context-free checks" depth="quick"}
f has n parameters and g has m. Later f is called with n arguments and g with m: $a^nb^mc^nd^m$. Which class is it, and is it an intersection of two CFLs?

:::step{why="The arcs a to c and b to d cross."}
Not context-free. An LBA can cross off pairs, so it is context-sensitive.
:::

:::step{why="One stack can do either check alone."}
$\{a^nb^mc^nd^k\} \cap \{a^kb^mc^nd^m\}$
:::

:::answer
Context-sensitive, and yes: two CFLs whose intersection is no CFL.
:::

:::machine{#fig-ex-crossing spec="toc-09-crossing" depth="quick"}
:::
::::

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

**Picture it:** boxes in boxes. Look for the smallest one into which your language fits, and begin with the inner one.

**Spot it:** a language from the usual list, and “the smallest class that contains it”.

Ask in this order. Finite memory? One stack without guessing? One stack with guessing? Only the input cells?
Always an answer? A yes when it is yes?

:::machine{#fig-map spec="toc-09-whole-map" depth="quick"}
:::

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
Some decidable problems need far more cells than the input has.
:::

:::trick{#trick-gaps title="One letter: look at the gaps" depth="quick"}
List the lengths. Gaps that repeat: regular. Gaps that keep growing: not context-free.

- **Works when:** the alphabet has **one** letter.
- **Fails when:** there are two letters. $a^nb^n$ has lengths 0, 2, 4, … and is not regular.
- **Example:** lengths 1, 4, 9, 16: gaps 3, 5, 7. Lengths 2, 5, 8: regular.
:::

::::example{#ex-three-small view="row" level="easy" title="Three languages that look alike" adds="a small word in the condition changes the class" depth="quick"}
Place $\{a^nb^m\}$, $\{a^nb^n\}$ and $\{a^nb^n\} \cup \{a^nb^{2n}\}$ in their smallest classes.

:::step{why="Free numbers need no counting."}
Regular.
:::

:::step{why="Equal numbers need one stack, and no choice."}
Deterministic context-free.
:::

:::step{why="With two rules the machine must guess which one holds."}
Context-free, not deterministic.
:::

:::answer
Regular, DCFL, CFL.
:::

:::machine{#fig-ex-three-small spec="toc-09-three-small" depth="quick"}
:::
::::

::::example{#ex-complements view="row" level="medium" title="When the complement is easier" adds="a mistake is easier to find than a proof" depth="quick"}
$ww$ is not context-free. What about its complement over $\{a, b\}$?

:::step{why="A string outside has odd length, or two letters that should agree and differ."}
Guess the two places. One stack checks that their distance is right.
:::

:::answer
The complement is **context-free**. So the CFLs are not closed under complement, and this is an example.
:::

:::machine{#fig-ex-complements spec="toc-09-complements" depth="quick"}
:::
::::

::::example{#ex-prime-length view="row" level="gate" title="Prime lengths" adds="try divisors without extra cells" depth="quick"}
Which is the smallest class for $\{a^p \mid p$ is prime$\}$?

:::step{why="Over one letter, context-free means regular. Regular lengths repeat with a fixed gap."}
The primes have gaps of any size. Not context-free.
:::

:::step{why="It marks off blocks of d cells on the input itself, for d = 2, 3, …, and needs no other cells."}
An LBA can do this.
:::

:::answer
Context-sensitive.
:::

:::machine{#fig-ex-prime-length spec="toc-09-prime-length" depth="quick"}
:::
::::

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

Next: [more languages than machines](lesson:countability).
