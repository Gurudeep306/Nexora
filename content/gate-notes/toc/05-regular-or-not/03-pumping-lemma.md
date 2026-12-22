---
id: pumping-lemma
subject: toc
chapter: regular-or-not
title: "The pumping lemma as a game"
order: 3
prerequisites: [is-it-regular]
pyq_topics: [toc/pumping]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/toc/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch05_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 1.4 and problem 1.54; Hopcroft, Motwani and Ullman, section 4.1."
updated: "2026-12-22"
---

You can already see that $a^nb^n$ is not regular. The pumping lemma turns that feeling into a proof. It
is a game with four moves, and GATE asks who chooses what.

## Why long strings repeat

A DFA with $p$ states reads $p$ symbols and stands on $p + 1$ states along the way. So some state comes
**twice**. The part read in between is a loop: leave it out or walk it again, and the string still ends
in the same state.

:::machine{#fig-loop spec="toc-05-loop" depth="quick"}
:::

:::theorem{#pumping name="Pumping lemma for regular languages" depth="quick"}
If $L$ is regular, there is a $p$ such that every $s \in L$ with $|s| \ge p$ can be cut as $s = xyz$ with

1. $|xy| \le p$,
2. $y \ne \varepsilon$,
3. $xy^iz \in L$ for every $i \ge 0$.
:::

## Prove that a language is not regular

**Spot it:** “use the pumping lemma”, “prove that $L$ is not regular”.

:::table{#moves title="Who chooses what" depth="quick"}
| Move | Who | What |
|:--|:--|:--|
| 1 | opponent | the length $p$ |
| 2 | **you** | a string $s$ in $L$ with $\lvert s\rvert \ge p$ |
| 3 | opponent | the cut $x$, $y$, $z$ |
| 4 | **you** | a number $i$ that breaks it |
:::

You must beat **every** legal cut.

:::pattern{#fig-game spec="toc-05-game" depth="quick"}
:::

**Rule:** pick $s$ so that its first $p$ symbols are all the same letter. Then $y$ can hold only that
letter.

::::example{#ex-prove level="gate" title="More a’s than b’s" depth="quick"}
Prove that $\{a^nb^m : n > m\}$ is not regular.

:::step{why="Stay as close to the border as possible, so that a small change breaks the rule."}
Pick $s = a^{p+1}b^p$.
:::

:::step{why="xy lies inside the first p symbols, and these are all a."}
So $y = a^k$ with $k \ge 1$.
:::

:::step{why="More a’s would keep the string in L. Fewer will not."}
Take $i = 0$: at most $p$ a’s and $p$ b’s. Out.
:::

:::answer
Every cut breaks with $i = 0$: **not regular**. Repeating $y$ would prove nothing here.
:::
::::

:::trick{#trick-direction title="Which way should you pump?" depth="quick"}
Start on the border of the condition. Then pump the way that crosses it: fewer of the first letter for $n > m$, more for $n < m$.

- **Works when:** the condition compares two blocks, and $y$ lies in the first one.
- **Fails when:** you use $i = 0$ out of habit. For $n < m$ and $s = a^pb^{p+1}$, removing a’s keeps the string in $L$. Take $i = 2$.
- **Example:** $n \ge m$: take $s = a^pb^p$ and $i = 0$.
:::

:::practice{id="nx-toc-05-03-q01" view="row" title="Choose the winning move" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q02" view="row" title="How many legal cuts?" depth="quick"}
:::

## The smallest pumping length

**Spot it:** “which can be a pumping length?”, usually for $\{a^{r+sk}\} \cup \{b^{t+uk}\}$.

Test a candidate $p$ against the strings of length at least $p$. One stuck string rules it out.

:::pattern{#fig-lengths spec="toc-05-lengths" depth="quick"}
:::

**Rule:** for lengths $f, f + s, f + 2s, \ldots$ of one letter, the smallest pumping length is
$\max(f + 1,\ s)$. For a union of two letters take the larger one. Every larger $p$ works too.

::::example{#ex-length level="gate" title="Two loops" depth="quick"}
Smallest pumping length of $\{a^{4+2k}\} \cup \{b^{3+7k}\}$, $k \ge 0$?

:::step{why="The shortest string of each letter has nothing to remove, so p must be longer than it."}
$a^4$ and $b^3$ are stuck: $p \ge 5$.
:::

:::step{why="In a longer string y must be whole loops, and y has at most p symbols."}
$b^{10}$ needs $|y| = 7$, so $p \ge 7$.
:::

:::answer
$\max(5, 2, 4, 7) =$ **7**.
:::
::::

:::trick{#trick-largest title="Take the largest option" depth="quick"}
If $p$ works, every larger number works too. So when just one option can be a pumping length, it is the largest.

- **Works when:** the question asks which one **can** be a pumping length, with a single answer.
- **Fails when:** it asks for the **smallest** one. For $\{a^{4+2k}\}$, 6 works, but the smallest is 5.
- **Example:** $\{a^{1+5k}\}$ with options 2, 3, 4, 7: only 7 can be right. Check: $\max(2, 5) = 5 \le 7$.
:::

:::trap{#trap-states title="p is not the number of states" depth="quick"}
A DFA with $n$ states shows that $p = n$ **works**. A smaller $p$ may work as well. For a finite language the smallest is (longest length) + 1.
:::

:::pyq{id="cse-2019-cs-15" view="row" title="Can this be a pumping length?" tests="fig-lengths,ex-length" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q03" view="row" title="Two loops, find the smallest" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q04" view="row" title="A finite language" depth="quick"}
:::

## Passing the lemma proves nothing

**Spot it:** “$L$ satisfies the pumping lemma. Then $L$ is…”

The lemma says: regular **implies** pumpable. The arrow does not turn round.

:::pattern{#fig-survive spec="toc-05-survive" depth="quick"}
:::

**Rule:** fails the lemma: not regular. Passes the lemma: no conclusion.

::::example{#ex-direction level="medium" title="Four short claims" depth="quick"}
True or false? (i) Regular languages can fail the lemma. (ii) Some non-regular languages pass it. (iii) $a^nb^n$ passes it.

:::step{why="Regular implies pumpable, without exception."}
(i) is false.
:::

:::step{why="The language in the figure passes and is not regular."}
(ii) is true.
:::

:::step{why="Every cut of aᵖbᵖ breaks."}
(iii) is false.
:::

:::answer
Only **(ii)** is true.
:::
::::

:::trick{#trick-one-way title="Strike out “satisfies, so”" depth="quick"}
Any option that concludes something from “$L$ satisfies the pumping lemma” is wrong, whichever way it concludes.

- **Works when:** passing the lemma is the only fact you have.
- **Fails when:** the text says $L$ does **not** satisfy it. Then “$L$ is not regular” is a correct conclusion.
- **Example:** “$L$ satisfies the lemma, so $L$ is infinite” is wrong as well: every finite language satisfies it.
:::

:::pyq{id="it-2005-cs-40" view="row" title="It satisfies both pumping lemmas" tests="fig-survive" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q05" view="row" title="Which claims about the lemma hold?" depth="quick"}
:::

## Empty, finite or infinite?

**Spot it:** “a DFA with $n$ states accepts a string of length…”, “is $L$ infinite?”

The same loop answers this too. A language is infinite when an accepted string can use a loop.

:::pattern{#fig-endless spec="toc-05-endless" depth="quick"}
:::

**Rule:** for a DFA with $n$ states, $L$ is not empty exactly when some accepted string is **shorter than**
$n$. $L$ is infinite exactly when some accepted string has length $n$ to $2n - 1$.

::::example{#ex-endless level="gate" title="Read the lengths" depth="quick"}
A DFA with 4 states accepts exactly one string of length 3 and no string of length 4, 5, 6 or 7. Is $L$ finite? How long is its longest string?

:::step{why="Here n is 4. Test the lengths 4 to 7."}
None is accepted, so $L$ is finite.
:::

:::step{why="In a finite language no accepted string has n or more symbols."}
The longest possible length is 3, and one such string is accepted.
:::

:::answer
**Finite**, and the longest string has length 3.
:::
::::

:::trick{#trick-cross-out title="Cross out useless states" depth="quick"}
Cross out states that the start cannot reach, and states that cannot reach a double ring. If any loop is left, $L$ is infinite.

- **Works when:** every arrow reads a symbol.
- **Fails when:** the loop reads only ε. Going round it adds nothing, so the language can still be finite.
- **Example:** in the figure, choose *Loop in the dead state*: the loop is crossed out, so $L$ is finite.
:::

:::practice{id="nx-toc-05-03-q06" view="row" title="A long string in an infinite language" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q07" view="row" title="Four claims about lengths" depth="quick"}
:::

## Your turn

Now sit on the other side. For which language can you save the string?

:::pattern{#try-cut spec="toc-05-cut" depth="quick"}
:::

:::proof{#why-lemma of="the pumping lemma" depth="deep"}
Let a DFA with $p$ states accept $s$, $|s| \ge p$. The first $p$ symbols visit $p + 1$ states, so two of them are equal: after $j$ and after $k$ symbols, with $j < k \le p$.

Let $x$ be the first $j$ symbols, $y$ the next $k - j$, and $z$ the rest. Then $|xy| = k \le p$ and $y \ne \varepsilon$. Reading $y$ leads from that state back to itself, so $xy^iz$ ends in the same accepting state for every $i \ge 0$.
:::

:::proof{#why-smallest of="the smallest length for one loop" depth="deep"}
Let the lengths be $f, f+s, f+2s, \ldots$ with $s \ge 1$. The string of length $f$ is stuck: removing anything leaves a length below $f$. So $p \ge f + 1$. In any longer string $|y|$ must be a multiple of $s$, because $i = 2$ must land in the language. So the string of length $f + ts$ is stuck whenever $p < s$.

Now let $p \ge \max(f+1, s)$. Every tested string has length at least $f + s$, and $|y| = s$ is legal and works.
:::

:::proof{#why-lengths of="the length tests" depth="deep"}
**Not empty.** The shortest accepted string visits no state twice. Otherwise cut out the loop and get a shorter one. So it has fewer than $n$ symbols.

**Infinite.** A string of length at least $n$ contains a loop, and repeating the loop gives endlessly many. The other way round, take the shortest accepted string of length at least $n$. If it had $2n$ or more symbols, remove one loop from its first $n$ symbols. At most $n$ symbols go, so at least $n$ stay: a shorter one, which cannot be.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Opponent: $p$ and the cut. You: $s$ and $i$.
- Pick $s$ whose first $p$ symbols are one letter.
- Often $i = 0$ is the move that breaks.
- You must beat every cut, not one.
- Smallest $p$ for one loop: $\max(f + 1, s)$. Every larger $p$ works.
- Failing proves “not regular”. Passing proves nothing.
- $n$ states: infinite exactly when a length from $n$ to $2n-1$ is accepted.
:::
