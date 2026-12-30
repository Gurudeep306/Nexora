---
id: functions
subject: dm
chapter: sets-relations-functions
title: Functions, composition and counting them
order: 4
prerequisites: [relations]
pyq_topics: [dm/sets]
est_minutes: 75
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every claim, count, inverse, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l3_04_functions.py on all functions between small sets."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (functions, counting functions)."
updated: "2026-12-29"
---

A cloakroom gives a numbered token for every coat. In the evening the token must bring back **one** coat, the right one. If two
coats have the same number, the evening ends in a quarrel. If a number was never given out, nobody can ask for it. A
cloakroom is a function, and the quarrel is about whether it can be turned round.

:::why{#why-functions depth="quick"}
- **The problem:** 40 coats, tokens from 1 to 60. Give every coat a token so that each token leads back to one coat.
- **The obvious way:** Give out tokens as people come, and hope that nobody writes a number twice.
- **Where it hurts:** With 70 coats it cannot work, however careful you are. With 40 it can work, but some tokens stay unused, and "whose is number 57?" has no answer.
- **The idea:** Separate two questions. Do two coats ever share a token? Is every token used? Only when the answers are "never" and "yes" can the function be turned round.
:::

:::terms{#terms-functions depth="quick"}
- **Function $f : A \to B$:** gives **every** $a \in A$ **exactly one** value $f(a) \in B$.
- **Domain:** the set $A$ of inputs. **Codomain:** the set $B$ in which the values lie.
- **Range:** the values that really occur, $f(A) = \{f(a) : a \in A\}$. It may be smaller than $B$.
- **One-to-one (injective):** different inputs have different values.
- **Onto (surjective):** every element of $B$ is a value.
- **Bijection:** one-to-one and onto.
:::

## Where this fits

A function is a [relation](lesson:relations) from $A$ to $B$ with one rule: exactly one arrow starts at each element of $A$. So functions can be composed as
relations are.

- Every function cuts its domain into [classes](lesson:equivalence-relations): "same value".
- [The next lesson](lesson:countability-proofs) uses bijections to compare infinite sets.

:::table{#radar title="GATE radar: functions" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 24 (1993–2025) |
| Pattern 1 | Count functions: all, one-to-one, onto, increasing: 1993, 1996, 1997, 1998, 2002, 2006, 2012, 2014 |
| Pattern 2 | Composition onto or one-to-one, what follows for the parts? 2005 (CSE and IT), 2025 |
| Pattern 3 | Images and preimages of $\cap$ and $\cup$: 2001, 2003, 2014 |
| Pattern 4 | Bijections and inverses: 1996, 2001, 2014, 2021, 2024 |
| What examiners test | $n^m$ or $m^n$; which of the two maps must be onto; range against codomain |
:::

## Two questions about arrows

:::intuition{#arrow-intuition title="Look at the right side only" depth="standard"}
Draw $A$ on the left and $B$ on the right, with one arrow from every point on the left. That is a function. Now look only at the
points on the **right** and count the arrows that arrive.

- **At most one** everywhere: one-to-one.
- **At least one** everywhere: onto.
- **Exactly one** everywhere: a bijection. Turn all arrows round, and you have a function again.
:::

**Try it: change the arrows.** Tap a point on the left, then its new place. The line at the top says what to reach. Two of the four cannot be reached.

:::machine{#fig-map spec="dm-03-map" depth="quick"}
:::

- **Make it onto:** free a point that is hit twice and send one of its arrows to the lonely one.
- **Equal sizes:** you cannot get one property without the other.
- **Four into three:** two arrows must meet. This is the pigeonhole principle.

:::definition{#types-def term="One-to-one, onto, bijection" depth="quick"}
Let $f : A \to B$.

- **One-to-one:** $f(a) = f(a')$ gives $a = a'$.
- **Onto:** for each $b \in B$ there is an $a \in A$ with $f(a) = b$. In short: range = codomain.
- **Bijection:** both.
:::

:::trap{#trap-sets title="The formula alone decides nothing" depth="quick"}
$f(x) = x^2$ is one-to-one on the natural numbers and not on the integers. $f(x) = 2x$ is onto on the real numbers and not on the integers. Read the domain
and the codomain before the formula.
:::

:::definition{#named-def term="Functions with a name" depth="quick"}
- **Identity:** $\text{id}(x) = x$. **Constant:** one value for all inputs.
- **Floor and ceiling:** $\lfloor x \rfloor$ is the largest integer $\le x$, and $\lceil x \rceil$ the smallest integer $\ge x$. So $\lfloor -1.5 \rfloor = -2$.
- **Characteristic function** of a set $S \subseteq A$: $\chi_S(x) = 1$ if $x \in S$ and 0 otherwise. Subsets of $A$ and functions $A \to \{0, 1\}$ correspond one to one,
  which is why there are $2^{|A|}$ subsets and why the power set is written $2^A$.
:::

:::theorem{#finite-types name="Sizes and types for finite sets" depth="standard"}
Let $|A| = m$ and $|B| = n$ be finite.

- A one-to-one function $A \to B$ exists only if $m \le n$, an onto function only if $m \ge n$ (for $n \ge 1$), a bijection only if $m = n$.
- If $m = n$, then a function $A \to B$ is one-to-one **if and only if** it is onto.
:::

:::proof{#proof-finite of="sizes and types" depth="standard"}
**Idea first:** $m$ arrows arrive at $n$ points.

- At most one arrow at each point: $m \le n$. At least one at each: $m \ge n$.
- Let $m = n$. If no point gets two arrows, then $n$ arrows reach $n$ different points, so all of them. If one point gets two, some other point gets none.
- For infinite sets the last step breaks: $x \mapsto x + 1$ on $\{0, 1, 2, \dots\}$ is one-to-one and misses 0.
:::

:::trick{#trick-tests title="How to test each word" depth="standard"}
- **One-to-one:** write $f(a) = f(b)$ and try to reach $a = b$. To refute, give two inputs with one value.
- **Onto:** write $f(a) = b$ and solve for $a$. Then check that $a$ lies in the domain. To refute, give one value that is missed.
- **Well-defined at all:** each input must have a value, and it must lie in the codomain. $f(x) = x / 2$ is no function from the integers to the integers.

**When it fails:** solving for $a$ and forgetting to look whether the solution is allowed, as for $2a = 3$ on the integers.
:::

## Worked examples: which type?

::::example{#ex-ty-easy level="easy" title="Lists of arrows" depth="quick"}
$A = \{1, 2, 3\}$ and $B = \{p, q, r\}$. Which are functions, and of which type: (i) $1 \to p, 2 \to p, 3 \to q$; (ii) $1 \to q, 3 \to r$; (iii) $1 \to r, 2 \to p, 3 \to q$?

:::step{why="Exactly one arrow from each of 1, 2, 3?"}
(i) yes, (ii) no: 2 has none, (iii) yes.
:::

:::step{why="Count arrivals at p, q, r."}
(i) 2, 1, 0: neither one-to-one nor onto. (iii) 1, 1, 1: bijection.
:::

:::answer
(i) function of neither kind, (ii) not a function, (iii) bijection.
:::
::::

::::example{#ex-ty-numbers level="medium" title="One formula, several sets" depth="standard"}
$f(x) = 2x + 1$. Which type is it on the integers, and which on the real numbers?

:::step{why="One-to-one: set two values equal."}
$2a + 1 = 2b + 1$ gives $a = b$ on both sets.
:::

:::step{why="Onto: solve $2x + 1 = y$."}
$x = (y - 1)/2$. On the real numbers it always exists. On the integers $y = 2$ would need $x = \frac12$.
:::

:::answer
A bijection on the real numbers; one-to-one and not onto on the integers.
:::
::::

::::example{#ex-ty-floor level="gate" title="Onto and not one-to-one" depth="standard"}
Is $f(n) = \lceil n/2 \rceil$ from the positive integers to the positive integers one-to-one? Onto?

:::step{why="Write the first values."}
$1, 1, 2, 2, 3, 3, \dots$: $f(1) = f(2)$, so it is not one-to-one.
:::

:::step{why="Solve for a preimage of any $k$."}
$f(2k) = k$, and $2k$ is a positive integer: onto.
:::

:::answer
Onto, not one-to-one. On a finite set of equal size this could not happen.
:::
::::

::::example{#ex-ty-forced level="gate" title="How many values can there be?" depth="standard"}
$f$ on the positive integers satisfies $f(n) = f(n/2)$ for even $n$ and $f(n) = f(n + 5)$ for odd $n$. At most how many different values does $f$ take?

:::step{why="The rules force inputs to share a value. Follow a few."}
$1 \to 6 \to 3 \to 8 \to 4 \to 2 \to 1$: so $f(1) = f(2) = f(3) = f(4) = f(6) = f(8)$.
:::

:::step{why="Look for something that the rules never change."}
Halving and adding 5 keep "is a multiple of 5" as it is.
:::

:::step{why="Check that each of the two groups is one class."}
From any $n > 5$ the rules lead to a smaller number after at most two steps. So all inputs come down to 1, 2, 3, 4 (one value) or to 5.
:::

:::answer
At most 2 values. This is the 2016 question: classes in disguise.
:::
::::

**Recap.** Function: one arrow out of every point. One-to-one: at most one in. Onto: at least one in. Read domain and codomain first.

## Images and preimages of sets

:::intuition{#image-intuition title="Forward can merge, backward cannot" depth="standard"}
Two streets lead to the same square. "Who came from the first street **and** who came from the second" is nobody, but both groups stand on the same square. Going
forward, arrows can **meet**, and then "and" goes wrong. Going backward from a point, nothing merges: each input has one value, so for each input the question
"does its value lie in $S$?" has a clear answer.
:::

:::definition{#image-def term="Image and preimage" depth="quick"}
Let $f : A \to B$, $E \subseteq A$ and $S \subseteq B$.

- **Image:** $f(E) = \{f(x) : x \in E\} \subseteq B$.
- **Preimage:** $f^{-1}(S) = \{x \in A : f(x) \in S\} \subseteq A$.

The preimage exists for **every** function. The sign $f^{-1}$ here does not say that an inverse function exists.
:::

**Try it: first combine, or first send?** Tap points to change the two sets, then compare the last two lines. Red marks the difference.

:::machine{#fig-image spec="dm-03-image" depth="quick"}
:::

- **Images and ∩:** the two sets have nothing in common, and their images meet in one point.
- **Move an arrow** until $f$ is one-to-one. The red disappears for good.
- **Preimages:** try to make a difference. There is none.

:::theorem{#image-laws name="What images and preimages keep" depth="standard"}
For every function $f : A \to B$ and all $E, F \subseteq A$ and $S, T \subseteq B$:

| | $\cup$ | $\cap$ | difference |
|:--|:--|:--|:--|
| Image | $f(E \cup F) = f(E) \cup f(F)$ | $f(E \cap F) \subseteq f(E) \cap f(F)$ | $f(E - F) \supseteq f(E) - f(F)$ |
| Preimage | $=$ | $=$ | $=$ |

- The two inclusions are equalities for all $E, F$ exactly when $f$ is one-to-one.
- $E \subseteq f^{-1}(f(E))$, with "$=$" for all $E$ exactly when $f$ is one-to-one.
- $f(f^{-1}(S)) \subseteq S$, with "$=$" for all $S$ exactly when $f$ is onto.
:::

:::proof{#proof-image-laws of="what images and preimages keep" depth="standard"}
**Idea first:** the preimage asks one yes-or-no question for each $x$. The image asks "is there some $x$?".

- **Preimage and ∩:** $x \in f^{-1}(S \cap T) \iff f(x) \in S$ and $f(x) \in T \iff x \in f^{-1}(S) \cap f^{-1}(T)$. The others go the same way.
- **Image and ∪:** "there is an $x$ in $E$ or in $F$" splits into two cases.
- **Image and ∩:** $x \in E \cap F$ gives $f(x)$ in both. The other way, $y = f(e) = f(e')$ with $e \in E$ and $e' \in F$ needs $e = e'$, and that is one-to-one.
- **$f(f^{-1}(S))$:** it is $S$ without the points that no arrow reaches.
:::

## Worked examples: images

::::example{#ex-im-easy level="easy" title="Compute them" depth="quick"}
$f(x) = x^2$ on $\{-2, -1, 0, 1, 2\}$. Find $f(\{-1, 2\})$, $f^{-1}(\{1, 4\})$ and $f^{-1}(\{3\})$.

:::step{why="Image: send each element."}
$f(\{-1, 2\}) = \{1, 4\}$.
:::

:::step{why="Preimage: collect all inputs with such a value."}
$f^{-1}(\{1, 4\}) = \{-2, -1, 1, 2\}$.
:::

:::step{why="Nothing is sent to 3."}
$f^{-1}(\{3\}) = \varnothing$. A preimage may be empty.
:::

:::answer
As listed. Forth and back, $\{-1, 2\}$ has grown to $\{-2, -1, 1, 2\}$.
:::
::::

::::example{#ex-im-cap level="medium" title="Break the law for ∩" depth="standard"}
Give the smallest example in which $f(E \cap F) \ne f(E) \cap f(F)$.

:::step{why="Two arrows must meet."}
$A = \{1, 2\}$, $B = \{b\}$, $f(1) = f(2) = b$.
:::

:::step{why="Put the two points into different sets."}
$E = \{1\}$ and $F = \{2\}$.
:::

:::step{why="Compare."}
$f(E \cap F) = f(\varnothing) = \varnothing$, but $f(E) \cap f(F) = \{b\}$.
:::

:::answer
Two inputs and one value are enough.
:::
::::

::::example{#ex-im-back level="gate" title="Back and forth" depth="standard"}
$f : A \to B$ is one-to-one, $h(D) = \{x \in A : f(x) \in D\}$ and $g(C) = \{f(x) : x \in C\}$. Compare $g(h(D))$ with $D$.

:::step{why="Translate the names."}
$h$ is the preimage and $g$ the image, so the question is about $f(f^{-1}(D))$.
:::

:::step{why="Every point that comes out was in D."}
$f(f^{-1}(D)) \subseteq D$, always.
:::

:::step{why="Can something be lost? Yes, points of D that no arrow reaches."}
$A = \{1\}$, $B = \{a, b\}$, $f(1) = a$, $D = \{a, b\}$ gives $\{a\}$.
:::

:::answer
$g(h(D)) \subseteq D$, and equality is not guaranteed: one-to-one does not help, onto would. This is GATE 2003.
:::
::::

::::example{#ex-im-size level="gate" title="Sizes of images" depth="standard"}
$|A| = 10$, $E, F \subseteq A$ with $|E| = 6$, $|F| = 7$. What can $|f(E \cap F)|$ be at least, over all functions $f$ and all such $E$ and $F$?

:::step{why="First the smallest intersection."}
$|E \cap F| \ge 6 + 7 - 10 = 3$, so it is not empty.
:::

:::step{why="Then the smallest image of a non-empty set."}
A constant function gives one value.
:::

:::answer
At least 1. An image can shrink down to one point, but the image of a non-empty set is never empty.
:::
::::

**Recap.** Preimages keep everything. Images keep $\cup$; for $\cap$ and $-$ they need one-to-one.

## One function after another, and back

:::intuition{#after-intuition title="Two machines in a row" depth="standard"}
A coin goes into machine $f$, and what comes out goes into machine $g$.

- If the pair never merges two coins, then the **first** machine cannot have merged them: $g$ cannot separate what $f$ has joined.
- If the pair can produce everything, then the **last** machine can produce everything: all that comes out comes out of $g$.

The other machine is free. That is the whole of the 2005 and 2025 questions.
:::

:::definition{#after-def term="Composition and inverse" depth="quick"}
- For $f : A \to B$ and $g : B \to C$: $(g \circ f)(a) = g(f(a))$. The function that is written on the right goes first.
- $\text{id}_A(a) = a$ is the identity on $A$.
- $f^{-1} : B \to A$ is the **inverse** of $f$ when $f^{-1}(f(a)) = a$ for all $a \in A$ and $f(f^{-1}(b)) = b$ for all $b \in B$.
:::

**Try it: what must the parts be?** Move the arrows until the line at the top is true. One of the tasks is impossible, and the figure says why.

:::machine{#fig-after spec="dm-03-after" depth="quick"}
:::

- **g not one-to-one:** hide the merging of $g$ at a point that $f$ never reaches.
- **f not onto:** it is enough that $f$ reaches the points that $g$ needs.
- **f not one-to-one:** there is no way out.

:::theorem{#after-laws name="Types under composition" depth="standard"}
Let $f : A \to B$ and $g : B \to C$.

- If $f$ and $g$ are one-to-one, so is $g \circ f$. If both are onto, so is $g \circ f$.
- If $g \circ f$ is **one-to-one**, then $f$ (the first) is one-to-one.
- If $g \circ f$ is **onto**, then $g$ (the last) is onto.
- Nothing follows for the other function.
:::

:::proof{#proof-after of="types under composition" depth="standard"}
**Idea first:** follow two inputs forward, or one value backward.

- If $f(a) = f(a')$, then $g(f(a)) = g(f(a'))$. With $g \circ f$ one-to-one this gives $a = a'$, so $f$ is one-to-one.
- If $g \circ f$ is onto, each $c$ is $g(f(a))$ for some $a$. So $c$ is a value of $g$, at the point $f(a)$.
- The figure shows both counterexamples for the other function, with 2 and 3 points.
:::

:::theorem{#inverse-exists name="When there is an inverse" depth="standard"}
$f : A \to B$ has an inverse function if and only if $f$ is a bijection. Then $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$ for bijections $f$ and $g$.
:::

:::proof{#proof-inverse of="when there is an inverse" depth="standard"}
**Idea first:** turn all arrows round and ask whether that is a function.

- Every $b$ needs an arrow that starts there: $f$ is onto. It must be only one: $f$ is one-to-one.
- With a bijection the turned arrows undo $f$ in both directions.
- To undo "first $f$, then $g$", undo the last one first.
:::

:::trick{#trick-inverse title="Find an inverse by solving" depth="standard"}
Write $y = f(x)$, solve for $x$, then change the names back. For pairs, solve two equations: $u = x + y$, $v = x - y$ give $x = \frac{u + v}{2}$,
$y = \frac{u - v}{2}$.

**Why it works:** solving for $x$ is what $f^{-1}$ does. **When it fails:** when the solution is not unique or not in the domain. Then $f$ has no inverse.
:::

## Worked examples: composition and inverse

::::example{#ex-co-easy level="easy" title="Order matters" depth="quick"}
$f(x) = x + 3$ and $g(x) = 2x$ on the real numbers. Find $g \circ f$, $f \circ g$ and $(g \circ f)^{-1}$.

:::step{why="The right one goes first."}
$(g \circ f)(x) = 2(x + 3) = 2x + 6$ and $(f \circ g)(x) = 2x + 3$.
:::

:::step{why="Solve for x."}
$y = 2x + 6$ gives $x = \frac{y}{2} - 3$.
:::

:::step{why="Check with the rule for inverses."}
$f^{-1}(g^{-1}(y)) = \frac{y}{2} - 3$. The same.
:::

:::answer
$2x + 6$, $2x + 3$, and $(g \circ f)^{-1}(x) = \frac{x}{2} - 3$.
:::
::::

::::example{#ex-co-pairs level="medium" title="An inverse on pairs" depth="standard"}
$f(x, y) = (x + 2y,\ x + y)$ on pairs of integers. Is it a bijection? Find the inverse.

:::step{why="Write two equations and subtract them."}
$u = x + 2y$, $v = x + y$ give $u - v = y$.
:::

:::step{why="Put it back."}
$x = v - y = 2v - u$.
:::

:::step{why="Look whether the solutions are integers."}
For all integers $u, v$ they are, and there is exactly one: a bijection.
:::

:::answer
$f^{-1}(x, y) = (2y - x,\ x - y)$.
:::
::::

::::example{#ex-co-free level="gate" title="What is free?" depth="standard"}
$g : A \to B$ and $f : B \to C$. Both $f$ and $f \circ g$ are onto. Must $g$ be onto? Must it be one-to-one?

:::step{why="Only f, the last one, is forced to be onto, and that is given already."}
So look for a $g$ without both properties.
:::

:::step{why="Not onto: $B$ gets a point that is not needed."}
$B = \{1, 2, 3\}$, $C = \{c\}$, all of $B$ goes to $c$.
:::

:::step{why="Not one-to-one: $g$ merges two points."}
$A = \{a, b\}$, $g(a) = g(b) = 1$. Then $f \circ g$ still reaches $c$.
:::

:::answer
Neither. This is GATE 2025.
:::
::::

::::example{#ex-co-invol level="gate" title="A function that undoes itself" depth="standard"}
$f : \{1, \dots, n\} \to \{1, \dots, n\}$ satisfies $f(f(i)) = i$ for all $i$. Is $f$ a bijection? For which $n$ must it have a fixed point $f(i) = i$?

:::step{why="The composition is the identity, which is one-to-one and onto."}
So $f$, as the first and as the last, is both: a bijection.
:::

:::step{why="Group the points by what f does."}
Either $f(i) = i$, or $i$ and $f(i)$ swap places. So the points are fixed ones and pairs.
:::

:::step{why="Count modulo 2."}
Pairs use up an even number. If $n$ is odd, at least one point is left over.
:::

:::answer
Always a bijection, and for odd $n$ there is a fixed point. In 2014 there were 2015 points.
:::
::::

**Recap.** $g \circ f$ one-to-one: $f$ is. $g \circ f$ onto: $g$ is. An inverse exists exactly for bijections.

## Counting functions

:::intuition{#count-intuition title="Every input fills in one line of a form" depth="standard"}
A function from $m$ inputs to $n$ values is a form with $m$ lines, and each line gets one of $n$ entries. So the number of entries stands **below**, and the number
of lines is the exponent: $n^m$. A rule for the function limits the entries: "not again" gives $n, n - 1, n - 2, \dots$.
:::

**Try it: count them all.** Change the sizes, choose a kind and walk through the functions.

:::machine{#fig-funcs spec="dm-03-funcs" depth="quick"}
:::

- **3 inputs, 4 values:** 64 functions, 24 one-to-one, none onto.
- **Turn the sizes round:** 81 functions, none one-to-one, 36 onto.
- **Strictly increasing:** choose the values, and their order is fixed.

:::theorem{#count-functions name="How many functions from m elements to n elements" depth="standard"}
| Kind | Count | Condition |
|:--|:--|:--|
| all | $n^m$ | |
| one-to-one | $n(n-1)\cdots(n-m+1) = \frac{n!}{(n-m)!}$ | $m \le n$, otherwise 0 |
| bijections | $n!$ | $m = n$, otherwise 0 |
| onto | $\sum_{k=0}^{n} (-1)^k \binom{n}{k} (n-k)^m$ | 0 if $m < n$ |
| strictly increasing | $\binom{n}{m}$ | $f(1) < f(2) < \dots$ |
| non-decreasing | $\binom{n+m-1}{m}$ | $f(1) \le f(2) \le \dots$ |

Onto $n = 2$ values: $2^m - 2$. Onto is also $n! \cdot S(m, n)$ with the Stirling number of [the last lesson](lesson:equivalence-relations).
:::

:::proof{#proof-count of="the counts" depth="standard"}
**Idea first:** choose the values one input after another, or take away what is not wanted.

- **All, one-to-one:** $m$ choices of $n$ each; or $n$, then $n - 1$, and so on.
- **Onto:** from all $n^m$ take away the functions that miss a given value: $(n - 1)^m$ for each of $n$ values. Those that miss two values were taken away twice, so add them back, and so on.
- **Strictly increasing:** a set of $m$ values can be ordered in one way only.
- **Non-decreasing:** $f(1) \le f(2) \le \dots$ becomes strict for $f(i) + i - 1$, with values up to $n + m - 1$.
- **Stirling:** cut the inputs into $n$ classes and hand out the $n$ values to them.
:::

:::viz{#onto-viz spec="onto-subtract" mode="animate" depth="standard"}
:::

:::trap{#trap-exponent title="n to the m, or m to the n?" depth="quick"}
The functions from $A$ to $B$ are $|B|^{|A|}$. Test it with a small case: from 1 input to 5 values there are 5 functions, and $5^1 = 5$. The other way would give
$1^5 = 1$.
:::

## Worked examples: counting

::::example{#ex-cn-easy level="easy" title="All kinds at once" depth="quick"}
How many functions are there from a set of 4 elements to a set of 3? How many are one-to-one, and how many are onto?

:::step{why="Every input has 3 choices."}
$3^4 = 81$.
:::

:::step{why="Four inputs into three values cannot stay apart."}
0 one-to-one.
:::

:::step{why="Take away what misses a value, and correct."}
$81 - 3 \cdot 2^4 + 3 \cdot 1^4 = 81 - 48 + 3 = 36$.
:::

:::answer
81, 0, 36.
:::
::::

::::example{#ex-cn-tower level="medium" title="Functions on functions" depth="standard"}
$S$ is the set of all functions from $\{0, 1\}^3$ to $\{0, 1\}$, and $N$ the number of functions from $S$ to $\{0, 1\}$. Find $\log_2 \log_2 N$.

:::step{why="Inputs first."}
$\{0, 1\}^3$ has $2^3 = 8$ elements.
:::

:::step{why="Then the size of S."}
$|S| = 2^8 = 256$.
:::

:::step{why="Then N."}
$N = 2^{256}$, so $\log_2 N = 256$ and $\log_2 256 = 8$.
:::

:::answer
8. With $\{0, 1\}^4$ it is 16, the answer of 2014. Each $\log_2$ takes off one floor of the tower.
:::
::::

::::example{#ex-cn-value level="gate" title="A value that must occur" depth="standard"}
How many one-to-one functions from $\{1, 2, 3\}$ to $\{1, 2, 3, 4, 5\}$ take the value 1?

:::step{why="One-to-one: the value 1 occurs at one input at most. Choose it."}
3 ways.
:::

:::step{why="The other two inputs get different values from the four that are left."}
$4 \cdot 3 = 12$ ways.
:::

:::step{why="Multiply."}
$3 \cdot 12 = 36$.
:::

:::answer
36, out of $5 \cdot 4 \cdot 3 = 60$. The formula of 1997 is $n \cdot \frac{(m-1)!}{(m-n)!}$ with $n = 3$ inputs and $m = 5$ values.
:::
::::

::::example{#ex-cn-onto level="gate" title="Jobs for workers" depth="standard"}
5 different jobs are given to 3 workers so that everyone gets at least one. In how many ways?

:::step{why="Read it as a function: each job has one worker, each worker occurs."}
Onto functions from 5 to 3.
:::

:::step{why="Use the formula."}
$3^5 - 3 \cdot 2^5 + 3 \cdot 1^5 = 243 - 96 + 3 = 150$.
:::

:::step{why="Check with classes."}
$S(5, 3) \cdot 3! = 25 \cdot 6 = 150$.
:::

:::answer
150.
:::
::::

::::check{#check-count title="Quick check" depth="quick"}
There are exactly 25 functions from $X$ to $Y$. What are the possible sizes?

:::answer
$|Y|^{|X|} = 25$ has two solutions: $|X| = 1, |Y| = 25$ and $|X| = 2, |Y| = 5$. With a prime such as 97 only the first kind is left (1996).
:::
::::

:::world{#world-functions depth="standard"}
- **Hashing:** a hash function sends many keys to few places, so by the pigeonhole principle it cannot be one-to-one. Good ones make collisions rare.
- **Encryption:** for every key the map from blocks to blocks is a bijection. Otherwise nobody could decrypt.
- **Compression without loss** is one-to-one. So no program can make **every** file shorter: there are not enough shorter files.
- **Pipelines:** `sort | uniq | wc` is a composition. What one step merges, no later step can separate.
:::

**Recap.** Values to the power of inputs. One-to-one: falling product. Onto: take away and add back. Increasing: just choose.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1993-ii-a-8-6" tests="count-functions" depth="standard"}
:::

:::pyq{id="cse-1996-a-26" tests="trick-inverse,ex-co-pairs" depth="standard"}
:::

:::pyq{id="cse-1996-a-3" tests="trap-exponent,count-functions" depth="standard"}
:::

:::pyq{id="cse-1997-b-57-a" tests="count-functions" depth="standard"}
:::

:::pyq{id="cse-1997-b-57-b" tests="ex-cn-value" depth="standard"}
:::

:::pyq{id="cse-1997-b-57-c" tests="count-functions,proof-count" depth="standard"}
:::

:::pyq{id="cse-1998-a-8" tests="trap-exponent" depth="standard"}
:::

:::pyq{id="cse-2001-a-28" tests="image-laws,ex-im-cap" depth="standard"}
:::

:::pyq{id="cse-2001-b-52-a" tests="trick-tests,types-def" depth="standard"}
:::

:::pyq{id="cse-2001-b-52-b" tests="trick-tests,types-def" depth="standard"}
:::

:::pyq{id="cse-2002-b-51-b" tests="count-functions" depth="standard"}
:::

:::pyq{id="cse-2002-b-51-c" tests="count-functions" depth="standard"}
:::

:::pyq{id="cse-2003-cs-37" tests="ex-im-back" depth="standard"}
:::

:::pyq{id="cse-2005-cs-43" tests="after-laws,proof-after" depth="standard"}
:::

:::pyq{id="it-2005-cs-31" tests="after-laws" depth="standard"}
:::

:::pyq{id="cse-2006-cs-2" tests="ex-cn-tower,trap-exponent" depth="standard"}
:::

:::pyq{id="cse-2012-cs-37" tests="count-functions,ex-cn-onto" depth="standard"}
:::

:::pyq{id="cse-2014-1-cs-50" tests="ex-cn-tower" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-2" tests="image-laws,proof-image-laws" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-49" tests="ex-co-invol" depth="standard"}
:::

:::pyq{id="cse-2016-1-cs-28" tests="ex-ty-forced" depth="standard"}
:::

:::pyq{id="cse-2021-2-cs-11" tests="finite-types,count-functions" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-22" tests="finite-types" depth="standard"}
:::

:::pyq{id="cse-2025-1-cs-7" tests="ex-co-free,after-laws" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-03-04-q01" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q02" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q03" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q04" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q05" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q06" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q07" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q08" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q09" depth="standard"}
:::

:::practice{id="nx-dm-03-04-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Functions on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Function | exactly one arrow out of every input |
| One-to-one, onto | at most one arrow in; at least one arrow in |
| Finite sets of equal size | one-to-one $\iff$ onto |
| Images | keep $\cup$; $f(E \cap F) \subseteq f(E) \cap f(F)$ |
| Preimages | keep $\cup$, $\cap$ and difference |
| Back and forth | $f(f^{-1}(S)) \subseteq S$, $E \subseteq f^{-1}(f(E))$ |
| $g \circ f$ one-to-one | then $f$ is |
| $g \circ f$ onto | then $g$ is |
| Inverse | exists for bijections; $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$ |
| Counts, $m$ to $n$ | $n^m$; $\frac{n!}{(n-m)!}$; onto $\sum (-1)^k \binom{n}{k}(n-k)^m$; increasing $\binom{n}{m}$ |
:::

## Common mistakes

- Writing $m^n$ for the functions from $m$ elements to $n$ elements.
- Calling a function onto without looking at the codomain.
- Using "one-to-one if and only if onto" for infinite sets.
- Believing $f(E \cap F) = f(E) \cap f(F)$ for every function.
- Taking $f^{-1}(S)$ for a sign that $f$ has an inverse. The preimage of a set exists for every function, and it may be empty.
- Reading $g \circ f$ from left to right. $f$ goes first.
- Counting onto functions as $n! \cdot n^{m-n}$: that counts many functions several times.
