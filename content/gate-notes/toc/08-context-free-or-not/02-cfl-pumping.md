---
id: cfl-pumping
subject: toc
chapter: context-free-or-not
title: Pumping lemma for context-free languages
order: 2
prerequisites: [is-it-context-free, normal-forms, pumping-lemma]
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

You know the wooden dolls that stand inside each other. Suppose a workshop has only three patterns to paint them. Somebody shows you a set of five dolls. Then you know without looking: at least one pattern comes twice. This is all you need to prove that some languages have no grammar.

:::why{#why-cfl-pumping}
- **The problem:** “I could not find a grammar” is not a proof. You must show that **nobody** can find one.
- **The obvious way:** go through all grammars. There are infinitely many.
- **Where it hurts:** you need something that holds for all of them at once, however clever they are.
- **The idea:** each grammar has a fixed number of variables. In a long string one of them must appear **inside itself**, like a doll in a doll of the same pattern. The part between the two can be repeated. If your language does not survive that, it has no grammar.
:::

:::viz{#story-dolls-viz spec="toc-08-story-dolls" mode="animate"}
:::

:::terms{#terms-cfl-pumping}
- **To pump:** to repeat a piece, or to leave it out.
- **$v$ and $y$:** the two pieces that are repeated, one on the left and one on the right.
- **$x$:** what stands between them. It stays as it is.
- **$p$:** the length from which the lemma says something. It belongs to the language, and you do not know it.
- **Window:** the part $vxy$. It is at most $p$ letters long.
- **$i$:** how often the pieces are written. With $i = 0$ they disappear.
:::

:::world{#world-cfl-pumping}
- **Nested lists:** in a web page a list may stand in a list. Its opening tag and its closing tag always come together, one on each side. So both sides grow by one.
- **Sentences:** “the cat that the dog chased slept”. Each step inwards adds a noun on the left and a verb on the right.
- **What it is used for:** language designers must know which rules a grammar can check, and which need another tool.
:::

**From before:** in Chapter 5 a finite machine came back to the same **state**, and one piece could be repeated. Here a grammar comes back to the same **variable**, and it has something on its left and on its right. That is why there are two pieces now.

## Two pieces repeat together

**See it on $a^nb^n$:** the rule $S \to aSb$ writes one a on the left and one b on the right. In `aabb` take $v = $ `a` and $y = $ `b`. Repeat both once more: `aaabbb`. That is in the language again.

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

**Picture it:** a seller says “this cloth can be stretched at some place, and the pattern stays right”. You may choose the piece of cloth. The seller chooses the place. You pull. If the pattern breaks at **every** place, the claim was false.

**Spot it:** “show that $L$ is not context-free”, or a question about who chooses what.

The opponent claims that $L$ is context-free. They choose $p$. **You** choose $s$ in $L$. They cut it.
**You** choose $i$. You win if the new string is outside $L$ for **every** cut.

:::machine{#fig-game spec="toc-08-pumping" depth="quick"}
:::

**Rule:** choose $s$ with long blocks, so that a window of $p$ symbols touches at most two of them.

**By hand for $a^nb^nc^n$:** you choose $s = a^pb^pc^p$.

- The window has at most $p$ letters. To touch an a and a c it would have to reach over all $p$ b's, and that is too far.
- So it touches at most two kinds of letters. Take $i = 2$: at least one of these kinds becomes more, and the third stays as it was.
- The three counts are no longer equal. That holds for every cut, so you win.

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

::::example{#ex-first-game view="row" level="easy" title="The first game: aⁿbⁿcⁿ" adds="a short window always misses one of three blocks" depth="quick"}
Show that $\{a^n b^n c^n\}$ is not context-free.

:::step{why="All blocks have p symbols, so the window meets at most two of them."}
Choose $s = a^p b^p c^p$.
:::

:::step{why="Some letter is missing in v and y."}
Take $i = 2$. The letters in the window grow, the missing one stays at $p$.
:::

:::answer
The three counts are no longer equal, for every cut. **Not context-free.**
:::

:::machine{#fig-ex-first-game spec="toc-08-ex-first-game" depth="quick"}
:::
::::

::::example{#ex-at-most-game view="row" level="medium" title="When twice is not enough" adds="when i = 2 fails, try i = 0" depth="quick"}
In the proof for $\{a^n b^n c^m : m \le n\}$ with $s = a^p b^p c^p$, which cut survives $i = 2$?

:::step[Look for a cut where the condition stays true]{why="The opponent needs only one cut that survives."}
$v = a$ and $y = b$: twice gives $a^{p+1} b^{p+1} c^p$, and $p \le p + 1$.
:::

:::step[The same cut must still fall for another i]{why="A cut wins only when every i stays in the language. One bad i is enough."}
With $i = 0$ it gives $a^{p-1} b^{p-1} c^p$: too many c's.
:::

:::answer
A cut with equally many a's and b's. Use $i = 0$ there.
:::

:::machine{#fig-ex-at-most-game spec="toc-08-ex-at-most-game" depth="quick"}
:::
::::

::::example{#ex-climbing-game view="row" level="gate" title="Three counts that climb" adds="two cases, each with its own i" depth="quick"}
Show that $\{a^i b^j c^k : i < j < k\}$ is not context-free.

:::step[Stand on the edge of both conditions]{why="On the edge, the smallest change breaks a condition."}
Choose $s = a^p b^{p+1} c^{p+2}$.
:::

:::step[With an a in v or y, there is no c in them]{why="The c's start more than p symbols after the last a."}
Take $i = 2$. The a's reach at least $p + 1$, so the b's need $p + 2$ and the c's $p + 3$. But the c's did not grow.
:::

:::step[Without an a, the a's stay at p]{why="Dropping v and y can only make the b's and c's fewer."}
Take $i = 0$. The b's or c's shrink, and there is no room below: $p < j < k$ needs $j \ge p+1$ and $k \ge p + 2$.
:::

:::answer
Every cut loses. **Not context-free.**
:::

:::machine{#fig-ex-climbing-game spec="toc-08-ex-climbing-game" depth="quick"}
:::
::::

::::example{#ex-square-game view="row" level="gate" title="A curve beaten by the lemma" adds="pump against the distance to the next square" depth="quick"}
Show with the lemma that $\{a^n b^{n^2}\}$ is not context-free.

:::step{why="The next square is far away."}
Choose $s = a^p b^{p^2}$ and $i = 2$.
:::

:::step[If v and y hold at least one a, the b's must grow a lot]{why="The window has at most p symbols, and at least one of them is an a."}
$p + 1$ a's need $(p+1)^2 = p^2 + 2p + 1$ b's. The window adds fewer than $p$.
:::

:::step[If they hold only b's, the a's stay]{why="The number of a's fixes the number of b's."}
Then $p$ a's stand next to more than $p^2$ b's.
:::

:::answer
Every cut loses. **Not context-free.**
:::

:::machine{#fig-ex-square-game spec="toc-08-ex-square-game" depth="quick"}
:::
::::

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

**Picture it:** a tower of dolls with more dolls than patterns. Two have the same pattern. Put the larger one, with all that is in it, where the smaller one stood. In the grammar a variable does not care where it stands.

**Spot it:** “parse tree”, “number of variables”, “Chomsky normal form” next to the word pumping.

A long string needs a tall parse tree. On a tall path there are more places than variables, so some variable
$R$ appears twice. The upper $R$ already contains the lower one, and that part can be repeated.

:::machine{#fig-tree spec="toc-08-why-pumping" depth="quick"}
:::

**Rule:** in Chomsky normal form with $k$ variables, a string longer than $2^{k-1}$ forces a repeat.

::::example{#ex-tree level="medium" title="Two pieces from two rules" depth="quick"}
In $S \to aSbb \mid c$, which $v$ and $y$ does the repeated variable $S$ give?

:::step[Go from one S to the next S]{why="v is what one round writes on the left, y what it writes on the right."}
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

::::example{#ex-brackets-tree view="row" level="easy" title="Brackets grow in pairs" adds="v and y are what one round of the loop writes" depth="quick"}
In $S \to [R]$, $R \to (R) \mid x$, what are $v$ and $y$?

:::step{why="R comes back inside itself."}
$R \Rightarrow (R)$ writes `(` on the left and `)` on the right.
:::

:::answer
$v = $ `(` and $y = $ `)`. They always come in pairs, so the brackets stay balanced.
:::

:::machine{#fig-ex-brackets-tree spec="toc-08-ex-brackets-tree" depth="quick"}
:::
::::

::::example{#ex-one-side-empty view="row" level="medium" title="When y is empty" adds="v or y may be empty, but never both" depth="quick"}
In $S \to aS \mid b$, which $v$ and $y$ does the repeated $S$ give?

:::step[Note what stands on each side of the new S]{why="v is what one round writes on the left, y what it writes on the right."}
$S \Rightarrow aS$ writes `a` on the left and nothing on the right.
:::

:::answer
$v = $ `a`, $y = \varepsilon$. One of them may be empty. In a regular grammar like this one, it always is.
:::

:::machine{#fig-ex-one-side-empty spec="toc-08-ex-one-side-empty" depth="quick"}
:::
::::

::::example{#ex-finite-or-not view="row" level="gate" title="Finite or infinite?" adds="no loop among the variables means a finite language" depth="quick"}
Is the language of this grammar finite? $S \to AB \mid a$, $A \to BC \mid b$, $B \to CC \mid c$, $C \to a$

:::step[Draw an arrow from each variable to the variables on its right side]{why="A path of arrows shows which variables can appear below another one in a tree."}
S to A and B, A to B and C, B to C. C has none.
:::

:::step{why="Pumping needs a variable that comes back to itself."}
All arrows go forward in the order S, A, B, C. None comes back.
:::

:::answer
**Finite.** Add $C \to AB$ and it becomes infinite, because then $A$ leads to $C$ and back to $A$.
:::
::::

:::practice{id="nx-toc-08-02-q05" view="row" title="How long before a variable repeats?" depth="quick"}
:::
:::practice{id="nx-toc-08-02-q06" view="row" title="Read v and y off a grammar" depth="quick"}
:::

## When a language passes the lemma

**Picture it:** a test for a driving licence with one task. Whoever fails cannot drive. Whoever passes may still not be able to drive.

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

::::example{#ex-one-letter-a-star view="row" level="easy" title="The simplest language that passes" adds="the lemma is a promise that every CFL keeps" depth="quick"}
With which $p$ does $a^*$ satisfy the pumping lemma?

:::step{why="One symbol is enough to repeat."}
Cut $a^n = a \cdot a^{n-1}$ with $v = a$ and everything else in $z$.
:::

:::answer
$p = 1$. Every context-free language must pass for some $p$.
:::
::::

::::example{#ex-always-a-good-cut view="row" level="medium" title="Look for the harmless piece" adds="one harmless letter saves the opponent" depth="quick"}
Why does $\{a^i b^j c^k d^\ell : i = 0 \text{ or } j = k = \ell\}$ pass for $p = 1$?

:::step[With an a in the string, the condition does not count the a's]{why="With i > 0 only b, c and d are tied together."}
Take $v = a$. More a's change nothing. With no a left, every string is allowed.
:::

:::step[Without an a, there is no condition]{why="With i = 0 the language allows every j, k and l."}
Take the first symbol as $v$.
:::

:::answer
The opponent always has a cut that survives. The lemma cannot catch this language.
:::

:::machine{#fig-ex-always-a-good-cut spec="toc-08-ex-always-a-good-cut" depth="quick"}
:::
::::

::::example{#ex-prime-behind-a view="row" level="gate" title="Primes that hide behind an a" adds="hide any hard set of lengths behind one letter" depth="quick"}
$L = \{a^i b^q : i = 0 \text{ or } q \text{ is prime}\}$. Does it pass the lemma? Is it context-free?

:::step[Use the same harmless piece]{why="The language ties q to a prime only when there is an a, and never counts the a's."}
With an a, take $v = a$. Without one, any $b^q$ is allowed, so take $v = b$. It passes with $p = 1$.
:::

:::step[Pin the a with a regular filter]{why="Filtering and erasing keep a context-free language context-free, so L would give the primes."}
$L \cap ab^* = \{ab^q : q \text{ prime}\}$. Erase the a, and the prime lengths are left.
:::

:::answer
It passes the lemma, and it is **not context-free**.
:::

:::machine{#fig-ex-prime-behind-a spec="toc-08-ex-prime-behind-a" depth="quick"}
:::
::::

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

Next: [combine two context-free languages](lesson:closure-cfl).
