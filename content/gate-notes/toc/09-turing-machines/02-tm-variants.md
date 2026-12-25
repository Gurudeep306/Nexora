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

You solve a long problem with one narrow strip of paper. Then somebody gives you three sheets and a friend to help. Everything goes faster. But is there a problem you can solve **now** and could not solve before, even with all the time in the world?

:::why{#why-tm-variants}
- **The problem:** Turing's machine looks poor. Real computers have more: many memories, jumps, several processors.
- **The obvious way:** define a stronger machine for each of them, and prove everything again.
- **Where it hurts:** what would a sentence such as “this cannot be computed” be worth, if the next machine could do it?
- **The idea:** show that the plain machine can **play** the richer one, step by step. It takes longer, and it comes to the same answer. So we may use whichever machine is easiest to think with.
:::

:::viz{#story-sheets-viz spec="toc-09-story-sheets" mode="animate"}
:::

:::terms{#terms-tm-variants}
- **To simulate:** to do step by step what another machine would do.
- **Track:** one of several rows that lie on the same tape.
- **Queue:** a line of people. Put in at the back, take out at the front.
- **Counter:** a memory that knows only one number, and whether it is zero.
- **Nondeterministic:** several moves may be possible, and one good run is enough.
- **RE:** the languages that Turing machines accept. The next lesson explains the word.
- **Constant space:** a fixed number of work cells, however long the input is.
:::

:::world{#world-tm-variants}
- **Phones play old game consoles:** a program imitates the old machine step by step. That is a simulation.
- **Virtual machines:** one computer plays several others.
- **All programming languages are equally strong:** what can be computed in Python can be computed in C. They differ in speed and comfort, not in what is possible.
:::

## Which changes matter?

**Look at what is taken away or added.** More places, more hands and more guesses only save time. What matters is whether the machine can still **store without a limit** and **come back** to what it has stored.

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

**Picture it:** you have three notebooks but only one roll of paper. Rule three lines on it, one for each notebook, and mark with a dot where you are in each.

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

::::example{#ex-fold view="row" level="easy" title="A tape without a left end" adds="two endless halves fit under each other" depth="quick"}
A tape that is endless both ways is kept on a tape with a left end. Cell 0 goes to column 1, cell 1 to column 2, and so on. Where does cell −3 go?

:::step{why="The left half is folded under the right half, so −1 comes under 0."}
−1, −2, −3 go to columns 1, 2, 3 of the lower track.
:::

:::answer
Column 3, lower track. On that track the head moves the other way round.
:::

:::machine{#fig-ex-fold spec="toc-09-fold" depth="quick"}
:::
::::

::::example{#ex-sweep view="row" level="medium" title="How long can one sweep get?" adds="the heads can run away from each other" depth="quick"}
Two heads start on the same cell of their tapes. After 10 moves, how many cells can lie between and under the two marks on the one tape?

:::step{why="In the worst case one head only goes left and the other only right."}
They are 20 cells apart.
:::

:::step{why="Cells that are 20 apart have 19 between them, and both end cells count too."}
$20 + 1 = 21$
:::

:::answer
**21** cells, in general $2t + 1$. So a sweep after t moves costs about 2t, and all sweeps together about $t^2$.
:::
::::

::::example{#ex-two-heads view="row" level="gate" title="Two heads that cannot write" adds="more heads help a DFA, but not a Turing machine" depth="quick"}
A finite automaton has two reading heads that only move right. Can it accept $a^nb^nc^n$?

:::step{why="The distance between the heads is a memory without a limit."}
Send head 2 to the first b. Then move both together: one a against one b.
:::

:::step{why="Head 1 is now on the first b, head 2 on the first c."}
Go on: one b against one c.
:::

:::answer
Yes, although no PDA can. “More heads add nothing” is true only for machines that write.
:::

:::machine{#fig-ex-two-heads spec="toc-09-two-heads" depth="quick"}
:::
::::

:::practice{id="nx-toc-09-02-q01" view="row" title="Three tapes as tracks" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q02" view="row" title="Which machines are as strong as a TM?" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q03" view="row" title="Two tapes against one" depth="quick"}
:::

## Two stacks, a queue, two counters

**Picture it:** a pile of cards on the left and one on the right. Move the top card across, and you have gone one step along the row. Nothing gets lost any more.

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

::::example{#ex-two-counters view="row" level="easy" title="Three letters, two counters" adds="one letter can pay one counter and fill another" depth="quick"}
Show that a finite automaton with two counters accepts $a^nb^nc^n$ in one pass.

:::step{why="Counter 1 compares a with b."}
a: add 1 to counter 1. b: take 1 from it.
:::

:::step{why="Counter 2 compares b with c, at the same time."}
b: add 1 to counter 2. c: take 1 from it.
:::

:::answer
Accept if both are 0 at the end. The states check the order of the letters.
:::

:::machine{#fig-ex-two-counters spec="toc-09-two-counters" depth="quick"}
:::
::::

::::example{#ex-queue-copy view="row" level="medium" title="First in, first out" adds="a queue keeps the order that a stack reverses" depth="quick"}
Which single memory checks $w\#w$ in one pass without guessing: a stack or a queue?

:::step{why="The letter needed first after # is the one stored first."}
A stack has it at the bottom. A queue has it in front.
:::

:::answer
A queue. The stack is right for $w\#w^R$.
:::

:::machine{#fig-ex-queue-copy spec="toc-09-queue-copy" depth="quick"}
:::
::::

::::example{#ex-stack-number view="row" level="gate" title="A stack inside a number" adds="two counters can play a stack" depth="quick"}
A stack over $\{0, 1\}$ is kept as a binary number with a 1 in front, the top as last digit. The stack is 1 0 1, top on the right. Push 0. Which number is it now?

:::step{why="The number is a 1 followed by the stack, and $8 + 4 + 1 = 13$."}
`1101` is 13.
:::

:::step{why="A push adds a digit at the end."}
Doubling gives `11010`.
:::

:::answer
**26**. The second counter does it: take 1 from the first, add 2 to the second. Popping halves the number. One stack takes two counters, and in the end two counters can hold a whole tape.
:::
::::

:::practice{id="nx-toc-09-02-q08" view="row" title="Who accepts aⁿbⁿcⁿ?" depth="quick"}
:::

## Nondeterministic machines

**Picture it:** you look for the way out of a cave with many branches, and some have no end. Do not run down one of them. Look one step into all, then two steps into all.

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

::::example{#ex-tree-no view="row" level="easy" title="Do dead branches mean no?" adds="one endless branch keeps the answer open" depth="quick"}
The machine guesses where `aa` starts: walk on, or check. Its walk goes on over the blanks. What happens on `aba`?

:::step{why="A check starts at each a."}
Two checks start, and both meet a wrong symbol. Two dead branches.
:::

:::step{why="The walking branch never ends."}
No yes, and no end.
:::

:::answer
Not accepted, but not rejected in finite time either. A decider needs **every** branch to halt.
:::

:::machine{#fig-ex-tree-no spec="toc-09-tree-no" depth="quick"}
:::
::::

::::example{#ex-guess-divisor view="row" level="medium" title="Guess a divisor" adds="count the choices of one guess, not of one move" depth="quick"}
A machine accepts $1^n$ if n is composite: it guesses d with $1 < d < n$ and divides. How many branches does it have for $n = 9$, and how many say yes?

:::step{why="One branch for each d from 2 to 8."}
7 branches.
:::

:::step{why="Only 3 divides 9."}
1 of them says yes.
:::

:::answer
7 branches, 1 yes: accepted. One yes among many no is enough.
:::

:::machine{#fig-ex-guess-divisor spec="toc-09-guess-divisor" depth="quick"}
:::
::::

::::example{#ex-tree-swap view="row" level="gate" title="Swap yes and no" adds="a swap does not give the complement here" depth="quick"}
In a guessing machine for “contains `aa`” every yes becomes no and every no becomes yes. Does the new machine accept the complement?

:::step{why="`baa` contains aa, so one good branch is enough to accept it."}
On `baa` one check finds aa. The check at the last a fails.
:::

:::step{why="After the swap the failed check says yes."}
So `baa` is accepted by **both** machines.
:::

:::answer
No. Swapping works only for deterministic machines that always halt.
:::

:::machine{#fig-ex-tree-swap spec="toc-09-tree-swap" depth="quick"}
:::
::::

:::practice{id="nx-toc-09-02-q04" view="row" title="Three choices, four moves" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q05" view="row" title="Yes, no and never in one tree" depth="quick"}
:::
:::practice{id="nx-toc-09-02-q09" view="row" title="Where does guessing help?" depth="quick"}
:::

## Read-only input and constant work space

**Picture it:** a book you may read but not write in, and a slip of paper with room for three digits. However thick the book is, the slip can show only a fixed number of things.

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

::::example{#ex-one-cell view="row" level="easy" title="One cell of scratch paper" adds="each cell multiplies the states by the alphabet" depth="quick"}
A machine reads its input once from left to right. It has one state and one work cell that holds 0 or 1. What can it remember?

:::step{why="The cell is the only thing that changes."}
Two situations: 0 and 1.
:::

:::answer
As much as a DFA with **2 states**, such as “an even number of a’s”. Each further cell doubles that.
:::

:::machine{#fig-ex-one-cell spec="toc-09-one-cell" depth="quick"}
:::
::::

::::example{#ex-third-last view="row" level="medium" title="Walking back saves states" adds="a two-way head is shorter, not stronger" depth="quick"}
A read-only machine tests whether the third symbol from the end is 1: walk to the first blank, then three steps back. A DFA for the same language needs how many states?

:::step{why="A DFA cannot go back, so it must always know the last three symbols."}
$2^3 = 8$
:::

:::answer
**8** states, against 4 working states here. The language is regular in both cases.
:::

:::machine{#fig-ex-third-last spec="toc-09-third-last" depth="quick"}
:::
::::

::::example{#ex-log-space view="row" level="gate" title="What if the work tape may grow?" adds="a little growing space already breaks the rule" depth="quick"}
The input is read-only. The work tape may use about $\log_2 n$ cells for an input of length n. Are all such languages regular?

:::step{why="A binary counter up to n fits into that space."}
Count the a’s in binary, then count down on the b’s.
:::

:::step{why="Fixed means the same number for every input."}
For 1000 a’s the counter needs 10 cells, for 2000 it needs 11.
:::

:::answer
No: $a^nb^n$ is accepted. The rule “only regular” needs a **constant** work tape.
:::
::::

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

Without a pencil only the state can remember. So say what it has to remember.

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
