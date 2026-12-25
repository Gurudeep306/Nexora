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

A guard at a hall counts people on ten fingers: one finger up when somebody goes in, one down when somebody comes out. That works until the eleventh person comes. Whether the hall is empty is now a question the guard cannot answer. A finite
machine is a guard with a fixed number of fingers.

:::why{#why-is-it-regular}
- **The problem:** before you design a DFA you want to know if there is one at all.
- **The obvious way:** try to draw it, and give up after a while.
- **Where it hurts:** giving up proves nothing. Perhaps a cleverer machine exists, and you have lost ten minutes of the exam.
- **The idea:** look at the **memory** the rule needs. If it has a limit, however large, a DFA exists. If it grows with the string, none can.
:::

:::viz{#story-guard-viz spec="toc-05-story-guard" mode="animate"}
:::

:::terms{#terms-is-it-regular}
- **Bounded:** there is one fixed limit that holds for all strings of the language.
- **Free exponent:** in $a^n$ the number n may be anything. In $a^nb^n$ the second one is tied to the first.
- **Modulo $k$:** only the remainder after dividing by k counts.
- **Unary:** a number written as that many equal strokes. 5 is `00000`.
- **Band:** a range that a number is never allowed to leave.
- **Palindrome:** a string that reads the same from both ends.
:::

:::world{#world-is-it-regular}
- **HTML and program code:** tags and brackets can stand inside each other to any depth. So a plain expression cannot check that all of them are closed.
- **Real computers:** their memory is finite, but so large that “it may keep growing” is the better picture. That is why stronger machines come in chapter 7.
- **Counters in devices:** a counter with 8 bits goes from 255 back to 0. It counts modulo 256, and that is regular.
:::

## The one question

**Try it on two rules that look alike:**

- “The number of a's is even.” After a million a's you must know: even or odd. Two facts.
- “As many a's as b's.” After a million a's you must know: exactly one million, because a million b's have to come. After one more a it is another number. No list of facts is long enough.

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

**Picture it:** a phone book with a million entries is thick, and still it is a finished book. You could look up everything in it.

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

::::example{#ex-three-blocks view="row" level="easy" title="Three equal blocks" adds="a limit beats even three equal blocks" depth="quick"}
$\{a^nb^nc^n : n \le 3\}$ over $\{a,b,c\}$. How many strings, and is it regular?

:::step{why="n can be 0, 1, 2 or 3."}
ε, abc, aabbcc, aaabbbccc.
:::

:::answer
**4 strings, regular.** Without the limit it is not even context-free.
:::
::::

::::example{#ex-two-as view="row" level="medium" title="Only one letter is limited" adds="an infinite language with a limited count" depth="quick"}
At most two a’s, any number of b’s. How many states?

:::step{why="Only the number of a’s matters, and beyond 2 it no longer changes the answer."}
States 0, 1, 2, and one for “too many”.
:::

:::answer
**4 states.** The language is infinite, the memory is not.
:::

:::machine{#fig-x-two-as spec="toc-05-x-two-as" depth="quick"}
:::
::::

::::example{#ex-lower-limit view="row" level="gate" title="A limit on the wrong side" adds="a lower limit does not help" depth="quick"}
Is $\{a^nb^n : n \ge 5\}$ regular?

:::step{why="The limit cuts off the small values and keeps the endless rest."}
n can still grow without end.
:::

:::step{why="Adding a finite set never makes a regular language hard."}
Together with the finite set $\{a^nb^n : n \le 4\}$ it is $a^nb^n$. If this one were regular, so would $a^nb^n$ be.
:::

:::answer
**Not regular.** Only an upper limit helps.
:::
::::

::::example{#ex-half-limit view="row" level="gate" title="One free, one limited" adds="the limited count is a debt that is paid back" depth="quick"}
$\{a^nb^m : n \le 2,\ m \ge n\}$ over $\{a,b\}$. Regular? How many states?

:::step{why="n is at most 2, so the debt of b’s is at most 2."}
Remember how many a’s there are, then how many b’s are still missing.
:::

:::step{why="The machine only needs to know the debt, and whether another a is still allowed."}
0 a’s; 1 a, one b missing; 2 a’s, two b’s missing; two a’s, one missing; paid, only b’s may follow; dead.
:::

:::answer
**Regular, 6 states.**
:::

:::machine{#fig-x-half-limit spec="toc-05-x-debt" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-6" view="row" title="0ⁿ1ⁿ2ⁿ with n up to a million" tests="fig-limit" depth="quick"}
:::
:::pyq{id="cse-1991-a-3-xiv" view="row" title="The strongest true claim about a finite language" tests="ex-bounded" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q01" view="row" title="States for 0ⁿ1ⁿ with n from 1 to 6" depth="quick"}
:::

## Counts that must match without a limit

**Picture it:** the guard at the hall. How many people are inside has no limit, and every number needs another finger.

**Spot it:** $a^nb^n$, $n \ne m$, $n > m$, “as many 0s as 1s”, $ww$, prime or square lengths.

:::pattern{#fig-meter spec="toc-05-meter" depth="quick"}
:::

Give the machine more states and try a longer string. For $a^nb^n$ you always lose. For a remainder
the meter never leaves the band.

**Why more states never help:** with 100 states, read 101 different numbers of a's.

- Two of them must end in the same state.
- From there the machine treats both alike, although one needs more b's than the other. So it answers one of them wrongly.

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

::::example{#ex-sum-four view="row" level="easy" title="A fixed sum" adds="a condition can limit both counts" depth="quick"}
$\{a^nb^m : n + m = 4\}$. Regular?

:::step{why="Both exponents are at most 4."}
aaaa, aaab, aabb, abbb, bbbb: five strings.
:::

:::answer
**Regular**: it is finite. A condition that joins n and m is harmless when it limits both.
:::
::::

::::example{#ex-even-sum view="row" level="medium" title="An even sum" adds="a remainder of the sum, with the order of the blocks" depth="quick"}
$\{a^nb^m : n + m \text{ even}\}$. Regular? How many states?

:::step{why="Only the parity of the length matters, and the order."}
Remember: even or odd, still in the a’s or already in the b’s.
:::

:::step{why="Two parities in each of the two blocks, and a dead state for an a after a b."}
$2 \cdot 2 + 1$.
:::

:::answer
**Regular, 5 states.**
:::

:::machine{#fig-x-even-sum spec="toc-05-x-even-sum" depth="quick"}
:::
::::

::::example{#ex-double view="row" level="gate" title="Twice as many" adds="a factor does not remove the comparison" depth="quick"}
Is $\{a^nb^{2n} : n \ge 0\}$ regular?

:::step{why="The factor 2 does not remove the comparison."}
After $a^i$ exactly $2i$ b’s must follow.
:::

:::step{why="Two different numbers of a’s never want the same ending."}
So every number needs its own state.
:::

:::answer
**Not regular.**
:::

:::pattern{#fig-x-double spec="toc-05-x-double" depth="quick"}
:::
::::

::::example{#ex-product-even view="row" level="gate" title="A product instead of a comparison" adds="a formula with both counts that needs only parities" depth="quick"}
Strings over $\{a,b\}$ in which $n_a(w) \cdot n_b(w)$ is even. Regular?

:::step{why="A product is even when one factor is even."}
So only the two parities matter.
:::

:::step{why="Two parities give four states."}
Reject only in “both odd”.
:::

:::answer
**Regular, 4 states.** Not every formula with two counts compares them.
:::

:::machine{#fig-x-product-even spec="toc-05-x-product" depth="quick"}
:::
::::

::::example{#ex-sum-three view="row" level="gate" title="Two free counts and their sum" adds="one block repeats the sum of two others" depth="quick"}
Is $\{a^nb^mc^{n+m} : n, m \ge 0\}$ regular?

:::step{why="n and m are free, but the last block repeats their sum."}
After the a’s and b’s the length read so far must be known exactly.
:::

:::step{why="Holding m at 1 leaves one free count, and that is already too much."}
Even with only one b, $a^ib$ wants exactly $c^{i+1}$.
:::

:::answer
**Not regular.** It is context-free: one stack counts both blocks.
:::

:::pattern{#fig-x-sum-three spec="toc-05-x-sum" depth="quick"}
:::
::::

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

**Picture it:** a dog on a lead of two metres. At every moment it is at most two metres from you, so you always know where to look. Without a lead, “it is back by the evening” says nothing about noon.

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

::::example{#ex-zero-one view="row" level="easy" title="Never behind, never two ahead" adds="a band that is not centred on 0" depth="quick"}
In every prefix, $n_a - n_b$ is 0 or 1. Which strings are these?

:::step{why="At difference 0 a b would lead to −1. At difference 1 an a would lead to 2."}
At 0 only an a is allowed, at 1 only a b. The letters take turns, starting with a.
:::

:::answer
$(ab)^*(\varepsilon + a)$: **regular, 3 states.**
:::

:::machine{#fig-x-zero-one spec="toc-05-x-zero-one" depth="quick"}
:::
::::

::::example{#ex-band-one view="row" level="medium" title="At most one apart, always" adds="count the states of the smallest band" depth="quick"}
In every prefix $|n_a - n_b| \le 1$. How many states?

:::step{why="The difference can only be −1, 0 or 1, and leaving the band is final."}
3 states and a dead one.
:::

:::answer
**4 states**, which is $2k + 2$ for $k = 1$.
:::

:::machine{#fig-x-band-one spec="toc-05-x-band-one" depth="quick"}
:::
::::

::::example{#ex-one-side view="row" level="gate" title="“Every prefix” without a limit" adds="a limit on one side only" depth="quick"}
In every prefix there are never more b’s than a’s. Regular?

:::step{why="“Every prefix” helps only when there is a limit on both sides."}
Here the a’s may run ahead as far as they like.
:::

:::step{why="After i a’s you may read i b’s, and not one more."}
So i must be remembered.
:::

:::answer
**Not regular.**
:::

:::pattern{#fig-x-one-side spec="toc-05-x-one-side" depth="quick"}
:::
::::

::::example{#ex-substring view="row" level="gate" title="Every substring" adds="every substring instead of every prefix" depth="quick"}
$|n_a(u) - n_b(u)| \le 1$ for every **substring** $u$ of $w$. Regular?

:::step{why="Two equal letters side by side are the shortest bad substring."}
aa and bb already have difference 2.
:::

:::step{why="In a substring with alternating letters the counts differ by at most 1."}
Nothing else is forbidden: without aa and bb the letters alternate.
:::

:::answer
**Regular, 4 states**: no aa and no bb.
:::

:::machine{#fig-x-substring spec="toc-05-x-substring" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-29" view="row" title="Four conditions on 0s and 1s" tests="fig-band" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q04" view="row" title="States for a band of 3" depth="quick"}
:::

## Looks like w…wᴿ, but the middle is free

**Picture it:** a sandwich: bread, filling, the same bread turned round. If the filling may be **anything**, you may also count most of the bread as filling. Only the outermost slices are left to compare.

**Spot it:** $\{wxw^R\}$, $\{a^nwa^n\}$, with $x$ or $w$ any string.

Take a string of the language and make $w$ as **short** as you can. The free part swallows the rest.

**On values:** take `abbabaa`. You need not search for a long $w$. With $w$ = `a` the first and the last letter match, and all the rest, `bbaba`, is $x$. That is allowed, so nothing more needs checking.

:::pattern{#fig-swallow spec="toc-05-swallow" depth="quick"}
:::

**Rule:** $w x w^R$ with both non-empty is only “first letter = last letter, length at least 3”.

::::example{#ex-swallow level="gate" title="Three forms, one letter apart" depth="quick"}
Over $\{a,b\}$ with all parts non-empty: $wxw$, $wxw^R$, and $a^nxa^n$.

:::step{why="With w one letter long the two ends still match."}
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

::::example{#ex-same-ends view="row" level="easy" title="First letter = last letter" adds="count the states for equal ends" depth="quick"}
Strings over $\{a,b\}$ of length at least 2 whose first and last letter are equal. How many states?

:::step{why="The first letter never changes, and the last one is the letter just read."}
Remember the first letter, and whether the last one equals it.
:::

:::step{why="One more a makes it accepted, exactly as after ab."}
The string a alone is rejected. It behaves like ab and needs no state of its own.
:::

:::answer
**5 states**: the start, and two for each first letter.
:::

:::machine{#fig-x-same-ends spec="toc-05-x-same-ends" depth="quick"}
:::
::::

::::example{#ex-fixed-w view="row" level="medium" title="w has a fixed length" adds="a w of fixed length makes wxw regular" depth="quick"}
$\{wxw : w, x \in \{a,b\}^*,\ |w| = 2\}$. Regular?

:::step{why="w has two letters, and each is a or b."}
Only four: aa, ab, ba, bb.
:::

:::step{why="With w known, only the middle is free."}
$aa\Sigma^*aa + ab\Sigma^*ab + ba\Sigma^*ba + bb\Sigma^*bb$.
:::

:::answer
**Regular**, though $wxw$ with a free w is not. A limit on w is enough.
:::
::::

::::example{#ex-marker view="row" level="gate" title="A marker in the middle" adds="a marker stops the middle from swallowing" depth="quick"}
$\{wcw^R : w \in \{a,b\}^*\}$ over $\{a,b,c\}$. Regular?

:::step{why="The marker c is fixed, so the middle can swallow nothing."}
All of w must come back after the c.
:::

:::step{why="After i a’s only c and the same i a’s are right."}
So $a^i$ and $a^j$ are separated by $ca^i$: every i needs its own state.
:::

:::answer
**Not regular.**
:::

:::pattern{#fig-x-marker spec="toc-05-x-marker" depth="quick"}
:::
::::

::::example{#ex-inner-pal view="row" level="gate" title="Free parts on both sides" adds="free parts on the outside of the pair" depth="quick"}
$\{xww^Ry : x, y \in \{a,b\}^*,\ w \in \{a,b\}^+\}$. Regular?

:::step{why="Shrink w to its last letter."}
The middle of $ww^R$ is a double letter, aa or bb. The rest can go into $x$ and $y$.
:::

:::step{why="A double letter is the shortest piece of this kind, with w one letter long."}
The string contains aa or bb.
:::

:::answer
**Regular, 4 states.** With $y$ missing it would not be.
:::

:::machine{#fig-x-inner-pal spec="toc-05-x-inner" depth="quick"}
:::
::::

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

**Picture it:** you go into a house and out again. Between two entries there is always one exit. So the number of entries is never more than one ahead, though you may do it a thousand times.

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

::::example{#ex-equal-01 view="row" level="easy" title="Equal numbers of 01 and 10" adds="equal means: end where you began" depth="quick"}
Strings over $\{0,1\}$ with as many 01 as 10. Regular?

:::step{why="A 01 enters the 1s, a 10 leaves them. They take turns."}
They are equal when you end where you began.
:::

:::answer
**Regular**: empty, or first symbol = last symbol. 5 states.
:::

:::machine{#fig-x-equal-01 spec="toc-05-x-equal-01" depth="quick"}
:::
::::

::::example{#ex-contained view="row" level="medium" title="One pattern inside the other" adds="one pattern contains the other" depth="quick"}
Strings over $\{a,b\}$ with as many ab as aba. Regular?

:::step{why="Every aba contains an ab, so there are never fewer ab."}
They are equal when every ab is followed by an a.
:::

:::step{why="An ab without an a behind it is followed by a b, or stands at the end."}
No abb, and no ab at the very end.
:::

:::answer
**Regular.** No counting is left.
:::

:::machine{#fig-x-contained spec="toc-05-x-contained" depth="quick"}
:::
::::

::::example{#ex-aab-baa view="row" level="gate" title="Longer patterns" adds="patterns that mark the two ends of a block" depth="quick"}
Strings over $\{a,b\}$ with as many aab as baa. Regular?

:::step{why="A block of two or more a’s begins after a b and ends before one."}
baa marks the beginning of such a block, aab its end.
:::

:::step{why="Blocks come one after the other."}
So beginnings and ends take turns, and the difference is −1, 0 or 1.
:::

:::answer
**Regular.** Only a long block at the very start or at the very end can unbalance them.
:::

:::machine{#fig-x-aab-baa spec="toc-05-x-aab" depth="quick"}
:::
::::

::::example{#ex-double-pairs view="row" level="gate" title="00 against 11" adds="patterns that can pile up" depth="quick"}
Strings over $\{0,1\}$ with as many 00 as 11. Regular?

:::step{why="A long block of 0s holds many 00 and not a single 11."}
00 can pile up: $0^{i+1}$ has i of them.
:::

:::step{why="The 1s must pay back exactly that number."}
$0^{i+1}1^{i+1}$ is balanced, and $0^{i+1}1^{j+1}$ is not.
:::

:::answer
**Not regular.** It looks like 01 against 10, but nothing makes the two take turns.
:::

:::pattern{#fig-x-double-pairs spec="toc-05-x-pairs" depth="quick"}
:::
::::

:::pyq{id="cse-2014-2-cs-36" view="row" title="110 against 011, 000 against 111" tests="fig-pair" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q07" view="row" title="States for “as many ab as ba”" depth="quick"}
:::

## Numbers in binary, against unary

**Picture it:** a thousand written in digits has four signs. A thousand written in strokes fills a page. The same number, but another string, and so another question.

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

:::step{why="Each gap is four times the one before."}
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

::::example{#ex-mult-4 view="row" level="easy" title="Multiples of 4 in binary" adds="only the last digits matter" depth="quick"}
Binary strings whose value is divisible by 4 (ε has value 0). How many states?

:::step{why="A number is divisible by 4 when its last two digits are 00."}
Remember how many 0s stand at the end, up to 2. The strings ε, 0, 00 have value 0 as well.
:::

:::answer
**3 states.**
:::

:::machine{#fig-x-mult-4 spec="toc-05-x-mult-4" depth="quick"}
:::
::::

::::example{#ex-mersenne view="row" level="medium" title="2ⁿ − 1 in two notations" adds="2ⁿ − 1 is as simple as 2ⁿ" depth="quick"}
$\{2^n - 1 : n \ge 1\}$ in binary, and in unary.

:::step{why="One less than a power of 2 is a row of 1s in binary."}
1, 11, 111, 1111: this is $11^*$.
:::

:::step{why="Each gap is twice the one before, so no fixed step fits."}
1, 3, 7, 15, 31: gaps 2, 4, 8, 16.
:::

:::answer
**Regular in binary, not in unary.**
:::

:::pattern{#fig-x-mersenne spec="toc-05-x-powers" depth="quick"}
:::
::::

::::example{#ex-coprime view="row" level="gate" title="Lengths not divisible by 2 or 3" adds="uneven gaps that repeat" depth="quick"}
The strings $a^n$ where n is divisible by neither 2 nor 3. Regular? How many states?

:::step{why="They look irregular, but the gaps repeat: 4, 2, 4, 2."}
The lengths are 1, 5, 7, 11, 13, 17, and so on.
:::

:::step{why="Remainders by 2 and by 3 together are the remainder by 6."}
Accept the remainders 1 and 5.
:::

:::answer
**Regular, 6 states.** Uneven gaps are fine as long as they repeat.
:::

:::pattern{#fig-x-coprime spec="toc-05-x-coprime" depth="quick"}
:::
::::

::::example{#ex-fibonacci view="row" level="gate" title="Fibonacci lengths" adds="gaps that are the numbers themselves" depth="quick"}
$\{a^n : n \text{ is a Fibonacci number}\}$. Regular?

:::step{why="Each gap is an earlier Fibonacci number."}
1, 2, 3, 5, 8, 13, 21: gaps 1, 1, 2, 3, 5, 8.
:::

:::step{why="A DFA with one letter ends in a ring."}
A ring gives one fixed step, and these gaps outgrow every step.
:::

:::answer
**Not regular.**
:::

:::pattern{#fig-x-fibonacci spec="toc-05-x-fibonacci" depth="quick"}
:::
::::

:::pyq{id="cse-1998-a-10" view="row" title="Which set can a DFA recognise?" tests="fig-numbers" depth="quick"}
:::
:::practice{id="nx-toc-05-02-q08" view="row" title="Binary and unary mixed" depth="quick"}
:::

## Ten in a row

Say the memory aloud each time: “a remainder”, “a difference without a limit”. Then the verdict comes by itself.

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

Next: [prove it with the pumping lemma](lesson:pumping-lemma).
