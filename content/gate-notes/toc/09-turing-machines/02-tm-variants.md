---
id: tm-variants
subject: toc
chapter: turing-machines
title: Variants that add no power, and limits that remove it
order: 2
prerequisites: [turing-machine]
pyq_topics: [toc/tm]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count is worked out by _checks/toc/ch09_lessons.py and ch09_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch09_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 3; Hopcroft, Motwani and Ullman, chapter 8."
updated: "2026-12-22"
---

Give a Turing machine ten tapes, or let it guess. It becomes faster and easier to design, and it accepts
**no new language**. Take away its scratch space, and it falls all the way back to a DFA. This lesson
shows which changes matter.

## Which changes matter?

The test is always the same: can the plain machine **imitate** the new one, move by move?

:::table{#changes title="What each change does to the languages" depth="quick"}
| Change to the plain machine | Languages it accepts |
|:--|:--|
| more tapes, more heads, tape endless both ways | the same |
| nondeterministic moves | the same |
| a finite automaton with **two stacks**, a queue, or two counters | the same |
| it may not leave the cells of the input | context-sensitive only |
| it may not write, or the head never goes left | regular only |
| read-only input and a fixed amount of work tape | regular only |
:::

**Church–Turing thesis:** whatever a step-by-step procedure can compute, a Turing machine can compute. Nobody can
prove this, because “procedure” has no exact definition. Every model tried so far agrees with it.

## Many tapes on one tape

**Spot it:** “a multi-tape machine”, “two-way infinite tape”, “k heads”.

Write the tapes under each other as **tracks** of one tape. Each cell now holds one symbol per tape, and a
mark where that tape's head stands.

:::machine{#fig-tracks spec="toc-09-tracks" depth="quick"}
:::

**Rule:** $t$ moves on many tapes cost at most about $t^2$ moves on one.

::::example{#ex-tracks level="medium" title="How large is the new alphabet?" depth="quick"}
Two tapes, each over $\{a, b, ⊔\}$, are kept as tracks. How many symbols does the one tape need?

:::step{why="Each track shows a symbol, and says whether its head is here."}
One track: $3 \times 2 = 6$ possibilities.
:::

:::step{why="The tracks are independent, so the possibilities multiply."}
Two tracks: $6 \times 6 = 36$.
:::

:::answer
36 symbols. That is large but finite, and finite is all that matters.
:::
::::

:::trap{#trap-speed title="Same languages, not the same speed" depth="quick"}
Two tapes check a palindrome in about $3n$ moves. One tape needs about $n^2$. Equal power says nothing
about time.
:::

:::trick{#trick-square title="Same languages, squared time" depth="quick"}
More tapes, tracks or heads: answer “the same languages”. If the question is about time, turn $t$ into $t^2$.

- **Works when:** the machine can write.
- **Fails when:** it can only read. A finite automaton with **two reading heads** accepts $a^nb^n$, and one with a single head does not.
- **Example:** a 5-tape machine that needs $n^3$ moves becomes a one-tape machine with about $n^6$.
:::

:::practice{id="nx-toc-09-02-q01" view="row" title="Three tapes as tracks" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q02" view="row" title="Which machines are as strong as a TM?" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q03" view="row" title="Two tapes against one" depth="quick"}
:::

## Two stacks, a queue, two counters

**Spot it:** “a PDA with two stacks”, “a finite automaton with a queue”, “with two counters”.

One stack loses what it pops. A second stack can keep it.

:::machine{#fig-stacks spec="toc-09-two-stacks" depth="quick"}
:::

:::table{#memory title="A finite automaton with extra memory" depth="quick"}
| Extra memory | Languages it accepts |
|:--|:--|
| none | regular |
| one counter | more than regular, fewer than context-free |
| one stack | context-free |
| two stacks, one queue, or two counters | all RE languages |
:::

A queue works because it can be turned round and round: take from the front, put back at the end, until every
symbol has been seen.

::::example{#ex-extra level="gate" title="One small gift to a PDA" depth="quick"}
A PDA gets one extra counter. Which languages does it accept now?

:::step{why="A stack that holds only one kind of symbol is a counter."}
So this machine can do everything that two counters can do.
:::

:::answer
All RE languages. The smallest second memory without a limit is enough.
:::
::::

:::trick{#trick-memories title="Count the memories without a limit" depth="quick"}
No unlimited memory: regular. One stack: context-free. Two of any kind, or one queue: everything a Turing machine can do.

- **Works when:** the memory can really grow for ever, and it can be read again.
- **Fails when:** the second memory has a fixed size. It then fits into the states and adds nothing.
- **Example:** a PDA with a second stack of height at most 10 is still an ordinary PDA.
:::

:::practice{id="nx-toc-09-02-q08" view="row" title="Who accepts aⁿbⁿcⁿ?" depth="quick"}
:::

## Nondeterministic machines

**Spot it:** “a nondeterministic Turing machine”, “at most k choices”, “some branch accepts”.

A nondeterministic machine may have several moves for one state and symbol. It accepts when **at least one
branch** accepts. A plain machine can search all branches, if it does so level by level.

:::machine{#fig-tree spec="toc-09-tree" depth="quick"}
:::

Never follow one branch to its end first: that branch may run for ever, and the accepting one is never seen.

:::table{#guess title="Does guessing add languages?" depth="quick"}
| Machine | |
|:--|:--|
| finite automaton | no |
| pushdown automaton | **yes**: $ww^R$ needs a guess |
| linear bounded automaton | nobody knows |
| Turing machine | no |
:::

::::example{#ex-tree level="medium" title="How much is there to search?" depth="quick"}
A machine has at most 2 choices per move. Its shortest accepting branch has 5 moves. How many configurations
can the search visit before it is done?

:::step{why="Every level can be at most twice as large as the one above it."}
$1 + 2 + 4 + 8 + 16 + 32$
:::

:::answer
At most 63. So the search ends whenever some branch accepts, but the time can grow like $2^t$.
:::
::::

:::trick{#trick-dn title="D or N matters only for the PDA" depth="quick"}
If two options differ only in “deterministic”, treat them as equal, except for pushdown automata.

- **Works when:** the question compares **classes of languages**.
- **Fails when:** it asks about time or number of states. There the difference can be exponential.
- **Example:** “every nondeterministic Turing machine has an equal deterministic one” is true. For a PDA it is false.
:::

:::practice{id="nx-toc-09-02-q04" view="row" title="Three choices, four moves" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q05" view="row" title="Yes, no and never in one tree" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q09" view="row" title="Where does guessing help?" depth="quick"}
:::

## Read-only input and constant work space

**Spot it:** “read-only input tape”, “constant-size work tape”, “may not write”.

Count what the machine can remember. The work tape has a **fixed number of possible contents**, and the
input cannot be changed. So everything it remembers fits into finitely many states.

:::machine{#fig-space spec="toc-09-constant-space" depth="quick"}
:::

**Rule:** $q$ states, $c$ work cells, $g$ tape symbols: at most $q \cdot c \cdot g^c$ situations.

::::example{#ex-space level="gate" title="From work tape to states" depth="quick"}
A machine has a read-only input, 4 states and 3 work cells over $\{0, 1\}$. How many states does the
automaton need?

:::step{why="A situation is the state, the place of the work head, and what the work tape holds."}
$4 \times 3 \times 2^3$
:::

:::answer
96 states. The head may still walk both ways on the input. The proof below shows that this adds nothing.
:::
::::

:::trick{#trick-pencil title="No pencil, or no way back: regular" depth="quick"}
Ask whether the head can **return to something it wrote**. If not, the tape is no memory and only the states count.

- **Works when:** the machine never writes, or never moves left.
- **Fails when:** it may write and return, even if only inside the input. Then $a^nb^nc^n$ is possible.
- **Example:** a machine that writes but only moves right never sees its own marks: a DFA.
:::

:::pyq{id="cse-1991-b-17-a" view="row" title="Prove it: exactly the regular languages" tests="ex-space,two-way" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q06" view="row" title="Count the situations" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q07" view="row" title="Which limits leave only regular?" depth="quick"}
:::

:::proof{#two-way of="a two-way head on a read-only input gives only regular languages" depth="deep"}
Cut the input after a prefix $x$. The part to the right of the cut can learn about $x$ only through visits:
the head enters $x$ from the right in some state $q$, and later leaves it in some state $p$, or never leaves.

Write this down as a table $T_x$. It says in which state the head first leaves $x$, and for every $q$ in
which state it leaves again, or that it halts inside or stays for ever. With $k$ states there are at most
$(k + 3)^{k + 1}$ tables.

If $T_x = T_y$, then for every $z$ the runs on $xz$ and $yz$ look the same from the side of $z$. So both are
accepted or both are not. Hence there are finitely many classes of prefixes, and by Myhill and Nerode the
language is regular. The other direction is short: a DFA is such a machine that never uses its work tape.
:::

## Now build one

This machine cannot write, so the table has no write column. It may still walk back.

:::machine{#try-read spec="toc-09-try-read-only" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- More tapes or heads, guessing, two stacks, a queue, two counters: **the same languages**.
- Tapes become tracks. The new alphabet is large but finite.
- A guessing machine accepts when one branch accepts. Search the tree level by level.
- One tape instead of many: about $t^2$ moves. No guessing: up to exponential time.
- No writing, no left moves, or a fixed work tape: **only regular languages**.
- Only the cells of the input: the context-sensitive languages.
:::

Next: [which languages always get an answer?](lesson:decidable-recognisable)
