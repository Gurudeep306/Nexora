---
id: is-it-regular
subject: toc
chapter: regular-or-not
title: "Is it regular? The patterns"
order: 2
prerequisites: [closure-regular]
pyq_topics: [toc/pumping, toc/regular]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/toc/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch05_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 1.4; Hopcroft, Motwani and Ullman, section 4.1."
updated: "2026-12-22"
---

This is the question GATE asks most about regular languages, and it wants a verdict, not a proof. One
question decides almost all of them: **how much must be remembered, and does it have a limit?**

## The one question

Read a string from left to right and stop anywhere. Ask what you must know about the part you have
read. A fixed amount means regular. An amount that keeps growing means not regular.

:::table{#patterns title="The six patterns" depth="quick"}
| The question shows | Verdict | Remember |
|:--|:--|:--|
| a limit, such as $n \le 10^6$ | regular | a number up to it |
| two counts compared, no limit | not regular | the difference |
| counts only modulo $k$ | regular | the remainders |
| a limit at **every prefix** | regular | a number in a band |
| $w \ldots w^R$, free middle | test it | often one letter |
| two patterns that take turns | regular | $-1$, 0 or 1 |
:::

## Finite, or bounded by a constant

**Spot it:** $n \le 10^6$, “at most 100”, “3-digit”.

The shape may look hard. The limit makes the list of strings end, and a finite language is regular.

:::pattern{#fig-limit spec="toc-05-limit" depth="quick"}
:::

**Rule:** $\{a^nb^n : 1 \le n \le N\}$ needs $2N + 2$ states, with the dead state.

::::example{#ex-bounded level="medium" title="A limit on only one letter" depth="quick"}
Strings over $\{a, b\}$ with at most 3 a’s and as many b’s as a’s. And: at most 3 a’s, any number of b’s?

:::step{why="Both counts are at most 3."}
The first language has no string longer than 6. It is **finite**.
:::

:::step{why="The b’s are free, so there are endlessly many strings. But only the a’s must be counted, up to 3."}
The second is infinite, yet 5 states are enough: 0, 1, 2, 3 and dead.
:::

:::answer
Both are **regular**. The memory needs a limit, not the length.
:::
::::

:::trick{#trick-limit title="Look for a number before the shape" depth="quick"}
Scan for a limit such as $n \le 10^6$ first. If every exponent is bounded, tick “regular” and do not look at the shape.

- **Works when:** the limit covers **all** exponents.
- **Fails when:** one exponent stays free and is compared: $\{a^nb^mc^m : n \le 10\}$ is not regular.
- **Example:** $\{a^nb^nc^n : n \le 100\}$ is regular, though without the limit it is not even context-free.
:::

:::pyq{id="it-2005-cs-6" view="row" title="0ⁿ1ⁿ2ⁿ with n up to a million" tests="fig-limit" depth="quick"}
:::
:::pyq{id="cse-1991-a-3-xiv" view="row" title="The strongest true claim about a finite language" tests="ex-bounded" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q01" view="row" title="States for 0ⁿ1ⁿ with n from 1 to 6" depth="quick"}
:::

## Counts that must match without a limit

**Spot it:** $a^nb^n$, $n \ne m$, $n > m$, “as many 0s as 1s”, $ww$, prime or square lengths.

:::pattern{#fig-meter spec="toc-05-meter" depth="quick"}
:::

Give the machine more states and try a longer string. For $a^nb^n$ you always lose. For a remainder
the meter never leaves the band.

**Rule:** compare two free counts: not regular. Fix each count modulo $k$, or leave them free: regular.

::::example{#ex-counts level="gate" title="Four languages, one glance each" depth="quick"}
Which are regular? (i) $a^nb^{3m}$, (ii) $a^nb^{3n}$, (iii) $a^nb^m$ with $n + m$ odd, (iv) $a^nb^m$ with $n \le 2m$.

:::step{why="Different letters n and m mean the two counts do not know each other."}
(i) is $a^*(bbb)^*$: regular.
:::

:::step{why="The same n twice, or an inequality between them, is a comparison without a limit."}
(ii) and (iv): not regular.
:::

:::step{why="Odd or even needs one bit for each count."}
(iii): regular.
:::

:::answer
**(i) and (iii).**
:::
::::

:::trick{#trick-underline title="Underline the letters in the exponents" depth="quick"}
A letter that stands in two exponents, or a condition that joins two of them, means a comparison: not regular. Separate letters: regular.

- **Works when:** the blocks use different symbols and nothing has a limit.
- **Fails when:** there is only one symbol, or only a remainder counts. $a^na^n$ is just $(aa)^*$, and $a^nb^m$ with $n + m$ even is regular.
- **Example:** $a^nb^mc^n$: $n$ stands twice, so not regular.
:::

:::trap{#trap-intersection title="Simplify the set before you judge it" depth="quick"}
An intersection can remove the hard part. With $L = \{a,b\}^*$ and $M = \{a^nb^nc^m\}$, a string of $L \cap M$ has no c, so $a^nb^n$ is what remains.
:::

:::pyq{id="cse-2025-2-cs-42" view="row" title="Four sets, two alphabets" tests="fig-meter,trap-intersection" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-15" view="row" title="Find the true claim" tests="fig-meter" depth="quick"}
:::
:::pyq{id="cse-2008-cs-53" view="row" title="Four languages" tests="ex-counts" depth="quick"}
:::
:::pyq{id="it-2008-it-35" view="row" title="Three languages: which are non-regular?" tests="fig-meter" depth="quick"}
:::
:::pyq{id="cse-2001-a-31" view="row" title="ww, wwᴿ, even length, square length" tests="ex-counts" depth="quick"}
:::
:::pyq{id="cse-2001-a-4" view="row" title="Two claims about 0s and 1s" tests="ex-counts" depth="quick"}
:::
:::pyq{id="cse-1996-a-10" view="row" title="Which one is regular?" tests="fig-meter" depth="quick"}
:::
:::pyq{id="cse-1995-a-49" view="row" title="L ∪ R and R" tests="fig-meter" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q02" view="row" title="Four sets of a’s, b’s and c’s" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q03" view="row" title="Which one is not regular?" depth="quick"}
:::

## Every prefix, or only the end?

**Spot it:** “for every prefix $s'$ of $s$, $|n_0(s') - n_1(s')| \le 2$”.

The same number is measured in both cases. What matters is **when** it is checked.

:::pattern{#fig-band spec="toc-05-band" depth="quick"}
:::

**Rule:** “within $k$ at every prefix” needs $2k + 2$ states. “Within $k$ at the end” is not regular.

::::example{#ex-prefix level="gate" title="A limit on one side only" depth="quick"}
Strings over $\{0,1\}$ where in every prefix the 0s are never fewer than the 1s, and at most 3 ahead.

:::step{why="The difference may only be 0, 1, 2 or 3."}
That is four states, and one dead state for leaving the band on either side.
:::

:::answer
**Regular, 5 states.** Remove “at most 3 ahead” and it is not regular: that is the language of open and close brackets that never close too early.
:::
::::

:::trick{#trick-long-run title="Start with a million 0s" depth="quick"}
Read $0^{1000000}$ and ask: can the string still be saved, and does it need about as many 1s? If yes, the count has no limit: not regular.

- **Works when:** the condition compares two counts.
- **Fails when:** only remainders matter. For $n_0 \equiv n_1 \pmod 3$ the long run can be saved too, but one or two symbols are enough: regular.
- **Example:** “$|n_0 - n_1| \le 2$ at every prefix” is lost after `000`. So the count is bounded: regular.
:::

:::pyq{id="cse-2006-cs-29" view="row" title="Four conditions on 0s and 1s" tests="fig-band" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q04" view="row" title="States for a band of 3" depth="quick"}
:::

## Looks like w…wᴿ, but the middle is free

**Spot it:** $\{wxw^R\}$, $\{a^nwa^n\}$, with $x$ or $w$ any string.

Take a string of the language and make $w$ as **short** as you can. The free part swallows the rest.

:::pattern{#fig-swallow spec="toc-05-swallow" depth="quick"}
:::

**Rule:** $w x w^R$ with both non-empty is only “first letter = last letter, length at least 3”.

::::example{#ex-swallow level="gate" title="Three forms, one letter apart" depth="quick"}
Over $\{a,b\}$ with all parts non-empty: $wxw$, $wxw^R$, and $a^nxa^n$.

:::step{why="Shrink w to one letter and see whether the two ends still match."}
$wxw^R$: the outer letters are equal, so $|w| = 1$ always works. $a^nxa^n$: use $n = 1$. Both **regular**.
:::

:::step{why="For wxw a border like ab…ab starts with a and ends with b. One letter is not enough."}
$ab^n \cdot b \cdot ab^n$ needs all of $w = ab^n$: **not regular**.
:::

:::answer
$wxw^R$ and $a^nxa^n$ are regular, $wxw$ is not.
:::
::::

:::trick{#trick-where-x title="Where does the free part stand?" depth="quick"}
If $x$ stands **between** $w$ and $w^R$, shrink $w$ to one letter: regular. If $x$ stands outside, as in $ww^Rx$, the pair still has to match: not regular.

- **Works when:** there are two or more symbols, and no part may be empty.
- **Fails when:** the second copy is not reversed. $wxw$ is not regular: `abbab` begins with a and ends with b.
- **Example:** $xww^R$: outside, so not regular.
:::

:::trap{#trap-empty-w title="Check whether w may be empty" depth="quick"}
If $w = \varepsilon$ is allowed, then $\{wxw\}$ with a free $x$ is simply $\Sigma^*$.
:::

:::pyq{id="cse-2025-1-cs-34" view="row" title="αβα, with two choices for α" tests="ex-swallow" depth="quick"}
:::
:::pyq{id="cse-2022-cs-37" view="row" title="aⁿwaⁿ and wxwᴿ" tests="fig-swallow,trap-empty-w" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-51" view="row" title="Three languages" tests="fig-swallow" depth="quick"}
:::
:::pyq{id="cse-2007-cs-31" view="row" title="Where does x stand?" tests="fig-swallow" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q05" view="row" title="Which one is not regular?" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q06" view="row" title="The same power of a at both ends" depth="quick"}
:::

## Two patterns that take turns

**Spot it:** “as many 110 as 011”, “equal numbers of 01 and 10”.

It looks like counting. But if one pattern cannot come twice without the other in between, the
difference stays small.

:::pattern{#fig-pair spec="toc-05-pair" depth="quick"}
:::

**Rule:** if the patterns must alternate, the first and last few symbols decide.

::::example{#ex-alternate level="gate" title="01 against 10" depth="quick"}
Strings over $\{0,1\}$ with exactly one more `01` than `10`.

:::step{why="01 enters a block of 1s, 10 leaves it. They alternate."}
The difference is $+1$ only when the string starts in 0s and ends in 1s.
:::

:::answer
$0(0+1)^*1$: **regular**.
:::
::::

:::trick{#trick-in-a-row title="Two in a row?" depth="quick"}
Try to write one pattern twice without the other in between. Then swap the roles. If both are impossible, the difference stays small: regular.

- **Works when:** you have tried it both ways.
- **Fails when:** one pattern contains the other. `0` can come twice without `01`, yet “as many `0` as `01`” is regular. It only says that a 1 follows every 0.
- **Example:** `000` against `111`: `0000` holds `000` twice, so the difference has no limit. Not regular.
:::

:::pyq{id="cse-2014-2-cs-36" view="row" title="110 against 011, 000 against 111" tests="fig-pair" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q07" view="row" title="States for “as many ab as ba”" depth="quick"}
:::

## Numbers in binary, against unary

**Spot it:** “written in binary”, “$0^n$ where $n$ is…”.

The same set of numbers can be regular in one notation and not in the other. In unary a string **is**
its length, and a DFA can only repeat with a fixed loop.

:::pattern{#fig-numbers spec="toc-05-numbers" depth="quick"}
:::

**Rule:** unary: regular exactly when the lengths repeat with a fixed step from some point on. Binary:
look at the shape of the digits.

::::example{#ex-numbers level="medium" title="Powers of 4" depth="quick"}
$\{4^n : n \ge 0\}$ in binary, and in unary.

:::step{why="Multiplying by 4 adds two 0s at the end."}
Binary: 1, 100, 10000, … is $1(00)^*$, **regular**.
:::

:::step{why="Look at the gaps between neighbouring lengths."}
Unary: lengths 1, 4, 16, 64. The gaps grow for ever, so **not regular**.
:::

:::answer
Regular in binary only.
:::
::::

:::trick{#trick-gaps title="Write down the gaps" depth="quick"}
For lengths of one letter, write the first six lengths and the gaps between them. Gaps that grow for ever: not regular.

- **Works when:** the string has one letter, so it is its length.
- **Fails when:** the numbers are in binary, or a star stands around the set. $\{a^{n^2}\}$ has growing gaps, but $\{a^{n^2}\}^* = a^*$.
- **Example:** $n(n+1)$: lengths 0, 2, 6, 12, 20, gaps 2, 4, 6, 8. Not regular.
:::

:::pyq{id="cse-1998-a-10" view="row" title="Which set can a DFA recognise?" tests="fig-numbers" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q08" view="row" title="Binary and unary mixed" depth="quick"}
:::

## Ten in a row

Do these at exam speed: ten seconds each.

:::pattern{#sort spec="toc-05-sort" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Ask how much must be remembered, and whether it has a limit.
- A limit on $n$ makes it finite. Two free counts compared: not regular.
- Remainders are always fine.
- “Every prefix” is a band. “At the end” is not.
- Free middle: shrink $w$ to one letter and test the ends.
- Patterns that take turns never drift apart.
- Unary needs equal steps. Growing gaps mean not regular.
:::
