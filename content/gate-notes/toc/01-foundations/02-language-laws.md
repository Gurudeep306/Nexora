---
id: language-laws
subject: toc
chapter: foundations
title: Powers, laws and counting
order: 2
prerequisites: [strings-languages]
pyq_topics: [toc/regular]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count and every law is worked out by _checks/toc/ch01_lessons.py, ch01_practice.py and ch01_tricks.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch01_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapters 0 and 1; Hopcroft, Motwani and Ullman, chapters 1 and 3."
updated: "2026-12-22"
---

Is $(L_1L_2)^* = L_1^*L_2^*$? It looks right, and it is wrong. This lesson gives you a quick way to break
a false claim about languages, and the four counts that GATE keeps asking for.

## Powers, and when they stop growing

**Spot it:** $L^0$, $L^i = L^{i-1}L$, and “the smallest $k$ with $L^k = L^{k+1}$”.

Over one letter, a string is just its length. So joining strings means **adding lengths**. Draw a dot
for each length.

:::strings{#fig-powers spec="toc-01-powers" depth="quick"}
:::

**Rule:** if $\varepsilon \in L$, each power contains the one before. Stop at the first that adds nothing.

::::example{#ex-powers level="gate" title="It settles, but not at 0*" depth="quick"}
$L = \{\varepsilon\} \cup \{0^n \mid n \ge 2\}$. Find the smallest $k$ with $L^k = L^{k+1}$.

:::step{why="L⁰ is always {ε}. Never skip it."}
$L^0 = \{\varepsilon\} \ne L^1$, so $k = 0$ fails.
:::

:::step{why="Add two lengths from 0, 2, 3, 4, … and look for something new."}
Every sum is 0 or at least 2. So $L^2 = L^1$.
:::

:::answer
$k = 1$. The length 1 never appears, so the powers settle without reaching $0^*$.
:::
::::

:::trick{#machine-lengths title="When L is drawn as a machine" depth="quick"}
Start at length 0 and add 1 for every arrow. Each time you stand on a double circle, that length is in $L$. Then add lengths.

- **Works when:** the alphabet has one letter.
- **Fails when:** it has two. `ab` and `ba` have the same length, and a machine may accept only one.
- **Example:** double circles after 0, 1, 3, 5, … arrows: $L$ has $\varepsilon$ and the odd lengths.
:::

:::trick{#no-eps-no-stop title="No ε? Then it does not settle" depth="quick"}
If the shortest string of $L$ has length $m \ge 1$, the shortest in $L^k$ has length $km$. So no two powers are equal.

- **Works when:** $L$ has a string, but not $\varepsilon$.
- **Fails when:** $L = \varnothing$. Then $L^1 = L^2 = \varnothing$, and $k = 1$.
- **Example:** $0^+$ does not settle, but $0^*$ settles at $k = 1$.
:::
:::pyq{id="cse-2018-cs-52" view="row" title="The order of a language" tests="fig-powers,ex-powers,machine-lengths" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q01" view="row" title="Remainders 1 and 2" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q02" view="row" title="When is L⁺ the same as L*?" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q03" view="row" title="Which language never settles?" depth="quick"}
:::

## Read a language backwards

**Spot it:** $w^R$, $L^R$ or “the reversal of”.

$w^R$ is $w$ read from right to left. $L^R$ does this to every string of $L$.

:::strings{#fig-reverse spec="toc-01-reverse" depth="quick"}
:::

**Rule:** $(L_1L_2)^R = L_2^R\,L_1^R$, $(L_1 \cup L_2)^R = L_1^R \cup L_2^R$ and $(L^*)^R = (L^R)^*$. Only a join changes
its order.

::::example{#ex-reverse level="medium" title="Turn a whole expression round" depth="quick"}
Find the reversal of $(ab)^*c$.

:::step{why="The expression is a join of two parts, so the parts change places."}
$((ab)^*c)^R = c^R\,((ab)^*)^R$
:::

:::step{why="The star stays outside, and the reversal goes in."}
$c\,((ab)^R)^* = c\,(ba)^*$
:::

:::answer
$c(ba)^*$. Check with one string: `ababc` backwards is `cbaba`.
:::
::::

:::trick{#read-back title="Write it from right to left" depth="quick"}
Write the expression from its right end to its left end. Each star travels with its own letter or bracket.

- **Works when:** it is built from joins, unions and stars.
- **Fails when:** it has another operation. The prefixes of `ab` read backwards are $\varepsilon$, `a`, `ba`. The prefixes of `ba` are $\varepsilon$, `b`, `ba`.
- **Example:** $ab^*c$ becomes $cb^*a$.
:::
:::practice{id="nx-toc-01-02-q04" view="row" title="The reversal of a product with a star" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q05" view="row" title="Strings that read the same both ways" depth="quick"}
:::

## True for every language?

**Spot it:** “for all languages $L_1$ and $L_2$”, and two expressions that look alike.

A law must hold for **every** choice. So look for one choice that breaks it.

:::strings{#fig-laws spec="toc-01-laws" depth="quick"}
:::

**Rule:** joining spreads over $\cup$, but not over $\cap$. Star spreads over neither, and
$(L_1 \cup L_2)^* = (L_1^*L_2^*)^*$.

::::example{#ex-laws level="gate" title="Break it, or prove it" depth="quick"}
Is $(L_1 \cap L_2)^* = L_1^* \cap L_2^*$ for all languages?

:::step{why="Single letters first."}
$\{a\}$ and $\{b\}$ give $\{\varepsilon\}$ on both sides. Nothing is decided.
:::

:::step{why="A star can build the same string from different pieces. Use that."}
Take $\{a\}$ and $\{aa\}$. Left: $\varnothing^* = \{\varepsilon\}$. Right: `aa` is in both stars.
:::

:::answer
**No.** One choice is enough.
:::
::::

:::trick{#test-small title="Test with tiny sets" depth="quick"}
Put $L_1 = \{a\}$ and $L_2 = \{b\}$ and compare the shortest strings. No difference? Put $\varepsilon$ into a set, or use $\{a\}$ and $\{aa\}$.

- **Works when:** you want to break a claim. One difference is enough.
- **Fails when:** you want to prove one. $L_1(L_2 \cap L_3) = L_1L_2 \cap L_1L_3$ passes for single letters and breaks for $\{\varepsilon, a\}, \{a\}, \{\varepsilon\}$.
- **Example:** $(L_1L_2)^*$ has no `a`, but $L_1^*L_2^*$ has.
:::

:::trick{#sandwich title="A star over a mixture" depth="quick"}
If the inside holds all of $L_1 \cup L_2$ and is built from their pieces only, its star is $(L_1 \cup L_2)^*$. Do not expand it.

- **Works when:** both $L_1$ and $L_2$ are in the inside alone.
- **Fails when:** one is missing. In $(L_1^*L_2)^*$, every string except $\varepsilon$ ends with a piece of $L_2$.
- **Example:** $(L_1^*L_2^*)^*$ and $(L_1^* \cup L_2)^*$ both equal $(L_1 \cup L_2)^*$.
:::
:::pyq{id="cse-2003-cs-7" view="row" title="All strings, with joining" tests="fig-laws" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q06" view="row" title="Four claims about star" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q07" view="row" title="Star and plus, joined" depth="quick"}
:::

## Count subsequences and languages

**Spot it:** “how many **subsequences**” or “how many **languages** over $\Sigma$”.

A **subsequence** may skip symbols, but it keeps their order. For each symbol you keep it or leave it.

:::strings{#fig-choose spec="toc-01-choose" depth="quick"}
:::

**Rule:** $2^n$ subsequences when all $n$ symbols differ, with $\varepsilon$. A language is the same choice made
for whole strings: $N$ strings give $2^N$ languages.

::::example{#ex-choose level="medium" title="Languages of short strings" depth="quick"}
How many languages over $\{0, 1\}$ contain only strings of length 3?

:::step{why="First count the strings you may choose from."}
$2^3 = 8$ strings.
:::

:::step{why="Each string is in the language or not."}
$2^8$ choices, and $\varnothing$ is one of them.
:::

:::answer
**256**
:::
::::

:::trick{#one-less title="All strings up to length n" depth="quick"}
Over two letters there are $2^{n+1} - 1$ strings of length 0 to $n$: one less than the next power.

- **Works when:** the alphabet has two letters.
- **Fails when:** it has $k > 2$. Then divide by $k - 1$. Three letters up to length 2 give $26 / 2 = 13$, not 26.
- **Example:** length at most 3 over $\{0, 1\}$: $16 - 1 = 15$.
:::

:::trick{#double-take-back title="A letter comes back: double, then take back" depth="quick"}
Start with 1 and double for each letter. If the letter came before, subtract the number you had just before its last visit.

- **Works when:** you count different **subsequences**.
- **Fails when:** the question says **substrings**. `abab` has 12 subsequences and 8 substrings.
- **Example:** `aba`: 1, 2, 4, then $8 - 1 = 7$.
:::
:::practice{id="nx-toc-01-02-q08" view="row" title="Four letters, one of them twice" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q09" view="row" title="Languages of strings up to length 2" depth="quick"}
:::

## Count strings that avoid a pattern

**Spot it:** “strings of length $n$ with no two consecutive 1s”, or a choice of recurrences.

Grow only the good strings. A string that breaks the rule stays broken, so drop it at once.

:::strings{#fig-grow spec="toc-01-grow" depth="quick"}
:::

**Rule:** with no `11`, a good string ends in 0 after any good string, or in 01 after any good string. So
$x_n = x_{n-1} + x_{n-2}$, with $x_1 = 2$ and $x_2 = 3$.

::::example{#ex-grow level="gate" title="No 000" depth="quick"}
How many binary strings of length 5 do not contain `000`?

:::step{why="Look at what comes after the last 1."}
A long good string ends in `1`, `10` or `100`. So $x_n = x_{n-1} + x_{n-2} + x_{n-3}$.
:::

:::step{why="Three steps back need three first values."}
$x_0, x_1, x_2 = 1, 2, 4$. Then 7, 13, 24.
:::

:::answer
**24**
:::
::::

:::trick{#test-recurrence title="Let small numbers pick the recurrence" depth="quick"}
Count lengths 1 to 4 by hand and put them into every option. Wrong recurrences die.

- **Works when:** the options give different numbers so far.
- **Fails when:** you stop too early. With no `111` the counts start 1, 2, 4, so $2x_{n-1}$ looks right. The next is 7.
- **Example:** no `11`: 2, 3, 5, 8. Only $x_{n-1} + x_{n-2}$ gives 5 and 8.
:::
:::pyq{id="cse-2016-1-cs-2" view="row" title="Which recurrence for no 11?" tests="fig-grow,test-recurrence" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-49" view="row" title="Now with two consecutive 1s" tests="fig-grow,test-recurrence" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q10" view="row" title="Length 6, no 111" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q12" view="row" title="Three letters, only aa is banned" depth="quick"}
:::

## No equal neighbours, and at least one pair

**Spot it:** “no two adjacent symbols are equal”, “no two ones are adjacent”, or “at least one”.

Each new symbol only has to avoid the one before it.

:::strings{#fig-twins spec="toc-01-twins" depth="quick"}
:::

**Rule:** strings with **at least one** equal pair $=$ all strings $-$ strings with none.

::::example{#ex-gaps level="gate" title="Four 0s, two 1s, and the 1s apart" depth="quick"}
How many binary strings have four 0s and two 1s, with no two 1s together?

:::step{why="The 0s have no rule. Put them down first."}
`_0_0_0_0_` has 5 gaps, the two ends included.
:::

:::step{why="Two 1s in one gap would touch, so each gap takes at most one."}
Choose 2 of the 5 gaps: $\binom{5}{2}$.
:::

:::answer
**10**. In general, $n$ zeros and $k$ ones give $\binom{n+1}{k}$.
:::
::::

:::trick{#first-then-less title="First symbol free, then one less" depth="quick"}
If equal neighbours are banned, there are $k$ choices for the first symbol and $k - 1$ for each later one: $k(k-1)^{n-1}$.

- **Works when:** **every** equal pair is banned.
- **Fails when:** only one pair is. With no `11`, length 3 has 5 strings, not $2 \cdot 1 \cdot 1 = 2$.
- **Example:** three letters, length 4: $3 \cdot 2^3 = 24$.
:::
:::pyq{id="cse-2025-1-cs-20" view="row" title="At least one equal pair" tests="first-then-less" depth="quick"}
:::
:::pyq{id="cse-1999-a-3" view="row" title="n zeros, k ones, no two ones together" tests="ex-gaps" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q11" view="row" title="At least one 00" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q13" view="row" title="Three 1s among six 0s" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $L^0 = \{\varepsilon\}$. If $\varepsilon \in L$, stop at the first power that adds nothing.
- Reversal turns a join round, and leaves unions and stars in place.
- To break a claim, try $\{a\}, \{b\}$, then a set with $\varepsilon$, then $\{a\}, \{aa\}$.
- $(L_1 \cup L_2)^* = (L_1^*L_2^*)^*$, but $(L_1L_2)^* \ne L_1^*L_2^*$.
- Subsequences of $n$ different letters: $2^n$. Languages from $N$ strings: $2^N$.
- No `11`: $x_n = x_{n-1} + x_{n-2}$. Equal neighbours banned: $k(k-1)^{n-1}$. “At least one” is all minus none.
:::

Next: [read and run a DFA](lesson:dfa), a machine that decides whether a string is in a language.
