---
id: regex
subject: toc
chapter: regular-expressions
title: Read, write and compare expressions
order: 1
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 45
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every expression, count and machine is worked out by _checks/toc/ch04_lessons.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch04_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 1.3."
updated: "2026-12-22"
---

A regular expression is a recipe for strings. GATE asks five things about it: what it makes, how to
write one, whether two are equal, what it misses, and how many short strings it makes. Each has a
fixed method, and none needs a machine.

## Three operations

An expression is built from single symbols with three operations: **union** $+$, **concatenation**
(one after the other) and **star** $*$.

:::regex{#fig-operators spec="toc-04-operators" depth="quick"}
:::

:::definition{#regex-def term="Regular expression" depth="quick"}
$\varnothing$, $\varepsilon$ and every symbol are expressions. If $r$ and $s$ are expressions, so are
$(r+s)$, $(rs)$ and $r^*$. Star binds first, then concatenation, then union, so $a+bc^*$ means
$a+(b(c^*))$. Some papers write $\cup$ or $\mid$ for $+$, and $r^+$ for $rr^*$.
:::

Star means zero or more rounds, and **each round may choose again**. So $(a+b)^*$ makes `ab`, but
$a^*+b^*$ does not.

## Which language is this?

**Spot it:** one expression and four sentences that describe it.

Cross out the parts that make anything, such as $(0+1)^*$. **What is left is the condition.** Then test
your sentence on the shortest strings.

:::regex{#fig-read spec="toc-04-read" depth="quick"}
:::

::::example{#ex-read level="easy" title="Fixed symbols between free parts" depth="quick"}
Describe $(0+1)^*1(0+1)^*0$ in words.

:::step{why="Free parts say nothing, so look only at what is fixed."}
A fixed 1 somewhere, and a fixed 0 at the very end.
:::

:::step{why="The shortest string shows whether the fixed parts may touch."}
With both free parts empty you get `10`.
:::

:::answer
All strings that contain a 1 and end with 0.
:::
::::

:::pyq{id="cse-2009-cs-15" view="row" title="Two fixed 0s" tests="ex-read,fig-read" depth="quick"}
:::
:::pyq{id="it-2008-it-5" view="row" title="Exactly two 1s" tests="ex-read" depth="quick"}
:::
:::pyq{id="it-2005-cs-5" view="row" title="Finite or infinite?" tests="fig-operators" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q01" view="row" title="What does it avoid?" depth="quick"}
:::

## Write one for a condition

**Spot it:** “which expression represents the set of all strings with…”

Take one long string from the language. Cut it at the symbol the condition talks about. Each kind of
block becomes one piece, and a repeating block gets the star.

:::regex{#fig-write spec="toc-04-write" depth="quick"}
:::

:::trap{#trap-lost title="A wrong option loses one short string" depth="quick"}
Options often miss strings that start with 0, end with 0, or have no 1 at all. Test $\varepsilon$, `0`,
`1`, `01` and `10` on every option.
:::

::::example{#ex-write level="medium" title="Every a is followed by bb" depth="quick"}
Write an expression over $\{a,b\}$ in which every a is directly followed by two b's.

:::step{why="Cut before each a and see which blocks can exist."}
A block is a lone b, or an a that brings its two b's: `abb`.
:::

:::step{why="Blocks may come in any order, so choose again in each round."}
Union inside, star outside.
:::

:::answer
$(b+abb)^*$. It makes $\varepsilon$, `b` and `abb`, and it cannot make `ab`.
:::
::::

:::pyq{id="cse-2020-cs-7" view="row" title="Odd number of 1s" tests="fig-write,trap-lost" depth="quick"}
:::

:::note{#note-2020 title="About GATE 2020" depth="quick"}
As printed, no option is perfect. D makes only strings with an odd number of 1s, but it cannot make
`01`. B misses `10`, C misses `01`, and A makes `1111`, which has an even number. D is the accepted key.
:::
:::pyq{id="cse-2016-1-cs-18" view="row" title="Both 00 and 11" tests="ex-write" depth="quick"}
:::
:::pyq{id="cse-2010-cs-39" view="row" title="Even number of 1s" tests="fig-write,trap-lost" depth="quick"}
:::
:::pyq{id="cse-1998-a-56-b" view="row" title="Exactly k 1s after every 0" tests="ex-write" depth="quick"}
:::
:::pyq{id="cse-1998-b-74-a" view="row" title="Identifiers up to six long" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-1997-a-44" view="row" title="No 100 inside" tests="ex-write,trap-lost" depth="quick"}
:::
:::pyq{id="cse-1995-a-9" view="row" title="A letter first" tests="fig-operators" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q02" view="row" title="Every 1 needs a 0 behind it" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q03" view="row" title="Even length, two ways" depth="quick"}
:::

## Equal, contained or different?

**Spot it:** “equivalent”, “denotes the same set as”, or $\subset$ between two expressions.

Feed the shortest strings to both. **One witness settles “different”.** For “equal”, use an identity
you know, or show that each side can copy the rounds of the other.

:::regex{#fig-same spec="toc-04-same" depth="quick"}
:::

Identities worth knowing by heart:

- $(r^*)^* = r^*$ and $(\varepsilon+r)^* = r^*$
- $(r+s)^* = (r^*s^*)^* = (r^*+s^*)^* = (r^*s)^*r^*$
- $(rs)^*r = r(sr)^*$

::::example{#ex-same level="gate" title="Two stars, one language?" depth="quick"}
Is $(a+ab)^*$ the same as $a^*(ab)^*$?

:::step{why="The left side may choose again in each round. The right side fixes an order."}
Look for a string that has an a-block after an `ab`-block: `aba`.
:::

:::step{why="A witness counts only if exactly one side makes it."}
Left: `ab`, then `a`. Right: after `ab` only more `ab` may follow, so no.
:::

:::answer
Different. $a^*(ab)^*$ is a proper subset, with witness `aba`.
:::
::::

:::pyq{id="it-2007-cs-73" view="row" title="Another way to write R" tests="fig-same" depth="quick"}
:::
:::pyq{id="it-2004-it-7" view="row" title="Which one is not (a+b+c)*?" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-2003-cs-14" view="row" title="Two orders of the same star" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-4" view="row" title="A star inside a star" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-1998-a-9" view="row" title="A inside B, or equal?" tests="ex-same" depth="quick"}
:::
:::pyq{id="cse-1996-a-8" view="row" title="Two of these four" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-xvii" view="row" title="Which identities hold?" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-1991-a-3-xiii" view="row" title="Three expressions, one inside another" tests="ex-same" depth="quick"}
:::

:::note{#note-old title="About 2007 and 1992" depth="quick"}
In 2007 options C and D are printed the same, and C is the key. In 1992 option B has lost its outer
star: read $(r^*s^*)^*$.
:::
:::practice{id="nx-toc-04-01-q04" view="row" title="Another form of (a+ba)*" depth="quick"}
:::

## What does it miss?

**Spot it:** “shortest string not in the language”, or “which set does not contain 1101?”

Go length by length and stop at the first string that cannot be made. To test one string, mark every
symbol of the expression that could have made the latest symbol. No mark left means no match.

:::regex{#fig-miss spec="toc-04-shortest-out" depth="quick"}
:::

::::example{#ex-miss level="medium" title="Find the first gap" depth="quick"}
Find the shortest string over $\{a,b\}$ that $a^*(ba)^*b^*$ cannot make.

:::step{why="Each star may be empty, so short strings come easily."}
Length 0 and 1 are fine. Length 2: `aa`, `ab`, `ba`, `bb` are all fine.
:::

:::step{why="After (ba)* only b's may follow, so try to force one more a."}
`baa` needs an a after `ba` that is not part of another `ba`.
:::

:::answer
Length 3, for example `baa`.
:::
::::

:::pyq{id="cse-2014-3-cs-15" view="row" title="Length of the shortest gap" tests="fig-miss,ex-miss" depth="quick"}
:::
:::pyq{id="cse-1998-a-12" view="row" title="Where does 1101 not fit?" tests="fig-miss" depth="quick"}
:::

:::note{#note-1998 title="About 1998" depth="quick"}
Option D cannot make `1101` either: it can end only in 0 or be empty. The accepted key is C.
:::
:::practice{id="nx-toc-04-01-q05" view="row" title="The first string it misses" depth="quick"}
:::

## Count matching strings

**Spot it:** “the number of strings of length at most 5 which are in r but not in s”.

Make one row for each length. Count each expression by its shape, then **take away the overlap once**.
The overlap is nearly always $\varepsilon$, the single symbols, and the strings of one symbol.

:::regex{#fig-count spec="toc-04-count" depth="quick"}
:::

**Rule:** there are $2^{n+1}-1$ binary strings of length at most $n$.

::::example{#ex-count level="gate" title="In one of the two" depth="quick"}
How many strings of length at most 4 are in $a^*b$ or in $ab^*$?

:::step{why="One star and one fixed symbol give one string for each length from 1."}
$a^*b$ has 4 strings and $ab^*$ has 4 strings.
:::

:::step{why="A string in both would be counted twice."}
Both make `ab`, and nothing else is common.
:::

:::answer
$4 + 4 - 1 = 7$.
:::
::::

:::pyq{id="cse-2024-1-cs-51" view="row" title="In neither r nor s" tests="fig-count,ex-count" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-52" view="row" title="Length 4 or less" tests="ex-count,ex-read" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q06" view="row" title="What a three-part star misses" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q07" view="row" title="Blocks of length 1 and 2" depth="quick"}
:::

## Now write one

Any correct answer passes. A wrong one gets the shortest string it gets wrong.

:::regex{#try-write spec="toc-04-try-different-ends" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Star first, then concatenation, then union. Every round of a star chooses again.
- Read: ignore the free parts. The fixed symbols are the condition.
- Write: cut a string at the special symbol, one piece for each kind of block, star the repeating one.
- Compare: $\varepsilon$ and short strings first. One witness proves “different”.
- $r^*s^*$ fixes an order. $(r+s)^*$ does not.
- Missing string: go length by length and stop at the first gap.
- Count: by length, and take the overlap away once.
:::

Next: [turn an expression into a machine](lesson:regex-to-automaton).
