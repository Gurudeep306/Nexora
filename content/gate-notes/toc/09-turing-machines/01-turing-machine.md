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

You add 47 and 85 on paper. You look at two digits, write one down, remember a carry, and move one place to the left. At every moment you look at a small spot and keep very little in your head. In 1936 Alan Turing asked: is this **all** that calculating is?

:::why{#why-turing-machine}
- **The problem:** what does it mean that something can be computed at all? Without an exact answer, nobody can prove that something **cannot** be computed.
- **The obvious way:** take a real computer. But there are thousands of kinds, and each year they change.
- **Where it hurts:** a finite automaton is too weak, it forgets. A stack machine is too weak too, it loses what it takes off.
- **The idea:** a person with a pencil, an eraser and enough paper. Look at one square, write, go one step left or right, and remember only which step you are in. That is all, and it is enough for everything a computer can do.
:::

:::viz{#story-sum-viz spec="toc-09-story-sum" mode="animate"}
:::

:::terms{#terms-turing-machine}
- **Tape:** the paper, one row of cells without end.
- **Cell:** one square with one symbol.
- **Blank ⊔:** the sign for an empty cell.
- **Head:** the place you look at. It reads and writes there.
- **State:** what you are doing just now, such as “carry a 1”.
- **$\delta$:** the table of moves. For each state and symbol it says what to do.
- **To halt:** to stop, because the table has nothing more to do.
- **Configuration:** a photograph of everything: state, tape and place of the head.
:::

:::world{#world-turing-machine}
- **Every program you use** can be carried out by such a machine. It would be very slow, but the result would be the same.
- **Your computer is less:** its memory ends somewhere, the tape does not.
- **The frozen window:** a program that does not answer may be working or may be caught in a loop. That question begins here, and Chapter 10 answers it.
:::

**Where we are:** a DFA had only states. A PDA had a pile as well. Now the memory may be read **anywhere**. After this no stronger machine follows, only the question what even this one cannot do.

## One head on an endless tape

**Try it on `1011`, which is eleven.** Add one: start at the right, turn 1 into 0 and go left, again 1 into 0, then 0 into 1, and stop. The tape says `1100`, twelve.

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

**Picture it:** you play a board game alone, and the rules hang on the wall. State and symbol tell you which line to read. Do exactly what it says, even if it looks foolish.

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

:::step{why="The brackets mark the cell under the head, and only that cell can change."}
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

::::example{#ex-missing-box view="row" level="easy" title="A box that is not there" adds="a missing move is a no" depth="quick"}
For which strings does M say yes?

| | 0 | 1 | ⊔ |
|:-:|:-:|:-:|:-:|
| p | p, 0, R | q, 1, R | yes |
| q | p, 0, R |  | yes |

:::step{why="Every other box moves right, so M always reaches the empty box or the end."}
The empty box is q on 1. State q means: the last symbol was 1.
:::

:::answer
Exactly the strings without `11`. The empty box halts and says no.
:::

:::machine{#fig-ex-missing-box spec="toc-09-missing-box" depth="quick"}
:::
::::

::::example{#ex-blank-start view="row" level="medium" title="Start on an empty tape" adds="no input does not mean no work" depth="quick"}
M starts in A on a tape of blanks. How many 1s are there when it halts?

| | 1 | ⊔ |
|:-:|:-:|:-:|
| A | B, 1, L | B, 1, R |
| B | halt, 1, R | A, 1, L |

:::step{why="Every blank that is read becomes a 1."}
A, B, A, B, A read ⊔, ⊔, 1, ⊔, ⊔
:::

:::step{why="The only halting box is B on 1, and now B stands on a 1."}
The sixth move halts.
:::

:::answer
**4** ones after 6 moves. No machine with two working states and these two symbols leaves more and still halts.
:::

:::machine{#fig-ex-blank-start spec="toc-09-blank-start" depth="quick"}
:::
::::

::::example{#ex-odd-ones view="row" level="gate" title="On how many inputs does it halt?" adds="count the halting inputs without tracing them" depth="quick"}
On how many of the 16 strings of length 4 does M halt?

| | 0 | 1 | ⊔ |
|:-:|:-:|:-:|:-:|
| p | p, 0, R | q, 1, R | p, ⊔, R |
| q | q, 0, R | p, 1, R | halt |

:::step{why="A 1 changes the state, a 0 does not."}
p means an even number of 1s so far, q an odd number.
:::

:::step{why="The head never turns back, so the state on the first blank decides."}
In q it halts. In p it walks over blanks for ever.
:::

:::answer
On the strings with an odd number of 1s: $4 + 4 = $ **8**.
:::

:::machine{#fig-ex-odd-ones spec="toc-09-odd-ones" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-53" view="row" title="Two states, one Halt box" tests="ex-trace,fig-trace" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q01" view="row" title="When does it reach the halt box?" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q02" view="row" title="Which inputs make it loop?" depth="quick"}
:::

## Accepts, decides, halts: what each word means

**Picture it:** you ask three shops whether they have a part. All three say yes if they have it. If not, the first says no, the second sends you away without a word, and the third keeps you waiting for ever.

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

::::example{#ex-halts-but-wrong view="row" level="easy" title="Always halts, still not a decider" adds="halting is only half of deciding" depth="quick"}
L is the set of strings of even length. A says yes to every input. Does A decide L? Does A recognise L?

:::step{why="`0` has odd length, so it is not in L."}
A says yes to `0`. That is a wrong yes.
:::

:::answer
Neither. A decides another language: $\Sigma^*$. Machine B gives the right answer both times.
:::

:::machine{#fig-ex-halts-but-wrong spec="toc-09-halts-but-wrong" depth="quick"}
:::
::::

::::example{#ex-repair view="row" level="medium" title="One bad machine, one good language" adds="the machine may loop although the language is easy" depth="quick"}
A loops on every string that does not start with 1, and accepts the rest. Is its language recursive?

:::step{why="The class belongs to the language, not to the machine."}
Ask: is there **some** machine that always answers?
:::

:::step{why="B reads one symbol and says yes or no."}
B decides the same language.
:::

:::answer
Yes, even regular. One looping machine proves nothing about L.
:::

:::machine{#fig-ex-repair spec="toc-09-repair" depth="quick"}
:::
::::

::::example{#ex-clock view="row" level="gate" title="Yes within n² moves" adds="a known time limit turns silence into a no" depth="quick"}
M recognises L. Every $w \in L$ is accepted within $|w|^2$ moves. Outside L, M may loop. Is L recursive?

:::step{why="A yes would have come by then."}
Run M on w, but only for $|w|^2$ moves.
:::

:::step{why="Counting moves is itself a simple computation, so the new machine always halts."}
No yes so far? Say no.
:::

:::answer
Yes. Any limit that you can **compute** is enough.
:::
::::

:::pyq{id="cse-2026-2-cs-3" view="row" title="Which sentence means “decides”?" tests="ex-words,fig-three" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q03" view="row" title="Yes inside L, silence outside" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q04" view="row" title="Swapping a machine that may loop" depth="quick"}
:::

## The classic machines

**Picture it:** you compare two long lists by hand. You cross out a name here, look for it over there, cross it out too, and come back. The crosses do the remembering for you.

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

::::example{#ex-ends-equal view="row" level="easy" title="First and last letter" adds="the state is a pocket for one letter" depth="quick"}
Design a machine for the strings over $\{a, b\}$ whose first and last letters are equal. How many moves does it need on n letters?

:::step{why="The tape need not change: one letter fits into the state."}
Read the first letter, keep it in the state, walk right.
:::

:::step{why="The first blank says that the end was one step back."}
Step left and compare.
:::

:::answer
$n + 2$ moves: n to the blank, one back, one to answer.
:::

:::machine{#fig-ex-ends-equal spec="toc-09-ends-equal" depth="quick"}
:::
::::

::::example{#ex-equal-ab view="row" level="medium" title="As many a’s as b’s, in any order" adds="the partner may stand on either side" depth="quick"}
Design a machine for the strings with as many a’s as b’s, such as `abba`.

:::step{why="The first letter left tells which partner is wanted."}
Cross off the first letter that is left. Remember “need b” or “need a”.
:::

:::step{why="That letter is its partner, so the pair is done and the next pair can start."}
Cross it off, go back to the left end, start again.
:::

:::answer
Yes when nothing is left. No when a letter finds no partner. After every round, equally many of both are crossed off.
:::

:::machine{#fig-ex-equal-ab spec="toc-09-equal-ab" depth="quick"}
:::
::::

::::example{#ex-copy-check view="row" level="gate" title="How often is the # crossed?" adds="carry letters over a border and count the trips" depth="quick"}
A machine checks $w\#w$ by carrying one letter per round. How often does the head step over # when it accepts and $|w| = 5$?

:::step{why="One trip carries the letter over, one brings the head back."}
Each letter costs 2 crossings: 10.
:::

:::step{why="After the last letter the right part must be checked too."}
One more crossing.
:::

:::answer
**11**, in general $2|w| + 1$. A stack cannot do this check, because it returns w in reverse.
:::

:::machine{#fig-ex-copy-check spec="toc-09-copy-check" depth="quick"}
:::
::::

:::practice{id="nx-toc-09-01-q05" view="row" title="Where does the halving stop?" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q06" view="row" title="Count every move on six a's" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q09" view="row" title="How long does copying take?" depth="quick"}
:::

## What does this machine compute?

**Picture it:** a machine from the attic without a manual. Do not take it apart at once. Put in something small and look at what comes out.

**Spot it:** a table, and “what is on the tape when M halts?”

Do not guess from the table. **Run two short inputs, then say in words what each state is for.**

:::machine{#fig-unary spec="toc-09-unary-add" depth="quick"}
:::

::::example{#ex-compute level="medium" title="From three states to one sentence" depth="quick"}
The input is $1^m{+}1^n$. What does the machine above leave on the tape?

:::step{why="Each state changes only one thing, so its job fits in a few words."}
*join* turns + into 1. *end* changes nothing. *trim* erases one 1.
:::

:::step{why="A number in strokes is its count of 1s. *join* adds one and *trim* takes one away."}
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

::::example{#ex-parity view="row" level="easy" title="A long input, a short answer" adds="the answer can replace the input" depth="quick"}
What is on the tape when M halts on $1^n$?

| | 1 | ⊔ |
|:-:|:-:|:-:|
| p | q, ⊔, R | halt, 0 |
| q | p, ⊔, R | halt, 1 |

:::step{why="Every stroke is erased and the state changes."}
p: an even number erased. q: an odd number.
:::

:::answer
One symbol: $n \bmod 2$.
:::

:::machine{#fig-ex-parity spec="toc-09-parity" depth="quick"}
:::
::::

::::example{#ex-negate view="row" level="medium" title="Two phases from the right end" adds="name the moment when the job changes" depth="quick"}
M walks to the right end. Then it goes left: it copies 0s, copies the first 1, and flips every bit after that. What does it make of `010100`?

:::step{why="The end 100 is copied: two 0s and the first 1."}
`100` stays.
:::

:::step{why="The rest is flipped."}
`010` becomes `101`.
:::

:::answer
`101100`. This is the **two’s complement**, the negative number in 6 bits.
:::

:::machine{#fig-ex-negate spec="toc-09-negate" depth="quick"}
:::
::::

::::example{#ex-subtract view="row" level="gate" title="What if the second number is larger?" adds="test the case where one side runs out" depth="quick"}
On $1^m\#1^n$ each round erases one stroke at the right end and one at the left end. If the left number runs out, M erases the rest. What remains?

:::step{why="A round takes 1 from both numbers."}
After n rounds $m - n$ strokes are left, if $m \ge n$.
:::

:::step{why="If m < n, the machine wipes everything."}
The tape is empty: 0.
:::

:::answer
$\max(m - n, 0)$. An option that says $m - n$ or $|m - n|$ fails on `1#111`.
:::

:::machine{#fig-ex-subtract spec="toc-09-subtract" depth="quick"}
:::
::::

:::practice{id="nx-toc-09-01-q07" view="row" title="What does this machine compute?" depth="quick"}
:::
:::practice{id="nx-toc-09-01-q08" view="row" title="Two inputs, one rule" depth="quick"}
:::

## Now build one

**Picture it:** you write a note for somebody who takes over from you in the middle. Each state is one line of it: “I am looking for the end”, “I am carrying a 1”.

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

::::example{#ex-double view="row" level="easy" title="Double a binary number" adds="writing on a blank makes the output longer" depth="quick"}
Build a machine that turns n into 2n, in binary.

:::step{why="Doubling in binary is what multiplying by 10 is in base 10."}
Add one 0 at the end.
:::

:::answer
One state: walk right over 0 and 1, write 0 on the first blank, halt.
:::

:::machine{#fig-ex-double spec="toc-09-try-double" depth="quick"}
:::
::::

::::example{#ex-even-length view="row" level="medium" title="Even or odd length" adds="two boxes in a row may be the same" depth="quick"}
Build a decider for the strings of even length over $\{0, 1\}$.

:::step{why="The letters do not matter, only how many there are."}
Two states: *even* and *odd*. Each symbol changes the state.
:::

:::step{why="A decider needs both answers."}
On the blank: *even* says yes, *odd* says no.
:::

:::answer
In every row the boxes for 0 and 1 are the same.
:::

:::machine{#fig-ex-even-length spec="toc-09-try-even-length" depth="quick"}
:::
::::

::::example{#ex-count-right view="row" level="gate" title="Tables with a rule" adds="a restriction shrinks one factor of the base" depth="quick"}
2 working states, 1 halting state, 3 symbols, moves L and R, every box filled. How many tables never move left **and** never change the tape?

:::step{why="What to write is fixed by what is read, and so is the direction."}
One box: $1 \times 1 \times 3 = 3$ choices.
:::

:::step{why="The number of boxes has not changed."}
$2 \times 3 = 6$ boxes.
:::

:::answer
$3^6 = 729$ of the $18^6$ tables.
:::
::::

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
