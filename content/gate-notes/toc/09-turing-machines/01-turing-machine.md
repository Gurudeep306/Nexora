---
id: turing-machine
subject: toc
chapter: turing-machines
title: Run and design a Turing machine
order: 1
prerequisites: [dfa, pda]
pyq_topics: [toc/tm, toc/turing]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine is run on all short strings by _checks/toc/ch09_machines.py and ch09_lessons.py."
  - "PYQs: src/gate/questions.json (toc/tm, toc/turing); every key derived again in _checks/toc/ch09_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 3."
updated: "2026-12-22"
---

A DFA reads each symbol once and forgets it. Give it a pencil, an eraser and permission to walk back,
and it can do anything a computer can do. By the end of this lesson you can trace any table of moves,
say whether it halts, and design the classic machines yourself.

## One head on an endless tape

The input sits on a tape with blanks (⊔) on both sides. In one move the head **reads a cell, writes
in it, moves one step** and changes state.

:::machine{#fig-add spec="toc-09-add-one" depth="quick"}
:::

Two states do the whole job, because the tape holds the rest. The state says what the head is doing.
The tape says what has been done.

:::definition{#tm-def term="Turing machine (TM)" depth="quick"}
States, an input alphabet $\Sigma$, a tape alphabet $\Gamma$ that also holds ⊔, a start state, and moves
$\delta(q, a) = (p, b, D)$: in state $q$ reading $a$, write $b$, move $D$ (left or right), go to $p$.

It stops only in a **halting state**, or when it has no move. Accepting halts say yes. The others say no.
:::

:::trap{#trap-blank title="The end of the input is not the end of the run" depth="quick"}
A DFA stops when the string ends. A Turing machine reads ⊔ and carries on. It stops only where the
table tells it to.
:::

## Trace a table: does it halt?

**Spot it:** a table of moves, and “on which strings does M halt?”

Find the few boxes where the machine halts, and ask **what must be on the tape to reach them.** Then
run the shortest strings: one symbol, then two.

:::machine{#fig-trace spec="toc-09-trace" depth="quick"}
:::

State, head position and tape together are one **configuration**. If the same configuration comes back,
the machine repeats itself for ever. In books, `0 p 1` means: state p, reading the 1.

:::trap{#trap-grow title="Endless without repeating" depth="quick"}
A machine that walks right over blanks for ever repeats no configuration, and never halts.
:::

::::example{#ex-trace level="medium" title="Five moves, written in one line each" depth="quick"}
M starts in p on the input `10`. Does it halt, and with what on the tape?

| | 0 | 1 | ⊔ |
|:-:|:-:|:-:|:-:|
| p | q, 1, R | p, 0, R | halt |
| q | p, 0, L | q, 1, R | p, ⊔, L |

:::step{why="Put brackets round the cell under the head. Only that cell can change."}
p `[1]0`, then p `0[0]`, then q `01[⊔]`
:::

:::step{why="The blank sends the head back, so the last cell is read a second time."}
p `0[1]`, then p `00[⊔]`, then halt
:::

:::answer
It halts after 5 moves with `00` on the tape.
:::
::::

:::trick{#trick-ping-pong title="Look for two boxes that play ping-pong" depth="quick"}
If one box steps right and the next box steps back left into the first, the head swings for ever.

- **Works when:** both boxes write back the symbol they read.
- **Fails when:** one of them changes its symbol. The next visit then uses another box.
- **Example:** in GATE 2003, $q_1$ on B steps left into $q_0$, and $q_0$ on 1 steps right into $q_1$.
:::

:::pyq{id="cse-2003-cs-53" view="row" title="Two states, one Halt box" tests="ex-trace,fig-trace" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q01" view="row" title="When does it reach the halt box?" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q02" view="row" title="Which inputs make it loop?" depth="quick"}
:::

## Accepts, decides, halts: what each word means

**Spot it:** the words *accepts*, *recognises*, *decides* or *halts* in the options.

A run can end in three ways: yes, no, or never. All three machines below accept exactly the same
strings, so they have **the same language**. Only one of them decides it.

:::machine{#fig-three spec="toc-09-three-machines" depth="quick"}
:::

- **Recognises (accepts) L:** says yes on every string in L, and on no other. Outside L it may run for ever.
- **Decides L:** the same, and it also says no on every string outside L. So it always halts.

::::example{#ex-words level="easy" title="Swap yes and no" depth="quick"}
M decides L. Swap its accepting and rejecting states. What does the new machine do?

:::step{why="M halts on every string, so there is always an answer to swap."}
Strings in L now get no. Strings outside L now get yes.
:::

:::answer
It decides $\overline{L}$. If M only recognised L, the strings on which it loops would still get no answer.
:::
::::

:::trick{#trick-outside title="Test the option on a string outside L" depth="quick"}
Ask what the option promises for a string that is **not** in L. Nothing: M recognises L. A “no”: M decides L.

- **Works when:** the option also promises a yes for every string in L.
- **Fails when:** it only says “M halts on every input”. M may halt with the wrong answer.
- **Example:** “M accepts every string in L” promises nothing outside L.
:::

:::pyq{id="cse-2026-2-cs-3" view="row" title="Which sentence means “decides”?" tests="ex-words,fig-three" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q03" view="row" title="Yes inside L, silence outside" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q04" view="row" title="Swapping a machine that may loop" depth="quick"}
:::

## The classic machines

**Spot it:** “what does this machine compute?”, or “design a TM for …”.

Almost every design is the same three moves: **mark something, carry it, come back.** Name the thing
that stays true after every round, and the machine explains itself.

:::machine{#fig-abc spec="toc-09-abc" depth="quick"}
:::

A palindrome is checked from both ends. The state carries one symbol across the tape.

:::machine{#fig-pal spec="toc-09-palindrome" depth="quick"}
:::

Copying uses a mark to remember which symbols are already done.

:::machine{#fig-copy spec="toc-09-copy" depth="quick"}
:::

**Rule:** a machine that crosses the tape once per symbol takes about $n^2$ moves, not $n$.

::::example{#ex-halve level="gate" title="0s whose number is a power of 2" depth="quick"}
Design a machine for $\{0^{2^k} \mid k \ge 0\}$.

:::step{why="A power of 2 can be halved again and again until 1 is left."}
In each pass, cross off every second 0 that is still there.
:::

:::step{why="Halving fails only at an odd number, and one state can remember odd or even."}
If one 0 is left, say yes. If an odd number above 1 is left, say no. Otherwise go back for another pass.
:::

:::answer
On 8 zeros: 8, 4, 2, 1, yes. On 6 zeros: 6, 3, no.
:::
::::

:::trick{#trick-rounds title="Rounds times width" depth="quick"}
For the growth of the running time, multiply the number of rounds by the length of one trip.

- **Works when:** every round crosses about the whole input.
- **Fails when:** the exact number is asked. On $a^6$ a palindrome takes 28 moves, not 36.
- **Example:** halving needs about $\log n$ rounds of $n$ moves: $n \log n$. Crossing off pairs needs about $n$ rounds: $n^2$.
:::

:::practice{id="nx-toc-09-01-q05" view="row" title="Where does the halving stop?" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q06" view="row" title="Count every move on six a's" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q09" view="row" title="How long does copying take?" depth="quick"}
:::

## What does this machine compute?

**Spot it:** a table, and “what is on the tape when M halts?”

Do not guess from the table. **Run two short inputs, then say in words what each state is for.**

:::machine{#fig-unary spec="toc-09-unary-add" depth="quick"}
:::

::::example{#ex-compute level="medium" title="From three states to one sentence" depth="quick"}
The input is $1^m{+}1^n$. What does the machine above leave on the tape?

:::step{why="Name each state by the only thing it changes."}
*join* turns + into 1. *end* changes nothing. *trim* erases one 1.
:::

:::step{why="Count the ones: that is all a number in strokes is."}
$m + n$, then $m + n + 1$, then $m + n$.
:::

:::answer
$1^{m+n}$: it adds two numbers.
:::
::::

:::trick{#trick-probe title="Two probes kill three options" depth="quick"}
Run `1` and `10`. Strike out every option that disagrees.

- **Works when:** the options give different results on your probes.
- **Fails when:** a probe is too even. On `11`, “reversed” and “unchanged” look the same.
- **Example:** a table that turns `10` into `01` may swap or reverse. On `1` one of them gives `0`, the other `1`.
:::

:::practice{id="nx-toc-09-01-q07" view="row" title="What does this machine compute?" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q08" view="row" title="Two inputs, one rule" depth="quick"}
:::

## Now build one

**Spot it:** “how many different Turing machines have …?”, or an empty table to fill.

Each row needs three choices. Press Check: a wrong table gets the shortest input it gets wrong, and you
can watch your own machine fail.

:::machine{#try-flip spec="toc-09-try-flip" depth="quick"}
:::

This one needs two states, like “add one”.

:::machine{#try-minus spec="toc-09-try-minus" depth="quick"}
:::

::::example{#ex-count level="gate" title="How many tables are there?" depth="quick"}
2 working states and 1 halting state, 3 tape symbols, moves L and R. Every box is filled. How many machines?

:::step{why="A box is what to write, where to move and the next state. The next state may be the halting one."}
One box: $3 \times 2 \times 3 = 18$ choices.
:::

:::step{why="There is a box for each working state and symbol, and the boxes are independent."}
$2 \times 3 = 6$ boxes, so $18^6$.
:::

:::answer
$18^6 = 34012224$ machines.
:::
::::

:::trick{#trick-halt-once title="The halting state counts once" depth="quick"}
It is a possible next state, so it belongs in the base. It has no row, so it is not in the exponent.

- **Works when:** every box must be filled.
- **Fails when:** boxes may stay empty. “No move” is then one more choice per box.
- **Example:** 2 working states, 1 halting, symbols 1 and ⊔: $(2 \cdot 2 \cdot 3)^{4}$, or $13^4$ with empty boxes.
:::

:::practice{id="nx-toc-09-01-q10" view="row" title="Count the tables" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One move: read, write, step left or right, change state.
- The machine stops only at a halting state or a missing move, never because the input ended.
- Tracing: find the halt boxes, then ask what must be on the tape to reach them.
- The same **configuration** twice means it runs for ever. An endless run need not repeat.
- **Recognises:** yes on L, and no or silence outside. **Decides:** yes on L, no outside, always halts.
- Designing: mark, carry, come back. Say what stays true after every round.
:::

Next: [does a stronger machine accept more?](lesson:tm-variants)
