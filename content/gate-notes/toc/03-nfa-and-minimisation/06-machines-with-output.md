---
id: machines-with-output
subject: toc
chapter: nfa-and-minimisation
title: Moore and Mealy machines
order: 6
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, exercises 1.24 to 1.27, and Hopcroft and Ullman, section 2.7."
updated: "2026-12-22"
---

These machines do not accept or reject. They write a symbol at every move. GATE has not asked them under
Theory of Computation since 1997, so this lesson is short. The same idea returns in Digital Logic.

:::definition{#out-def term="Mealy and Moore machines" depth="quick"}
A **Mealy** machine writes on the arrow: the output depends on the state and the symbol read. A **Moore**
machine writes in the state: the output depends on the state alone.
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

:::pyq{id="cse-1995-a-48" view="row" title="Reach C from an unknown state" tests="ex-merge" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q03" view="row" title="How long must it be?" depth="quick"}
:::

## Moore to Mealy and back

**Spot it:** “convert the Mealy machine to an equivalent Moore machine”, or a count of its states.

Moore to Mealy is easy: write each state's output on every arrow that enters it. The other way, a state
that is entered with two different outputs must **split** into two copies.

:::machine{#fig-convert spec="toc-03-convert" depth="quick"}
:::

**Rule:** one Moore state for each pair (state, output on an arrow into it). That is at most
$n \times$ (number of output symbols), plus a new start if no arrow enters the old one.

:::trap{#trap-extra title="One symbol more" depth="quick"}
On $n$ input symbols a Mealy machine writes $n$ symbols. A Moore machine writes $n + 1$, because its start
state writes before anything is read. That first symbol is ignored when the two are compared.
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

:::practice{id="nx-toc-03-06-q04" view="row" title="Length of the output" depth="quick"}
:::
:::practice{id="nx-toc-03-06-q05" view="row" title="States after the split" depth="quick"}
:::

## Now build one

:::machine{#try-writer spec="toc-03-try-writer" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Mealy writes on the arrow, Moore in the state.
- A finite machine can do a job when the memory it needs has a **fixed size**. Adding: yes. Multiplying: no.
- Unknown start: a token on every state, and the shortest input that merges them.
- Moore to Mealy: same states. Mealy to Moore: one state per (state, incoming output).
- Moore writes one symbol more.
:::

Next: [regular expressions](lesson:regex), the same languages written as formulas.
