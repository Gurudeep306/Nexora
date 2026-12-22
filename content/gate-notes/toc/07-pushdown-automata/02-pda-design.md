---
id: pda-design
subject: toc
chapter: pushdown-automata
title: Design a PDA, pattern by pattern
order: 2
prerequisites: [pda]
pyq_topics: [toc/cfg]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine is checked against its language, string by string, by _checks/toc/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg); every key derived again in _checks/toc/ch07_pyqs.py."
  - "The last four patterns have no design question of their own in the bank. Their languages return in the questions on deterministic and context-free languages."
updated: "2026-12-22"
---

Almost every PDA in GATE is one of six patterns. Learn what each one keeps on its stack, and you can
write the machine without trial and error.

## One question decides the design

Before you draw a state, finish this sentence: **“One symbol on the stack means …”**

:::definition{#debt term="A debt" depth="quick"}
A symbol on the stack is a letter that is **still owed**. Reading the first kind of letter makes a debt.
Reading the other kind pays one. Z on top means that nothing is owed.
:::

If you cannot finish the sentence, no number of states will help.

## What is one letter worth?

**Spot it:** “give a PDA for $a^nb^{2n}$”, or a range such as $n \le m \le 2n$.

Let the push do the arithmetic. A range means a **choice** of how much to push.

:::machine{#fig-range spec="toc-07-range" depth="quick"}
:::

**Rule:** for $0^n1^m$ with $pn \le m \le qn$, each 0 pushes any number of X’s from $p$ to $q$.

::::example{#ex-ratio level="gate" title="Two a’s for three b’s" depth="quick"}
Design a PDA for $\{a^{2n}b^{3n} \mid n \ge 1\}$.

:::step{why="One a is worth one and a half b's, and half a symbol cannot be pushed."}
Work in pairs. Let the state remember whether the number of a’s is odd or even.
:::

:::step{why="A pair of a's is worth three b's."}
Push nothing on the first a of a pair, and XXX on the second. Each b pops one X.
:::

:::answer
Go to the b’s only after an even number of a’s. Accept when Z shows. Nothing is guessed.
:::
::::

:::trick{#trick-one-zero title="Test the range with one 0" depth="quick"}
Put $n = 1$ and list the possible $m$. Each value is one push move.

- **Works when:** the range is $pn \le m \le qn$, with nothing added.
- **Fails when:** a constant is added, as in $n \le m \le 2n + 1$.
- **Example:** there $n = 1$ gives 1, 2, 3, but three push moves would also accept `00111111`. Push one or two, and allow **one** free 1 at the end.
:::

:::pyq{id="cse-2001-b-54" view="row" title="Two b’s for each a, no guessing" tests="ex-ratio,fig-range" depth="quick"}
:::
:::pyq{id="cse-2000-b-8-b" view="row" title="Between one and two 1s for each 0" tests="fig-range" depth="quick"}
:::
:::practice{id="nx-toc-07-02-q01" view="row" title="How many ways to push?" depth="quick"}
:::

## Mirrors

**Spot it:** $ww^R$, $wcw^R$, “palindromes”, or blanks to fill in such a machine.

A stack gives letters back in **reverse** order. That is exactly a mirror. The only question is how the
machine learns that the middle has come.

:::machine{#fig-mirror spec="toc-07-mirror" depth="quick"}
:::

::::example{#ex-flip level="medium" title="A mirror that swaps the letters" depth="quick"}
Accept $w\,x$, where $x$ is $w^R$ with every a changed to b and every b to a. So `aabb` and `abab` are in.

:::step{why="The order is still reversed, so the shape of the machine stays."}
Push every letter. Guess the middle without reading.
:::

:::step{why="Only the comparison changes."}
In the second half use `a, b/ε` and `b, a/ε`.
:::

:::answer
The same machine with two labels changed. The stack fixes the order; the pop moves fix the comparison.
:::
::::

:::trick{#trick-middle-arrow title="Read only the arrow to the pop state" depth="quick"}
It reads nothing: even length. It reads one letter: odd length. It reads a mark: no guess.

- **Works when:** every other letter is pushed as itself and popped as itself.
- **Fails when:** different letters push the same symbol. Then the stack holds only a length, not the letters.
- **Example:** if a and b both push X, the even machine accepts `aabb`, which is no palindrome.
:::

:::pyq{id="cse-2000-b-8-a" view="row" title="Add two edges" tests="fig-mirror" depth="quick"}
:::
:::pyq{id="cse-1996-b-61" view="row" title="Fill the four blanks" tests="fig-mirror" depth="quick"}
:::

:::note{#note-96 title="About GATE 2000 and 1996" depth="quick"}
2000: that stack starts empty, so read strictly the machine also accepts ε. The two edges are still the
answer.

1996: the printed list has no move for a on top of b, or b on top of a. So `abba` gets stuck. The blanks
are still what the question wants.
:::

:::practice{id="nx-toc-07-02-q02" view="row" title="How many strings of length 7?" depth="quick"}
:::

## Equal, more, fewer or different

**Spot it:** $a^nb^m$ with $n > m$, $n < m$ or $n \ne m$.

Match the b’s against the a’s as always. Then look at **what is left over**.

:::machine{#fig-endings spec="toc-07-endings" depth="quick"}
:::

::::example{#ex-atleast level="medium" title="At least as many b’s as a’s" depth="quick"}
Change the machine so that it accepts $\{a^nb^m \mid m \ge n\}$.

:::step{why="At least means equal or more."}
Take the ending for Z on top, so equal strings are accepted.
:::

:::step{why="After that, extra b's are welcome."}
Add the loop `b, Z/Z` on the accepting state.
:::

:::answer
Two moves: `ε, Z/Z` into the accepting state and `b, Z/Z` on it.
:::
::::

:::trick{#trick-split title="Split “different” into two" depth="quick"}
Never test $n \ne m$ directly. Write it as $n > m$ **or** $n < m$, and keep both endings.

- **Works when:** there is one ≠, between two blocks.
- **Fails when:** two of them are joined by “and”. A guess gives “or”, never “and”.
- **Example:** $a^ib^jc^k$ with $i \ne j$ and $j \ne k$. Two endings joined by a guess would accept `abbcc`, where $j = k$.
:::

:::practice{id="nx-toc-07-02-q03" view="row" title="Which last moves are right?" depth="quick"}
:::

## The letters come in any order

**Spot it:** “equal number of a’s and b’s”, with no fixed order.

There is no first half to store. Keep only the **lead**: who is ahead, and by how much.

:::machine{#fig-leader spec="toc-07-leader" depth="quick"}
:::

::::example{#ex-double level="gate" title="Twice as many b’s as a’s" depth="quick"}
Accept all strings with $\#b = 2 \cdot \#a$, in any order.

:::step{why="One a is worth two b's."}
An a counts two for the a side. A b counts one for the b side.
:::

:::step{why="An a may meet a lead of one single b."}
Then it pops that B, and its second half starts a lead of one A. An extra state remembers the half.
:::

:::answer
The stack holds A’s or B’s, never both. Accept when Z shows.
:::
::::

:::trick{#trick-weights title="Give every letter a weight" depth="quick"}
Choose weights so that a good string adds up to 0. A push adds, a pop subtracts.

- **Works when:** the condition is one equation, and the order of letters is free.
- **Fails when:** the order matters too.
- **Example:** for $\#b = 2 \cdot \#a$ take $a = +2$, $b = -1$. For brackets take $+1$ and $-1$: `)(` adds up to 0 and is still wrong.
:::

:::practice{id="nx-toc-07-02-q04" view="row" title="Strings of length 8" depth="quick"}
:::

## Three blocks, one equation

**Spot it:** $a^ib^jc^k$ with $j = i + k$, $k = i + j$ or $i = j + k$.

Find the block that is the **sum**. It settles its debts with both others.

:::machine{#fig-blocks spec="toc-07-blocks" depth="quick"}
:::

::::example{#ex-nested level="gate" title="Four blocks, two pairs" depth="quick"}
Design a PDA for $\{a^nb^mc^md^n \mid n, m \ge 1\}$.

:::step{why="The b's are stored last, so they come back first."}
Push X for each a, then Y for each b.
:::

:::step{why="The c's must meet the Y's, which are on top."}
Pop Y for each c, then X for each d.
:::

:::answer
It works because the pairs are **nested**: b with c inside a with d.
:::
::::

:::trick{#trick-arcs title="Draw an arc for each pair" depth="quick"}
Join the blocks that must match. Arcs side by side or nested: one stack is enough. Arcs that cross: it is not.

- **Works when:** each pair is its own equation, as in $a^nb^mc^nd^m$.
- **Fails when:** there is only **one** equation, such as $i + j = k + l$. Arcs from a to c and b to d cross, and still one counter is enough.
- **Example:** push for a and b, pop for c and d.
:::

:::practice{id="nx-toc-07-02-q05" view="row" title="Count one length" depth="quick"}
:::

## Two rules joined by “or”

**Spot it:** “$i = j$ **or** $j = k$”, or a union of two languages.

Do not check both. **Guess** which one is true, and check only that.

:::machine{#fig-either spec="toc-07-either" depth="quick"}
:::

::::example{#ex-or level="medium" title="The other “or”" depth="quick"}
Does $\{a^ib^jc^k \mid i = j \text{ or } i = k\}$ have a PDA?

:::step{why="Take the two rules one at a time."}
$i = j$: match the b’s, let the c’s pass. $i = k$: let the b’s pass, match the c’s.
:::

:::answer
Yes. The first move guesses the rule, and each branch has an easy job.
:::
::::

:::trick{#trick-or-and title="“Or” is a guess, “and” is not" depth="quick"}
For “or”, build one machine per rule and guess. For “and” of two rules about the same block, expect no PDA.

- **Works when:** both rules need the stack at the same time.
- **Fails when:** the rules use it one after the other, or one of them needs no stack.
- **Example:** $i = j$ **and** $k = l$ in $a^ib^jc^kd^l$ is easy. The stack is empty again before the c’s begin.
:::

:::practice{id="nx-toc-07-02-q06" view="row" title="Count strings that obey “or”" depth="quick"}
:::

## Now build one

The a’s make all the debts. Check tries every string up to length 7.

:::machine{#try-blocks spec="toc-07-try-blocks" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Say what one stack symbol means: a letter that is still owed.
- Ratio: push more, or count in the state. Range: a choice of pushes.
- Mirror: push, find the middle, pop. A mark removes the guess.
- $>$, $<$, $\ne$: the same matching, another ending.
- Any order: the stack holds only the lead.
- Three blocks: the sum settles with both others. Pairs must be nested or side by side.
- “Or”: guess the rule first.
:::

Next: [turn a grammar into a machine, and back](lesson:cfg-and-pda).
