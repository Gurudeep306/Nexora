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

These machines do not accept or reject. They write a symbol at every move. GATE now asks them mostly under
Digital Logic, as in 2021 and 2025, so those questions are here too. By the end you can say what such a machine
does, and convert one kind into the other.

:::definition{#out-def term="Mealy and Moore machines" depth="quick"}
A **Mealy** machine writes on the arrow: the output depends on the state and the symbol read. A **Moore**
machine writes in the state: the output depends on the state alone.
:::

## What does this machine do?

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

:::step{why="Read the output on each arrow into a state."}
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

:::pyq{id="cse-1994-a-3-3" view="row" title="Add numbers of any length" tests="fig-adder" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q01" view="row" title="Three numbers at once" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q02" view="row" title="Jobs a finite machine can do" depth="quick"}
:::

## The shortest input that forces a state

**Spot it:** “the initial state is unknown”, and “the shortest input sequence to reach state C”.

Put a token on **every** state. Each input moves all the tokens. Tokens that meet never part again, so
search for the shortest input that brings them together.

:::machine{#fig-merge spec="toc-03-tokens-merge" depth="quick"}
:::

::::example{#ex-merge level="medium" title="Force state C" depth="quick"}
A: 0 → A, 1 → B. B: 0 → C, 1 → B. C: 0 → A, 1 → B. Which shortest input always ends in C?

:::step{why="Try both inputs on the whole set."}
$\{A, B, C\}$ on 0 gives $\{A, C\}$. On 1 it gives $\{B\}$: all together.
:::

:::step{why="Now there is one token to lead home."}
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

:::pyq{id="cse-2009-cs-27" view="row" title="Reach a state with output 1" tests="trick-backwards" depth="quick"}
:::
:::pyq{id="cse-1995-a-48" view="row" title="Reach C from an unknown state" tests="ex-merge" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q03" view="row" title="How long must it be?" depth="quick"}
:::

## Moore to Mealy and back

**Spot it:** “convert the Mealy machine to an equivalent Moore machine”, or a count of its states.

Moore to Mealy: write each state's output on every arrow that enters it. Back again, a state entered with two
different outputs must **split** in two.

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

:::step{why="Look only at the arrows coming in."}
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

:::practice{id="nx-toc-03-06-q04" view="row" title="Length of the output" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q05" view="row" title="States after the split" depth="quick"}
:::

## Now build one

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

Next chapter: regular expressions, the same languages written as formulas.
