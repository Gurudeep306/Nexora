---
id: strings-languages
subject: toc
chapter: foundations
title: Strings, languages and the operations on them
order: 1
prerequisites: []
pyq_topics: [toc/regular]
est_minutes: 35
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, set and cut is worked out by _checks/toc/ch01_lessons.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch01_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapters 0 and 1; Hopcroft, Motwani and Ullman, chapter 1."
updated: "2026-12-22"
---

The set $\varnothing$ has no strings. How many strings does $\varnothing^*$ have? If you said zero, GATE
has a mark waiting for you to lose. By the end of this lesson you can read any language written in set
notation and compute with it.

## A language is a set of strings

Start with a few symbols, the **alphabet** $\Sigma$. Write them one after another and you get a
**string**. A **language** is any set of strings you choose to keep.

:::strings{#fig-languages spec="toc-01-languages" depth="quick"}
:::

$\Sigma^k$ is all strings of length $k$, so it has $\lvert\Sigma\rvert^k$ strings. $\Sigma^*$ is all
strings of every length. A language is a part of $\Sigma^*$.

:::definition{#string-def term="The empty string ε" depth="quick"}
$\varepsilon$ is the string with no symbols: $\lvert\varepsilon\rvert = 0$.
Joining it changes nothing: $\varepsilon w = w\varepsilon = w$. It is not a symbol, and it is not the
empty set.
:::

:::trick{#read-sets title="Read set notation with small numbers" depth="quick"}
For $\{a^nb^n \mid n \ge 0\}$, put $n = 0, 1, 2$ and write the strings: $\varepsilon$, `ab`, `aabb`.
Three strings show the pattern, and they are the first thing to test against the options.
:::

## Three ways to combine languages

**Join:** $L_1L_2$ takes one string from $L_1$, then one from $L_2$.

:::strings{#fig-join spec="toc-01-join" depth="quick"}
:::

So $\lvert L_1L_2\rvert \le \lvert L_1\rvert \cdot \lvert L_2\rvert$. Two pairs can give the same string.

:::definition{#star-def term="Power and star" depth="quick"}
**Power:** $L^k$ joins exactly $k$ strings of $L$, and $L^0 = \{\varepsilon\}$.

**Star:** any number of strings, zero included: $L^* = L^0 \cup L^1 \cup L^2 \cup \cdots$

**Plus:** at least one string: $L^+ = L^1 \cup L^2 \cup \cdots$
:::

You may pick a different string of $L$ each time. $\{a, b\}^2$ is `aa`, `ab`, `ba`, `bb`, not only
`aa` and `bb`.

## Count substrings, prefixes and suffixes

**Spot it:** “how many substrings can be formed from a string of length $n$?”

A **substring** is what you see through a window with no gaps. A **prefix** is a window fixed at the
start, a **suffix** one fixed at the end.

:::strings{#fig-substrings spec="toc-01-substrings" depth="quick"}
:::

A window of length $k$ fits in $n - k + 1$ places. Add this for $k = 1$ to $n$.

**Rule:** $\frac{n(n+1)}{2}$ non-empty substrings when all symbols differ, and one more for
$\varepsilon$. There are $n + 1$ prefixes and $n + 1$ suffixes.

::::example{#ex-substrings level="easy" title="The same letter again and again" depth="quick"}
How many different non-empty substrings does `aaaaa` have?

:::step{why="The formula counts places. Here every place of one length shows the same string."}
Length 1 gives only `a`, length 2 only `aa`, and so on up to `aaaaa`.
:::

:::answer
**5**, one for each length. The formula would say 15.
:::
::::

:::trap{#trap-places title="Places or strings?" depth="quick"}
If symbols can repeat, count different strings, not places. Then check whether $\varepsilon$ is
counted: the two readings differ by exactly 1.
:::
:::pyq{id="cse-1994-a-15" view="row" title="Substrings of a string of length n" tests="fig-substrings,trap-places" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q01" view="row" title="Only length 3 or more" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q02" view="row" title="A prefix, a suffix, or both" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q03" view="row" title="Different substrings of aaabb" depth="quick"}
:::

## The empty set and the empty string

**Spot it:** $\varnothing$ (GATE also prints $\Phi$) inside an expression with joins and stars.

$\varnothing$ is an empty box. $\{\varepsilon\}$ is a box with one string in it, a string of length 0.
Joining needs one string from **each** box.

:::strings{#fig-empty spec="toc-01-empty" depth="quick"}
:::

**Rule:** $L\varnothing = \varnothing L = \varnothing$, but $L\{\varepsilon\} = \{\varepsilon\}L = L$. They act
like 0 and 1 in multiplication.

::::example{#ex-empty level="easy" title="Clear the brackets one at a time" depth="quick"}
Simplify $(\{\varepsilon\} \cup \varnothing)\,\{a, b\}\,\varnothing^*$.

:::step{why="A union with nothing changes nothing."}
$\{\varepsilon\} \cup \varnothing = \{\varepsilon\}$
:::

:::step{why="Star always allows zero strings, and joining zero strings gives ε."}
$\varnothing^* = \varnothing^0 = \{\varepsilon\}$
:::

:::answer
$\{\varepsilon\}\{a, b\}\{\varepsilon\} = \{a, b\}$
:::
::::

:::trap{#trap-empty-star title="∅* is not empty" depth="quick"}
$\varnothing^* = \{\varepsilon\}$ has **one** string. But $\varnothing^+ = \varnothing$, because plus needs at least
one string to join.
:::
:::pyq{id="cse-2013-cs-8" view="row" title="An expression with ∅ and a star" tests="fig-empty,ex-empty,trap-empty-star" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q04" view="row" title="Three small sets, one expression" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q05" view="row" title="True for every language?" depth="quick"}
:::

## Joining does not match the counts

**Spot it:** two sets that both use the letter $n$, and a claim about their product.

The $n$ in each set is chosen inside that set. Two sets, two free choices.

:::strings{#fig-dials spec="toc-01-dials" depth="quick"}
:::

**Rule:** before you join, rename: write $a^i$ from the first set and $b^j$ from the second.

::::example{#ex-dials level="medium" title="One count tied, one free" depth="quick"}
Describe $\{a^nb^n \mid n \ge 0\}\,\{b^n \mid n \ge 0\}$.

:::step{why="The first set ties its own a's and b's. The second set has its own number."}
Take $a^ib^i$, then $b^j$. Joined: $a^i\,b^{i+j}$.
:::

:::step{why="j can be 0 or anything larger, so the only thing left is a comparison."}
The number of b's is $i + j$, which is at least $i$.
:::

:::answer
All $a^ib^k$ with $k \ge i$. For example `abb` is in, and `aab` is not.
:::
::::

:::pyq{id="cse-2014-2-cs-15" view="row" title="Two claims about one product" tests="fig-dials,ex-dials" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q06" view="row" title="How many strings in the product?" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q07" view="row" title="Both sets are matched inside" depth="quick"}
:::

## Is this string in L*?

**Spot it:** a small set $L$ and “which of these strings are in $L^*$?”

Cut the string into pieces from $L$, with nothing left over. If a cut gets stuck, back up and try
another piece. **One good cut is enough; to say no, every cut must fail.**

:::strings{#fig-cut spec="toc-01-cut" depth="quick"}
:::

:::trick{#forced-cut title="Fast way: is the cut forced?" depth="quick"}
Check whether any piece of $L$ is the beginning of another. If none is, only one piece can fit at each
place. Cut once from the left: the first time you are stuck, the answer is no.
:::

::::example{#ex-cut level="gate" title="Eleven symbols, one pass" depth="quick"}
$L = \{aa, ba, abb\}$. Is `aabaabbaabb` in $L^*$?

:::step{why="aa, ba and abb: none of them begins another, so there is never a choice."}
The cut is forced.
:::

:::step{why="Lay the only piece that fits, again and again."}
`aa · ba · abb · aa`, and then `bb` is left.
:::

:::answer
No piece starts with `bb`, so the string is **not** in $L^*$.
:::
::::

:::pyq{id="cse-2012-cs-25" view="row" title="Four strings, three pieces" tests="forced-cut,ex-cut" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q08" view="row" title="Pieces that begin each other" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q09" view="row" title="Count the strings of length 6" depth="quick"}
:::

## Powers, and when they stop growing

**Spot it:** $L^0$, $L^i = L^{i-1}L$, and “the smallest $k$ with $L^k = L^{k+1}$”.

Over one letter, a string is just its length. So joining strings means **adding lengths**. Draw a dot
for each length and add one power at a time.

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
Start at length 0 and add 1 for every arrow. Each time you stand on a double circle, that length is in
$L$. Then work with the lengths.
:::
:::pyq{id="cse-2018-cs-52" view="row" title="The order of a language" tests="fig-powers,ex-powers,machine-lengths" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q10" view="row" title="Remainders 1 and 2" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q11" view="row" title="When is L⁺ the same as L*?" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q12" view="row" title="Which language never settles?" depth="quick"}
:::

## Now make one

Work backwards: here is $L^*$, find $L$. If your set is wrong, you get the shortest string it gets
wrong.

:::strings{#try-make spec="toc-01-make" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\varepsilon$ is a string, $\varnothing$ is a set with no strings, $\{\varepsilon\}$ is a set with one.
- $L\varnothing = \varnothing$, $L\{\varepsilon\} = L$, $\varnothing^* = \{\varepsilon\}$.
- Substrings of $n$ different symbols: $\frac{n(n+1)}{2}$, plus 1 with $\varepsilon$. Prefixes: $n + 1$.
- Joining two sets: rename the counts first, because they are not tied.
- In $L^*$? Cut from the left. To say no, every cut must fail.
- $L^0 = \{\varepsilon\}$ for every $L$. And $\varepsilon \in L^+$ exactly when $\varepsilon \in L$.
- Powers over one letter: add lengths until nothing is new.
:::

Next: [read and run a DFA](lesson:dfa), a machine that decides whether a string is in a language.
