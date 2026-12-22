---
id: is-it-context-free
subject: toc
chapter: context-free-or-not
title: "Is it context-free? The patterns"
order: 1
prerequisites: [dfa]
pyq_topics: [toc/cfg, toc/pumping]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is worked out from the words of the question by _checks/toc/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg, toc/pumping); every key derived again in _checks/toc/ch08_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 2; Hopcroft, Motwani and Ullman, chapters 5 to 7."
updated: "2026-12-22"
---

GATE writes a language in set notation and asks: *is it context-free?* You rarely need a grammar or a
proof. You need to see what one stack has to do. There are six patterns, and each one is decided at
sight.

## One stack, one job at a time

A context-free language is one that a PDA accepts: states, plus **one stack**. You can only see the top
of the stack. To compare with something deeper, you must first throw away what lies above it.

:::table{#families title="What must the stack compare?" depth="quick"}
| The language asks for | One stack? | Example |
|:--|:--|:--|
| one sum of counts to balance | yes | $i + k = j$ |
| pairs, nested or side by side | yes | $a^m b^n c^n d^m$ |
| pairs that cross | no | $a^m b^n c^m d^n$ |
| three counts tied together | no | $a^n b^n c^n$ |
| a word, then its reverse | yes | $ww^R$ |
| a word, then the same word | no | $ww$ |
| one letter, lengths in equal steps | yes, even regular | $a^{3n+2}$ |
| one letter, growing gaps | no | $a^{n^2}$ |
| a square or a product of counts | no | $a^n b^{n^2}$ |
:::

## One balance of counts

**Spot it:** one equation or one inequality between the counts: $i + k = j$, $i \ne 2j$, $m < n$.

Move everything to one side: $i - j + k = 0$. Now it is a score. Each symbol adds or takes a fixed
amount, and the stack holds the score. Below zero, it holds marks of the other sign.

:::machine{#fig-balance spec="toc-08-one-counter" depth="quick"}
:::

**Rule:** one linear condition on the counts, with $=, \ne, <$ or $>$, is **always context-free**.

::::example{#ex-balance level="medium" title="A condition with a 2 in it" depth="quick"}
Is $\{0^i 1^j 2^k : j \le i + 2k\}$ context-free?

:::step{why="One side only: then every symbol has one fixed job."}
Write $i - j + 2k \ge 0$. A `0` adds 1, a `1` takes 1, a `2` adds 2.
:::

:::step{why="The states know which block is being read, so only the score needs the stack."}
At the end, accept when the score is not negative.
:::

:::answer
**Yes**, context-free. The order of the blocks does not matter for one balance.
:::
::::

:::trick{#trick-same-sign title="All signs the same: no stack at all" depth="quick"}
Move all counts to one side and the number to the other. If every count has the **same sign**, the language is even **regular**.

- **Works when:** the right side is a fixed number and the counts are only added: $2i + 3j \le 20$.
- **Fails when:** one sign differs. $i - j = 3$ also has a fixed number, but it needs the stack: not regular.
- **Example:** $\{a^i b^j c^k : i + j + k = 10\}$ has finitely many strings: regular.
:::

:::machine{#try-jobs spec="toc-08-try-stack-jobs" depth="quick"}
:::
:::pyq{id="cse-2013-cs-32" view="row" title="Unequal outer blocks of 0s" tests="fig-balance" depth="quick"}
:::
:::pyq{id="cse-2010-cs-40" view="row" title="Four conditions on 0ⁱ1ʲ" tests="fig-balance,ex-balance" depth="quick"}
:::
:::pyq{id="it-2008-it-33" view="row" title="Two languages, one true statement" tests="fig-balance" depth="quick"}
:::
:::note{#note-it-2008 title="About this question" depth="quick"}
In the scanned IT 2008 paper the definition of $L_2$ cannot be read. We use $j = 2i$, as other published
copies do.
:::
:::pyq{id="cse-2004-cs-87" view="row" title="The class of aᵐbⁿcᵐ⁺ⁿ" tests="fig-balance,try-jobs" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q01" view="row" title="Which of these really need a stack?" depth="quick"}
:::

## Nested against crossing

**Spot it:** two separate conditions on four blocks, such as $i = \ell$ and $j = k$.

Join every pair that must match with an arc. The stack closes the **latest** open arc first. So arcs may
nest, or stand side by side, but they may never cross.

:::machine{#fig-arcs spec="toc-08-nested-or-crossing" depth="quick"}
:::

**Rule:** no arcs cross: context-free. Two growing pairs cross: not context-free.

::::example{#ex-arcs level="gate" title="Split the middle block" depth="quick"}
Is $\{a^m b^{m+n} c^n\}$ context-free?

:::step{why="A sum in an exponent is two blocks written together. You may choose which part comes first."}
Write it as $a^m\, b^m\, b^n\, c^n$.
:::

:::step{why="The stack is empty again before the second pair begins."}
The arcs $a$ to $b$ and $b$ to $c$ stand side by side.
:::

:::answer
**Yes**, context-free: $a^m b^m$ followed by $b^n c^n$.
:::
::::

:::trick{#trick-brackets title="Write the pairs as brackets" depth="quick"}
Give each pair its own bracket: `(` for the first block, `)` for its partner. Properly closed brackets: context-free. `( [ ) ]`: not.

- **Works when:** each block belongs to one pair, and both pairs can grow without limit.
- **Fails when:** there is only **one** equation. $i + k = j + \ell$ is one balance: context-free, whatever arcs you draw.
- **Example:** $a^m b^n c^n d^m$ is `( [ ] )`: yes. $a^m b^n c^m d^n$ is `( [ ) ]`: no.
:::

:::trap{#trap-pairs title="Two conditions are not the problem" depth="quick"}
$m = n$ and $p = q$ on $a^m b^n c^p d^q$ is context-free: the pairs stand side by side. $m = p$ and
$n = q$ is not: they cross. Look at the **places**, not at the number of conditions.
:::

:::pyq{id="cse-2026-2-cs-38" view="row" title="Which conditions keep aⁱbʲcᵏdˡ context-free?" tests="fig-arcs,trap-pairs" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-41" view="row" title="w, x and their reverses in four orders" tests="fig-arcs" depth="quick"}
:::
:::pyq{id="cse-2019-cs-31" view="row" title="Pick the one that is not context-free" tests="fig-arcs" depth="quick"}
:::
:::pyq{id="cse-2018-cs-35" view="row" title="Four conditions on four blocks" tests="trap-pairs,fig-balance" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-32" view="row" title="aᵐbⁿaⁿbᵐ against aᵐbⁿaᵐbⁿ" tests="fig-arcs" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q02" view="row" title="Arcs with weights 2 and 3" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q03" view="row" title="A counted pair around a reversed word" depth="quick"}
:::

## Three counts at once

**Spot it:** one letter, usually $n$, ties three blocks together: $a^n b^n c^n$, $a^n b^n c^{2n}$.

To compare a's with b's, the stack must pop the a's. When the c's arrive, the number is gone. Choose any
pair below: a wrong string always gets through.

:::machine{#fig-three spec="toc-08-three-counts" depth="quick"}
:::

**Rule:** three growing counts fixed by one number: not context-free. A **sum** such as $c^{m+n}$ is
only one balance: context-free.

::::example{#ex-three level="gate" title="A third condition that costs nothing" depth="quick"}
Is $\{a^i b^j c^k : i = j \text{ and } k \le 5\}$ context-free?

:::step{why="The stack has only one real comparison to make."}
The stack checks $i = j$ and is empty when the c's begin.
:::

:::step{why="A count with a fixed limit fits in the states."}
Six states count the c's from 0 to 5. The stack is not needed.
:::

:::answer
**Yes**, context-free. Only counts that can grow without limit fight for the stack.
:::
::::

:::trick{#trick-zero title="Set one count to 0" depth="quick"}
Drop one block. If what is left is **not** context-free, the whole language is not either.

- **Works when:** the rest is a known bad pattern. Dropping a block is a filter with a regular language, so it is allowed.
- **Fails when:** the rest is harmless. $a^n b^n c^n$ with $n = 0$ is only $\varepsilon$. That proves nothing: the language is still not context-free.
- **Example:** $a^n b^n c^n d^q$ with $q \ne n$: put $q = 0$ and $a^n b^n c^n$ with $n \ge 1$ is left. Not context-free.
:::

:::pyq{id="cse-2025-1-cs-35" view="row" title="aᵐbᵐcᵐ⁺ⁿ against aᵐbⁿcᵐ⁺ⁿ" tests="fig-three,fig-balance" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-43" view="row" title="A sum against a fixed ratio" tests="fig-three" depth="quick"}
:::
:::pyq{id="cse-2011-cs-26" view="row" title="Three languages, one false statement" tests="fig-three" depth="quick"}
:::
:::pyq{id="cse-2006-cs-19" view="row" title="Exponents built from n + m" tests="fig-three,ex-arcs" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q04" view="row" title="Inequalities on three counts" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q05" view="row" title="Count the context-free ones" depth="quick"}
:::

## Copy, reverse and “not a copy”

**Spot it:** $ww$, $ww^R$, or $x \ne y$ with $\lvert x\rvert = \lvert y\rvert$.

A stack returns the **last** symbol first. That is right for a reverse and wrong for a copy. To show that
a string is *not* a copy, one wrong place is enough, so the PDA guesses that place.

:::machine{#fig-copy spec="toc-08-copy-or-reverse" depth="quick"}
:::

**Rule:** $ww^R$ is context-free. $ww$ is not. The **complement** of $ww$ is context-free.

::::example{#ex-copy level="gate" title="Copies of a one-letter word" depth="quick"}
Is $\{ww : w \in a^*\}$ context-free?

:::step{why="Before using a pattern, write the strings out."}
$w = a^n$ gives $ww = a^{2n}$: every even length, and nothing else.
:::

:::answer
**Yes**, and it is even **regular**. With one letter there is no order to remember.
:::
::::

:::proof{#why-not-copy of="“not a copy” is context-free" depth="deep"}
Strings of odd length are never copies, and they form a regular language. Take a string of even length
$2n$ whose halves differ at place $i$. Let $s$ and $t$ be the symbols at places $i$ and $n + i$, so $s \ne t$.

Before $s$ there are $i - 1$ symbols, after $t$ there are $n - i$, and between them $n - 1$. Since
$n - 1 = (i - 1) + (n - i)$, cut the middle after $i - 1$ symbols.

The string is now $P\,Q$. $P$ has $s$ exactly in its middle, with $i - 1$ symbols on each side. $Q$ has $t$ in
its middle, with $n - i$ on each side.

So the even strings that are not copies are $AB \cup BA$, where $A \to cAc \mid a$ and $B \to cBc \mid b$ for all
symbols $c$. In the other direction, any such $PQ$ has different symbols at places $i$ and $n + i$.
:::

:::trick{#trick-swallow title="Make w one symbol, let x swallow the rest" depth="quick"}
When a free $x$ stands inside, give it all symbols of $w$ except the outermost one. Often only the ends are left to compare.

- **Works when:** the symbols you hand over touch $x$ on both sides, as in $w x w^R$.
- **Fails when:** the second $w$ is not reversed. $w x w$ contains `abbab`, whose first and last symbols differ. It is not regular.
- **Example:** $\{w x w^R : w, x \in \{a,b\}^+\}$ is “first symbol = last symbol, length at least 3”: regular.
:::

:::pyq{id="cse-2022-cs-38" view="row" title="ww, aⁿbⁿcᵐ and aᵐbⁿcⁿ: what is false?" tests="fig-copy,fig-three" depth="quick"}
:::
:::pyq{id="cse-2020-cs-32" view="row" title="wxyx, and halves that differ" tests="fig-copy,why-not-copy" depth="quick"}
:::
:::pyq{id="cse-1994-a-18" view="row" title="What can a grammar not check?" tests="fig-copy" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q06" view="row" title="With a marker in the middle" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q07" view="row" title="wxwᴿ against wwᴿx" depth="quick"}
:::

## One letter: look at the lengths

**Spot it:** $a^p$ with $p$ prime, $a^{n^2}$, $a^{2^n}$.

With one letter, a string is only its length. A repeated piece adds the same step again and again. If the
gaps between accepted lengths keep growing, every fixed step sooner or later lands in a gap.

:::machine{#fig-lengths spec="toc-08-lengths" depth="quick"}
:::

**Rule:** accepted lengths must settle into equal steps. Primes, squares and powers of 2 never do.

::::example{#ex-lengths level="gate" title="Lengths that are not prime" depth="quick"}
Is $\{a^{ij} : i, j \ge 2\}$ context-free?

:::step{why="Every product of two numbers from 2 up is composite, and every composite is such a product."}
The lengths are exactly the composite numbers 4, 6, 8, 9, 10, …
:::

:::step{why="With one letter, context-free means regular, and regular languages may be complemented."}
If this were context-free, the primes together with 0 and 1 would be regular. They are not.
:::

:::answer
**No**, not context-free.
:::
::::

:::trick{#trick-star title="One letter under a star is always regular" depth="quick"}
See a star around a one-letter language? Answer **regular**, whatever the lengths inside are.

- **Works when:** there is one letter only and the star is outside: sums of lengths settle into equal steps.
- **Fails when:** there are two letters. $\{a^n b^n\}^*$ is not regular. Without the star, $a^p$ for primes $p$ is not even context-free.
- **Example:** $\{a^p : p \text{ prime}\}^*$ has every length except 1, because sums of 2s and 3s reach all of them.
:::

:::trap{#trap-one-letter title="“Context-free but not regular” over one letter" depth="quick"}
Over a **one-letter** alphabet, every context-free language is regular. So an option that says
“context-free but not regular” about $a^{\ldots}$ is always wrong.
:::

:::proof{#why-one-letter of="one letter: context-free means regular" depth="deep"}
Use the [pumping lemma](lesson:cfl-pumping) with length $p$. Take a string $a^n$ in $L$ with $n \ge p$. The pieces
$v$ and $y$ together have a length $k$ with $1 \le k \le p$, and $a^{n + tk}$ is in $L$ for every $t \ge 0$.

Let $K = p!$. Every such $k$ divides $K$, so $a^{n + tK}$ is in $L$ for every $t \ge 0$. Now look at each remainder
modulo $K$. From its first accepted length that is at least $p$, every later length with that remainder is
accepted.

So $L$ is a finite set together with at most $K$ sequences of equal step $K$. That is regular.
:::

:::pyq{id="cse-2017-2-cs-40" view="row" title="Four languages, four claims" tests="fig-lengths,trap-one-letter,fig-three" depth="quick"}
:::
:::pyq{id="cse-2008-cs-9" view="row" title="Prime lengths" tests="fig-lengths,trap-one-letter" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q08" view="row" title="Four sets of lengths" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q09" view="row" title="Context-free but not regular?" depth="quick"}
:::

## A square, a power or a product of counts

**Spot it:** counts are multiplied or raised: $j = i^2$, $j = 2^i$, $k = i \cdot j$.

Pumping adds the same few symbols again and again. In a picture of all pairs $(i, j)$, that is one jump repeated along
a **straight line**. A curve cannot hold such a line.

:::machine{#fig-curve spec="toc-08-straight-or-curved" depth="quick"}
:::

**Rule:** a square, a power or a product that ties growing counts together: not context-free.

::::example{#ex-product level="gate" title="A product that is not one" depth="quick"}
Is $\{a^m b^n : m \cdot n \text{ is even}\}$ context-free?

:::step{why="Say the condition without the multiplication."}
$m \cdot n$ is even exactly when $m$ is even **or** $n$ is even.
:::

:::answer
**Yes**, and it is even **regular**. Four states remember both remainders.
:::
::::

:::trick{#trick-fake-product title="Is the product real?" depth="quick"}
Ask what the product is compared with. A fixed number or a remainder leaves only finitely many cases: **regular**.

- **Works when:** the other side is fixed: $ij = 12$, $ij$ is even, $ij \le 5$.
- **Fails when:** the other side is a count that grows. $a^i b^j c^{ij}$ is not context-free.
- **Example:** $\{a^i b^j : ij = 12\}$ has six strings, one for each way to write 12 as a product.
:::

:::proof{#why-curve of="aⁿ with n² b’s is not context-free" depth="deep"}
Let $L = \{a^i b^{i^2}\}$ and take a long string of $L$. Pumping $v$ and $y$ stays in $L$, so neither piece mixes the two
letters. Together they add $x$ a's and $y$ b's each time, with $x + y \ge 1$.

So all pairs $(i + tx,\; i^2 + ty)$ for $t = 0, 1, 2, \ldots$ satisfy the condition. They are infinitely many points on one
straight line. But a line meets the curve $j = i^2$ in at most two points. Contradiction.
:::

:::practice{id="nx-toc-08-01-q10" view="row" title="Real products and false ones" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One equation or inequality between counts: context-free, in any order of blocks.
- Draw the arcs. Nested or side by side: yes. Crossing: no.
- One number tying three growing blocks: no. A sum such as $m + n$ is only one balance.
- $ww^R$ yes, $ww$ no, “not $ww$” yes.
- A count with a fixed limit goes into the states and costs nothing.
- One letter: context-free means regular. Growing gaps mean neither.
- A square, power or product of growing counts: no. First check that the product is real.
:::
