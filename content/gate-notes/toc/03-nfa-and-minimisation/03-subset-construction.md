---
id: subset-construction
subject: toc
chapter: nfa-and-minimisation
title: NFA to DFA, and what it costs
order: 3
prerequisites: [nfa, epsilon-nfa]
pyq_topics: [toc/regular]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 1.1 and 1.2."
updated: "2026-12-22"
---

Three friends search the town at the same time, and one person at home follows them on a map. That person never splits up. The map shows a few pins, a signal
comes, the pins move. One person, one map, one next move: that is a DFA again.

:::why{#why-subset-construction}
- **The problem:** an NFA is easy to draw, but a computer has one finger. How does it run a machine that is in many places?
- **The obvious way:** try the runs one after the other, and go back when one fails.
- **Where it hurts:** the number of runs can double with every symbol. For 30 symbols that is over a thousand million.
- **The idea:** do not follow runs. Follow the **set of places** that are occupied. There are only finitely many such sets, so each set can be one state of a DFA.
:::

:::viz{#story-pins-viz spec="toc-03-story-pins" mode="animate"}
:::

:::terms{#terms-subset-construction}
- **Subset:** any choice of elements from a set, also none or all of them. A set of 3 has $2^3 = 8$ subsets.
- **Equivalent machines:** they accept exactly the same strings.
- **Determinise:** turn an NFA into an equivalent DFA.
- **Empty set $\varnothing$:** no pin is left on the map. All runs are dead, and they stay dead.
:::

:::world{#world-subset-construction}
- **Scanner generators:** tools such as `lex` take patterns, build an NFA and turn it into a table for a DFA, which then reads each character once.
- **Search tools:** some build the DFA states only when the text needs them, because the full table could be huge.
- **When it is too big:** the program carries the set along instead. That is slower per symbol and needs no big table.
:::

## The sets come back

Take “ends with `01`” with its states p, q, r, and read `01101`:

- Start: $\{p\}$. Read 0: p stays and also bets, so $\{p, q\}$.
- Read 1: p stays, q goes to r: $\{p, r\}$. Read 1: r is stuck, only $\{p\}$ is left.
- Read 0: $\{p, q\}$ **again**. Read 1: $\{p, r\}$ **again**.

Run an NFA on longer and longer strings and watch the live set.

:::machine{#fig-repeat spec="toc-03-sets-repeat" depth="quick"}
:::

Only three sets ever appear: $\{p\}$, $\{p, q\}$ and $\{p, r\}$. An NFA with $n$ states has only $2^n$
subsets, so the sets must repeat. **Make each set one state, and the machine is a DFA.**

## Do the conversion

**Picture it:** give each possible map its own card. On the card stands: “if a comes, take card 2, if b comes, take card 5”. With all cards written, you never need
the friends again.

**Spot it:** an NFA, and “give an equivalent DFA” or “how many states does the DFA have?”

Write one row per set, starting from the closure of the start state. Add a set only when it **appears**.

**The first rows for “ends with `aba`”:**

- Card $\{p\}$. On a: p stays and bets, so a new card $\{p, q\}$. On b: $\{p\}$, known already.
- Card $\{p, q\}$. On a: $\{p, q\}$, known. On b: $\{p, r\}$, a new card.
- Go on until no new card appears. Here 4 cards are enough, though 16 would be possible.

:::machine{#fig-subset spec="toc-03-subset" depth="quick"}
:::

**Rule:** a set accepts when it holds at least one accepting state. The empty set is the dead state.

::::example{#ex-table level="medium" title="Three rows and it is done" depth="quick"}
NFA over $\{a, b\}$: p →(a) p, p →(a) q, q →(b) p. The start p is the only accepting state. Convert it.

:::step{why="p has no b-arrow, so b leads to the empty set."}
Row $\{p\}$: on a $\{p, q\}$, on b $\varnothing$.
:::

:::step{why="A row collects the moves of all its states."}
Row $\{p, q\}$: on a $\{p, q\}$, on b $\{p\}$.
:::

:::step{why="From no state you reach no state."}
Row $\varnothing$: on a $\varnothing$, on b $\varnothing$.
:::

:::answer
3 states out of 4 possible sets. $\{p\}$ and $\{p, q\}$ accept. The language: every b comes right after
an a.
:::
::::

:::trick{#trick-trap title="An accepting trap swallows everything" depth="quick"}
If a state accepts and loops on every symbol, all sets that hold it behave alike. Write one row, “yes”.

- **Works when:** you want the number of states of the **minimal** DFA.
- **Fails when:** the question counts the rows of the plain construction, or the state loops on only some symbols.
- **Example:** contains `ab`: the sets p, pq, pr and pqr give 4 rows. The last two hold the trap, so the minimal DFA has 3 states.
:::

::::example{#ex-no-gap view="row" level="easy" title="No gap, no dead row" adds="when ∅ cannot appear" depth="quick"}
p loops on a and b, p →(a) q, and q has no arrows. Only q accepts. How many rows has the table?

:::step{why="p is in every set, because it loops on both symbols."}
∅ never appears.
:::

:::step{why="Row $\{p\}$: on a $\{p, q\}$, on b $\{p\}$. Row $\{p, q\}$: the same targets."}
Nothing new.
:::

:::answer
2 rows. The DFA has as many states as the NFA.
:::

:::machine{#fig-ex-no-gap spec="toc-03-ex-no-gap" depth="quick"}
:::
::::

::::example{#ex-first-row view="row" level="medium" title="The first row is a closure" adds="ε-arrows change the first row and every later one" depth="quick"}
p loops on a, p →(ε) q, q loops on b. Only q accepts. Convert it.

:::step{why="Before the first symbol the machine may slide."}
The first row is $\{p, q\}$, not $\{p\}$. It accepts.
:::

:::step{why="On a only p moves, then slide. On b only q moves."}
a: $\{p, q\}$. b: $\{q\}$.
:::

:::step{why="Row $\{q\}$ cannot read a."}
On a ∅, on b $\{q\}$. ∅ goes to ∅.
:::

:::answer
3 rows: pq, q and ∅. The set $\{p\}$ alone never appears.
:::

:::machine{#fig-ex-first-row spec="toc-03-ex-first-row" depth="quick"}
:::
::::

::::example{#ex-all-four view="row" level="gate" title="Two states, all four sets" adds="the limit 2ⁿ is really reached" depth="quick"}
p →(a) q, q →(b) p, q →(b) q. Start p, only q accepts. How many states has the minimal DFA?

:::step{why="Only sets that some row leads to need a row of their own."}
$\{p\}$: a $\{q\}$, b ∅. $\{q\}$: a ∅, b $\{p, q\}$. $\{p, q\}$: a $\{q\}$, b $\{p, q\}$.
:::

:::step{why="Two sets merge only when no string tells them apart, and `a` does."}
p and ∅ reject, but `a` is accepted from p only. q and pq accept, but `a` is accepted from pq only.
:::

:::answer
4 states: the largest number that 2 NFA states allow.
:::

:::machine{#fig-ex-all-four spec="toc-03-ex-all-four" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-69-b" view="row" title="A DFA for strings ending in abb" tests="fig-subset" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q01" view="row" title="Count the rows" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q02" view="row" title="The first row, with ε" depth="quick"}
:::

## Read a machine backwards

**Picture it:** a film played backwards. Every step is still there, only the arrows of time point the other way, and the last scene comes first.

**Spot it:** “the reversal of L”, $L^R$, or a condition on the **end** that would be easy at the start.

Turn every arrow round. The old ring becomes the start and the old start gets the ring. The result is
usually an NFA, so finish with the subset construction.

Why an NFA? Two arrows that met in one state now leave from it, perhaps with the same symbol.

:::machine{#fig-reverse spec="toc-03-reverse" depth="quick"}
:::

**Rule:** the reverse of a regular language is regular. Its minimal DFA can be much larger, or much smaller.

::::example{#ex-reverse level="gate" title="Turn “ends with” into “starts with”" depth="quick"}
L is the set of all strings over $\{a, b\}$ that start with `ba`. The minimal DFA of L has 4 states. How many has the minimal DFA of $L^R$?

:::step{why="A string that starts with ba, read backwards, ends with ab."}
$L^R$ is the set of strings that end with `ab`.
:::

:::step{why="Only the useful end has to be remembered, and nothing is ever dead."}
Ends in nothing useful, in a, in ab: 3 states.
:::

:::answer
3 states against 4. The dead state is not needed any more.
:::
::::

:::trick{#trick-turn-nfa title="Count the NFA from the easier end" depth="quick"}
An NFA with one accepting state turns round without a new state. So design it from the end that is easier to describe.

- **Works when:** your NFA has exactly one accepting state.
- **Fails when:** it has several. The reverse needs a new start, or an ε-arrow to each of them.
- **Example:** “second from the end is a” is “second is a” backwards. The chain of 3 states serves both.
:::

::::example{#ex-front-to-end view="row" level="easy" title="The first symbol becomes the last" adds="the reverse can be smaller" depth="quick"}
L: strings over $\{a, b\}$ that start with a. How many states has the minimal DFA of L, and of $L^R$?

:::step{why="For L the first symbol decides for ever."}
Start, yes, dead: 3 states.
:::

:::step{why="$L^R$: strings that **end** with a. Nothing is ever lost."}
Last symbol a, or not: 2 states.
:::

:::answer
3 and 2.
:::

:::machine{#fig-ex-front-to-end spec="toc-03-ex-front-to-end" depth="quick"}
:::
::::

::::example{#ex-own-reverse view="row" level="medium" title="A language that is its own reverse" adds="when turning round changes nothing" depth="quick"}
L: an even number of a’s, over $\{a, b\}$. What is $L^R$, and what does the turned machine look like?

:::step{why="Reading backwards does not change how many a’s there are."}
$L^R = L$
:::

:::step{why="The a-arrows e → o and o → e change places. The loops stay."}
The turned machine is the same DFA.
:::

:::answer
The same 2-state DFA. A condition that only **counts** is not changed by the reversal.
:::

:::machine{#fig-ex-own-reverse spec="toc-03-ex-own-reverse" depth="quick"}
:::
::::

::::example{#ex-three-backwards view="row" level="gate" title="Divisible by 3, read from the right" adds="a number fact proved by turning arrows" depth="quick"}
L: binary strings whose value is divisible by 3, most significant bit first. How many states has the minimal DFA of $L^R$?

:::step{why="In the remainder DFA, 0-arrows go 0→0, 1→2, 2→1, and 1-arrows go 0→1, 1→0, 2→2."}
Each arrow has a partner that goes the other way with the **same** symbol, or is a loop.
:::

:::step{why="So turning all arrows gives the same machine. Start and ring are both 0."}
$L^R = L$
:::

:::answer
3 states. A binary number is divisible by 3 exactly when its reversed bits are.
:::

:::machine{#fig-ex-three-backwards spec="toc-03-ex-three-backwards" depth="quick"}
:::
::::

:::practice{id="nx-toc-03-03-q07" view="row" title="Three symbols from the start" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q08" view="row" title="One ring or several" depth="quick"}
:::

## The k-th symbol from the end

**Picture it:** a security camera that keeps the last three pictures. When the alarm rings, somebody wants to see the picture from three steps ago. You do not know when it
will ring, so you must have all three ready at every moment.

**Spot it:** “third symbol from the right is 1”, or an expression like $(a+b)^*b(a+b)$.

Reading left to right, you never know when the end comes. So a DFA must keep the last $k$ symbols
**all the time**. An NFA just guesses.

For $k = 3$ the memory is the last three symbols, each “right” or “wrong”: $2 \cdot 2 \cdot 2 = 8$ memories. No two can be merged, because the alarm may ring now, or one step later, or two.

:::machine{#fig-window spec="toc-03-window" depth="quick"}
:::

**Rule:** k-th symbol from the end: NFA $k + 1$ states, minimal DFA $2^k$ states.

::::example{#ex-window level="gate" title="Three letters, still a power of two" depth="quick"}
Over $\{a, b, c\}$, the third symbol from the end is c. How many states has the minimal DFA?

:::step{why="The question never asks whether a symbol is a or b."}
For each of the last 3 symbols, remember only “c” or “not c”.
:::

:::step{why="Two choices for each of three places."}
$2^3 = 8$ windows.
:::

:::answer
8 states, not $3^3 = 27$.
:::
::::

:::trick{#trick-factors title="Count factors from the marked symbol" depth="quick"}
In an expression, find the fixed symbol and count the single symbols from it to the end. That is $k$, and the minimal DFA has $2^k$ states.

- **Works when:** a full loop stands in front and everything after it has a **fixed** length.
- **Fails when:** a star follows the marked symbol. $(a+b)^*b(a+b)^*$ is just “contains b”: 2 states.
- **Example:** $(a+b)^*a(a+b)(a+b)$: a and two more, so $k = 3$ and 8 states.
:::

::::example{#ex-rest-fixed view="row" level="easy" title="When the rest is fixed too" adds="a pattern is cheaper than a free window" depth="quick"}
Compare “the second symbol from the end is a” with “ends with `ab`”. How many DFA states does each need?

:::step{why="In the first one the last symbol is free, so both last symbols matter."}
$2^2 = 4$ states.
:::

:::step{why="In the second one all symbols are fixed. Only the longest useful end matters: nothing, a, ab."}
$2 + 1 = 3$ states.
:::

:::answer
4 and 3. $2^k$ needs **free** symbols after the marked one.
:::

:::machine{#fig-ex-rest-fixed spec="toc-03-ex-rest-fixed" depth="quick"}
:::
::::

::::example{#ex-among-three view="row" level="medium" title="An a among the last three" adds="one changed word: 4 states, not 8" depth="quick"}
How many states has the minimal DFA for “at least one of the **last three** symbols is a”?

:::step{why="Only the newest a matters. An older one says nothing more."}
Remember how long ago the last a was.
:::

:::step{why="Just now, one ago, two ago, or three or more ago."}
4 cases. The first three accept.
:::

:::answer
4 states, not $2^3$. “The third from the end” needs the whole window, “one of the last three” only a distance.
:::

:::machine{#fig-ex-among-three spec="toc-03-ex-among-three" depth="quick"}
:::
::::

::::example{#ex-both-ends view="row" level="gate" title="One condition at each end" adds="a front condition adds states, it does not multiply them" depth="quick"}
L: strings over $\{a, b\}$ that start with a and whose second symbol from the end is a. How many states has the minimal DFA?

:::step{why="The first symbol decides at once, and is then forgotten."}
A start state, and a dead state for a first b.
:::

:::step{why="After a first a, remember the last two symbols."}
The window: aa, ab, ba, bb, that is 4 states.
:::

:::step{why="After the single symbol `a`, the missing symbol before it counts as “not a”."}
This is the window ba, so no state is added.
:::

:::answer
$1 + 1 + 4 = 6$ states.
:::

:::machine{#fig-ex-both-ends spec="toc-03-ex-both-ends" depth="quick"}
:::
::::

:::pyq{id="cse-2017-1-cs-22" view="row" title="The DFA for (a+b)*b(a+b)" tests="fig-window" depth="quick"}
:::
:::pyq{id="cse-1991-b-17-b" view="row" title="Third symbol from the right" tests="fig-window,why-window" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q03" view="row" title="Fourth from the end" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q04" view="row" title="The last two are equal" depth="quick"}
:::

## What must be true of the two sizes?

**Picture it:** a shop sells boxes for up to 32 things. You learn only the size of the box. How much is in it? Anything from very little up to the limit.

**Spot it:** “an NFA with $n$ states, a minimal DFA with $m$ states. Which is *necessarily* true?”

Test each claim on a small pair. One pair that breaks it is enough.

:::machine{#fig-sizes spec="toc-03-sizes" depth="quick"}
:::

**Rule:** $1 \le m \le 2^n$. Nothing more is certain.

:::trap{#trap-sizes title="Two things that are easy to forget" depth="quick"}
$2^n$ already **counts the empty set**, so the dead state adds nothing. And the minimal DFA can be
**smaller** than the NFA, because nobody said the NFA was the smallest one.
:::

::::example{#ex-sizes level="gate" title="Which sizes are impossible?" depth="quick"}
An NFA has 5 states. Can its minimal DFA have 1, 5, 25 or 33 states?

:::step{why="The only hard limit is the number of subsets."}
$2^5 = 32$, so 33 is impossible.
:::

:::step{why="A wasteful NFA for all strings has as many states as you like."}
1 is possible. So are 5 and 25: they lie inside the limit.
:::

:::answer
Only 33 is impossible.
:::
::::

:::trick{#trick-two-machines title="Keep two machines ready" depth="quick"}
For “necessarily true”, try a wasteful NFA for $\Sigma^*$, where $m = 1$, and “k-th from the end”, where $n = k + 1$ and $m = 2^k$.

- **Works when:** the claim says *must*, *always* or *necessarily*.
- **Fails when:** the claim says *may* or *can*. Then one example proves it instead of breaking it.
- **Example:** $m \le n^2$ survives small cases, but $k = 6$ gives $n = 7$ and $m = 64 > 49$.
:::

::::example{#ex-wasteful view="row" level="easy" title="Three states that do nothing" adds="the DFA can be smaller than the NFA" depth="quick"}
An NFA has 3 states. p loops on a and b and accepts. It also goes to q on a, and q goes to r on b. How many states has the minimal DFA?

:::step{why="p is live after every string, and p accepts."}
Every string is accepted.
:::

:::step{why="$\Sigma^*$ needs one state."}
q and r can never change an answer.
:::

:::answer
1. So $k \ge n$ is not always true.
:::

:::machine{#fig-ex-wasteful spec="toc-03-ex-wasteful" depth="quick"}
:::
::::

::::example{#ex-dfa-is-nfa view="row" level="medium" title="Convert a DFA" adds="k = n is always possible" depth="quick"}
You run the subset construction on a DFA with 3 states, all reachable. How many rows do you get?

:::step{why="A DFA has exactly one arrow for each symbol."}
Every live set has exactly one state.
:::

:::step{why="So the rows are the states themselves."}
3 rows, and the same machine.
:::

:::answer
3. Every DFA is already an NFA, so no claim can say that the DFA **must** be larger.
:::

:::machine{#fig-ex-dfa-is-nfa spec="toc-03-ex-dfa-is-nfa" depth="quick"}
:::
::::

::::example{#ex-no-gaps view="row" level="gate" title="An arrow for every symbol" adds="without gaps the limit is 2ⁿ − 1" depth="quick"}
Every state of an NFA with 3 states has at least one arrow on **every** symbol, and there are no ε-arrows. What is the largest possible size of its minimal DFA?

:::step{why="From a non-empty set you always reach a non-empty set."}
∅ never appears: at most $2^3 - 1 = 7$ sets.
:::

:::step{why="Only p has two arrows here: p →(a) p, r and p →(b) q. q →(a) q, q →(b) r. r →(a) r, r →(b) p."}
Its table has 7 rows, and no two of them merge.
:::

:::answer
7. The eighth set, ∅, needs a missing arrow.
:::

:::machine{#fig-ex-no-gaps spec="toc-03-ex-no-gaps" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-16" view="row" title="Six states: which sizes cannot happen?" tests="ex-sizes" depth="quick"}
:::
:::pyq{id="cse-2025-1-cs-18" view="row" title="Which statements are false?" tests="trap-sizes" depth="quick"}
:::
:::pyq{id="cse-2018-cs-6" view="row" title="k against n: necessarily true" tests="fig-sizes" depth="quick"}
:::
:::pyq{id="it-2008-it-6" view="row" title="m against n: necessarily true" tests="fig-sizes" depth="quick"}
:::
:::pyq{id="cse-2001-a-6" view="row" title="The maximum for N states" tests="trap-sizes" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q05" view="row" title="Four states: which sizes can happen?" depth="quick"}
:::
:::practice{id="nx-toc-03-03-q06" view="row" title="When the NFA is the smallest" depth="quick"}
:::

## Now build one

Write the cards in the order in which they appear. That is also the safest way in the exam.

:::machine{#try-subset spec="toc-03-try-subset" depth="quick"}
:::

:::proof{#why-window of="2ᵏ states for the k-th symbol from the end" depth="deep"}
Take two different windows of length $k$. They differ at some place $i$, counted from the left: one has
the wanted symbol there and the other does not. Append any $i - 1$ symbols to both.

Now place $i$ has become the k-th from the end. One string is accepted and the other is rejected, so the
two windows need two states. All $2^k$ windows are needed.
:::

:::summary{#summary title="On one screen" depth="quick"}
- One row per set of live states. Start with the **closure** of the start state.
- A set accepts when it holds one accepting state. $\varnothing$ is the dead state.
- Reverse: turn the arrows, change over start and ring, then determinise.
- k-th from the end: NFA $k + 1$, DFA $2^k$, for any alphabet.
- Sizes: $1 \le m \le 2^n$, and the empty set is already counted.
- “Necessarily true” means no pair of machines breaks it. Look for one that does.
:::

Next: [combine two DFAs and compare them](lesson:product-and-complement).
