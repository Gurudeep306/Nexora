---
id: machines-with-output
subject: toc
chapter: nfa-and-minimisation
title: Moore and Mealy machines
order: 6
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, exercises 1.24 to 1.27, and Hopcroft and Ullman, section 2.7."
updated: "2026-12-22"
---

You open the fridge and a lamp is on for as long as the door is open. You close it, and at that moment it clicks. The lamp belongs to a **situation**, the click to a
**change**. A machine can speak in both ways.

:::why{#why-machines-with-output}
- **The problem:** so far a machine only says yes or no, at the end. Most machines around us do something all the time: a display counts, a robot turns, an adder writes digits.
- **The obvious way:** run a yes-or-no machine again after every symbol, and write down its answer.
- **Where it hurts:** two different answers are all you get, and most outputs are more than that: a digit, a colour, a command.
- **The idea:** let the machine **write a symbol while it works**. Either on the way from one state to the next, or as a fixed sign on each state.
:::

:::viz{#story-fridge-viz spec="toc-03-story-fridge" mode="animate"}
:::

:::terms{#terms-machines-with-output}
- **Output:** the symbol the machine writes.
- **Label 1/0 on an arrow:** read 1, write 0. The part before the stroke is the input.
- **Label q/1 in a circle:** the state q, which writes 1.
- **Carry:** what goes over to the next place when you add. In $7 + 5$ you write 2 and carry 1.
- **Least significant bit:** the last digit of a binary number, the one worth 1.
:::

:::world{#world-machines-with-output}
- **Traffic lights:** the lamps depend only on the state. That is Moore.
- **Serial adder:** two numbers arrive bit by bit, and one memory cell keeps the carry.
- **Decoders:** a remote control sends pulses, and a small machine turns them into commands.
- **Digital Logic:** these machines are built there with flip-flops and gates.
:::

:::definition{#out-def term="Mealy and Moore machines" depth="quick"}
A **Mealy** machine writes on the arrow: the output depends on the state and the symbol read. A **Moore**
machine writes in the state: the output depends on the state alone.
:::

**The same job in both ways:** write 1 whenever the last symbol was 1. The Mealy machine needs one state, with 0/0 and 1/1 on its loops. The Moore machine needs two states, one
that says 0 and one that says 1, because one circle carries one sign.

Both can do the same jobs. Mealy is often smaller. Moore is calmer, because its output changes only when the state does.

## What does this machine do?

**Picture it:** you watch somebody at work through a window. After a short while you do not note single movements any more. You say “they are sorting letters”.

**Spot it:** a diagram with labels like 1/0, and options that name a job: “complements”, “increments”,
“detects”.

Do not trace a long input. Ask what each **state remembers**, and what it does with the next symbol.

:::machine{#fig-writes spec="toc-03-writes" depth="quick"}
:::

**Rule:** to write 1 each time a pattern of length $n$ ends, overlaps allowed, a Mealy machine needs $n$ states
and a Moore machine $n + 1$.

::::example{#ex-writes level="medium" title="Name the memory" depth="quick"}
E: 0 → E/0, 1 → O/1. O: 0 → O/1, 1 → E/0. The start is E. What does it write?

:::step{why="Only a 1 moves between the states."}
E: an even number of 1's so far. O: an odd number.
:::

:::step{why="Every arrow into one state writes the same output here."}
Arrows into O write 1, and arrows into E write 0.
:::

:::answer
After each bit it writes 1 when the number of 1's so far is odd: the running parity.
:::
::::

:::trick{#trick-probe title="Feed it zeros first" depth="quick"}
Run `000` and then `001`, and work out what each option would write. Most options die on the first input.

- **Works when:** the options write different things for that input.
- **Fails when:** two options agree on it. Subtracting 1 and flipping every bit both turn 000 into 111. Try another input.
- **Example:** the number machine in the figure turns 000 into 111, so it does not add 1.
:::

::::example{#ex-flip view="row" level="easy" title="One state can be enough" adds="a machine with no memory at all" depth="quick"}
A Mealy machine has one state S: 0 → S/1 and 1 → S/0. What does it write for `0110`, and what is its job?

:::step{why="There is one state, so the machine remembers nothing."}
Each output depends only on the bit just read.
:::

:::step{why="The two labels are 0/1 and 1/0."}
0 becomes 1, and 1 becomes 0.
:::

:::answer
`1001`. It writes the 1’s complement, bit by bit.
:::

:::machine{#fig-ex-flip spec="toc-03-ex-flip" depth="quick"}
:::
::::

::::example{#ex-share-or-not view="row" level="medium" title="May two matches share a 1?" adds="overlapping and separate matches" depth="quick"}
Two machines write 1 when they find `11`. In Z both read 1 → O/0. In O the first has 1 → O/1, the second 1 → Z/1. What do they write for `1111`?

:::step{why="The first stays in O: the 1 just read can start the next match."}
Output `0111`: three matches.
:::

:::step{why="The second goes back to Z: it forgets the 1 it has used."}
Output `0101`: two matches.
:::

:::answer
`0111` with overlaps, `0101` without. One arrow makes the difference.
:::

:::machine{#fig-ex-share-or-not spec="toc-03-ex-share-or-not" depth="quick"}
:::
::::

::::example{#ex-every-second view="row" level="gate" title="Half of the ones" adds="from the diagram to a count for every input" depth="quick"}
E: 0 → E/0, 1 → O/0. O: 0 → O/0, 1 → E/1. The input has 17 ones, at any places. How many ones does the output have?

:::step{why="0-arrows are loops that write 0."}
Only the ones of the input matter.
:::

:::step{why="The ones go in turn E → O and O → E."}
Only the second of each two writes 1.
:::

:::answer
$\lfloor 17 / 2 \rfloor = 8$. The machine writes 1 at every second 1.
:::

:::machine{#fig-ex-every-second spec="toc-03-ex-every-second" depth="quick"}
:::
::::

:::pyq{id="cse-2021-2-cs-28" view="row" title="Replace the first 1 of every run" tests="ex-writes" depth="quick"}
:::
:::pyq{id="cse-2005-cs-63" view="row" title="A number, least significant bit first" tests="fig-writes" depth="quick"}
:::
:::pyq{id="cse-2002-a-30" view="row" title="One bit in, two bits out" tests="ex-writes" depth="quick"}
:::
:::pyq{id="cse-2001-b-59-a" view="row" title="Copy, then complement, then copy" tests="ex-writes" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q06" view="row" title="Name the job" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q07" view="row" title="States to find a pattern" depth="quick"}
:::

## Can a finite machine do this job?

**Picture it:** adding two long numbers on paper. You look at one column, write one digit, and keep one small number in mind. The numbers may fill the whole page. What you
keep in mind stays small.

**Spot it:** “an FSM can be designed to add two integers of any length”. True or false?

Ask what must be remembered from one digit to the next. If that is one of a **fixed number** of things, a
finite machine can do the job.

:::machine{#fig-adder spec="toc-03-adder" depth="quick"}
:::

Digits come in from the right, and only the carry is kept: 0 or 1. Multiplying two numbers of any length
fails, because what must be carried along keeps growing.

::::example{#ex-inc level="easy" title="Add 1 to a binary number" depth="quick"}
Bits arrive from the right. How many states does a machine need to write $x + 1$?

:::step{why="The 1 to be added is a carry waiting at the start."}
In state “carry 1”: read 1, write 0 and stay. Read 0, write 1 and move to “carry 0”.
:::

:::step{why="Nothing is left to add."}
In state “carry 0”: write what you read, for ever.
:::

:::answer
2 states, for a number of any length.
:::
::::

:::trick{#trick-carry title="Count the possible carries" depth="quick"}
Adding $k$ numbers, the carry is one of 0 to $k - 1$. So $k$ states are enough, for any length.

- **Works when:** the **number** of numbers is fixed.
- **Fails when:** the job is to multiply two long numbers. What is carried along has no limit, so no finite machine does it.
- **Example:** five binary numbers: carries 0 to 4, so 5 states.
:::

::::example{#ex-last-carry view="row" level="easy" title="Where does the last carry go?" adds="the input needs one more pair of zeros" depth="quick"}
The adder reads `11` and `01` from the right. After two pairs, what has it written, and is the sum complete?

:::step{why="$1 + 1 = 10$: write 0, carry 1."}
Then $1 + 0 + 1 = 10$: write 0, carry 1.
:::

:::step{why="The machine writes one bit for each pair. The carry is still in the state."}
Feed one more pair, 0 and 0. It writes 1.
:::

:::answer
It has written `00`. With the extra zeros the sum is `100`: $3 + 1 = 4$.
:::

:::machine{#fig-ex-last-carry spec="toc-03-ex-last-carry" depth="quick"}
:::
::::

::::example{#ex-times-three view="row" level="medium" title="Multiply by 3" adds="a fixed factor is a finite job" depth="quick"}
Can a finite machine multiply a binary number of any length by 3, reading from the right? How many states?

:::step{why="$3x$ is a sum of a fixed number of terms. For each bit $b$ with carry $c$, compute $3b + c$."}
Write the last bit of it, and carry the rest.
:::

:::step{why="With $c \le 2$ the largest value is $3 + 2 = 5$, and its carry is 2."}
The carries are 0, 1 and 2.
:::

:::answer
Yes, with 3 states. Multiplying two **inputs** of any length is not possible.
:::

:::machine{#fig-ex-times-three spec="toc-03-ex-times-three" depth="quick"}
:::
::::

::::example{#ex-divide-three view="row" level="gate" title="Divide by 3 from the left" adds="the state is the remainder, not the carry" depth="quick"}
Long division by 3 starts at the **left** end of a binary number. What must be remembered, and what does the machine write for `1001`?

:::step{why="In long division you carry the remainder to the next digit."}
The remainder is 0, 1 or 2: 3 states.
:::

:::step{why="With remainder $r$ and next bit $b$ the machine divides $2r + b$ by 3, writes the quotient and keeps the remainder."}
0 →(1) 1/0, 1 →(0) 2/0, 2 →(0) 1/1, 1 →(1) 0/1
:::

:::answer
`0011`, and the last state is 0: $9 / 3 = 3$, remainder 0.
:::

:::machine{#fig-ex-divide-three spec="toc-03-ex-divide-three" depth="quick"}
:::
::::

:::pyq{id="cse-1994-a-3-3" view="row" title="Add numbers of any length" tests="fig-adder" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q01" view="row" title="Three numbers at once" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q02" view="row" title="Jobs a finite machine can do" depth="quick"}
:::

## The shortest input that forces a state

**Picture it:** a cellar lamp whose chain switches between bright, dim and off. Upstairs you do not know how it is set. Can you pull so that it is surely off?
With an ordinary chain you cannot. With a reset button you can.

**Spot it:** “the initial state is unknown”, and “the shortest input sequence to reach state C”.

Put a token on **every** state. Each input moves all the tokens. Tokens that meet never part again, so
search for the shortest input that brings them together.

:::machine{#fig-merge spec="toc-03-tokens-merge" depth="quick"}
:::

::::example{#ex-merge level="medium" title="Force state C" depth="quick"}
A: 0 → A, 1 → B. B: 0 → C, 1 → B. C: 0 → A, 1 → B. Which shortest input always ends in C?

:::step{why="The set must shrink, so the first input is the one that merges."}
$\{A, B, C\}$ on 0 gives $\{A, C\}$. On 1 it gives $\{B\}$: all together.
:::

:::step{why="After the merge only one token is left to lead home."}
B on 0 goes to C.
:::

:::answer
`10`. No single input leads every state to C.
:::
::::

:::trick{#trick-backwards title="Work back from the target" depth="quick"}
Find the arrows that enter the target. If all of them read one symbol, that symbol is last. Then ask how to reach the state before it.

- **Works when:** few arrows enter the target.
- **Fails when:** the start is unknown and you follow one path only. The input must bring **every** start home.
- **Example:** in the example only B on 0 enters C, so the input ends in 0, and before it all must be in B.
:::

::::example{#ex-reset view="row" level="easy" title="One symbol is a reset" adds="equal targets in one column" depth="quick"}
A: 0 → B, 1 → A. B: 0 → C, 1 → A. C: 0 → A, 1 → A. The start is unknown. What is the shortest input that surely ends in A?

:::step{why="One column of the table shows where every state goes on that input."}
In the column of 1 every entry is A.
:::

:::answer
`1`. A column with one single state is a reset, and one symbol is enough.
:::

:::machine{#fig-ex-reset spec="toc-03-ex-reset" depth="quick"}
:::
::::

::::example{#ex-no-merge view="row" level="medium" title="Tokens that can never meet" adds="when no input can help" depth="quick"}
A: 0 → B, 1 → A. B: 0 → C, 1 → C. C: 0 → A, 1 → B. Is there an input that brings every start to one state?

:::step{why="Tokens meet only if two states go to the same target on one symbol."}
On 0 the targets are B, C, A: all different. On 1 they are A, C, B: all different.
:::

:::step{why="So three tokens stay on three different states."}
This holds after any input.
:::

:::answer
No. If every column only **rearranges** the states, the start can never be found out by force.
:::

:::machine{#fig-ex-no-merge spec="toc-03-ex-no-merge" depth="quick"}
:::
::::

::::example{#ex-slow-merge view="row" level="gate" title="The slow ring" adds="three states can need four symbols" depth="quick"}
On 0 the ring turns: A → B → C → A. On 1 only C moves, to A. What is the length of the shortest input that brings all starts together?

:::step{why="Only 1 can make tokens meet, and only the tokens on C and A."}
First symbol 1: $\{A, B\}$ is left.
:::

:::step{why="Only 1 merges, and only A with C. Zeros turn the pair until it stands there."}
0: $\{B, C\}$. 0: $\{C, A\}$.
:::

:::step{why="On 1 both A and C go to A."}
1: $\{A\}$
:::

:::answer
4, with the input `1001`. With $n$ states this kind of ring needs $(n - 1)^2$ symbols.
:::

:::machine{#fig-ex-slow-merge spec="toc-03-ex-slow-merge" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-27" view="row" title="Reach a state with output 1" tests="trick-backwards" depth="quick"}
:::
:::pyq{id="cse-1995-a-48" view="row" title="Reach C from an unknown state" tests="ex-merge" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q03" view="row" title="How long must it be?" depth="quick"}
:::

## Moore to Mealy and back

**Picture it:** a museum changes its audio guide. Before, each room had a loudspeaker. Now you hear the text at the door, when you walk in. The visitor hears the same words
in the same order.

**Spot it:** “convert the Mealy machine to an equivalent Moore machine”, or a count of its states.

Moore to Mealy: write each state's output on every arrow that enters it. Back again, a state entered with two
different outputs must **split** in two.

**Why must a state split?** One door into room A says 0, another door into room A says 1. A loudspeaker inside the room can say only one of them. So you need two
rooms: A that says 0, and A that says 1.

:::machine{#fig-convert spec="toc-03-convert" depth="quick"}
:::

**Rule:** one Moore state for each pair (state, output on an arrow into it). At most $n \times$ (number
of output symbols), plus a new start if no arrow enters the old one.

:::trap{#trap-extra title="One symbol more" depth="quick"}
On $n$ symbols a Mealy machine writes $n$, a Moore machine $n + 1$: its start state writes before anything is
read. Ignore that first symbol when you compare.
:::

::::example{#ex-convert level="medium" title="Count the copies" depth="quick"}
Mealy machine: A on 0 → A/0, A on 1 → B/1, B on 0 → A/1, B on 1 → B/1. How many states has the Moore
machine?

:::step{why="A state splits once for each different output on the arrows coming in."}
Into A: outputs 0 and 1. Into B: output 1 only.
:::

:::answer
3 states: A/0, A/1 and B/1. Both copies of A leave in the same way.
:::
::::

:::trick{#trick-entries title="Count the different entries" depth="quick"}
Write every Mealy cell as next state / output. The **different** entries are the Moore states.

- **Works when:** some arrow enters the start state.
- **Fails when:** no arrow enters the start. Then add one more state for it.
- **Example:** the entries A/0, B/1, A/1, B/1 hold three different ones: 3 states.
:::

::::example{#ex-same-length view="row" level="easy" title="Compare the two outputs" adds="the first Moore symbol is ignored" depth="quick"}
A Moore machine has a state E that writes 0 and a state O that writes 1. Each 1 changes the state, and the start is E. What does it write for `110`? And the equal Mealy machine?

:::step{why="The Moore machine writes in E before anything is read."}
E, O, E, E: output `0100`.
:::

:::step{why="The Mealy machine writes the output of the state it enters."}
Output `100`.
:::

:::answer
`0100` and `100`. They are equivalent: leave out the first Moore symbol.
:::

:::machine{#fig-ex-same-length spec="toc-03-ex-same-length" depth="quick"}
:::
::::

::::example{#ex-nothing-splits view="row" level="medium" title="When no state splits" adds="a conversion that adds no state" depth="quick"}
Z: 0 → Z/0, 1 → O/1. O: 0 → Z/0, 1 → O/1. How many states has the Moore machine?

:::step{why="Only the arrows **into** a state decide its output."}
Into Z: always output 0. Into O: always output 1.
:::

:::step{why="Every state is entered with one output only."}
Write 0 in Z and 1 in O. No copy is needed.
:::

:::answer
2 states, the same as before.
:::

:::machine{#fig-ex-nothing-splits spec="toc-03-ex-nothing-splits" depth="quick"}
:::
::::

::::example{#ex-full-split view="row" level="gate" title="Every state splits" adds="the limit n × outputs is reached" depth="quick"}
P: 0 → P/0, 1 → Q/1. Q: 0 → P/1, 1 → Q/0. How many states has the Moore machine?

:::step{why="Into P come the outputs 0 and 1."}
Two copies: P/0 and P/1.
:::

:::step{why="Into Q come 1 and 0."}
Two copies: Q/1 and Q/0.
:::

:::step{why="The start P can be either copy, since its first output is ignored."}
No new start is needed.
:::

:::answer
4 states: $2 \times 2$, the largest number possible here.
:::

:::machine{#fig-ex-full-split spec="toc-03-ex-full-split" depth="quick"}
:::
::::

:::practice{id="nx-toc-03-06-q04" view="row" title="Length of the output" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q05" view="row" title="States after the split" depth="quick"}
:::

## Now build one

Decide first what each state remembers, then what it writes. Never the other way round.

:::machine{#try-writer spec="toc-03-try-writer" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Mealy writes on the arrow, Moore in the state.
- Name what each state remembers. That tells you the job.
- A finite machine can do a job when the memory it needs has a **fixed size**. Adding: yes. Multiplying: no.
- Unknown start: a token on every state, and the shortest input that merges them.
- Moore to Mealy: same states. Mealy to Moore: one state per (state, incoming output).
- Moore writes one symbol more.
:::

Next: [regular expressions](lesson:regex), the same languages written as formulas.
