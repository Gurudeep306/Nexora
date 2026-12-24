---
id: dfa-design
subject: toc
chapter: finite-automata
title: "Design a minimal DFA: every category"
order: 2
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 75
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every state count is worked out from the words of the question by _checks/toc/ch02_lessons.py and ch02_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch02_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 1; Hopcroft, Motwani and Ullman, chapters 2 and 4."
updated: "2026-12-22"
---

A door opens when the last four keys pressed were 1212. Someone types 1, 2, 1, then 1 by mistake, and goes on with 2, 1, 2. Should the
door open? It should. Many first designs of this lock stay shut. Where did they forget too much?

:::why{#why-dfa-design}
- **The problem:** you have a rule in words, and you need a machine for it. The fewer states, the cheaper the lock.
- **The obvious way:** draw circles, try a few strings, add an arrow where it fails.
- **Where it hurts:** you never know when you are finished. A forgotten case shows up only after the lock is in the door, and you cannot say if a smaller machine exists.
- **The idea:** ask one question before drawing anything: **what is the least I must remember?** Every answer becomes one state, and the arrows follow from it.
:::

:::viz{#story-lock-viz spec="toc-02-story-lock" mode="animate"}
:::

:::terms{#terms-dfa-design}
- **Minimal DFA:** the one with the fewest states for its language. A dead state counts too.
- **Dead state:** nothing that follows can lead to a yes any more.
- **Live state:** a yes is still possible.
- **Prefix, suffix:** a piece at the start of a string, a piece at its end.
- **Remainder:** what is left after dividing. 17 divided by 5 leaves 2.
:::

:::world{#world-dfa-design}
- **Find in a text:** the search for a fixed word can run as an “ends with” machine that reads each letter once and never goes back.
- **Password rules:** “at least one digit and one capital letter” is two small memories running side by side.
- **Error checks:** many check digits are a remainder that is updated with every new digit.
:::

## One question designs every DFA

**Try the question on three rules** before you look at the table:

- “Ends with 0”: only the last symbol matters. Two memories, two states.
- “Even length”: only even or odd. Two states again, for another reason.
- “As many 0s as 1s”: the difference can be 1, 2, 3 and so on without end. There is **no** finite list, so no DFA exists. Chapter 5 is about such rules.

All questions of this kind in GATE come from a few families. Read the middle column first:

Ask: **what is the least I must remember about the string so far?** Each different answer is one state.

:::table{#families title="Which family is it?" depth="quick"}
| The question says | Remember | States |
|:--|:--|:--|
| starts with $w$ | how much of $w$ has matched | $\lvert w\rvert + 2$ |
| ends with $w$ | the longest end that starts $w$ | $\lvert w\rvert + 1$ |
| contains, or never contains, $w$ | the same, but the full match is final | $\lvert w\rvert + 1$ |
| the $k$-th symbol is … | the position, then what is left | $k + 2$ and more |
| length exactly $n$ / at least $n$ | the length | $n + 2$ / $n + 1$ |
| count divisible by $n$ | the remainder | $n$ |
| two symbols, mod $m$ and mod $n$ | both remainders | at most $m \cdot n$ |
| at least, exactly, at most | each count, up to its limit | live parts multiplied, + 1 dead |
| binary number divisible by $n$ | the remainder | at most $n$ |
| lengths made of blocks | the length, until it repeats | tail + loop |
:::

In every figure below, *Build it* gives the reason for each arrow, and you can change the pattern or
the number and watch a new machine being designed.

## Starts with a given string

**Picture it:** a guard at a gate with a password. He listens to your first words only. Right: walk in and say what you like. Wrong: nothing you
add will help.

**Spot it:** the string is fixed at the front: $w\Sigma^*$.

:::machine{#fig-starts spec="toc-02-starts-with" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 2$ states. A path, one accepting loop, one dead state.

::::example{#ex-starts level="easy" title="Does not start with ab" depth="quick"}
How many states for strings over $\{a, b\}$ that do **not** start with `ab`?

:::step{why="In a complete DFA, swapping accepting and other states gives exactly the opposite language."}
Build “starts with ab” (4 states) and swap. The dead state now accepts.
:::

:::answer
Still **4 states**.
:::
::::

:::trick{#trick-add-parts title="Fixed start: add the parts" depth="quick"}
“Starts with $u$, then the rest must…”: take $\lvert u\rvert$ states, add the states for the rest, and one dead state if the rest has none.

- **Works when:** the rest never needs the start of $u$ again.
- **Fails when:** the rest leads back into $u$. $b(ab)^*$ adds up to $1 + 3 = 4$, but it needs only 3: after `ba` you are where you began.
- **Example:** starts with `ab` and has even length: $2 + 2 + 1 = 5$.
:::

::::example{#ex-starts-one view="row" level="easy" title="Starts with a single symbol" adds="even a pattern of one symbol needs its own start state" depth="quick"}
Fewest states for strings over $\{a, b\}$ that start with a?

:::step{why="ε is rejected, and a good first symbol can still come."}
The start cannot be the accepting loop, and it cannot be the dead state either.
:::

:::answer
**3 states**: start, accepting loop, dead. The rule gives $1 + 2$.
:::

:::machine{#fig-starts-a spec="toc-02-ex-starts-a" depth="quick"}
:::
::::

::::example{#ex-starts-two view="row" level="medium" title="Two allowed starts" adds="different good starts share one accepting loop" depth="quick"}
Strings that start with `ab` **or** `ba`.

:::step{why="After a the machine needs b, after b it needs a. Different needs, different states."}
Keep start, `a` and `b` apart.
:::

:::step{why="After a good start nothing matters any more, whichever it was."}
Add one accepting loop and one dead state.
:::

:::answer
**5 states**, not $4 + 4$.
:::

:::machine{#fig-starts-two spec="toc-02-ex-starts-two" depth="quick"}
:::
::::

::::example{#ex-starts-ends view="row" level="gate" title="Starts with ab and ends with ba" adds="the front and the back may overlap" depth="quick"}
Fewest states for strings that start with `ab` and end with `ba`?

:::step{why="Nothing says that the front and the back must use different symbols."}
`aba` starts with `ab` and ends with `ba`. The b is used **twice**.
:::

:::step{why="After ab only the useful end matters: “…b”, “…ba” or “…aa”."}
Three states after the front, two before it (ε and `a`), and one dead.
:::

:::answer
**6 states**. Asking for `abba` as the shortest string would reject `aba` by mistake.
:::

:::machine{#fig-starts-ends spec="toc-02-ex-starts-ends" depth="quick"}
:::
::::

:::practice{id="nx-toc-02-02-q01" view="row" title="Starts with 0110" depth="quick"}
:::

## Ends with a given string

**Picture it:** the door lock above. It does not know which key will be your last, so after **every** key it must be ready to open.

**Spot it:** $\Sigma^* w$, or “the last two symbols are…”.

The machine cannot know which symbol is the last. So it must always be ready: keep the longest end
of the string that is also a start of $w$.

For the code 1212, after `121` and a wrong 1: is everything lost? No. The new 1 can itself be the first key of the code. Keep it.

:::machine{#fig-ends spec="toc-02-ends-with" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 1$ states and **no dead state**. A bad start can always be repaired.

::::example{#ex-ends level="medium" title="Falling back from the full match" depth="quick"}
For strings that end with `0101`, where do the arrows out of state `0101` go?

:::step{why="The next state is the longest end of the new string that starts 0101."}
Read 0: `01010` ends in `010`. Go to state **010**, not to ε.
:::

:::step{why="When no end fits, nothing read so far can help."}
Read 1: no end of `01011` starts `0101`. Go to **ε**.
:::

:::answer
On 0 to `010`, on 1 to ε. The machine has $4 + 1 = 5$ states.
:::
::::

:::trap{#trap-fallback title="Do not fall back to ε by habit" depth="quick"}
After a mismatch, part of what you read may still be useful. This single arrow is what separates the
right figure from the wrong ones in the options.
:::
:::trick{#trick-land-on title="Where can an arrow land?" depth="quick"}
An arrow on 1 can land only on a state whose name **ends in 1**, or on ε. Take the longest such name that fits. Cross out every figure that breaks this.

- **Works when:** a state's name is the longest useful end of the string.
- **Fails when:** the full match loops, as in “contains”. That state keeps everything.
- **Example:** for `011` the names are ε, `0`, `01`, `011`. So every arrow on 0 lands on `0`.
:::

:::trick{#trick-several-endings title="Several endings: count their starts" depth="quick"}
“Ends with this **or** that”: write every different start of all the endings, ε included. Each is a state.

- **Works when:** there are two endings of 2 or more symbols, and they finish with **different** symbols.
- **Fails when:** they finish with the same symbol. Then the number is only an upper limit: `01` or `11` lists 5 names, but 3 states are enough.
- **Example:** `00` or `11`: ε, `0`, `1`, `00`, `11`. That is 5.
:::

::::example{#ex-ends-overlap view="row" level="easy" title="A pattern that overlaps itself" adds="the full match can stay a full match" depth="quick"}
For strings that end with `aa`, where does the last state go on another a?

:::step{why="The state depends on how the string ends now, not on how it ended before."}
`aaa` still ends with `aa`.
:::

:::answer
Back to **itself**. The machine has 3 states, and any longer run of a's stays in the last one.
:::

:::machine{#fig-ends-overlap spec="toc-02-ex-ends-aa" depth="quick"}
:::
::::

::::example{#ex-ends-mixed view="row" level="medium" title="Endings of different length" adds="a short ending and a long one in the same machine" depth="quick"}
Strings over $\{0, 1\}$ that end with `1` or with `00`.

:::step{why="Each different start of an ending, ε included, is something the machine may have to remember."}
ε, `1`, `0`, `00`.
:::

:::step{why="Every string that ends in 1 is accepted at once. A single 0 has to wait."}
Only strings that end in exactly one 0, and ε, are rejected.
:::

:::answer
**4 states**, two of them accepting.
:::

:::machine{#fig-ends-mixed spec="toc-02-ex-ends-mixed" depth="quick"}
:::
::::

::::example{#ex-ends-exact view="row" level="gate" title="Exactly two 0s at the end" adds="“exactly” must notice one symbol too many" depth="quick"}
Fewest states for binary strings that end in **exactly** two 0s, such as `100` and `00` but not `1000`?

:::step{why="“Ends with 00” would accept 1000 as well."}
Count the 0s at the end: 0, 1, 2, and “3 or more”.
:::

:::step{why="A state is dead only when no ending can save the string."}
“3 or more” is not dead: a 1 starts the count again.
:::

:::answer
**4 states**, one more than “ends with 00”.
:::

:::machine{#fig-ends-exact spec="toc-02-ex-ends-exact" depth="quick"}
:::
::::

:::pyq{id="cse-2021-1-cs-38" view="row" title="Pick the DFA for “ends with 011”" tests="ex-ends,trap-fallback" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-53" view="row" title="States for (0+1)*(10)" tests="fig-ends" depth="quick"}
:::
:::pyq{id="cse-1998-a-40" view="row" title="Last two symbols the same" tests="fig-ends" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q02" view="row" title="Ends with 0100" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q21" view="row" title="Ends with 01 or 10" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q03" view="row" title="Where does the arrow fall back to?" depth="quick"}
:::

## The first and the last symbol together

**Picture it:** a round trip. “Did you come back to the town where you started?” To answer at the end, you must have kept the first town in
mind all the way.

**Spot it:** “starts and ends with the same symbol”, “starts with a and ends with b”.

The first symbol is needed at the very end, so it must never be forgotten. Split into one branch per
first symbol. Inside a branch, follow only the latest symbol.

:::machine{#fig-first-last spec="toc-02-first-last" depth="quick"}
:::

**Rule:** $1 + 2\lvert\Sigma\rvert$ states when every first symbol is allowed.

::::example{#ex-first-last level="medium" title="Only one first symbol allowed" depth="quick"}
Strings over $\{a, b\}$ that start with a and end with a.

:::step{why="A first b can never be repaired, so that whole branch becomes one dead state."}
States: start, “a…a”, “a…b”, dead.
:::

:::answer
**4 states**. The string `a` alone is accepted: its first symbol is also its last.
:::
::::

:::machine{#try-ab spec="toc-02-try-a-to-b" depth="quick"}
:::
:::trick{#trick-01-10 title="As many 01 as 10" depth="quick"}
Each `01` or `10` is a switch, and the switches take turns. So “as many `01` as `10`” means the string starts and ends with the **same symbol**, or is empty.

- **Works when:** there are two symbols and the pairs are the two switches.
- **Fails when:** the pairs are `00` and `11`, or there is a third symbol. In `0120` there is one `01` and no `10`.
- **Example:** `0110` has one of each. The DFA has 5 states.
:::

::::example{#ex-differ view="row" level="easy" title="First and last symbol differ" adds="one symbol is its own first and last, so it is rejected here" depth="quick"}
Fewest states for strings over $\{a, b\}$ whose first and last symbols are different?

:::step{why="Same branches as for “the same symbol”. Only the rings move."}
Accept “a…b” and “b…a”.
:::

:::step{why="ε has no first symbol, and in a string of one symbol the first is also the last."}
None is accepted, so ε joins no other state: from ε, `ab` is accepted and `b` is not.
:::

:::answer
**5 states**, as before.
:::

:::machine{#fig-differ spec="toc-02-ex-differ" depth="quick"}
:::
::::

::::example{#ex-first-or-last view="row" level="medium" title="Starts with a or ends with a" adds="with “or”, one good symbol at the front ends the work" depth="quick"}
“And” needed 4 states with a dead one. What changes with “**or**”?

:::step{why="A first a already makes the sentence true."}
That branch becomes one accepting loop.
:::

:::step{why="After a first b, only the end can help."}
Two states follow the latest symbol: “b…b” and “b…a”.
:::

:::answer
**4 states** again, but the dead state is gone: every string can still be saved by a last a.
:::

:::machine{#fig-first-or-last spec="toc-02-ex-first-or-last" depth="quick"}
:::
::::

::::example{#ex-comes-back view="row" level="gate" title="The first symbol comes back" adds="“appears again” is not “comes last”, so the branches can join" depth="quick"}
Strings over $\{a, b\}$ in which the first symbol occurs **at least once more**.

:::step{why="A string that began with a waits for an a, and one that began with b waits for a b."}
Two branches: wait for a, wait for b.
:::

:::step{why="Once it has come back, nothing can go wrong."}
Both branches end in the same accepting loop.
:::

:::answer
**4 states**. “First and last the same” needs 5, because there the branches can never join.
:::

:::machine{#fig-comes-back spec="toc-02-ex-comes-back" depth="quick"}
:::
::::

:::practice{id="nx-toc-02-02-q04" view="row" title="Same first and last, three letters" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q20" view="row" title="As many 01 as 10" depth="quick"}
:::

## Contains a substring

**Picture it:** a smoke alarm. It waits for one pattern. Once it has seen it, the alarm stays on, whatever comes after.

**Spot it:** $\Sigma^* w \Sigma^*$, “has … as a substring”.

Use the same path as “ends with”, with one change: once $w$ is found, it stays found.

:::machine{#fig-contains spec="toc-02-contains" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 1$ states. The last state accepts and loops.

::::example{#ex-contains level="gate" title="01 at least twice" depth="quick"}
Strings over $\{0, 1\}$ in which `01` occurs at least twice.

:::step{why="Finding the first copy starts the search for the second, so the path simply continues."}
Remember: nothing, `0`, one copy, one copy and then a `0`, two copies.
:::

:::answer
**5 states**. The last one accepts and loops.
:::
::::

:::trick{#trick-copies title="Several copies: walk the path again" depth="quick"}
“At least $t$ copies of $w$” takes $t \cdot \lvert w\rvert + 1$ states: the end of one copy is the start of the next search.

- **Works when:** it says **at least**. Copies may overlap.
- **Fails when:** it says **exactly** $t$ or at most $t$. Then the next copy must be caught by a dead state: $(t + 1)\lvert w\rvert + 1$.
- **Example:** `01` at least 3 times: 7 states. Exactly once: 5, not 3.
:::

::::example{#ex-contains-order view="row" level="easy" title="What is left without 10?" adds="the strings without the pattern can have a simple shape" depth="quick"}
Describe the binary strings that do **not** contain `10`.

:::step{why="Once a 1 has been read, a 0 anywhere later makes a 10 somewhere."}
All 0s must come before all 1s.
:::

:::answer
$0^*1^*$. So “contains `10`” and “not of the form $0^*1^*$” are the same question: **3 states**.
:::

:::machine{#fig-contains-10 spec="toc-02-ex-contains-10" depth="quick"}
:::
::::

::::example{#ex-both-found view="row" level="medium" title="Find an a and a b, in any order" adds="when the order is free, remember the set found so far" depth="quick"}
Strings over $\{a, b\}$ with at least one a and at least one b.

:::step{why="It is not one pattern. Either symbol may come first."}
The memory is a set: $\varnothing$, $\{a\}$, $\{b\}$ or $\{a, b\}$.
:::

:::answer
**4 states**. To find $n$ different symbols in any order you need $2^n$.
:::

:::machine{#fig-both-found spec="toc-02-ex-both-found" depth="quick"}
:::
::::

::::example{#ex-two-patterns view="row" level="medium" title="Contains 00 or 11" adds="two patterns searched at the same time" depth="quick"}
Binary strings that contain `00` or `11`.

:::step{why="Both searches need only the latest symbol."}
Before a pair is found: nothing, `0`, `1`.
:::

:::step{why="Either pair settles it."}
One accepting loop for both.
:::

:::answer
**4 states**. The rejected strings are the alternating ones, such as `0101`.
:::

:::machine{#fig-two-patterns spec="toc-02-ex-two-patterns" depth="quick"}
:::
::::

::::example{#ex-wanted-forbidden view="row" level="gate" title="Contains aa, never bb" adds="a wanted pattern and a forbidden one share the latest symbol" depth="quick"}
Fewest states for strings over $\{a, b\}$ that contain `aa` but never contain `bb`?

:::step{why="Two machines with 3 states each suggest up to 9 pairs."}
Before `aa`: ε, `a`, `b`. A single symbol serves both searches.
:::

:::step{why="Even after success, bb would still spoil the string."}
After `aa`: “found, ends in a” and “found, ends in b”. Then one dead state.
:::

:::answer
$3 + 2 + 1 = 6$ states, not 9.
:::

:::machine{#fig-wanted-forbidden spec="toc-02-ex-wanted-forbidden" depth="quick"}
:::
::::

:::pyq{id="cse-2001-b-53-a" view="row" title="Draw it: contains baab" tests="fig-contains" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-18" view="row" title="The complement of “contains 0011”" tests="fig-contains,ex-starts" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q05" view="row" title="Contains 0101" depth="quick"}
:::

## Never contains a substring

**Picture it:** a game with one forbidden move. All is well until somebody makes it. Then the game is over for good.

**Spot it:** “does not contain”, “no three consecutive”, “at most two in a row”.

Build “contains”, then swap. The full match becomes the dead state, and everything before it accepts.

:::machine{#fig-avoids spec="toc-02-avoids" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 1$ states, **with the dead state counted**.

::::example{#ex-avoids level="gate" title="Every a is followed at once by a b" depth="quick"}
Is this the same as “never contains aa”?

:::step{why="A forbidden pattern says nothing about how the string ends."}
`ba` never contains `aa`, but its last `a` has no `b` after it. So the languages differ.
:::

:::step{why="While a b is owed, the machine may not stop."}
States: fine (accepts), waiting for b (rejects), dead.
:::

:::answer
**3 states**, but only one accepts. “Never contains aa” has 3 states with two accepting.
:::
::::

:::trap{#trap-dead title="Count the dead state" depth="quick"}
A minimal DFA is a complete DFA. “At most two consecutive 1s” is `0`, `1`, `2` in a row **and** the
dead state: 4, not 3.
:::

:::machine{#try-00 spec="toc-02-try-no-00" depth="quick"}
:::
:::trick{#trick-runs title="Runs: k + 2" depth="quick"}
“At most $k$ in a row” takes $k + 2$ states: runs of 0 to $k$, and dead. If **every** symbol is limited, take $\lvert\Sigma\rvert \cdot k + 2$.

- **Works when:** the limit is an upper limit on a run.
- **Fails when:** runs must have **exactly** a length. “Every run of a's has length 2” also needs 4 states, but the state after one a must reject.
- **Example:** neither `000` nor `111`: $2 \cdot 2 + 2 = 6$.
:::

::::example{#ex-avoids-loop view="row" level="easy" title="Never contains aab" adds="a state in the middle of the path can loop on itself" depth="quick"}
In the machine for “never contains `aab`”, where does state `aa` go on a?

:::step{why="A state’s name is the longest end that starts aab."}
`aaa` ends in `aa`. The match is neither longer nor lost.
:::

:::answer
It **stays** in `aa`. So $a^{1000}$ is accepted, and the machine has $3 + 1 = 4$ states.
:::

:::machine{#fig-avoids-aab spec="toc-02-ex-avoids-aab" depth="quick"}
:::
::::

::::example{#ex-even-blocks view="row" level="medium" title="Every block of a’s is even" adds="a block is judged when it closes, and the end closes it too" depth="quick"}
Strings over $\{a, b\}$ in which every unbroken block of a's has even length.

:::step{why="Inside a block, more a’s may still come."}
Remember even or odd for the open block.
:::

:::step{why="A b closes the block. An odd block is then a mistake for good."}
From “odd”, a b leads to a **dead state**.
:::

:::answer
**3 states**, and only “even” accepts, because the end of the string closes the last block.
:::

:::machine{#fig-even-blocks spec="toc-02-ex-even-blocks" depth="quick"}
:::
::::

::::example{#ex-gap view="row" level="gate" title="At least two 0s between any two 1s" adds="one sentence can forbid several patterns at once" depth="quick"}
Fewest states for binary strings in which any two 1s have at least two 0s between them?

:::step{why="Two 1s are too close when they have no 0 or only one 0 between them."}
Forbidden: `11` and `101`.
:::

:::step{why="Only the distance from the last 1 matters."}
States: free, just read 1, one 0 since, and dead.
:::

:::answer
**4 states**, three of them accepting. With “at least $k$ 0s” it is $k + 2$.
:::

:::machine{#fig-gap spec="toc-02-ex-gap" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-53" view="row" title="No three consecutive 1s" tests="fig-avoids,trap-dead" depth="quick"}
:::
:::pyq{id="cse-2012-cs-46" view="row" title="Fill in the missing arrows" tests="fig-avoids,trap-fallback" depth="quick"}
:::
:::pyq{id="cse-2000-b-7-a" view="row" title="Draw it: neither 00 nor 11" tests="fig-avoids" depth="quick"}
:::
:::pyq{id="cse-1993-ii-c-27" view="row" title="Draw it: no three b’s in a row" tests="fig-avoids" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q06" view="row" title="At most three a’s in a row" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q07" view="row" title="No three equal symbols in a row" depth="quick"}
:::

## The k-th symbol from the start

**Picture it:** “the third house on this street must be red”. You count houses, look at one, and after that the colours do not matter.

**Spot it:** $\{w_1\, a\, w_2 : \lvert w_1\rvert = 2, \ldots\}$, “the third symbol is a”.

Count to the spot, decide once, then count what must still follow.

:::machine{#fig-from-start spec="toc-02-from-start" depth="quick"}
:::

**Rule:** with at least $r$ symbols after it, $k + r + 2$ states: $k$ to reach the spot, $r + 1$ after
it, and 1 dead.

::::example{#ex-kth level="medium" title="A place and an ending" depth="quick"}
Strings over $\{a, b\}$ whose 2nd symbol is a and whose last symbol is b.

:::step{why="After the spot, only the latest symbol is still in question."}
States: 0 read, 1 read, then “ends in a”, “ends in b”, and dead.
:::

:::answer
**5 states**.
:::
::::

:::note{#note-from-end title="From the end is a different story" depth="quick"}
“The $k$-th symbol **from the end**” needs $2^k$ states, because the machine never knows when the end
is coming. That belongs with [the subset construction](lesson:subset-construction).
:::
:::trick{#trick-free-test title="Length first, then add one" depth="quick"}
Count the states for the length alone. A test at a fixed place adds **one dead state**, and only if there was none. Two or three tests still add just one.

- **Works when:** the places are counted from the start and lie inside the length.
- **Fails when:** the place is counted from the **end**. “3rd from the end is a” needs 8 states, not $4 + 1$.
- **Example:** length at least 6: 7 states. With “3rd symbol is a”: 8.
:::

::::example{#ex-two-places view="row" level="easy" title="Two places tested" adds="two tests share one dead state" depth="quick"}
Strings over $\{a, b\}$ whose 1st symbol is a and whose 3rd symbol is b.

:::step{why="The 2nd symbol is free, but it still has to be counted."}
Places 0, 1 and 2 are one state each.
:::

:::step{why="It does not matter which test failed."}
One accepting loop and **one** dead state.
:::

:::answer
$3 + 1 + 1 = 5$ states, the same as with one test at the 3rd place.
:::

:::machine{#fig-two-places spec="toc-02-ex-two-places" depth="quick"}
:::
::::

::::example{#ex-equal-places view="row" level="medium" title="1st and 2nd symbol equal" adds="a place compared with another place, not with a fixed symbol" depth="quick"}
Strings over $\{a, b\}$ of length 2 or more whose first two symbols are equal.

:::step{why="The test at place 2 depends on what stood at place 1."}
After one symbol, keep `a` and `b` apart.
:::

:::answer
**5 states**: ε, `a`, `b`, equal, different. With $k$ letters it is $k + 3$.
:::

:::machine{#fig-equal-places spec="toc-02-ex-equal-places" depth="quick"}
:::
::::

::::example{#ex-if-any view="row" level="gate" title="The 3rd symbol, if there is one, is a" adds="“if there is one” accepts the short strings" depth="quick"}
Fewest states when strings of length below 3 are accepted too?

:::step{why="The arrows are those of “the 3rd symbol is a”."}
Only the rings change: 0, 1 and 2 accept as well.
:::

:::step{why="Two accepting states merge only if every ending treats them alike."}
The four accepting states stay apart. One b is fatal for 2 but not for 1, `bb` is fatal for 1 but not for 0, and ✓ never falls.
:::

:::answer
**5 states**, four of them accepting.
:::

:::machine{#fig-if-any spec="toc-02-ex-if-there-is-one" depth="quick"}
:::
::::

:::pyq{id="cse-2017-2-cs-25" view="row" title="|w₁| = 2 and |w₂| ≥ 3" tests="fig-from-start,ex-kth" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q08" view="row" title="|w₁| = 3 and |w₂| ≥ 4" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q23" view="row" title="Every odd place holds a 1" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q09" view="row" title="Length exactly 6, 3rd symbol a" depth="quick"}
:::

## Conditions on length

**Picture it:** a clock counts hours and forgets the days. That is why twelve marks are enough for ever. A remainder is such a clock.

**Spot it:** “length exactly $n$”, $(0+1)(0+1)\ldots$, “length divisible by $n$”.

Every symbol does the same job: add one.

:::machine{#fig-length spec="toc-02-length" depth="quick"}
:::

A condition with **no upper limit** needs no dead state. A **divisible by $n$** condition bends the
path into a ring, and the same ring counts a single symbol:

:::machine{#fig-count-mod spec="toc-02-count-mod" depth="quick"}
:::

**Rule:** exactly $n$ or at most $n$: $n + 2$. At least $n$: $n + 1$. Divisible by $n$: $n$.

::::example{#ex-length level="medium" title="Even length, but not empty" depth="quick"}
Fewest states for strings whose length is even and at least 2.

:::step{why="Length 0 and length 2 are both even, but only one is accepted, so they cannot share a state."}
Keep a separate start, then a ring of 2.
:::

:::answer
**3 states**: 0, odd, even. In the same way “a positive multiple of $n$” needs $n + 1$.
:::
::::

:::trick{#trick-factors title="Count the factors without a star" depth="quick"}
In $(0+1)^*(0+1)(0+1)^*$ only the factors without a star force a symbol. With $m$ of them, the language is “length at least $m$”; with no star anywhere, “exactly $m$”.

- **Works when:** every factor is the **whole** alphabet.
- **Fails when:** one factor is a single symbol. $(0+1)^*1(0+1)$ needs 4 states, not 3.
- **Example:** $(0+1)(0+1)^*(0+1)$: at least 2, so 3 states.
:::

:::trick{#trick-longest title="Finite language: longest string + 2" depth="quick"}
A finite language whose longest string has $n$ symbols needs **at least** $n + 2$ states. Cross out every smaller option.

- **Works when:** the language is finite: every loop is dead.
- **Fails when:** you take it as the exact count. $\{ab, bba\}$ has longest length 3, but needs 6 states, not 5.
- **Example:** strings of length exactly 4: at least 6, and here exactly 6.
:::

::::example{#ex-at-most view="row" level="easy" title="Length at most 2" adds="an upper limit accepts from ε on and still needs a dead state" depth="quick"}
Fewest states for strings over $\{a, b\}$ of length at most 2?

:::step{why="0, 1 and 2 all accept, but they can take a different number of further symbols."}
Three accepting states.
:::

:::answer
With the dead state: $2 + 2 = 4$ states.
:::

:::machine{#fig-at-most spec="toc-02-ex-at-most-2" depth="quick"}
:::
::::

::::example{#ex-length-rem view="row" level="medium" title="Length 1, 4, 7, …" adds="another remainder moves the ring of acceptance, not the arrows" depth="quick"}
Fewest states for strings whose length leaves remainder 1 on division by 3?

:::step{why="The memory is the same: the length mod 3."}
Keep the ring of 3 and accept at 1.
:::

:::answer
**3 states**. ε is now rejected, yet no extra state is needed, unlike in “a positive multiple of 3”.
:::

:::machine{#fig-length-rem spec="toc-02-ex-length-rem" depth="quick"}
:::
::::

::::example{#ex-one-or-three view="row" level="gate" title="Length exactly 1 or exactly 3" adds="the shorter length lies on the path of the longer one" depth="quick"}
“Exactly 1” needs 3 states and “exactly 3” needs 5. What about both together?

:::step{why="Every string walks the same path 0, 1, 2, 3."}
Put a second double ring on that path at 1.
:::

:::answer
**5 states**. Neither $3 + 5$ nor $3 \cdot 5$: only the longest length counts.
:::

:::machine{#fig-one-or-three spec="toc-02-ex-one-or-three" depth="quick"}
:::
::::

::::example{#ex-length-merge view="row" level="gate" title="Remainder 1 or 3 on division by 4" adds="two remainders together can be a simpler rule" depth="quick"}
Fewest states for strings whose length leaves remainder 1 **or** 3 on division by 4?

:::step{why="The number of states is the length of the shortest repeat in the row of verdicts."}
The row is no, yes, no, yes. It already repeats after **two**.
:::

:::answer
**2 states**: it is just “odd length”.
:::
::::

:::pyq{id="cse-2016-2-cs-16" view="row" title="States for (0+1)*(0+1)(0+1)*" tests="fig-length" depth="quick"}
:::
:::pyq{id="cse-2002-a-38" view="row" title="Length divisible by 3" tests="fig-count-mod" depth="quick"}
:::
:::pyq{id="cse-1999-a-4" view="row" title="(0+1) written n times" tests="fig-length" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q10" view="row" title="Length from 2 to 4" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q11" view="row" title="States for (0+1)(0+1)(0+1)*" depth="quick"}
:::

## Two counts at once

**Picture it:** the hour hand and the minute hand. Each turns in its own circle, and the time is the **pair**. With $m$ positions here and $n$ there,
there are $m \cdot n$ pairs.

**Spot it:** “number of a's divisible by $m$ **and** number of b's divisible by $n$”.

:::machine{#fig-grid spec="toc-02-two-counts" depth="quick"}
:::

Switch between *And*, *Or* and *But not*. The arrows never move. Only the double rings do.

When both conditions are about the **same** symbol, one ring is enough:

:::machine{#fig-one-count spec="toc-02-one-count" depth="quick"}
:::

**Rule:** two symbols: $m \cdot n$ for these questions. One symbol: $\operatorname{lcm}(m, n)$ for
“and”, and at most that for the others.

::::example{#ex-grid level="gate" title="When the grid is too big" depth="quick"}
Strings over $\{a, b\}$ where the numbers of a's and b's are both even or both odd.

:::step{why="Two remainders mod 2 suggest 4 states. That is only an upper limit."}
Both even or both odd means the **total** is even.
:::

:::answer
It is “even length”: **2 states**, not 4.
:::
::::

:::trap{#trap-product title="m · n is an upper limit" depth="quick"}
Before you mark $m \cdot n$, ask whether two cells always give the same answer from here on. If they
do, they are one state.
:::
:::trick{#trick-one-number title="Two counts: can one number decide?" depth="quick"}
Try to answer the question from a **single** number: the total, the difference, or a sum like $a + 2b$. If you can, one ring is enough. If not, multiply.

- **Works when:** the question joins the two counts in one remainder.
- **Fails when:** each count has its own condition. “a's by 6 and b's by 8” needs $6 \cdot 8 = 48$, not the lcm 24.
- **Example:** “(a's − b's) divisible by 3”: 3 states, not 9.
:::

:::trick{#trick-verdict-row title="One count: write the row of verdicts" depth="quick"}
Write yes or no for 0, 1, 2, … and stop when the row repeats. The shortest repeat is the number of states.

- **Works when:** all conditions are remainders of the **same** count.
- **Fails when:** there is a limit too, such as “positive”. Then the start of the row does not repeat, and you need extra states.
- **Example:** divisible by 2 but not by 3: no no yes no yes no. 6 states.
:::

::::example{#ex-even-or view="row" level="easy" title="Even a’s or even b’s" adds="“or” on the grid leaves a single rejecting state" depth="quick"}
How many states accept in the grid for “even number of a's **or** even number of b's”?

:::step{why="“Or” keeps the arrows of “and”. A cell rejects only if both conditions fail."}
Only the cell (odd, odd) breaks both conditions.
:::

:::answer
**3 of the 4** states accept. It is exactly the complement of “odd and odd”.
:::

:::machine{#fig-even-or spec="toc-02-ex-even-or-even" depth="quick"}
:::
::::

::::example{#ex-free-letter view="row" level="medium" title="A third letter nobody counts" adds="a symbol the question ignores loops on every state" depth="quick"}
Strings over $\{a, b, c\}$ with an even number of a's and an even number of b's.

:::step{why="Reading c changes neither count."}
Give c a loop on each of the 4 states.
:::

:::answer
Still **4 states**. The alphabet grows, the memory does not.
:::

:::machine{#fig-free-letter spec="toc-02-ex-free-letter" depth="quick"}
:::
::::

::::example{#ex-weights view="row" level="gate" title="a + 2b divisible by 4" adds="two counts with weights, on one ring" depth="quick"}
Fewest states when (number of a's) + 2 · (number of b's) is divisible by 4?

:::step{why="A grid would keep a’s mod 4 and b’s mod 2: 8 cells."}
The question needs only the **sum** mod 4.
:::

:::step{why="Reading a adds 1 to the sum, and reading b adds 2."}
a moves one step, b moves two.
:::

:::answer
**4 states**, not 8.
:::

:::machine{#fig-weights spec="toc-02-ex-weights" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-51" view="row" title="Divisible by 2 but not by 3" tests="fig-one-count" depth="quick"}
:::
:::pyq{id="cse-2007-cs-29" view="row" title="0s by 3 and 1s by 5" tests="fig-grid" depth="quick"}
:::
:::pyq{id="cse-2001-a-30" view="row" title="a’s by 6 and b’s by 8" tests="fig-grid" depth="quick"}
:::
:::pyq{id="cse-2001-b-53-b" view="row" title="Draw it: odd a’s and odd b’s" tests="fig-grid" depth="quick"}
:::
:::pyq{id="cse-1997-b-65" view="row" title="Draw it: a’s by 2 and b’s by 3" tests="fig-grid" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q12" view="row" title="a’s by 4 but b’s not by 3" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q13" view="row" title="Divisible by 4 but not by 6" depth="quick"}
:::

## Counts with a limit

**Picture it:** a lift for at most four people. It must tell 0, 1, 2, 3 and 4 apart. Five and fifty are the same to it: too many.

**Spot it:** “exactly one a and at least two b's”, “at most…”, “no more than…”.

A limit does not wrap round. Each count walks along a path, and passing an upper limit is final.

:::machine{#fig-limits spec="toc-02-limits" depth="quick"}
:::

**Rule:** for one symbol, at least $n$ takes $n + 1$ states; exactly $n$ or at most $n$ takes $n + 2$.

::::example{#ex-limits level="gate" title="A limit and a remainder" depth="quick"}
Strings over $\{a, b\}$ with exactly two a's and a number of b's divisible by 3.

:::step{why="The two counts do not affect each other, so every pair of live values can occur."}
a's: 0, 1, 2. b's: 0, 1, 2. That is $3 \cdot 3 = 9$ live pairs.
:::

:::step{why="A third a is final, whatever the b's are."}
All of those share **one** dead state.
:::

:::answer
$9 + 1 = 10$ states.
:::
::::

:::trick{#trick-live-parts title="Multiply the live parts, add one" depth="quick"}
Two limits joined by “and”: multiply the states that are **not dead**, then add one shared dead state if there is an upper limit.

- **Works when:** the limits are on different symbols and joined by “and”.
- **Fails when:** they are joined by “or”. One broken limit is then not fatal, so the dead states stay in the product: “2 a's or 1 b” needs $4 \cdot 3 = 12$.
- **Example:** exactly 2 a's **and** exactly 1 b: $3 \cdot 2 + 1 = 7$, not 12.
:::

::::example{#ex-one-limit view="row" level="easy" title="At most one a" adds="a limit on one symbol leaves the other one free" depth="quick"}
Fewest states for strings over $\{a, b\}$ with at most one a?

:::step{why="b may come any number of times, so it loops everywhere."}
Count a's: 0, 1, and too many.
:::

:::answer
$1 + 2 = 3$ states: $b^*$ and $b^*ab^*$.
:::

:::machine{#fig-one-limit spec="toc-02-ex-at-most-one-a" depth="quick"}
:::
::::

::::example{#ex-between view="row" level="medium" title="Between two and three a’s" adds="a lower and an upper limit on the same symbol" depth="quick"}
Fewest states for strings with at least two and at most three a's?

:::step{why="Both limits are about one count, so they lie on one path."}
0, 1, 2, 3, and too many.
:::

:::answer
$3 + 2 = 5$ states. The **upper** limit sets the size. The lower one only moves the double rings.
:::

:::machine{#fig-between spec="toc-02-ex-two-or-three" depth="quick"}
:::
::::

::::example{#ex-one-each view="row" level="medium" title="Exactly one a and exactly one b" adds="when every symbol has an upper limit, the language is finite" depth="quick"}
Fewest states for this language over $\{a, b\}$?

:::step{why="Only two strings fit: ab and ba."}
Live pairs: $2 \cdot 2 = 4$.
:::

:::step{why="Any further symbol breaks a limit."}
One shared dead state.
:::

:::answer
**5 states**. Check with the longest string: $2 + 2 = 4$ is the floor, so 5 is allowed.
:::

:::machine{#fig-one-each spec="toc-02-ex-one-each" depth="quick"}
:::
::::

::::example{#ex-limits-or view="row" level="gate" title="At most one a or at most one b" adds="with “or”, a broken limit must still be remembered" depth="quick"}
Fewest states for strings over $\{a, b\}$ with at most one a **or** at most one b?

:::step{why="Too many a’s is not the end: there may be few b’s."}
Each count keeps all three values 0, 1 and 2+.
:::

:::step{why="Any two of the pairs are told apart by some ending, so none merge."}
Nine pairs, and only (2+, 2+) rejects for good.
:::

:::answer
$3 \cdot 3 = 9$ states. With “and” it would be $2 \cdot 2 + 1 = 5$.
:::

:::machine{#fig-limits-or spec="toc-02-ex-limits-or" depth="quick"}
:::
::::

:::practice{id="nx-toc-02-02-q18" view="row" title="Exactly two a’s, at least two b’s" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q19" view="row" title="At most one a, at most two b’s" depth="quick"}
:::

## A binary number modulo n

**Picture it:** somebody reads a long binary number to you, bit by bit, and wants to know if it is divisible by 3. You cannot keep the number.
You can keep its remainder.

**Spot it:** “interpreted as a binary number”, “decimal value of $s$”.

A new bit on the right doubles the number and adds the bit. So the remainder $r$ becomes
$(2r + b) \bmod n$.

**By hand for `110` and $n = 3$:** start with 0. Bit 1: $2 \cdot 0 + 1 = 1$. Bit 1: $2 \cdot 1 + 1 = 3$, remainder 0. Bit 0: $0$. Remainder 0, and
`110` is six.

:::machine{#fig-divisible spec="toc-02-divisible" depth="quick"}
:::

**Rule:** $n$ states when $n$ is odd. When $n = 2^k \cdot m$ with $m$ odd, some remainders merge and
“divisible by $n$” needs only $m + k$.

::::example{#ex-binary level="gate" title="Divisible by 4" depth="quick"}
Fewest states for binary numbers divisible by 4, with $\varepsilon$ counted as 0.

:::step{why="Two remainders with the same moves and the same verdict are one state."}
From 1: to 2 and 3. From 3: 6 and 7, which are 2 and 3. The same moves, and neither accepts.
:::

:::answer
Remainders 1 and 3 merge: **3 states**. The rule gives $1 + 2 = 3$.
:::
::::

:::machine{#try-rem spec="toc-02-try-rem" depth="quick"}
:::
:::trick{#trick-count-table title="Fill the table by counting" depth="quick"}
Write $0, 1, 2, \ldots, n-1$ again and again, **two in each row**. Row $r$ is then exactly where remainder $r$ goes on 0 and on 1.

- **Works when:** the number is read from its first digit. In base $b$ write $b$ numbers in each row.
- **Fails when:** you read the row count as the answer. Two rows that are the same, with the same verdict, are one state.
- **Example:** $n = 3$: rows 0 1, 2 0, 1 2.
:::

::::example{#ex-even-number view="row" level="easy" title="Even binary numbers" adds="for a power of 2 only the last bits matter" depth="quick"}
Fewest states for even binary numbers, with ε counted as 0?

:::step{why="The last bit is the remainder mod 2."}
Whatever the state, 0 leads to remainder 0 and 1 leads to remainder 1.
:::

:::answer
**2 states**. The machine really says “does not end in 1”.
:::

:::machine{#fig-even-number spec="toc-02-ex-even-number" depth="quick"}
:::
::::

::::example{#ex-rem-two view="row" level="medium" title="Remainder 2 on division by 4" adds="a remainder can be read as an ending" depth="quick"}
Fewest states for binary numbers that leave remainder 2 on division by 4?

:::step{why="The last two bits are the number mod 4."}
Remainder 2 means: ends with `10`.
:::

:::step{why="“Ends with w” needs one state more than the length of w."}
$\lvert 10 \rvert + 1 = 3$. Remainders 1 and 3 share a state.
:::

:::answer
**3 states**, not 4.
:::

:::machine{#fig-rem-two spec="toc-02-ex-rem-2-of-4" depth="quick"}
:::
::::

::::example{#ex-no-zero view="row" level="gate" title="No leading zeros" adds="a rule about writing the number adds states to the ring" depth="quick"}
Fewest states for binary strings that **start with 1** and are divisible by 3?

:::step{why="The ring still needs its 3 remainders."}
After the first 1 the machine is in remainder 1.
:::

:::step{why="ε must be rejected, but remainder 0 accepts."}
So the start is a separate state. A leading 0 needs a dead state.
:::

:::answer
$3 + 2 = 5$ states.
:::

:::machine{#fig-no-zero spec="toc-02-ex-no-leading-zero" depth="quick"}
:::
::::

::::example{#ex-backwards view="row" level="gate" title="Read from the last digit" adds="read in the other direction, multiples of 3 give the same machine" depth="quick"}
The bits of a number arrive **last digit first**. Fewest states for “divisible by 3”?

:::step{why="Mod 3 the place values 1, 2, 4, 8, … are 1, 2, 1, 2, …"}
Reversing a string of even length swaps the weights 1 and 2, which only turns a remainder $r$ into $2r$. For odd length nothing changes.
:::

:::answer
$2r$ is 0 mod 3 exactly when $r$ is. So the same strings are accepted: **3 states**.
:::
::::

:::pyq{id="cse-2006-cs-30" view="row" title="mod 5 and mod 7 together" tests="fig-divisible" depth="quick"}
:::
:::pyq{id="cse-1998-a-57" view="row" title="Draw it: divisible by five" tests="fig-divisible" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q22" view="row" title="Base 3, divisible by 4" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q14" view="row" title="Binary numbers divisible by 6" depth="quick"}
:::

## One-letter alphabets

**Picture it:** you have only 3-rupee and 5-rupee stamps. Which amounts can you put on a letter? 4 and 7 are impossible, and from 8 on everything works.

**Spot it:** $(111 + 11111)^*$, $\{a^{nk}\}$. A string is just a length.

Count in a line and mark the lengths you can make. Once the pattern repeats, bend the line back.

:::machine{#fig-unary spec="toc-02-one-symbol" depth="quick"}
:::

**Rule:** for blocks $p$ and $q$ with no common factor, the largest length you cannot make is
$pq - p - q$, so the DFA has $pq - p - q + 2$ states.

::::example{#ex-unary level="medium" title="Blocks of 2 and 3" depth="quick"}
Fewest states for $(aa + aaa)^*$.

:::step{why="After the last length that fails, every length works, so one looping state is enough."}
$2 \cdot 3 - 2 - 3 = 1$. Only length 1 fails.
:::

:::answer
States 0, 1 and 2, with 2 looping: **3 states**.
:::
::::

:::trick{#trick-common-factor title="Take out the common factor" depth="quick"}
Blocks $dp$ and $dq$: solve for $p$ and $q$ first. If $F$ is their largest impossible length, the DFA has $d \cdot F + d + 1$ states.

- **Works when:** neither block divides the other.
- **Fails when:** one does. Blocks 3 and 6 make only multiples of 3: 3 states.
- **Example:** blocks 4 and 6: $d = 2$, and 2 and 3 give $F = 1$. So $2 + 2 + 1 = 5$.
:::

::::example{#ex-odd-length view="row" level="easy" title="One a, then pairs" adds="a fixed piece before a star shifts the ring" depth="quick"}
Fewest states for $a(aa)^*$?

:::step{why="With one letter, a string is only its length."}
$1, 3, 5, \ldots$: the odd lengths.
:::

:::answer
**2 states**. The single a costs nothing: it only moves the double ring.
:::

:::machine{#fig-odd-length spec="toc-02-ex-odd-length" depth="quick"}
:::
::::

::::example{#ex-two-stars view="row" level="medium" title="(aa)* + (aaa)*" adds="+ outside the stars does not let you mix the blocks" depth="quick"}
Compare with $(aa + aaa)^*$ from above. Fewest states for $(aa)^* + (aaa)^*$?

:::step{why="Here one string uses only 2s or only 3s."}
Lengths divisible by 2 **or** by 3. Length 5 is missing.
:::

:::step{why="Both conditions repeat together after the lcm."}
Verdicts for 0 to 5: yes, no, yes, yes, yes, no. There is no shorter repeat.
:::

:::answer
**6 states**. $(aa + aaa)^*$ needs 3.
:::

:::machine{#fig-two-stars spec="toc-02-ex-two-stars" depth="quick"}
:::
::::

::::example{#ex-tail-ring view="row" level="gate" title="1, then 4, 6, 8, …" adds="a tail that leads into a ring" depth="quick"}
Fewest states for $\{a\} \cup \{a^n : n \text{ even}, n \ge 4\}$?

:::step{why="With one letter, the row of verdicts by length describes the whole language."}
The row is no, yes, no, no, yes, no, yes, no, yes, …
:::

:::step{why="Lengths with the same verdicts from there on share a state."}
From length 3 on it is “no yes” for ever. So the tail is 0, 1, 2 and the ring is 3, 4.
:::

:::answer
$3 + 2 = 5$ states. The last arrow goes back to 3.
:::

:::machine{#fig-tail-ring spec="toc-02-ex-tail-ring" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-34" view="row" title="(111 + 11111)*" tests="fig-unary" depth="quick"}
:::
:::pyq{id="cse-2011-cs-42" view="row" title="aⁿᵏ with k > 0" tests="ex-length,fig-unary" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q15" view="row" title="Blocks of 4 and 6" depth="quick"}
:::

## A running value

**Picture it:** a bank balance. After a hundred payments you do not need the hundred numbers, only the balance now.

**Spot it:** the question defines a product, a sum or a composition of the symbols.

Keep the value so far. **Only values you can actually reach become states**, so follow the start value
until nothing new appears.

:::machine{#fig-running spec="toc-02-running-value" depth="quick"}
:::

**Rule:** one state for each reachable value, if every value can still be moved to the goal in its own
way. With a product mod a prime, or with composed bijections, it always can.

::::example{#ex-running level="gate" title="A difference, not two counts" depth="quick"}
Strings over $\{0, 1\}$ where (number of 0s) − (number of 1s) is divisible by 3.

:::step{why="Two counts mod 3 would give 9 pairs. The question needs only one value."}
Keep the difference mod 3. Reading 0 adds 1, reading 1 subtracts 1.
:::

:::answer
**3 states**.
:::
::::

:::trick{#trick-undo title="Can every symbol be undone?" depth="quick"}
If yes, there is **no dead state** and nothing merges: just count the values you reach from the start.

- **Works when:** each symbol has an opposite: adding, multiplying by something with no factor in common with $n$, composing bijections.
- **Fails when:** one cannot be undone. For products mod 4 with 1, 2, 3 and goal 1, the values 0 and 2 can never return to 1. They merge: 3 states, not 4.
- **Example:** sums mod 5 with the symbol 1: 5 states.
:::

::::example{#ex-digit-sum view="row" level="easy" title="Digit sum divisible by 3" adds="each symbol moves by its own value" depth="quick"}
Strings over $\{0, 1, 2\}$ whose digits add up to a multiple of 3.

:::step{why="Only the sum mod 3 is ever needed."}
0 stays, 1 goes one step round the ring, 2 goes two.
:::

:::answer
**3 states**.
:::

:::machine{#fig-digit-sum spec="toc-02-ex-digit-sum" depth="quick"}
:::
::::

::::example{#ex-robot view="row" level="medium" title="A robot that must not fall" adds="a value that may not leave its range needs a dead state" depth="quick"}
A robot starts on cell 1 of a strip of three cells. L steps left, R steps right. Accept if it never falls off and ends
on cell 3.

:::step{why="Where it stands is all that matters."}
One state for each cell.
:::

:::step{why="A fall cannot be undone by a later step."}
L on cell 1 and R on cell 3 lead to one dead state.
:::

:::answer
$3 + 1 = 4$ states.
:::

:::machine{#fig-robot spec="toc-02-ex-robot" depth="quick"}
:::
::::

::::example{#ex-cups view="row" level="gate" title="One ball under three cups" adds="follow only the value asked for, not the whole arrangement" depth="quick"}
A ball is under cup 1. The symbol s swaps cups 1 and 2, and t swaps cups 2 and 3. Accept when the ball is back at
place 1. Fewest states?

:::step{why="All arrangements of three cups would give 3! = 6 values."}
The question never asks where the empty cups are.
:::

:::step{why="Only the ball’s place decides whether the string is accepted."}
s moves it between 1 and 2, t between 2 and 3.
:::

:::answer
**3 states**. If it asked for **all** cups back in place, it would need 6.
:::

:::machine{#fig-cups spec="toc-02-ex-cups" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-50" view="row" title="Product of symbols mod 7" tests="fig-running" depth="quick"}
:::
:::pyq{id="cse-2019-cs-48" view="row" title="Bijections of five elements" tests="fig-running" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q16" view="row" title="Product mod 7 with 1, 2 and 4" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q17" view="row" title="Sum mod 8 with 2, 4 and 6" depth="quick"}
:::

## How to be sure it is the smallest

You have a machine with five states. Could somebody clever do it with four? If two states can be told apart by **some** ending, they hold
different memories, and nobody can merge them.

For any two states, find one ending that is accepted from one and rejected from the other. If every
pair has such an ending, no state can be removed.

:::trick{#trick-floor title="The shortest string gives a floor" depth="quick"}
If the shortest accepted string has length $n$, the DFA has **at least** $n + 1$ states. A path that visits a state twice could be cut shorter.

- **Works when:** you want to cross out options that are too small.
- **Fails when:** you take it as the answer. For “a's by 5” the shortest string is ε, so the floor is 1, but 5 states are needed.
- **Example:** contains `baab`: at least 5. That is also the exact answer.
:::

:::proof{#why-minimal of="the count for “ends with w”" depth="deep"}
Take the states $i < j$, where $i$ symbols of $w$ (length $n$) are matched in the first and $j$ in the
second. Feed both the last $n - j$ symbols of $w$. From $j$ this completes $w$, so it is accepted.

From $i$, a string of only $n - j$ symbols can reach at most state $i + n - j < n$, because one symbol
adds at most one to the match. So it is rejected. Every pair is told apart, and all $n + 1$ states are
needed.
:::

:::proof{#why-grid of="the count for “mod m and mod n”" depth="deep"}
Take two cells $(i, j) \ne (i', j')$. Feed both the string with $(m - i) \bmod m$ a's and
$(n - j) \bmod n$ b's. The first cell reaches $(0, 0)$ and is accepted. The second reaches a different
cell, because every symbol only shifts the grid. So it is rejected, and all $m \cdot n$ cells are needed.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Ask what must be **remembered**. Each answer is a state.
- Dead state: needed for “starts with”, “never”, “exactly” and “at most”. Not for “ends with”,
  “contains” or “divisible”.
- “Not”: same count, swap the accepting states.
- After a mismatch, keep the longest useful end. Do not jump to ε by habit.
- Products such as $m \cdot n$ and $n$ are **upper limits**. Look for states that always agree.
- “Positive multiple of $n$” costs one more state than “multiple of $n$”.
:::

Next: [one string, many runs at once](lesson:nfa), a machine that may guess.
