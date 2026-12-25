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

You know how to join languages and how to repeat them. Now a friend shows you a shortcut: $(L_1L_2)^* = L_1^*L_2^*$. It looks like
school algebra, and it is wrong. How can you tell in ten seconds, without a proof?

:::why{#why-language-laws}
- **The problem:** the same language can be written in many ways, and you often want to swap a long expression for a short one. The swap is only safe if both sides hold exactly the same strings.
- **The obvious way:** calculate as with numbers, where $(xy)^2 = x^2y^2$ is fine.
- **Where it hurts:** with numbers $xy = yx$. With strings `ab` is not `ba`, so many laws you know by heart are false here.
- **The idea:** a claim about **all** languages falls as soon as **one** small language breaks it. So test with tiny sets first, and count by building strings step by step.
:::

:::viz{#story-lights-viz spec="toc-01-story-lights" mode="animate"}
:::

:::terms{#terms-language-laws}
- **Law:** an equation that holds for every choice of languages.
- **Counterexample:** one choice for which the two sides differ. It ends the discussion.
- **Power $L^k$:** exactly $k$ strings from $L$, joined.
- **Reversal:** a string read from its last symbol to its first.
- **Subsequence:** what is left when you delete some symbols and keep the order. A substring may have no gaps, a subsequence may.
- **Recurrence:** a rule that gives the next number from the ones before it.
:::

:::world{#world-language-laws}
- **Search tools:** an engine may rewrite your pattern into a faster one. It may only use laws that never change which texts match.
- **Comparing two versions of a file:** tools such as `diff` look for a long common subsequence, the lines both versions kept in the same order.
- **Storing bits on a disk:** some recording codes forbid certain runs of bits. How many strings of each length are left tells how much the code can store.
:::

## Powers, and when they stop growing

**Picture it:** a cash machine has only notes of certain values. With one note you can pay some amounts, with two notes more. At some point one
more note gives you no new amount. When does that happen?

**Spot it:** $L^0$, $L^i = L^{i-1}L$, and “the smallest $k$ with $L^k = L^{k+1}$”.

Over one letter, a string is just its length. So joining strings means **adding lengths**. Draw a dot
for each length.

Take $L = \{\varepsilon, 0, 000\}$, so the lengths 0, 1 and 3:

- One string: lengths 0, 1, 3.
- Two strings: every sum of two of them, which is 0, 1, 2, 3, 4, 6.
- The 5 is still missing. With three strings it appears, as $1 + 1 + 3$.

:::strings{#fig-powers spec="toc-01-powers" depth="quick"}
:::

**Rule:** if $\varepsilon \in L$, each power contains the one before. Stop at the first that adds nothing.

The reason: a blank card costs nothing. Whatever you made with two draws you can make with three, by drawing $\varepsilon$ once more. So the
powers can only grow, and if one of them adds nothing, no later one will.

::::example{#ex-powers level="gate" title="It settles, but not at 0*" depth="quick"}
$L = \{\varepsilon\} \cup \{0^n \mid n \ge 2\}$. Find the smallest $k$ with $L^k = L^{k+1}$.

:::step{why="L⁰ is always {ε}, whatever L is."}
$L^0 = \{\varepsilon\} \ne L^1$, so $k = 0$ fails.
:::

:::step{why="The lengths of L² are the sums of two lengths from 0, 2, 3, 4, …"}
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

::::example{#ex-pow-single view="row" level="easy" title="Powers of one string" adds="a set with one string has powers with one string" depth="quick"}
$L = \{00\}$. What is $L^3$, and is there a $k$ with $L^k = L^{k+1}$?

:::step{why="There is only one choice for each piece."}
$L^3 = \{00 \cdot 00 \cdot 00\} = \{0^6\}$.
:::

:::step{why="The length of the one string grows by 2 each time."}
No two powers are equal.
:::

:::answer
$\{0^6\}$, and **no**.
:::

:::strings{#fig-ex-pow-single spec="toc-01-ex-pow-one" depth="quick"}
:::
::::

::::example{#ex-pow-closed view="row" level="medium" title="Settled from the start" adds="if joining gives nothing new, L is already its own star" depth="quick"}
$L = \{0^n \mid n \text{ is even}\}$. Find the smallest $k$ with $L^k = L^{k+1}$.

:::step{why="L⁰ is {ε}, and L has more."}
$k = 0$ fails.
:::

:::step{why="A string of L² has the sum of two even lengths."}
The sum is even, so $L^2 \subseteq L$. And $\varepsilon \in L$ gives $L \subseteq L^2$.
:::

:::answer
$k = 1$, and $L = L^*$.
:::

:::strings{#fig-ex-pow-closed spec="toc-01-ex-pow-even" depth="quick"}
:::
::::

::::example{#ex-pow-size view="row" level="medium" title="How many strings in the tenth power?" adds="many choices can give the same string" depth="quick"}
$L = \{\varepsilon, 0\}$. How many strings has $L^{10}$?

:::step{why="There are 2 choices for each of 10 pieces. That is 1024 ways, not 1024 strings."}
Only the number of zeros can be seen.
:::

:::step{why="You can use from no zero up to ten."}
Lengths 0 to 10.
:::

:::answer
**11** strings.
:::

:::strings{#fig-ex-pow-size spec="toc-01-ex-pow-grow" depth="quick"}
:::
::::

::::example{#ex-pow-two view="row" level="gate" title="The same with two letters" adds="with every letter and ε, the k-th power is all strings up to length k" depth="quick"}
$L = \{\varepsilon, a, b\}$. How many strings has $L^4$? Is there a $k$ with $L^k = L^{k+1}$?

:::step{why="Each piece is nothing or one letter."}
$L^4$ is every string of length 0 to 4.
:::

:::step{why="There are 2ⁿ strings of length n."}
$1 + 2 + 4 + 8 + 16 = 31$.
:::

:::step{why="The next power has longer strings."}
$L^{k+1}$ holds $a^{k+1}$, and $L^k$ does not.
:::

:::answer
**31**, and **no**.
:::
::::

:::pyq{id="cse-2018-cs-52" view="row" title="The order of a language" tests="fig-powers,ex-powers,machine-lengths" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q01" view="row" title="Remainders 1 and 2" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q02" view="row" title="When is L⁺ the same as L*?" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q03" view="row" title="Which language never settles?" depth="quick"}
:::

## Read a language backwards

**Picture it:** you put on a sock, then a shoe. To undo it you take off the shoe first, then the sock. Turning something round changes the
order of its parts, and each part is turned too.

**Spot it:** $w^R$, $L^R$ or “the reversal of”.

$w^R$ is $w$ read from right to left. $L^R$ does this to every string of $L$.

**On values:** `ab` joined with `cd` is `abcd`. Read it backwards: `dcba`. That is `dc`, the second part turned, and then `ba`, the first
part turned.

:::strings{#fig-reverse spec="toc-01-reverse" depth="quick"}
:::

**Rule:** $(L_1L_2)^R = L_2^R\,L_1^R$, $(L_1 \cup L_2)^R = L_1^R \cup L_2^R$ and $(L^*)^R = (L^R)^*$. Only a join changes
its order.

A union has no order, so nothing changes places there. In a star all parts come from the same set, so changing their places gives nothing new either.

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

::::example{#ex-rev-sets view="row" level="easy" title="Turn two small sets round" adds="work it out string by string to check the order" depth="quick"}
$L_1 = \{ab, b\}$ and $L_2 = \{a\}$. Find $(L_1L_2)^R$ and check it against the rule.

:::step{why="The left side joins the sets and then turns the result."}
$L_1L_2 = \{aba, ba\}$. Backwards: `aba` and `ab`.
:::

:::step{why="The rule: the last set goes first."}
$L_2^RL_1^R = \{a\}\{ba, b\} = \{aba, ab\}$.
:::

:::answer
$\{aba, ab\}$ both ways.
:::

:::strings{#fig-ex-rev-sets spec="toc-01-ex-rev-sets" depth="quick"}
:::
::::

::::example{#ex-rev-same view="row" level="medium" title="Which languages stay the same?" adds="a condition that only counts survives the reversal" depth="quick"}
Which equal their own reversal: $a^*b^*$, the strings with as many a as b, the strings that start with a?

:::step{why="A condition about the order is read from the other end."}
$a^*b^*$ becomes $b^*a^*$. “Starts with a” becomes “ends with a”.
:::

:::step{why="Counting letters does not care about their order."}
As many a as b: unchanged.
:::

:::answer
Only the **strings with as many a as b**.
:::

:::strings{#fig-ex-rev-same spec="toc-01-ex-rev-same" depth="quick"}
:::
::::

::::example{#ex-rev-pal view="row" level="medium" title="L = Lᴿ does not mean palindromes" adds="the reversal may be another string of the set" depth="quick"}
$L = L^R$. Must every string of $L$ be a palindrome?

:::step{why="Only the set must come back, not each string."}
Look for two strings that are each other’s reversal.
:::

:::step{why="ab and ba are each other’s reversal."}
$\{ab, ba\}^R = \{ba, ab\}$, and neither is a palindrome.
:::

:::answer
**No.** `ab` and `ba` change places.
:::

:::strings{#fig-ex-rev-pal spec="toc-01-ex-rev-mirror" depth="quick"}
:::
::::

::::example{#ex-rev-long view="row" level="gate" title="Three parts and two stars" adds="in a longer join every part changes its place" depth="quick"}
Find the reversal of $a^*\,b\,(ab)^*$, and the shortest string of it that has two b’s.

:::step{why="The reversal of a join puts the last part first."}
$((ab)^*)^R\;b\;(a^*)^R$
:::

:::step{why="The reversal of a star turns each round, and one letter stays as it is."}
$(ba)^*\,b\,a^*$
:::

:::step{why="One round of the star gives the second b."}
`ba · b`
:::

:::answer
$(ba)^*ba^*$, and `bab`.
:::
::::

:::practice{id="nx-toc-01-02-q04" view="row" title="The reversal of a product with a star" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q05" view="row" title="Strings that read the same both ways" depth="quick"}
:::

## True for every language?

**Picture it:** someone says “all swans are white”. A thousand white swans do not prove it. One black swan ends it. A law about all languages
is the same kind of sentence.

**Spot it:** “for all languages $L_1$ and $L_2$”, and two expressions that look alike.

So you do not need to understand why a false law is false. You need one choice that breaks it. A good order to try:

1. $\{a\}$ and $\{b\}$: the simplest two languages that differ.
2. A set with $\varepsilon$ in it, or $\varnothing$: the special cases.
3. $\{a\}$ and $\{aa\}$: different sets whose stars share strings.

If all three pass, the law is probably true. Then look for the reason.

:::strings{#fig-laws spec="toc-01-laws" depth="quick"}
:::

**Rule:** joining spreads over $\cup$, but not over $\cap$. Star spreads over neither, and
$(L_1 \cup L_2)^* = (L_1^*L_2^*)^*$.

Why is the last one true? A string of $(L_1 \cup L_2)^*$ is a row of pieces from both sets in any order. Each round of $(L_1^*L_2^*)^*$ can supply
just one piece and leave the rest empty. So round after round it lays the same row.

::::example{#ex-laws level="gate" title="Break it, or prove it" depth="quick"}
Is $(L_1 \cap L_2)^* = L_1^* \cap L_2^*$ for all languages?

:::step{why="Small sets are the quickest test."}
$\{a\}$ and $\{b\}$ give $\{\varepsilon\}$ on both sides. Nothing is decided.
:::

:::step{why="A star can build the same string from different pieces."}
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

::::example{#ex-law-luck view="row" level="easy" title="True here, false in general" adds="one example can break a law and can never prove one" depth="quick"}
$L_1 = \{a\}$, $L_2 = \{aa\}$. Is $L_1L_2 = L_2L_1$? Is it a law?

:::step{why="With one letter only the length counts, and 1 + 2 = 2 + 1."}
`aaa` on both sides: equal.
:::

:::step{why="With two different letters the order can be seen."}
$\{a\}$ and $\{b\}$ give `ab` and `ba`.
:::

:::answer
Equal here, but **not a law**.
:::

:::strings{#fig-ex-law-luck spec="toc-01-ex-law-order" depth="quick"}
:::
::::

::::example{#ex-law-square view="row" level="medium" title="The square of a union" adds="joining is not commutative, so the middle products stay apart" depth="quick"}
Expand $(L_1 \cup L_2)^2$. Is it $L_1^2 \cup L_1L_2 \cup L_2^2$?

:::step{why="Each half comes from L₁ or from L₂, so there are four cases."}
$L_1^2 \cup L_1L_2 \cup L_2L_1 \cup L_2^2$
:::

:::step{why="With $L_1 = \{a\}$ and $L_2 = \{b\}$ every string shows which product made it."}
`ba` is in the square, and only $L_2L_1$ gives it.
:::

:::answer
**No.** $L_2L_1$ is missing.
:::

:::strings{#fig-ex-law-square spec="toc-01-ex-law-square" depth="quick"}
:::
::::

::::example{#ex-law-cancel view="row" level="medium" title="Can you cancel a language?" adds="different second sets can give one product" depth="quick"}
If $L_1L_2 = L_1L_3$ and $L_1 \ne \varnothing$, must $L_2 = L_3$?

:::step{why="L₁ can fill a gap in the other set, so two different sets may give one product."}
$L_1 = \{\varepsilon, a\}$, $L_2 = \{\varepsilon, a, aa\}$ and $L_3 = \{\varepsilon, aa\}$.
:::

:::step{why="With one letter a product is just a set of lengths."}
Both are 0, 1, 2, 3.
:::

:::answer
**No.** Languages cannot be cancelled.
:::

:::strings{#fig-ex-law-cancel spec="toc-01-ex-law-cancel" depth="quick"}
:::
::::

::::example{#ex-law-tail view="row" level="gate" title="Repair a false law" adds="a star that loses the last pieces is mended by one more star" depth="quick"}
$(L_1^*L_2)^*$ is not $(L_1 \cup L_2)^*$. Which short tail makes them equal?

:::step{why="Without it, every string that ends in a piece of L₁ is missing."}
After the last piece of $L_2$, only pieces of $L_1$ can be left.
:::

:::step{why="There can be any number of them, zero included."}
Add $L_1^*$ at the end.
:::

:::answer
$(L_1^*L_2)^*L_1^* = (L_1 \cup L_2)^*$
:::

:::strings{#fig-ex-law-tail spec="toc-01-ex-law-tail" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-7" view="row" title="All strings, with joining" tests="fig-laws" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q06" view="row" title="Four claims about star" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q07" view="row" title="Star and plus, joined" depth="quick"}
:::

## Count subsequences and languages

**Picture it:** you pack a bag from a line of four things. At each thing you say yes or no, and the order in the bag stays the order of the line.
How many different bags are there?

**Spot it:** “how many **subsequences**” or “how many **languages** over $\Sigma$”.

A **subsequence** may skip symbols, but it keeps their order. For each symbol you keep it or leave it.

**By hand for `abc`:** two answers for a, two for b, two for c. That is $2 \cdot 2 \cdot 2 = 8$: `abc`, `ab`, `ac`, `bc`, `a`, `b`, `c` and
$\varepsilon$. Here `ac` is new. It has a gap, so it is a subsequence and not a substring.

:::strings{#fig-choose spec="toc-01-choose" depth="quick"}
:::

**Rule:** $2^n$ subsequences when all $n$ symbols differ, with $\varepsilon$. A language is the same choice made
for whole strings: $N$ strings give $2^N$ languages.

::::example{#ex-choose level="medium" title="Languages of short strings" depth="quick"}
How many languages over $\{0, 1\}$ contain only strings of length 3?

:::step{why="A language of this kind is a choice from all strings of length 3."}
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

::::example{#ex-ch-both view="row" level="easy" title="Subsequence but not substring" adds="every substring is a subsequence, not the other way round" depth="quick"}
Which subsequences of `abc` are not substrings?

:::step{why="All letters differ, so no choice and no window comes twice."}
8 subsequences. Substrings: 6 windows and $\varepsilon$, so 7.
:::

:::step{why="8 − 7 = 1 is left, and it must skip a letter."}
Leave out `b`.
:::

:::answer
Only `ac`.
:::

:::strings{#fig-ex-ch-both spec="toc-01-ex-ch-abc" depth="quick"}
:::
::::

::::example{#ex-ch-block view="row" level="medium" title="Two equal letters" adds="for equal letters side by side, choose how many and not which" depth="quick"}
How many different subsequences does `aab` have, with $\varepsilon$? And `aaabb`?

:::step{why="Taking the first a or the second gives the same string."}
From `aa` you take 0, 1 or 2 letters: 3 ways.
:::

:::step{why="b is taken or not."}
$3 \cdot 2 = 6$.
:::

:::step{why="A block of 3 has 4 choices and a block of 2 has 3."}
$4 \cdot 3 = 12$.
:::

:::answer
**6** and **12**.
:::

:::strings{#fig-ex-ch-block spec="toc-01-ex-ch-aab" depth="quick"}
:::
::::

::::example{#ex-ch-forced view="row" level="medium" title="Languages that must hold ε" adds="a string that is forced is not a choice" depth="quick"}
How many languages over $\{0, 1\}$ use only strings of length 2 or less and contain $\varepsilon$?

:::step{why="There are 1, 2 and 4 strings of length 0, 1 and 2."}
$1 + 2 + 4 = 7$.
:::

:::step{why="ε is already decided."}
6 strings are free: $2^6$.
:::

:::answer
**64**, half of all 128.
:::
::::

::::example{#ex-ch-exact view="row" level="gate" title="Languages with exactly two strings" adds="“exactly” turns 2ᴺ into a binomial" depth="quick"}
How many languages over $\{0, 1\}$ have exactly two strings, both of length 3?

:::step{why="Each of the 3 places has 2 choices."}
$2^3 = 8$.
:::

:::step{why="A language is a set, so the order does not count."}
$\binom{8}{2} = 28$.
:::

:::answer
**28**
:::
::::

::::example{#ex-ch-greedy view="row" level="gate" title="Is it a subsequence?" adds="take each letter at the first place you can, and never go back" depth="quick"}
Is `abba` a subsequence of `aabbab`? Is `babb`?

:::step{why="An early place leaves the most room for the rest."}
`abba`: a at place 1, b at 3, b at 4, a at 5.
:::

:::step{why="The earliest place is the best choice here too."}
b at 3, a at 5, b at 6, and no b is left.
:::

:::answer
**Yes**, and **no**.
:::
::::

:::practice{id="nx-toc-01-02-q08" view="row" title="Four letters, one of them twice" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q09" view="row" title="Languages of strings up to length 2" depth="quick"}
:::

## Count strings that avoid a pattern

**Picture it:** a row of seats in an exam hall, and no two students may sit side by side. Write 1 for a taken seat and 0 for a free one. How
many ways are there to fill a row of $n$ seats?

**Spot it:** “strings of length $n$ with no two consecutive 1s”, or a choice of recurrences.

Grow only the good strings. A string that breaks the rule stays broken, so drop it at once.

**Grow them by hand:**

- Length 1: `0`, `1`. Both are fine: 2.
- Length 2: `00`, `01`, `10`. Only `11` is thrown away: 3.
- Length 3: `000`, `001`, `010`, `100`, `101`: 5.

2, 3, 5: each number is the sum of the two before. Now look for the reason, so that you can trust it.

:::strings{#fig-grow spec="toc-01-grow" depth="quick"}
:::

**Rule:** with no `11`, a good string ends in 0 after any good string, or in 01 after any good string. So
$x_n = x_{n-1} + x_{n-2}$, with $x_1 = 2$ and $x_2 = 3$.

Said slowly: put a 0 behind **any** good string and it stays good. A 1 is only allowed after a 0, so it always comes as the pair `01`, behind any
good string that is **two** shorter.

::::example{#ex-grow level="gate" title="No 000" depth="quick"}
How many binary strings of length 5 do not contain `000`?

:::step{why="Behind the last 1 there are at most two 0s."}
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

::::example{#ex-gr-sorted view="row" level="easy" title="Ban 01" adds="a ban can leave only sorted strings" depth="quick"}
How many binary strings of length 5 do not contain `01`?

:::step{why="After a 0, a 1 would make 01."}
A good string is some 1s, then some 0s.
:::

:::step{why="Only the place of the change is free."}
There can be 0 to 5 ones: 6 strings.
:::

:::answer
**6**, and $n + 1$ in general. It is $1^*0^*$.
:::

:::strings{#fig-ex-gr-sorted spec="toc-01-ex-gr-01" depth="quick"}
:::
::::

::::example{#ex-gr-fib view="row" level="medium" title="Length 10, by adding only" adds="the counts are Fibonacci numbers, so 10 steps are enough" depth="quick"}
How many binary strings of length 10 have no `00`?

:::step{why="Swapping the two letters turns one rule into the other."}
The count is the same as for no `11`.
:::

:::step{why="The first two counts are 2 and 3, and each later one is the sum of the two before."}
2, 3, 5, 8, 13, 21, 34, 55, 89, 144
:::

:::answer
**144**
:::
::::

::::example{#ex-gr-minus view="row" level="gate" title="Take away the new bad ones" adds="a recurrence can also subtract" depth="quick"}
Over $\{a, b, c\}$, let $x_n$ count the strings with no `ab`. Find $x_4$.

:::step{why="Any of the 3 symbols can follow a good string."}
$3x_{n-1}$ strings. Some now end in `ab`.
:::

:::step{why="Such a string is a good string of length n − 2, then ab."}
There are $x_{n-2}$ of them, so $x_n = 3x_{n-1} - x_{n-2}$.
:::

:::step{why="The empty string is the only one of length 0, and all 3 of length 1 are good."}
1, 3, 8, 21, 55
:::

:::answer
**55**
:::

:::strings{#fig-ex-gr-minus spec="toc-01-ex-gr-ab" depth="quick"}
:::
::::

:::pyq{id="cse-2016-1-cs-2" view="row" title="Which recurrence for no 11?" tests="fig-grow,test-recurrence" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-49" view="row" title="Now with two consecutive 1s" tests="fig-grow,test-recurrence" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q10" view="row" title="Length 6, no 111" depth="quick"}
:::
:::practice{id="nx-toc-01-02-q12" view="row" title="Three letters, only aa is banned" depth="quick"}
:::

## No equal neighbours, and at least one pair

**Picture it:** paint a fence with three colours so that two boards next to each other never look the same. The first board is free. Every
later board has lost exactly one colour: the one beside it.

**Spot it:** “no two adjacent symbols are equal”, “no two ones are adjacent”, or “at least one”.

**Four boards, three colours:** $3 \cdot 2 \cdot 2 \cdot 2 = 24$ fences without equal neighbours. Without any rule there are $3^4 = 81$. So
$81 - 24 = 57$ fences have at least one equal pair. Counting those 57 directly would mean many cases, and here it was one subtraction.

:::strings{#fig-twins spec="toc-01-twins" depth="quick"}
:::

**Rule:** strings with **at least one** equal pair $=$ all strings $-$ strings with none.

::::example{#ex-gaps level="gate" title="Four 0s, two 1s, and the 1s apart" depth="quick"}
How many binary strings have four 0s and two 1s, with no `11`?

:::step{why="The 0s have no rule, so they go first."}
`_0_0_0_0_` has 5 gaps, the two ends included.
:::

:::step{why="A gap takes at most one 1, or two would touch."}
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

::::example{#ex-tw-two view="row" level="easy" title="Only two letters" adds="with two letters the first symbol decides everything" depth="quick"}
How many strings of length 20 over $\{a, b\}$ have no two equal neighbours?

:::step{why="After a only b can come, after b only a."}
The string must alternate.
:::

:::step{why="The formula agrees."}
$2 \cdot 1^{19} = 2$.
:::

:::answer
**2**: `abab…` and `baba…`
:::

:::strings{#fig-ex-tw-two spec="toc-01-ex-tw-ab" depth="quick"}
:::
::::

::::example{#ex-tw-one view="row" level="medium" title="Exactly one equal pair" adds="mark the place of the pair, and the rest is forced" depth="quick"}
How many binary strings of length 5 have exactly one place where two neighbours are equal?

:::step{why="There are 4 places between neighbours."}
Choose the place of the equal pair: 4 ways.
:::

:::step{why="At every other place the symbol must change."}
The first symbol decides the rest: 2 ways.
:::

:::answer
$4 \cdot 2 =$ **8**
:::
::::

::::example{#ex-tw-least view="row" level="gate" title="At least one 11" adds="read the good strings, then subtract from all" depth="quick"}
How many binary strings of length 4 contain `11`?

:::step{why="Each of the 4 places has 2 choices."}
$2^4 = 16$.
:::

:::step{why="The counts with no 11 are 2, 3, 5, 8."}
8 strings have none.
:::

:::answer
$16 - 8 =$ **8**
:::

:::strings{#fig-ex-tw-least spec="toc-01-ex-tw-11" depth="quick"}
:::
::::

::::example{#ex-tw-full view="row" level="gate" title="More symbols than gaps" adds="when the gaps run out, the answer is 0" depth="quick"}
How many binary strings have five 0s and seven 1s, with no `11`? And with six 1s?

:::step{why="Five 0s leave 6 gaps."}
Seven 1s need 7 gaps: impossible.
:::

:::step{why="Six 1s fill every gap."}
$\binom{6}{6} = 1$: `10101010101`.
:::

:::answer
**0**, and **1**.
:::
::::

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
