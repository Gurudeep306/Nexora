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

Some questions look new and are not. One extra step turns them into a language you already know. This
lesson collects the four steps that save the most time.

## Make it simpler first

**Spot it:** a mixed-up language, such as “as many a’s as b’s, in any order”.

Do not start pumping. Intersect with a regular language that lets only one shape through. If the result
is not regular, the language was not regular either.

:::pattern{#fig-sieve spec="toc-05-sieve" depth="quick"}
:::

**Rule:** if $R$ is regular and $L \cap R$ is **not** regular, then $L$ is not regular.

::::example{#ex-sieve level="gate" title="Find the sieve" depth="quick"}
Show that $L = \{w \in \{a,b\}^* : n_a(w) = 3\,n_b(w)\}$ is not regular.

:::step{why="In L the letters come in any order. Force one order."}
Intersect with $a^*b^*$.
:::

:::step{why="Now write what is left with exponents."}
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

:::trap{#trap-sieve title="A regular result proves nothing" depth="quick"}
$L \cap R$ regular tells you nothing about $L$. Even $R = \varnothing$ gives a regular result.
:::

:::practice{id="nx-toc-05-05-q01" view="row" title="Which sieve does the job?" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q02" view="row" title="What may you conclude?" depth="quick"}
:::

## Two non-regular languages can give a regular one

**Spot it:** “$A$ and $B$ are not regular. Then $A \cup B$ is…”

Two gaps can fill each other. Go through the four operations.

:::pattern{#fig-mix spec="toc-05-mix" depth="quick"}
:::

**Rule:** not regular with not regular: anything can happen. Only the complement and the reversal stay
not regular for sure.

::::example{#ex-mix level="gate" title="ε opens the door" depth="quick"}
$A = \{a^nb^n : n \ge 0\}$ is not regular. Is $A \cdot \{a,b\}^*$ regular?

:::step{why="Look for the shortest string of A."}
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

:::practice{id="nx-toc-05-05-q03" view="row" title="Two non-regular languages" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q04" view="row" title="Glue something to aⁿbⁿ" depth="quick"}
:::

## The star of one letter

**Spot it:** $\{a^n : \ldots\}^*$, $(aaa + aaaaa)^*$, “which lengths can be made?”

With one letter only the length counts, and the star adds lengths. After the last gap, the lengths come
at a fixed step.

:::pattern{#fig-tiles spec="toc-05-tiles" depth="quick"}
:::

**Rule:** the star of **any** language over one letter is regular. For $(a^x + a^y)^*$ with common divisor
$g$, neither dividing the other, the smallest DFA has $\frac{(x-g)(y-g)}{g} + 1$ states.

::::example{#ex-tiles level="gate" title="Blocks of 6 and 8" depth="quick"}
How many states has the smallest DFA of $(a^6 + a^8)^*$?

:::step{why="Find the greatest common divisor first."}
$g = 2$, and neither 6 nor 8 divides the other.
:::

:::step{why="Put the numbers in the rule."}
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

:::practice{id="nx-toc-05-05-q05" view="row" title="States for blocks of 4 and 7" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q06" view="row" title="The longest string that is missing" depth="quick"}
:::
:::practice{id="nx-toc-05-05-q07" view="row" title="The star of any set of lengths" depth="quick"}
:::

## Replace letters, cut off endings

**Spot it:** a homomorphism $h$, the inverse $h^{-1}(L)$, or a quotient $L / R$.

A homomorphism replaces each letter by a fixed string. $h^{-1}(L)$ holds the strings that land in $L$
**after** the replacement. $L / R$ holds what is left when an ending from $R$ is cut off a string of $L$.

:::pattern{#fig-letters spec="toc-05-letters" depth="quick"}
:::

**Rule:** $h(L)$, $h^{-1}(L)$ and $L / R$ are regular when $L$ is. The last two need no new states.

::::example{#ex-letters level="gate" title="Erase a letter" depth="quick"}
Let $h(a) = a$ and $h(b) = \varepsilon$. Is $h(L)$ regular for $L = \{a^nb^n : n \ge 0\}$?

:::step{why="Apply h to a few strings of L."}
$ab \to a$, $aabb \to aa$. The b’s disappear.
:::

:::step{why="Nothing is left to compare with."}
$h(L) = a^*$.
:::

:::answer
**Regular**, though $L$ is not. So never reason backwards from $h(L)$.
:::
::::

:::trick{#trick-image title="Replace inside the exponents" depth="quick"}
Write the language with exponents and replace the letters there: $a^nb^n$ becomes $h(a)^nh(b)^n$. If one part vanishes, or both become powers of the same string, the comparison is gone.

- **Works when:** the two blocks stand next to each other.
- **Fails when:** a separator stays between them. With $a, b \to 0$ and $c \to 1$, $a^ncb^n$ becomes $0^n10^n$: still not regular.
- **Example:** $a \to 0,\ b \to 00$: $0^{3n}$, regular.
:::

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
