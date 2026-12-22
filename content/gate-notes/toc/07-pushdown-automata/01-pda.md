---
id: pda
subject: toc
chapter: pushdown-automata
title: Read and run a PDA
order: 1
prerequisites: [nfa, grammars]
pyq_topics: [toc/cfg, toc/regular]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg, toc/regular); every key derived again in _checks/toc/ch07_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 2."
updated: "2026-12-22"
---

No finite automaton can check that a string has as many a's as b's, because it cannot count without
limit. Give it one stack and it can. By the end of this lesson you can run any stack machine, say what
it accepts, and count its strings.

## States, and a stack

Store one X for each a. Take one X away for each b. If the stack is back to its bottom when the string
ends, the two numbers were equal.

:::machine{#fig-first spec="toc-07-first" depth="quick"}
:::

The states still remember only a fixed amount: are we storing or matching? The **stack does the
counting**, and only its top can be seen.

:::definition{#pda-def term="PDA (pushdown automaton)" depth="quick"}
A finite automaton with a stack. One move looks at the state, the next letter (or no letter, written
$\varepsilon$) and the top of the stack. It then changes the state and replaces the top.

Unless a question says *deterministic*, a PDA may **guess**: several moves can be open at once.
:::

:::note{#labels title="Three ways GATE writes one move" depth="quick"}
- `a, X/YX`, or $\delta(p, a, X) \ni (q, YX)$: read a, replace X by YX, with **Y on top**.
- `((p, a, ε), (q, Y))`: an ε in the pop place means “do not look at the top”.
- Some papers keep the top at the **right** end. Read that sentence first.
:::

## Run a string, or complete it

**Spot it:** a list of moves, and “which string is accepted?” or “what must follow 101100?”

A machine that guesses has many branches, each with its own stack. The string is accepted when **one**
branch accepts.

:::machine{#fig-middle spec="toc-07-middle" depth="quick"}
:::

On paper, do not follow every branch. Find the one guess that could work, often the middle, and run
only that.

::::example{#ex-run level="easy" title="One line for one branch" depth="quick"}
Does the machine above accept `baab`?

:::step{why="The length is 4, so only a guess after two letters can match everything."}
Write the unread string and the stack, top first: (push, baab, Z), (push, aab, bZ), (push, ab, abZ).
:::

:::step{why="The guess reads nothing. After it, each letter must equal the top."}
(pop, ab, abZ), (pop, b, bZ), (pop, ε, Z), (end, ε, Z)
:::

:::answer
Accepted. `bab` would fail on every guess, because its length is odd.
:::
::::

:::trick{#trick-length title="Count before you run" depth="quick"}
Compare the letters that push with the letters that pop. If they cannot be equal in number, reject at once.

- **Works when:** every letter pushes or pops exactly one symbol, and only the bottom may be left.
- **Fails when:** some move reads a letter and leaves the stack alone.
- **Example:** with stores and matches only, `babbaab` has 7 letters, so it is rejected. Add a move that skips the middle letter, and odd strings can pass.
:::

:::trap{#trap-epsilon title="An ε-move needs no invitation" depth="quick"}
It can fire **at any time** its state and top fit, also before the first letter and after the last one.
But a string is accepted only when every letter has been read.
:::

:::pyq{id="cse-2015-1-cs-51" view="row" title="What must follow 101100?" tests="ex-run,trap-epsilon" depth="quick"}
:::
:::pyq{id="it-2004-it-40" view="row" title="Which string is not in the language?" tests="ex-run,labels" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q04" view="row" title="What can happen next?" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q01" view="row" title="How many runs accept it?" depth="quick"}
:::

## Which language does it accept?

**Spot it:** a figure or a list of moves, and four languages to choose from.

Draw the **height of the stack** while the string is read. Pushes go up, pops go down. The shape gives
the language.

:::machine{#fig-height spec="toc-07-height" depth="quick"}
:::

Ask three things: how much each letter goes up or down, in what order the letters may come, and what
must be true at the end.

::::example{#ex-language level="medium" title="A letter that leaves the stack alone" depth="quick"}
Each a pushes X. Each b changes nothing. Each c pops X. The states force the order a, b, c, with at
least one of each, and the machine accepts when only Z is left.

:::step{why="Turn each letter into a slope."}
Up on a, flat on b, down on c.
:::

:::step{why="The line must come back to zero, and the flat part can have any length."}
The number of c's equals the number of a's. The number of b's is free.
:::

:::answer
$\{a^n b^m c^n \mid n, m \ge 1\}$
:::
::::

:::trick{#trick-last-arrow title="Read the last arrow first" depth="quick"}
What is on top when the machine enters its accepting state? Z: **equal**. X: **more pushes than pops**.

- **Works when:** each push and each pop is one X, and that arrow is the only way to accept.
- **Fails when:** the machine then empties the stack, or a state on the way accepts too.
- **Example:** make the push state of $a^nb^n$ accepting as well, and `aaa` is accepted with X on top.
:::

:::pyq{id="cse-2023-cs-30" view="row" title="Three states, accepted by empty stack" tests="ex-language,trap-epsilon" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-43" view="row" title="Two accepting states" tests="ex-language" depth="quick"}
:::
:::pyq{id="it-2006-cs-33" view="row" title="Three letters, four states" tests="fig-height,ex-language" depth="quick"}
:::
:::pyq{id="cse-1998-b-65-a" view="row" title="Read six moves" tests="fig-height" depth="quick"}
:::
:::pyq{id="cse-1998-b-65-b" view="row" title="Say how the same machine works" tests="fig-height" depth="quick"}
:::

:::note{#note-flaws title="About IT 2006 and GATE 1998" depth="quick"}
IT 2006: the machine also needs at least one b and one c, so `abb` fits option C and is still rejected.
The other options are wrong, so mark C.

GATE 1998: as printed, the machine accepts only ε and `01`. The
fifth move was surely meant to have X on top.
:::

:::practice{id="nx-toc-07-01-q02" view="row" title="Two letters push, one pops" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q03" view="row" title="One state, three moves" depth="quick"}
:::

## Final state against empty stack

**Spot it:** $L(P)$ and $N(P)$ in one question, or “accepted by empty stack”.

There are two ways to accept, both only after the whole string is read. $L(P)$: stop in an accepting
state, whatever is on the stack. $N(P)$: stop with nothing on the stack, whatever the state.

:::machine{#fig-accept spec="toc-07-accept" depth="quick"}
:::

So the two ways have the **same power**: each machine can be rebuilt for the other way. But for one
fixed machine, $L(P)$ and $N(P)$ can be very different.

::::example{#ex-accept level="medium" title="One machine, two languages" depth="quick"}
One state, accepting. Moves: `a, Z/XZ`, `a, X/XX` and `b, X/ε`. Find $L(P)$ and $N(P)$.

:::step{why="The state always accepts, so only getting stuck can reject."}
It gets stuck when b comes with Z on top: some prefix has more b's than a's.
:::

:::step{why="For an empty stack, some move must pop Z."}
No move pops Z.
:::

:::answer
$L(P)$ holds the strings where no prefix has more b's than a's. $N(P) = \varnothing$.
:::
::::

:::trick{#trick-pops-z title="Look for the move that pops Z" depth="quick"}
No move removes Z? Then $N(P) = \varnothing$, whatever else the machine does.

- **Works when:** Z is on the stack at the start, and you are asked about the empty stack.
- **Fails when:** such a move exists. That alone does not make $N(P)$ non-empty: the machine must also get there.
- **Example:** add `c, Z/ε` to a state that nothing leads to. $N(P)$ is still empty.
:::

:::pyq{id="it-2005-cs-38" view="row" title="One state and one stack symbol" tests="ex-accept,trap-epsilon" depth="quick"}
:::
:::pyq{id="cse-1999-a-6" view="row" title="All languages of each kind" tests="fig-accept" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q05" view="row" title="Four claims about L(P) and N(P)" depth="quick"}
:::

## Count the accepted strings of one length

**Spot it:** “the number of strings of length 100 accepted by the PDA is…”

Do not run anything 100 times. Read the language first. If it is $a^nb^m$ with a condition, then for one
length **each good value of $m$ gives one string**.

:::machine{#fig-count spec="toc-07-count" depth="quick"}
:::

**Rule:** write $n = \ell - m$, put it in the condition, and count the whole numbers $m$.

::::example{#ex-count level="medium" title="Length 9, at most as many b's as a's" depth="quick"}
How many strings $a^nb^m$ of length 9 have $m \le n$?

:::step{why="One unknown is enough, because n + m = 9."}
$m \le 9 - m$, so $m \le 4.5$.
:::

:::answer
$m = 0, 1, 2, 3, 4$. That is **5** strings.
:::
::::

:::trick{#trick-half title="Half the length" depth="quick"}
For $a^nb^m$ of length $\ell$: $m \le n$ gives $\lfloor \ell/2 \rfloor + 1$ strings, and $m < n$ gives $\lceil \ell/2 \rceil$.

- **Works when:** all the a’s come before the b’s, and both numbers may be 0.
- **Fails when:** the letters may come in any order, or both letters are required.
- **Example:** length 9 gives 5 and 5. Length 10 gives 6 and 5. With at least one b, take one away.
:::

:::pyq{id="cse-2021-1-cs-51" view="row" title="Strings of length 100" tests="ex-count,trap-epsilon" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q06" view="row" title="Length 30, two conditions" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q07" view="row" title="Length 9, any order of letters" depth="quick"}
:::

## A stack with a limit

**Spot it:** “the stack can hold at most 10 items”.

A limited stack has only finitely many contents. So put **the whole stack into the state**, and no stack
is left.

:::machine{#fig-limit spec="toc-07-limit" depth="quick"}
:::

**Rule:** a PDA with a limited stack accepts only a **regular** language, whatever the limit is.

::::example{#ex-limit level="easy" title="Four places on the stack" depth="quick"}
The machine for $a^nb^n$ gets a stack with 4 places, and Z takes one. What does it accept now?

:::step{why="Every a needs its own place."}
Three places are left for X, so $n \le 3$.
:::

:::answer
Only `ab`, `aabb` and `aaabbb`. A finite language, so it is regular.
:::
::::

:::trick{#trick-fixed-limit title="Is the limit a number?" depth="quick"}
A limit such as 10, 100 or $k$ makes the machine finite. Mark **regular**.

- **Works when:** the limit is the same for every input.
- **Fails when:** the limit grows with the input, such as “at most half its length”.
- **Example:** $a^nb^n$ needs only $n + 1$ places, which is half the length plus one. With that much room it is accepted, and it is not regular.
:::

:::pyq{id="cse-2002-a-7" view="row" title="A stack of 10 items" tests="fig-limit,ex-limit" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q08" view="row" title="The longest accepted string" depth="quick"}
:::

## Now build one

Press a cell to choose what the machine does. Check tries every string up to length 10. If one is
wrong, you get the shortest and can watch it.

:::machine{#try-extra spec="toc-07-try-extra" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The states remember a fixed amount. The stack counts, and only its **top** can be seen.
- One accepting branch is enough. Run only the guess that can work.
- Language: draw the stack height. Up, flat or down for each letter, then the end condition.
- Final state and empty stack have equal power. For one machine they can differ.
- Counting: find the language, then count the good values of $m$.
- A limited stack is only more states, so the language is regular.
:::

Next: [design a machine for any pattern](lesson:pda-design).
