---
id: cfl-pumping
subject: toc
chapter: context-free-or-not
title: Pumping lemma for context-free languages
order: 2
prerequisites: [is-it-context-free]
pyq_topics: [toc/pumping]
est_minutes: 45
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every split and every answer is worked out by _checks/toc/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json (toc/pumping); every key derived again in _checks/toc/ch08_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 2.3; Hopcroft, Motwani and Ullman, section 7.2."
updated: "2026-12-22"
---

The patterns tell you *that* a language is not context-free. The pumping lemma **proves** it. Think of it
as a game with four moves, where you play two of them.

## Two pieces repeat together

In a long enough string of a context-free language, two pieces $v$ and $y$ can be repeated **together**,
and the string stays in the language.

:::theorem{#lemma name="Pumping lemma for context-free languages" depth="quick"}
For every context-free $L$ there is a length $p$ such that every $s \in L$ with $\lvert s\rvert \ge p$ can be cut as
$s = uvxyz$ with:

1. $uv^ixy^iz \in L$ for every $i \ge 0$,
2. $\lvert vy\rvert \ge 1$,
3. $\lvert vxy\rvert \le p$.
:::

The part $vxy$ is a **window** of at most $p$ symbols. One of $v$ and $y$ may be empty, but not both.

## Play the game with u v x y z

**Spot it:** “show that $L$ is not context-free”, or a question about who chooses what.

The opponent claims that $L$ is context-free. They choose $p$. **You** choose $s$ in $L$. They cut it.
**You** choose $i$. You win if the new string is outside $L$ for **every** cut.

:::machine{#fig-game spec="toc-08-pumping" depth="quick"}
:::

**Rule:** choose $s$ with long blocks, so that a window of $p$ symbols touches at most two of them.

::::example{#ex-game level="gate" title="One block must stay the largest" depth="quick"}
Show that $\{a^n b^n c^m : m \le n\}$ is not context-free.

:::step{why="Every block has p symbols, so no window reaches both a and c."}
Choose $s = a^p b^p c^p$.
:::

:::step{why="Without c in the window, the c's stay at p."}
No c in $v$ or $y$: take $i = 0$. Some a's or b's disappear, but there are still $p$ c's. Too many.
:::

:::step{why="With a c in the window, there is no a in it, so the a's stay at p."}
A c in $v$ or $y$: take $i = 2$. The c's grow past $p$ while the a's stay at $p$.
:::

:::answer
Every cut loses, so the language is **not context-free**. Your $i$ may depend on the cut.
:::
::::

:::trick{#trick-witness title="Stand on the edge of the condition" depth="quick"}
Give every block $p$ symbols, and make every $\le$ an **equality**. Then one symbol more or one fewer already breaks it.

- **Works when:** each block is at least $p$ long, so no window reaches three blocks.
- **Fails when:** you stay away from the edge. For $a^n b^n c^m$ with $m \le n$, the string $a^p b^p$ survives: $v = a$ and $y = b$ grow together.
- **Example:** for $m \le n$ take $a^p b^p c^p$, not $a^p b^p$.
:::

:::trap{#trap-window title="The window can be anywhere" depth="quick"}
In the lemma for regular languages, the repeated piece lies in the first $p$ symbols. Here $vxy$ is short but may
lie **anywhere**. A proof that looks only at the start of $s$ is not finished.
:::

:::proof{#why-ww of="ww is not context-free" depth="deep"}
Choose $s = 0^p 1^p 0^p 1^p$ and take $i = 0$. The new string $s'$ has length $4p - k$ with $1 \le k \le p$. If $k$ is odd, $s'$
is not a copy. Let $k$ be even, so each half of $s'$ has $2p - k/2$ symbols.

**The window is inside the first $0^p1^p$.** The last $2p - k/2$ symbols of $s'$ are $0^{p-k/2}1^p$. For a copy the
first half must be the same, so $s'$ would be $0^{p-k/2}1^p0^{p-k/2}1^p$. But in $s'$ the final $1^p$ still has at
least $p$ zeros in front of it. Not a copy.

**The window is inside the second $0^p1^p$.** The same argument, read from the front.

**The window crosses the middle.** Then $s'$ still starts with $0^p$ and ends with $1^p$. A half that does both
needs $2p$ symbols, and each half has fewer. Not a copy.
:::

:::proof{#why-primes of="prime lengths fail the lemma" depth="deep"}
Suppose $\{a^n : n \text{ prime}\}$ is context-free, with pumping length $p$. Choose a prime $n \ge p$. For any cut, let
$k = \lvert vy\rvert \ge 1$. Repeating the pieces $i$ times gives the length $n + (i - 1)k$.

Take $i = n + 1$. The length is $n + nk = n(1 + k)$, a product of two numbers that are both at least 2. It is not prime,
so every cut loses.
:::

:::pyq{id="cse-1999-b-55" view="row" title="Prove it: xcx is not context-free" tests="fig-game,ex-game,trap-window" depth="quick"}
:::
:::practice{id="nx-toc-08-02-q01" view="row" title="Who chooses what?" depth="quick"}
:::
:::practice{id="nx-toc-08-02-q02" view="row" title="True statements about the lemma" depth="quick"}
:::
:::practice{id="nx-toc-08-02-q03" view="row" title="Which string wins the game for ww?" depth="quick"}
:::
:::practice{id="nx-toc-08-02-q04" view="row" title="Pump it three times" depth="quick"}
:::

## Why it holds

**Spot it:** “parse tree”, “number of variables”, “Chomsky normal form” next to the word pumping.

A long string needs a tall parse tree. On a tall path there are more places than variables, so some variable
$R$ appears twice. The upper $R$ already contains the lower one, and that part can be repeated.

:::machine{#fig-tree spec="toc-08-why-pumping" depth="quick"}
:::

**Rule:** in Chomsky normal form with $k$ variables, a string longer than $2^{k-1}$ forces a repeat.

::::example{#ex-tree level="medium" title="Two pieces from two rules" depth="quick"}
In $S \to aSbb \mid c$, which $v$ and $y$ does the repeated variable $S$ give?

:::step{why="Go from one S to the next S and note what was written on each side."}
One use of $S \Rightarrow aSbb$ writes `a` on the left and `bb` on the right.
:::

:::answer
$v = $ `a` and $y = $ `bb`. For `aacbbbb` the parts are $u = $ `a`, $x = $ `c` and $z = $ `bb`.
:::
::::

:::trick{#trick-loop title="Find the variable that comes back" depth="quick"}
Look for $R \Rightarrow \ldots \Rightarrow v\,R\,y$. What stands left of the new $R$ is $v$, what stands right is $y$. No such variable: the language is **finite**.

- **Works when:** $R$ can be reached from $S$ and can also finish as a string.
- **Fails when:** $R$ never finishes. In $S \to a \mid A$, $A \to aA$ the variable $A$ comes back, but the language is only $\{a\}$.
- **Example:** $S \to aSbb \mid c$ gives $v = a$ and $y = bb$.
:::

:::proof{#why-lemma of="the pumping lemma" depth="deep"}
Take a grammar for $L$ in Chomsky normal form with $k$ variables, and let $p = 2^k$. Each step down at most
doubles the width. So a tree for $s$ with $\lvert s\rvert \ge p$ has a path with at least $k + 1$ variables.

Among the **lowest** $k + 1$ variables of the longest path, some $R$ appears twice. The upper $R$ derives $vxy$
and the lower $R$ derives $x$. Put a copy of the upper tree in place of the lower one, any number of times, or the
lower in place of the upper. That gives $uv^ixy^iz$ for every $i \ge 0$.

The upper $R$ starts with a rule $R \to BC$, and the lower $R$ lies under only one of the two. The other one derives
at least one symbol, so $\lvert vy\rvert \ge 1$. The upper $R$ is within the lowest $k + 1$ variables, so
$\lvert vxy\rvert \le 2^k = p$.
:::

:::practice{id="nx-toc-08-02-q05" view="row" title="How long before a variable repeats?" depth="quick"}
:::
:::practice{id="nx-toc-08-02-q06" view="row" title="Read v and y off a grammar" depth="quick"}
:::

## When a language passes the lemma

**Spot it:** “$L$ satisfies the pumping lemma, therefore …”.

The lemma goes one way only: context-free languages pass. Some other languages pass too, because the opponent always
finds a harmless piece to repeat. Try to win below.

:::machine{#fig-passes spec="toc-08-passes-the-lemma" depth="quick"}
:::

**Rule:** fails the lemma: not context-free. Passes the lemma: **no conclusion**.

::::example{#ex-finite level="medium" title="A finite language and the lemma" depth="quick"}
Does $\{ab, aabb\}$ satisfy the pumping lemma?

:::step{why="The lemma speaks only about strings of length p or more, and p may be chosen freely."}
Take $p = 5$. No string of the language is that long.
:::

:::answer
**Yes.** There is nothing to pump, so nothing can go wrong. Every finite language passes.
:::
::::

:::trick{#trick-pin title="Pin the free letter, then look again" depth="quick"}
If one letter can always be repeated without harm, fix how often it appears with a regular filter. Then use the patterns.

- **Works when:** the filtered language is a known bad pattern: $L \cap ab^*c^*d^*$ is $ab^nc^nd^n$.
- **Fails when:** the filter leaves something easy. $L \cap b^*c^*d^*$ is all of $b^*c^*d^*$, which is regular and proves nothing about $L$.
- **Example:** $\{a^i b^j c^k d^\ell : i = 0 \text{ or } j = k = \ell\}$ passes the lemma and is not context-free.
:::

:::practice{id="nx-toc-08-02-q07" view="row" title="It passes the lemma. So what?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The order: they choose $p$, you choose $s$, they cut, you choose $i$.
- $v$ and $y$ repeat together. One may be empty, not both.
- The window $vxy$ has at most $p$ symbols and can lie anywhere.
- Choose blocks of length $p$, then go through every place the window can be.
- $i = 0$ is allowed, and often the quickest.
- Passing the lemma proves nothing. Use a regular filter first, then try again.
:::
