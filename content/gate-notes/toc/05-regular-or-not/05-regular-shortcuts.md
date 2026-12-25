---
id: regular-shortcuts
subject: toc
chapter: regular-or-not
title: "Shortcuts: simplify, combine, rename"
order: 5
prerequisites: [closure-regular, is-it-regular]
pyq_topics: [toc/regular]
est_minutes: 40
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/toc/ch05_lessons.py and ch05_practice.py."
  - "Facts checked against Hopcroft, Motwani and Ullman, sections 4.2.3 and 4.2.4 and exercise 4.2.2; Sipser, problems 1.45, 1.66 and 1.71."
updated: "2026-12-22"
---

You look for a ring in a heap of sand. You do not turn over every grain. You take a sieve that lets the sand through, and what stays is small enough to look at. Many hard questions about languages have such a sieve.

:::why{#why-regular-shortcuts}
- **The problem:** a language comes in a wild shape, with letters in any order, and none of the patterns you know fits.
- **The obvious way:** start a pumping proof on it at once.
- **Where it hurts:** with letters in any order there are many cases, and one forgotten case spoils the proof.
- **The idea:** first **turn it into a language you know**, with an operation that is safe. If the simple one is not regular, the wild one was not regular either.
:::

:::viz{#story-sieve-viz spec="toc-05-story-sieve" mode="animate"}
:::

:::terms{#terms-regular-shortcuts}
- **Sieve:** here a regular language that you intersect with, to let only one shape through.
- **Homomorphism $h$:** a fixed table that replaces every letter by a string.
- **Inverse $h^{-1}(L)$:** all strings that land in L when you use the table on them.
- **Quotient $L / R$:** strings of L with an ending from R cut off.
- **Common divisor:** a number that divides both. For 6 and 8 the greatest is 2.
:::

:::world{#world-regular-shortcuts}
- **Cleaning data:** before you compare two texts you often turn all letters into small ones. That is a homomorphism.
- **Codes:** writing every letter as bits is one too, and reading them back is its inverse.
- **Stamps and coins:** “which amounts can I pay with 5s and 8s?” is the star of a language with one letter.
:::

## Make it simpler first

**Picture it:** the heap of sand. The sieve $a^*b^*$ keeps only strings with all a's in front. The order is gone as a problem, and only two numbers are left.

**Spot it:** a mixed-up language, such as “as many a’s as b’s, in any order”.

Do not start pumping. Intersect with a regular language that lets only one shape through. If the result
is not regular, the language was not regular either.

**Why is this allowed?** Suppose $L$ were regular. The sieve is regular, and the intersection of two regular languages is regular. So what stays in the sieve would be regular too. If it is not, the first sentence was wrong.

:::pattern{#fig-sieve spec="toc-05-sieve" depth="quick"}
:::

**Rule:** if $R$ is regular and $L \cap R$ is **not** regular, then $L$ is not regular.

::::example{#ex-sieve level="gate" title="Find the sieve" depth="quick"}
Show that $L = \{w \in \{a,b\}^* : n_a(w) = 3\,n_b(w)\}$ is not regular.

:::step{why="In L the letters come in any order, and the sieve forces one."}
Intersect with $a^*b^*$.
:::

:::step{why="Only the exponents are left, and they still depend on each other."}
$L \cap a^*b^* = \{a^{3n}b^n : n \ge 0\}$. It compares two free counts: not regular.
:::

:::answer
$a^*b^*$ is regular, so $L$ is **not**.
:::
::::

:::trick{#trick-sieve title="Try a*b* first" depth="quick"}
Intersect with $a^*b^*$. For strings of the form $ww$ use $a^*ba^*b$. Then read off the exponents.

- **Works when:** two free counts are still compared after the cut.
- **Fails when:** the sieve fixes the counts itself. “As many a’s as b’s” cut with $(ab)^*$ gives $(ab)^*$, which is regular. That says nothing about $L$.
- **Example:** $\{w : n_a(w) < n_b(w)\}$ becomes $a^nb^m$ with $n < m$: not regular.
:::

::::example{#ex-sieve-more view="row" level="easy" title="More a’s than b’s, any order" adds="an inequality in any order" depth="quick"}
$L$ = strings with more a’s than b’s. Which sieve, and what is left?

:::step{why="The sieve lets only sorted strings through, and the condition on the counts stays."}
$L \cap a^*b^* = \{a^nb^m : n > m\}$.
:::

:::answer
Two free counts are compared: **not regular**, so $L$ is not either.
:::

:::pattern{#fig-x-sieve-more spec="toc-05-x-sieve-more" depth="quick"}
:::
::::

::::example{#ex-sieve-pal view="row" level="medium" title="Palindromes" adds="let exactly one marker through" depth="quick"}
Show with a sieve that the palindromes over $\{a,b\}$ are not regular.

:::step{why="With exactly one b, the b must stand in the middle."}
Intersect with $a^*ba^*$.
:::

:::step{why="Both sides of the b then have the same length."}
$\{a^nba^n\}$.
:::

:::answer
**Not regular.**
:::

:::pattern{#fig-x-sieve-pal spec="toc-05-x-sieve-pal" depth="quick"}
:::
::::

::::example{#ex-sieve-brackets view="row" level="gate" title="Balanced brackets" adds="recognise the shape under other letters" depth="quick"}
Write a for an opening and b for a closing bracket. Which sieve shows that the balanced strings are not regular?

:::step{why="This sieve lets a string through only if all opening brackets come first."}
Intersect with $a^*b^*$.
:::

:::step{why="Then balanced means as many closing as opening brackets."}
What is left is $a^nb^n$.
:::

:::answer
$a^*b^*$, and the brackets are **not regular**.
:::
::::

::::example{#ex-sieve-complement view="row" level="gate" title="Complement first, then the sieve" adds="sometimes the complement is faster than a sieve" depth="quick"}
$L = \{a,b\}^* - \{a^nb^n\}$. Someone tries $L \cap a^*b^*$. Is there a faster way?

:::step{why="The sieve works, but it needs one more step to see that the result is hard."}
It leaves $\{a^nb^m : n \ne m\}$.
:::

:::step{why="L is written as a complement, so take the complement back."}
Its complement is $a^nb^n$: not regular, done.
:::

:::answer
**Judge the complement.** One step, no sieve.
:::
::::

:::trap{#trap-sieve title="A regular result proves nothing" depth="quick"}
$L \cap R$ regular tells you nothing about $L$. Even $R = \varnothing$ gives a regular result.
:::

:::practice{id="nx-toc-05-05-q01" view="row" title="Which sieve does the job?" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q02" view="row" title="What may you conclude?" depth="quick"}
:::

## Two non-regular languages can give a regular one

**Picture it:** two torn halves of a page. Each edge is wild. Put them together, and you have a plain rectangle.

**Spot it:** “$A$ and $B$ are not regular. Then $A \cup B$ is…”

Two gaps can fill each other. Go through the four operations.

:::pattern{#fig-mix spec="toc-05-mix" depth="quick"}
:::

**Rule:** not regular with not regular: anything can happen. Only the complement and the reversal stay
not regular for sure.

::::example{#ex-mix level="gate" title="ε opens the door" depth="quick"}
$A = \{a^nb^n : n \ge 0\}$ is not regular. Is $A \cdot \{a,b\}^*$ regular?

:::step{why="For n = 0 the string of A is empty."}
$\varepsilon \in A$.
:::

:::step{why="With ε in front, the second part alone gives every string."}
$A \cdot \Sigma^* = \Sigma^*$.
:::

:::answer
**Regular.** This holds for every $A$ that contains ε.
:::
::::

:::trick{#trick-pair title="Take A and its complement" depth="quick"}
To refute “never regular”, let $B$ be the complement of $A$. The union is $\Sigma^*$ and the intersection is $\varnothing$.

- **Works when:** $A$ and $B$ are not linked by any other condition.
- **Fails when:** the question adds $A \subseteq B$. Then $A \cup B = B$ and $A \cap B = A$, and both stay not regular.
- **Example:** the symmetric difference of $A$ with itself is $\varnothing$, so that can be regular too.
:::

::::example{#ex-mix-cover view="row" level="easy" title="Two halves of a plane" adds="two halves can cover everything" depth="quick"}
$A = \{a^nb^m : n \le m\}$, $B = \{a^nb^m : n \ge m\}$. What are $A \cup B$ and $A \cap B$?

:::step{why="Any two numbers satisfy one of the two conditions."}
$A \cup B = a^*b^*$.
:::

:::step{why="Both hold only when the numbers are equal."}
$A \cap B = \{a^nb^n\}$.
:::

:::answer
The union is **regular**, the intersection is **not**.
:::

:::pattern{#fig-x-mix-cover spec="toc-05-x-mix-cover" depth="quick"}
:::
::::

::::example{#ex-mix-minus view="row" level="medium" title="Difference" adds="the difference of two hard languages" depth="quick"}
$A$ and $B$ are not regular. Can $A - B$ be regular?

:::step{why="B may be A itself, and then nothing is left."}
$A - A = \varnothing$.
:::

:::answer
**Yes.**
:::
::::

::::example{#ex-mix-with-regular view="row" level="gate" title="One of them is regular" adds="one regular partner, and the operation that never hides" depth="quick"}
$R$ is regular, $N$ is not. Which **can** be regular: $R \cup N$, $R \cap N$, $RN$? Can $R \oplus N$?

:::step{why="A regular partner can swallow N completely."}
$\Sigma^* \cup N = \Sigma^*$, $\varnothing \cap N = \varnothing$, $\varnothing N = \varnothing$.
:::

:::step{why="Doing it twice cancels, so N would come back as a regular language."}
If $R \oplus N$ were regular, so would $R \oplus (R \oplus N) = N$ be.
:::

:::answer
The first three **can**. $R \oplus N$ **never** is.
:::

:::pattern{#fig-x-mix-with-regular spec="toc-05-x-mix-xor" depth="quick"}
:::
::::

::::example{#ex-mix-star view="row" level="gate" title="The star of a hard language" adds="the star does not help with two letters" depth="quick"}
$A = \{a^nb^n : n \ge 0\}$. Is $A^*$ regular?

:::step{why="The star of a language with one letter is always regular. This one has two."}
Use a sieve that allows only one block: $a^*b^*$.
:::

:::step{why="A second block would put an a after a b."}
$A^* \cap a^*b^* = \{a^nb^n\}$.
:::

:::answer
**Not regular.** “The star is always regular” is only for one letter.
:::
::::

:::practice{id="nx-toc-05-05-q03" view="row" title="Two non-regular languages" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q04" view="row" title="Glue something to aⁿbⁿ" depth="quick"}
:::

## The star of one letter

**Picture it:** you pay with notes of 3 and 5 only. Small amounts have gaps. After some point every amount is possible.

**Spot it:** $\{a^n : \ldots\}^*$, $(aaa + aaaaa)^*$, “which lengths can be made?”

With one letter only the length counts, and the star adds lengths. After the last gap, the lengths come
at a fixed step.

:::pattern{#fig-tiles spec="toc-05-tiles" depth="quick"}
:::

**Rule:** the star of **any** language over one letter is regular. For $(a^x + a^y)^*$ with common divisor
$g$, neither dividing the other, the smallest DFA has $\frac{(x-g)(y-g)}{g} + 1$ states.

::::example{#ex-tiles level="gate" title="Blocks of 6 and 8" depth="quick"}
How many states has the smallest DFA of $(a^6 + a^8)^*$?

:::step{why="6 and 8 share the divisor 2, and the lengths then move in steps of 2."}
$g = 2$, and neither 6 nor 8 divides the other.
:::

:::step{why="This is the rule (x − g)(y − g)/g + 1."}
$\frac{4 \cdot 6}{2} + 1 = 13$.
:::

:::answer
**13 states.** The longest missing even length is 10.
:::
::::

:::trick{#trick-frobenius title="The longest length you cannot make" depth="quick"}
For blocks of $x$ and $y$ it is $xy - x - y$. Every larger length can be made.

- **Works when:** $x$ and $y$ have no common divisor.
- **Fails when:** they have one. For 4 and 6 the formula says 14, but 14 = 4 + 4 + 6. Divide by 2 first: 2 and 3 give 1, so the longest missing even length is 2.
- **Example:** 3 and 5: $15 - 8 = 7$.
:::

::::example{#ex-tiles-23 view="row" level="easy" title="Blocks of 2 and 3" adds="only one length is missing" depth="quick"}
How many states has the smallest DFA of $(aa + aaa)^*$?

:::step{why="2 + 2, 2 + 3, 3 + 3 and so on reach every length from 2."}
Only the length 1 is missing.
:::

:::step{why="The rule for two lengths without a common divisor is (x − 1)(y − 1) + 1."}
$1 \cdot 2 + 1 = 3$.
:::

:::answer
**3 states.**
:::

:::pattern{#fig-x-tiles-23 spec="toc-05-x-tiles-23" depth="quick"}
:::
::::

::::example{#ex-tiles-36 view="row" level="medium" title="One block divides the other" adds="the rule needs blocks that do not divide each other" depth="quick"}
Smallest DFA of $(a^3 + a^6)^*$?

:::step{why="6 = 3 + 3 adds nothing new."}
The language is $(aaa)^*$.
:::

:::answer
**3 states.** The rule with $(x-g)(y-g)/g + 1$ would give 1: it needs blocks that do not divide each other.
:::

:::pattern{#fig-x-tiles-36 spec="toc-05-x-tiles-36" depth="quick"}
:::
::::

::::example{#ex-tiles-58 view="row" level="gate" title="Blocks of 5 and 8" adds="the longest missing string and the states together" depth="quick"}
$L = (a^5 + a^8)^*$. The longest string not in $L$, and the number of states?

:::step{why="5 and 8 have no common divisor, so the longest gap is xy − x − y."}
$5 \cdot 8 - 5 - 8 = 27$.
:::

:::step{why="One state for each length 0 to 27, one for “28 or more”."}
$27 + 2 = 29 = 4 \cdot 7 + 1$.
:::

:::answer
$a^{27}$, and **29 states**.
:::

:::pattern{#fig-x-tiles-58 spec="toc-05-x-tiles-58" depth="quick"}
:::
::::

::::example{#ex-tiles-odd view="row" level="gate" title="Endlessly many blocks" adds="endlessly many blocks, but few are needed" depth="quick"}
$L = \{a^3, a^5, a^7, a^9, \ldots\}$. How many states has the smallest DFA of $L^*$?

:::step{why="A block that smaller blocks can build adds nothing new."}
Every odd number from 9 on is a smaller odd block plus 3 + 3. So 3, 5 and 7 are enough.
:::

:::step{why="Two 3s make a 6, and 3 + 5 makes an 8. From there on nothing is missing."}
0, 3, 5, 6, 7, 8, … Only 1, 2 and 4 are missing.
:::

:::answer
**6 states**: lengths 0 to 4, and one for “5 or more”.
:::

:::pattern{#fig-x-tiles-odd spec="toc-05-x-tiles-odd" depth="quick"}
:::
::::

:::practice{id="nx-toc-05-05-q05" view="row" title="States for blocks of 4 and 7" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q06" view="row" title="The longest string that is missing" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q07" view="row" title="The star of any set of lengths" depth="quick"}
:::

## Replace letters, cut off endings

**Picture it:** a secret code replaces every letter by a fixed group. If you know the machine for the plain text, you can also read the coded text: read one group, move as for one letter.

**Spot it:** a homomorphism $h$, the inverse $h^{-1}(L)$, or a quotient $L / R$.

A homomorphism replaces each letter by a fixed string. $h^{-1}(L)$: strings that land in $L$
**after** that. $L / R$: what is left when an ending from $R$ is cut off.

:::pattern{#fig-letters spec="toc-05-letters" depth="quick"}
:::

**Rule:** all three are regular when $L$ is. The last two need no new states.

::::example{#ex-letters level="gate" title="Erase a letter" depth="quick"}
Let $h(a) = a$ and $h(b) = \varepsilon$. Is $h(L)$ regular for $L = \{a^nb^n : n \ge 0\}$?

:::step{why="h removes every b."}
$ab \to a$, $aabb \to aa$. The b’s vanish.
:::

:::step{why="Nothing is left to compare."}
$h(L) = a^*$.
:::

:::answer
**Regular**, though $L$ is not.
:::
::::

:::trick{#trick-image title="Replace inside the exponents" depth="quick"}
Write the language with exponents and replace the letters there: $a^nb^n$ becomes $h(a)^nh(b)^n$. If one part vanishes, or both become powers of the same string, the comparison is gone.

- **Works when:** the two blocks stand next to each other.
- **Fails when:** a separator stays between them. With $a, b \to 0$ and $c \to 1$, $a^ncb^n$ becomes $0^n10^n$: still not regular.
- **Example:** $a \to 0,\ b \to 00$: $0^{3n}$, regular.
:::

::::example{#ex-h-simple view="row" level="easy" title="Replace the letters in an expression" adds="replace letters inside an expression" depth="quick"}
$h(a) = 00$, $h(b) = 1$. What is $h((ab)^*)$?

:::step{why="The replacement goes inside the expression, and all operators stay."}
$(00 \cdot 1)^*$.
:::

:::answer
$(001)^*$: **regular**.
:::

:::machine{#fig-x-h-simple spec="toc-05-x-h-simple" depth="quick"}
:::
::::

::::example{#ex-h-inverse view="row" level="medium" title="Backwards" adds="a letter whose image never fits" depth="quick"}
$L = (01)^*$, $h(a) = 01$, $h(b) = 10$. What is $h^{-1}(L)$?

:::step{why="An a writes 01, and the strings of L are rows of 01."}
Every string of a’s lands in L.
:::

:::step{why="A b writes 10, and after any number of 01 a 1 cannot come next."}
A b never helps.
:::

:::answer
$a^*$. **Regular**, as always.
:::

:::machine{#fig-x-h-inverse spec="toc-05-x-h-inverse" depth="quick"}
:::
::::

::::example{#ex-quotient view="row" level="gate" title="Cut off one string" adds="cut off one string, or any number" depth="quick"}
$L = a^*bb$. What is $L/\{b\}$, and what is $L/b^*$?

:::step{why="Exactly one b is taken away at the end."}
$L/\{b\} = a^*b$.
:::

:::step{why="Now any number of b’s may be taken away, also none."}
What is left may be $a^*bb$, $a^*b$ or $a^*$.
:::

:::answer
$a^*b$, and $a^*(\varepsilon + b + bb)$.
:::

:::machine{#fig-x-quotient spec="toc-05-x-quotient" depth="quick"}
:::
::::

::::example{#ex-h-proof view="row" level="gate" title="Use h to prove something" adds="use the inverse replacement as a proof" depth="quick"}
Prove that $\{0^n1^m0^n : n \ge 0, m \ge 1\}$ is not regular, without pumping.

:::step{why="Now the first and the last block have different letters."}
Let $h(a) = 0$, $h(b) = 1$, $h(c) = 0$.
:::

:::step{why="Going backwards gives a and c for each 0, and the sieve fixes their order."}
$h^{-1}(L) \cap a^*bc^* = \{a^nbc^n\}$.
:::

:::step{why="Two free counts are compared, and both steps keep regular languages regular."}
The result is not regular, so $L$ is not either.
:::

:::answer
**Not regular.** Inverse homomorphism and intersection together rename letters.
:::
::::

:::machine{#try-preimage spec="toc-05-try-preimage" depth="quick"}
:::

:::practice{id="nx-toc-05-05-q08" view="row" title="States after replacing backwards" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q09" view="row" title="Which replacement makes it regular?" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q10" view="row" title="Cut off an ending" depth="quick"}
:::

:::proof{#why-unary of="“the star of any one-letter language is regular”" depth="deep"}
Let $k$ be the shortest non-zero length in $L$ (if there is none, $L^* = \{\varepsilon\}$). When a length $n$ is in $L^*$, so is $n + k$.

For each remainder $r$ on division by $k$, let $m_r$ be the smallest length in $L^*$ with that remainder, if there is one. Then the lengths with remainder $r$ are exactly $m_r, m_r + k, m_r + 2k, \ldots$ So $L^*$ is a union of at most $k$ languages $a^{m_r}(a^k)^*$: regular.
:::

:::proof{#why-tiles of="the state count for two blocks" depth="deep"}
First let $g = 1$. The last gap is $c - 1$ with $c = (x-1)(y-1)$. The strings $a^0, \ldots, a^{c-1}$ and $a^c$ need $c + 1$ states: for $i < j \le c$ the ending of length $c - 1 - i$ takes $a^i$ to the gap $c - 1$ and $a^j$ to a length from $c$ on, which is in.

For $g > 1$ divide both lengths by $g$. The last gap among the multiples of $g$ is $g(c' - 1)$ with $c' = (x/g - 1)(y/g - 1)$. After it a loop of $g$ states follows, so there are $g(c' - 1) + 1 + g = gc' + 1$ states.
:::

:::proof{#why-quotient of="“L / R is regular for every R”" depth="deep"}
Take a DFA for $L$. Keep all states and arrows. Accept in state $q$ when some string of $R$ leads from $q$ to an old accepting state. The new DFA accepts $w$ exactly when $wz \in L$ for some $z \in R$.

Nothing was asked of $R$. It may be undecidable: then we cannot always find the right accepting states, but the DFA exists.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Mixed order? Intersect with $a^*b^*$ and look at what is left.
- $L \cap R$ not regular, $R$ regular: $L$ is not regular. Never the other way.
- Two non-regular languages can combine to a regular one.
- ε in $A$: then $A \cdot \Sigma^* = \Sigma^*$.
- One letter and a star: always regular.
- $(a^x + a^y)^*$: $\frac{(x-g)(y-g)}{g} + 1$ states, when neither divides the other.
- $h(L)$, $h^{-1}(L)$, $L / R$: regular when $L$ is.
:::

Next: [grammars](lesson:grammars), which can match what no DFA can.
