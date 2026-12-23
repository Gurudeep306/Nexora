---
id: dfa
subject: toc
chapter: finite-automata
title: Read and run a DFA
order: 1
prerequisites: [strings-languages]
pyq_topics: [toc/regular]
est_minutes: 35
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch02_lessons.py and ch02_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch02_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 1."
updated: "2026-12-22"
---

A machine with only two circles can check a string of a million symbols. It does not store the
string. It stores one small fact about it. By the end of this lesson you can look at any DFA and
say what it accepts, how many strings, and how it differs from another one.

## One finger, one string

Put a finger on the start state. Read the string left to right. For each symbol, follow the one
arrow with that symbol. When the string ends, look under your finger.

:::machine{#fig-first spec="toc-02-first-dfa" depth="quick"}
:::

The number of 1s could be anything, yet two states are enough, because only **even or odd** matters.
That is the whole subject in one line: **a state is what the machine remembers.**

:::definition{#dfa-def term="DFA (deterministic finite automaton)" depth="quick"}
Five things: $(Q, \Sigma, \delta, q_0, F)$. The states $Q$, the alphabet $\Sigma$, the arrows
$\delta : Q \times \Sigma \to Q$, one start state $q_0$, and the accepting states $F$.

**Deterministic** means exactly one arrow for every state and every symbol. The strings it accepts
form its **language**, $L(M)$.

GATE also writes $\hat\delta(q, w)$: the state you reach from $q$ after the whole string $w$. So $w$ is
accepted when $\hat\delta(q_0, w) \in F$.
:::

:::trap{#trap-empty title="The empty string" depth="quick"}
With $\varepsilon$ you read nothing, so you end where you began. A DFA accepts $\varepsilon$ exactly
when its **start state is accepting**. Check this first: it often removes two options.
:::

## Run a given string

**Spot it:** a figure, a few short strings, and “which are accepted?”

GATE figures often leave arrows out. A missing arrow means the string is rejected, whatever comes
later. To make the DFA complete, send every missing arrow to one **dead state**.

:::machine{#fig-dead spec="toc-02-dead-state" depth="quick"}
:::

Try `0110`. The first symbol kills it, and nothing after that can help.

::::example{#ex-run level="easy" title="Run it in one line" depth="quick"}
In the even or odd machine above, is `11010` accepted?

:::step{why="The next state depends only on the current state and the symbol, so one line of states is the whole run."}
even →(1) odd →(1) even →(0) even →(1) odd →(0) odd
:::

:::answer
The run ends in **odd**, which has no double ring. Rejected.
:::
::::

:::trick{#trick-no-op title="Delete what does nothing" depth="quick"}
If a block of symbols brings **every** state back to itself, strike it out of the string.

- **Works when:** you have checked the block from every state, not only from the start.
- **Fails when:** one state does not come back. Then the block matters.
- **Example:** in the even or odd machine `0` and `11` do nothing, so `11010` becomes `1`: odd.
:::

::::example{#ex-run-empty view="row" level="easy" title="It accepts nothing but ε" adds="a start state can accept once and never again" depth="quick"}
Which of the strings ε, `0` and `10` does this machine accept?

:::machine{#fig-only-empty spec="toc-02-ex-only-empty" depth="quick"}
:::

:::step{why="With ε nothing is read, so you stop where you start."}
ε ends in S, which has a double ring.
:::

:::step{why="No arrow leads into S."}
The first symbol leaves S, and no arrow comes back.
:::

:::answer
Only **ε**. The language is $\{\varepsilon\}$, which is not the empty language.
:::
::::

::::example{#ex-run-from view="row" level="medium" title="Start from another state" adds="a run can begin at any state, not only at the start" depth="quick"}
The states are the remainders mod 3 of a binary number. Find $\hat\delta(2, 101)$.

:::step{why="The first argument of δ̂ is the state where the run begins, and here it is 2."}
2 →(1) 2 →(0) 1 →(1) 0
:::

:::answer
$\hat\delta(2, 101) = 0$. The same string from the start ends in 2, because 101 is five.
:::

:::machine{#fig-from-two spec="toc-02-ex-from-two" depth="quick"}
:::
::::

::::example{#ex-run-block view="row" level="gate" title="A string of 202 symbols" adds="a repeated block becomes one big arrow" depth="quick"}
Where does this machine stop on $(ab)^{101}$?

:::machine{#fig-big-arrow spec="toc-02-ex-big-arrow" depth="quick"}
:::

:::step{why="A block takes each state to one fixed state, however often it is read."}
On `ab`: q0 goes to **q2**, and q2 goes back to **q0**.
:::

:::step{why="Two blocks bring you home, so only odd or even matters."}
101 is odd, so the string acts like one block.
:::

:::answer
In **q2**: accepted. $(ab)^{100}$ would stop in q0 and be rejected.
:::
::::

:::pyq{id="it-2006-cs-3" view="row" title="Three strings, one machine" tests="ex-run" depth="quick"}
:::
:::practice{id="nx-toc-02-01-q01" view="row" title="Four strings on a ring" depth="quick"}
:::

## Say in words what it accepts

**Spot it:** “the language recognised by M is…” with four sentences to choose from.

Do not guess from the picture. Ask of each state: **what is true of every string that lands here?**

:::machine{#fig-read spec="toc-02-read-a-machine" depth="quick"}
:::

The accepting state remembers “ends in two or more 0s”, so the language is *all strings that end
with 00*.

:::trick{#kill-options title="Kill options with short strings" depth="quick"}
Try $\varepsilon$, then the strings of length 1 and 2, then the shortest accepted string with **one more symbol** added. Stop when one option is left.

- **Works when:** the options are given and one of them must be right.
- **Fails when:** you stop at the pattern itself. `00` fits “ends with 00” and “contains 00”; only `001` separates them.
- **Example:** “ends with 1” or “contains 1”? Try `10`.
:::

:::trick{#trick-exit title="Look at the arrows out of the double ring" depth="quick"}
If the accepting state loops on **every** symbol, accepted strings stay accepted: think “contains”, “starts with”, “at least”. If an arrow leaves, the **end** of the string matters: think “ends with” or a count.

- **Works when:** there is one accepting state.
- **Fails when:** you read the pattern from the loop. It shows only the kind; the shortest accepted string shows the pattern.
- **Example:** in the figure above 1 leaves q2, so it is not “contains 00”.
:::

::::example{#ex-words level="medium" title="Ends with, or contains?" depth="quick"}
The machine above accepts `100`. Does it accept strings that *contain* `00`, or that *end with* `00`?

:::step{why="The two sentences differ only when something follows 00."}
Run `1001`: q0, q0, q1, q2, then 1 takes q2 back to **q0**.
:::

:::answer
`1001` contains `00` but is rejected. So the language is “ends with 00”.
:::
::::

::::example{#ex-words-not view="row" level="easy" title="Describe the rejected strings" adds="when most states accept, describe the rejected strings and say “not”" depth="quick"}
Say in words what this machine accepts.

:::machine{#fig-not-side spec="toc-02-ex-not-side" depth="quick"}
:::

:::step{why="One state rejects and two accept, so the rejected side is shorter to say."}
Only strings whose **first symbol is b** land in the dead state.
:::

:::answer
All strings that do **not** start with b. That includes ε, a common slip in the options.
:::
::::

::::example{#ex-words-reset view="row" level="medium" title="A memory that starts again" adds="one symbol can wipe the memory clean" depth="quick"}
Say in words what this machine accepts.

:::machine{#fig-reset spec="toc-02-ex-reset" depth="quick"}
:::

:::step{why="Both arrows on b go to the same state, so a b forgets everything."}
Only the a's **after the last b** can matter.
:::

:::step{why="Inside that last block, a switches between the two states."}
The double ring is on odd.
:::

:::answer
Strings that **end in an odd number of a's**. Not “an odd number of a's”: `aba` has two and is accepted.
:::
::::

::::example{#ex-words-unreachable view="row" level="medium" title="A double ring that means nothing" adds="an accepting state counts only if some string reaches it" depth="quick"}
Which strings does this machine accept?

:::machine{#fig-unreachable spec="toc-02-ex-unreachable" depth="quick"}
:::

:::step{why="A state accepts something only if some string leads to it from the start."}
From A the arrows lead to A and B. From B they lead to A and B. **No arrow enters C from outside.**
:::

:::answer
None. The language is **empty**, and the smallest DFA for it has 1 state, not 3.
:::
::::

::::example{#ex-words-twins view="row" level="gate" title="Two states, one memory" adds="two states with the same arrows and the same verdict are one state" depth="quick"}
What does this machine accept, and how many states does it really need?

:::machine{#fig-twins spec="toc-02-ex-twins" depth="quick"}
:::

:::step{why="Both accept, and every arrow out of both goes to q3."}
q1 and q2 answer every ending in the same way. Their common memory is “exactly one symbol so far”.
:::

:::answer
Strings of **length exactly 1**. q1 and q2 merge, so **3 states** are enough.
:::
::::

:::pyq{id="cse-2009-cs-41" view="row" title="Three states, two loops" tests="fig-read,ex-words" depth="quick"}
:::
:::pyq{id="cse-2004-cs-86" view="row" title="Six states in two rows" tests="kill-options" depth="quick"}
:::
:::pyq{id="it-2007-cs-47" view="row" title="Four states in a diamond" tests="kill-options" depth="quick"}
:::
:::pyq{id="cse-2005-cs-53" view="row" title="What must follow every a?" tests="kill-options,trap-empty" depth="quick"}
:::
:::pyq{id="cse-2025-1-cs-40" view="row" title="Which patterns does it accept?" tests="ex-words,kill-options" depth="quick"}
:::

:::note{#note-05-53 title="About GATE 2005" depth="quick"}
Option B is the accepted key, but as printed the start state does not accept. So $\varepsilon$ and `bb`
satisfy option B and are still rejected. The other three options are plainly wrong, so mark B.
:::
:::practice{id="nx-toc-02-01-q09" view="row" title="A machine given as a table" depth="quick"}
:::
:::practice{id="nx-toc-02-01-q02" view="row" title="One sentence for two states" depth="quick"}
:::
:::practice{id="nx-toc-02-01-q03" view="row" title="Which statements are true?" depth="quick"}
:::

## Count accepted strings of a fixed length

**Spot it:** “how many strings of length 8 are accepted?”

Do not list strings. Keep one number per state: **how many strings of this length end here.** Each
new symbol pushes the numbers along the arrows.

:::machine{#fig-count spec="toc-02-count-strings" depth="quick"}
:::

::::example{#ex-count level="medium" title="Strings of length 4 with no 11" depth="quick"}
Call the numbers in the two accepting states $x$ (ends in 0, or empty) and $y$ (ends in 1).

:::step{why="A 0 can follow anything alive. A 1 can follow only x."}
New $x = x + y$ and new $y = x$, starting from $(1, 0)$.
:::

:::step{why="One pair per length. No list of strings is needed."}
$(1,0) \to (1,1) \to (2,1) \to (3,2) \to (5,3)$
:::

:::answer
$5 + 3 = 8$ strings of length 4.
:::
::::

:::trick{#count-free title="Count the smaller side" depth="quick"}
Accepted + rejected = $\lvert\Sigma\rvert^n$. If fewer strings are rejected, count those and subtract. If none can be rejected any more, all are accepted.

- **Works when:** every missing arrow has its dead state, so each string is on one of the two sides.
- **Fails when:** you forget the strings that fell off at a missing arrow. They are rejected too.
- **Example:** of the 16 strings of length 4, 8 never contain `11`. So $16 - 8 = 8$ do contain it.
:::

:::trick{#trick-fibonacci title="No 11: add the last two counts" depth="quick"}
For binary strings without `11`, the count for each length is the sum of the two before it: 2, 3, 5, 8, 13, 21, …

- **Works when:** the alphabet has two symbols and the forbidden pattern is one symbol **twice**: `11` or `00`.
- **Fails when:** the pattern is longer or mixed. Without `111`, add the last **three**: 2, 4, 7, 13. Without `01` there are only $n + 1$.
- **Example:** length 6: 21 strings.
:::

::::example{#ex-count-free-places view="row" level="easy" title="Two places fixed, the rest free" adds="with fixed places, only the free ones count" depth="quick"}
How many binary strings of length 6 end with `01`?

:::step{why="The last two symbols have no choice left."}
Four places are free, with two choices each: $2^4$.
:::

:::answer
**16** strings. The figure pushes the numbers along the arrows and gets the same.
:::

:::machine{#fig-count-ends spec="toc-02-ex-count-ends" depth="quick"}
:::
::::

::::example{#ex-count-pairs view="row" level="medium" title="Exactly half, without counting" adds="pair each accepted string with a rejected one" depth="quick"}
How many binary strings of length 6 have an even number of 1s?

:::step{why="Changing the last bit changes the number of 1s by one."}
Pair every string with the one that differs only in its **last bit**. One of the two is accepted, the other rejected.
:::

:::answer
Half of $2^6$: **32**. This holds for every length except 0.
:::

:::machine{#fig-count-half spec="toc-02-ex-count-half" depth="quick"}
:::
::::

::::example{#ex-count-letters view="row" level="medium" title="Three letters, no aa" adds="an arrow with two labels carries every string twice" depth="quick"}
How many strings of length 3 over $\{a, b, c\}$ never contain `aa`?

:::step{why="b and c both lead to the state “does not end in a”."}
With $x$ (does not end in a) and $y$ (ends in one a): new $x = 2(x + y)$, new $y = x$.
:::

:::step{why="Length 0 has one string, ε, and it does not end in a. That gives (1, 0)."}
$(1,0) \to (2,1) \to (6,2) \to (16,6)$
:::

:::answer
$16 + 6 = 22$ of the 27 strings.
:::

:::machine{#fig-count-three spec="toc-02-ex-count-three" depth="quick"}
:::
::::

::::example{#ex-count-upto view="row" level="gate" title="At most 4, not exactly 4" adds="“at most” adds every length, and ε is one of the strings" depth="quick"}
How many binary strings of length **at most 4** never contain `00`?

:::step{why="One total for each length. For no 00, each is the sum of the two before."}
Lengths 0 to 4: 1, 2, 3, 5, 8.
:::

:::step{why="Length 0 has one string, ε, and it is easy to forget."}
$1 + 2 + 3 + 5 + 8 = 19$
:::

:::answer
**19** strings. Without ε you would get the wrong option 18.
:::

:::machine{#fig-count-upto spec="toc-02-ex-count-upto" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-50" view="row" title="Seven bits, three of them fixed" tests="ex-count,count-free" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-17" view="row" title="Strings of length 8" tests="count-free" depth="quick"}
:::
:::practice{id="nx-toc-02-01-q04" view="row" title="Length 8 with no 11" depth="quick"}
:::
:::practice{id="nx-toc-02-01-q05" view="row" title="Read it first, then count" depth="quick"}
:::

## How many DFAs are possible?

**Spot it:** “how many DFAs with 2 states over $\{0, 1\}$?”

Building a machine is a row of free choices. Every arrow picks a state, and every state picks a ring or
no ring.

:::machine{#fig-how-many spec="toc-02-how-many" depth="quick"}
:::

**Rule:** $n$ named states, $k$ symbols, start state fixed: $n^{nk} \cdot 2^n$. If the start may be any
state, multiply by $n$.

::::example{#ex-how-many level="medium" title="Exactly one accepting state" depth="quick"}
States A and B, start A, alphabet $\{0, 1\}$. How many DFAs have exactly one accepting state?

:::step{why="The arrows do not care which states accept."}
$2 \cdot 2 = 4$ arrows with 2 choices each: $2^4 = 16$.
:::

:::step{why="Only the choice of rings changed."}
One ring on A or on B: 2 ways, not $2^2$.
:::

:::answer
$16 \cdot 2 = 32$ machines.
:::
::::

:::trick{#trick-same-machine title="Fixed detail, factor gone" depth="quick"}
Write one factor for each free choice. Whatever the question fixes, cross out its factor.

- **Works when:** it asks for **machines** with named states.
- **Fails when:** it asks for **languages**. Different machines can accept the same language: the 64 machines with 2 states over 2 symbols give only 26 languages.
- **Example:** if ε must be accepted, the ring on the start is fixed: $16 \cdot 2 = 32$.
:::

::::example{#ex-many-one view="row" level="easy" title="Machines with one state" adds="one state can only say yes to everything or no to everything" depth="quick"}
How many DFAs with one state are there over $\{0, 1\}$, and what do they accept?

:::step{why="There is only one state to point at."}
Both arrows must loop: 1 way.
:::

:::step{why="The ring is the only choice left."}
Double ring or not: 2 ways.
:::

:::answer
**2** machines. One accepts every string, the other accepts none.
:::

:::machine{#fig-one-state spec="toc-02-ex-one-state" depth="quick"}
:::
::::

::::example{#ex-many-start view="row" level="medium" title="The start may be any state" adds="the start state can be a choice too" depth="quick"}
States A and B, alphabet $\{a\}$. Any state may be the start. How many DFAs?

:::step{why="Two states with one symbol: two arrows."}
$2^2 = 4$ ways to draw the arrows.
:::

:::step{why="Each state may accept or not, whether it is the start or not."}
$2^2 = 4$ ways to place the rings, and 2 ways to choose the start.
:::

:::answer
$4 \cdot 4 \cdot 2 = 32$ machines.
:::
::::

::::example{#ex-many-forced view="row" level="gate" title="It must accept 01" adds="a string that must be accepted fixes the arrows it uses" depth="quick"}
States A, B, C. A is the start and only C accepts. The arrow from A on 0 already goes to B. How many complete DFAs
accept `01`?

:::step{why="The string 01 uses these two arrows and has to end in C, the only accepting state."}
A on 0 is given. Then B on 1 **must** go to C.
:::

:::step{why="Three states with two symbols have six arrows."}
The other $6 - 2 = 4$ arrows are free: 3 choices each.
:::

:::answer
$3^4 = 81$ machines.
:::

:::machine{#fig-forced spec="toc-02-ex-forced" depth="quick"}
:::
::::

:::practice{id="nx-toc-02-01-q08" view="row" title="Three states, one accepting" depth="quick"}
:::

## Compare two machines

**Spot it:** two figures, and options such as $L(D_1) = L(D_2)$ or $L(D_1) \subseteq L(D_2)$.

Run both on the same string. **One string with two different answers settles it.** That string is
called a witness.

:::machine{#fig-compare spec="toc-02-compare" depth="quick"}
:::

The first strings agree, and that proves nothing. Press *Find a difference*: it searches every pair
of states the two machines can reach together, shortest string first.

::::example{#ex-compare level="gate" title="Equal, subset or neither?" depth="quick"}
$D_1$ accepts strings that end with `01`. $D_2$ accepts strings that contain `01`.

:::step{why="A subset fails only if some string is in the first language and not in the second."}
Ending with `01` means containing `01`. So no such string exists, and $L(D_1) \subseteq L(D_2)$.
:::

:::step{why="The languages are equal only if the second has no string that the first lacks."}
`010` contains `01` but does not end with it.
:::

:::answer
$L(D_1)$ is a **proper subset** of $L(D_2)$. The witness is `010`.
:::
::::

:::trick{#trick-long-enough title="How long must you test?" depth="quick"}
If two DFAs with $m$ and $n$ states agree on every string of length up to $m + n - 2$, they are equal. Longer strings cannot separate them.

- **Works when:** both machines are complete.
- **Fails when:** an arrow is missing. The hidden dead state counts, so test one length more for each such machine.
- **Example:** two DFAs with 2 states each: $\varepsilon$ and the strings of length 1 and 2 decide it.
:::

::::example{#ex-compare-opposite view="row" level="easy" title="Same arrows, opposite rings" adds="swapping the rings of a complete DFA leaves no string in common" depth="quick"}
Two complete DFAs have the same start and the same arrows. Where one has a double ring, the other has none. What do
their languages have in common?

:::step{why="Same start, same arrows: both fingers move together."}
Every string ends in the **same place** in both machines, and exactly one of them accepts there.
:::

:::answer
**Nothing.** And together they accept every string. Each language is the complement of the other.
:::

:::machine{#fig-opposites spec="toc-02-ex-opposites" depth="quick"}
:::
::::

::::example{#ex-compare-neither view="row" level="medium" title="One witness is not enough" adds="“neither is a subset” needs two witnesses, one for each direction" depth="quick"}
$D_1$ accepts strings with an even number of a's. $D_2$ accepts strings of even length. Is one a subset of the other?

:::step{why="One string that D₁ accepts and D₂ rejects shows that the first is not a subset of the second."}
`b` has no a's, which is even, but its length is 1.
:::

:::step{why="One string that D₂ accepts and D₁ rejects rules out the other direction."}
`ab` has length 2, but one a.
:::

:::answer
**Neither** is a subset of the other. They still share strings, such as `aa`.
:::

:::machine{#fig-neither spec="toc-02-ex-neither" depth="quick"}
:::
::::

::::example{#ex-compare-equal view="row" level="gate" title="Different size, same language" adds="prove “equal” by listing every pair of states both can reach" depth="quick"}
A ring of four states accepts at 0 and 2. A ring of two accepts at 0. Every symbol moves one step in both. Are the
languages equal?

:::step{why="Both machines read the same string, so only pairs reached together can matter."}
$(0,0) \to (1,1) \to (2,0) \to (3,1) \to (0,0)$. Only four pairs.
:::

:::step{why="Equal means the two verdicts agree in every pair, not just on a few strings."}
In all four pairs both accept or both reject.
:::

:::answer
**Equal.** Both accept the strings of even length, so the number of states proves nothing.
:::

:::machine{#fig-same-language spec="toc-02-ex-same-language" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-37" view="row" title="Two machines, four claims" tests="ex-compare,fig-compare" depth="quick"}
:::
:::practice{id="nx-toc-02-01-q06" view="row" title="The shortest witness" depth="quick"}
:::
:::practice{id="nx-toc-02-01-q07" view="row" title="Even against divisible by 4" depth="quick"}
:::

## Now build one

Fill the table and press Check. The answer is exact: if your machine is wrong, you get the shortest
string it gets wrong.

:::machine{#try-odd spec="toc-02-try-odd-a" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A state is a **memory**. Name each state by what is true of every string that lands there.
- $\varepsilon$ is accepted exactly when the start state accepts.
- A missing arrow is a dead state. Count it when the question asks for a complete DFA.
- Words: kill options with $\varepsilon$, short strings, and one symbol past an accepted string.
- Counting: one number per state, pushed along the arrows.
- How many DFAs: one factor for each arrow, one for each ring.
- Comparing: one witness proves “different”. Agreeing on a few strings proves nothing.
:::

Next: [design a minimal DFA for every kind of question](lesson:dfa-design).
