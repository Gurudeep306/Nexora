---
id: one-bit-alu
subject: coa
chapter: alu-design
title: One bit of an ALU
order: 1
prerequisites: []
pyq_topics: [coa/datapath]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every circuit is computed bit by bit, and checked by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 3 and appendix A, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 6."
updated: "2026-12-28"
---

`ADD`, `AND`, `OR`: a processor does them all, and one unit is behind them, the **ALU**. How can one piece of hardware do so many things?

It is less clever than you may think. It does all of them, always, and then shows you only one.

Scope: **GATE 2027**. Every data path in the next chapter has this unit at its heart.

:::why{#why}
- **The problem:** One instruction wants a sum, the next one an AND. Both take their numbers from the same registers.
- **The obvious way:** Build a circuit for each, and switch on only the one that is needed.
- **Where it hurts:** The answers all have to go to the same register. If two circuits drive one wire, one with 0 and one with 1, the wire holds rubbish.
- **The idea:** Let every circuit work all the time, and put a **multiplexer** behind them. It lets one answer through. Choosing becomes a matter of two or three wires.
:::

:::terms{#terms}
- **ALU, arithmetic and logic unit:** The part that calculates: sums, differences, AND, OR and more.
- **Bit slice:** The hardware for one bit. Many equal slices side by side make the whole unit.
- **Multiplexer:** Several inputs, one output. Its choosing wires say which input gets through.
- **Full adder:** Adds three bits, `a`, `b` and the carry that comes in. It gives a sum bit and a carry out.
- **Function code:** The bits on the choosing wires. Each pattern means one operation.
:::

## One screen, three players

Three players are connected to a television, and all three are running. The remote control starts and stops nothing. It only says whose picture you see.

:::machine{#fig-story spec="coa-05-story" depth="quick"}
:::

## The same with gates

Now the players are circuits, and the screen is the result. Both numbers go to all three circuits. Choose another one and look at what changes, and what does not.

:::machine{#fig-first spec="coa-05-first" depth="quick"}
:::

The three answers on the left never change. **Only the way through does.**

:::world{#world}
- **Your phone:** Each core has several ALUs, so that it can finish several sums in one clock cycle.
- **A pocket calculator:** Its keys + and − end up as such choosing wires.
- **Old computers:** The chip 74181 of 1970 held four slices of an ALU. Four of them side by side made 16 bits.
- **When it is not this simple:** A circuit that works for nothing still costs power. Fast chips hold the inputs of idle circuits still, so that nothing in them switches.
:::

## Choose the operation

**Picture it:** a waiter brings the whole menu to your table, and you take one plate. The kitchen has cooked everything. That sounds wasteful, but you never wait for the cooking of your own dish alone.

- One slice takes one bit of A, one bit of B and a carry.
- AND, OR and the adder all answer. `S1` and `S0` choose.

:::machine{#fig-slice spec="coa-05-slice" depth="quick"}
:::

**Rule:** each choosing wire doubles the number of patterns. So $k$ operations need

$$\lceil \log_2 k \rceil \ \text{choosing wires}$$

And since the clock cannot know which operation comes next, it must leave time for the slowest one:

$$T = T_{\text{slowest circuit}} + T_{\text{multiplexer}}$$

::::example{#ex-time level="easy" title="How long must the clock wait?" depth="quick"}
In a slice, AND and OR take 1 ns, the adder 4 ns, and the multiplexer 2 ns. After what time is the result right, whatever was asked for?

:::step{why="All three start together, so their times are not added."}
The slowest one, the adder, is ready after 4 ns.
:::

:::step{why="The multiplexer comes after them."}
$4 + 2 = 6$ ns.
:::

:::answer
**6 ns.** An AND alone would be there after 3 ns, but the clock is the same for all.
:::
::::

**Spot it:** “how many select lines”, “which output appears at the multiplexer”, or a picture with a few gates in front of a multiplexer.

:::trick{#trick-read title="Read from the multiplexer backwards" depth="quick"}
First read the choosing wires. They point at one input. Follow only this one back to its gate, and ignore the rest.

- **Works when:** you want the output for one given pattern.
- **Fails when:** the question asks for time or for the number of gates. The ignored circuits are there and count.
- **Example:** $S_1S_0 = 01$, $a = 1$, $b = 0$: input 1 is OR, so the output is 1.
:::

::::example{#ex-or view="row" level="easy" title="What comes out?" adds="only the chosen input matters" depth="quick"}
In the slice above, $a = 1$, $b = 0$, carry in = 1 and $S_1S_0 = 01$. What is the output?

:::step{why="01 points at the second input."}
That is OR: $1 \text{ OR } 0 = 1$.
:::

:::answer
**1.** The adder says $1 + 0 + 1 = 10$, so its sum bit is 0. Nobody looks at it.
:::

:::machine{#fig-ex-or spec="coa-05-ex-or" depth="quick"}
:::
::::

::::example{#ex-carry view="row" level="medium" title="The carry does not wait to be asked" adds="the carry goes past the multiplexer" depth="quick"}
All three inputs are 1. The code is changed from sum to AND. What happens to the carry out?

:::step{why="The carry wire leaves the adder directly. It never meets the multiplexer."}
$1 + 1 + 1 = 11$, so the carry stays 1.
:::

:::answer
**Nothing: it stays 1.** During an AND the carry must therefore be ignored, or the flags would be wrong.
:::

:::machine{#fig-ex-carry spec="coa-05-ex-carry" depth="quick"}
:::
::::

::::example{#ex-wires view="row" level="gate" title="One more operation" adds="counting for a whole unit" depth="quick"}
A 32-bit ALU has 8 operations. A designer adds a ninth. How many choosing wires does the unit need now, and how many inputs has each multiplexer at least?

:::step{why="3 wires make 8 patterns, and all of them are used."}
$\lceil \log_2 9 \rceil = 4$ wires.
:::

:::step{why="The same wires go to all 32 slices."}
Still 4 for the whole unit, not $32 \times 4$.
:::

:::answer
**4 wires, 9 inputs.** With 4 wires there would be room for 16, so seven more operations cost no further wire.
:::
::::

:::practice{id="nx-coa-05-01-q01" view="row" title="Output of a slice" depth="quick"}
:::
:::practice{id="nx-coa-05-01-q02" view="row" title="Choosing wires" depth="quick"}
:::
:::practice{id="nx-coa-05-01-q03" view="row" title="Time of the slowest way" depth="quick"}
:::

## The code of an operation

**Picture it:** a shop sells only one thing, tea. But you may choose what goes into it: milk, lemon, or nothing. So the menu has many names for one kettle.

- The kettle is **one adder**. It always adds A, a second number and a first carry.
- What changes is only the second number: B, B with every bit turned round, all zeros, or all ones.

:::machine{#fig-codes spec="coa-05-codes" depth="quick"}
:::

**Why all ones take one away:** $1111 + 0001 = 10000$, and only four bits are kept: 0000. A number that gives 0 together with 1 is $-1$.

**Rule:** write down what the adder really adds.

$$F = A + Y + c \qquad Y \in \{B,\ B',\ 0,\ -1\}, \quad B' = -B - 1$$

So a code is read in two moves: the wires give $Y$, the first carry adds 0 or 1.

::::example{#ex-code level="medium" title="What does the code 011 do?" depth="quick"}
In the unit above, $S_1S_0 = 01$ and the first carry is 1.

:::step{why="01 lets B through with every bit turned round."}
$Y = B' = -B - 1$.
:::

:::step{why="Put it into the rule, with c = 1."}
$F = A + (-B - 1) + 1 = A - B$.
:::

:::answer
The code 011 **subtracts**. Check: $0101 + 1100 + 1 = 1\,0010$. Four bits are kept: 0010, and $5 - 3 = 2$.
:::
::::

**Spot it:** a figure with an adder, a multiplexer or a few gates at its second input, and the question “which function is performed when …”.

:::trick{#trick-try title="Try A = 0, B = 0" depth="quick"}
Put zeros in for A and B. What comes out is the fixed part: 0, 1 or −1. Then set B = 1 and see whether the result grows, falls or stays.

- **Works when:** there is an adder behind the choice.
- **Fails when:** the output is a logic operation. Then try all four pairs of bits.
- **Example:** 0 gives $-1$, and $B = 1$ gives $-2$: the function is $A - B - 1$.
:::

::::example{#ex-inc view="row" level="easy" title="Count up without B" adds="the first carry can be the 1 that is added" depth="quick"}
Which code makes $A + 1$, if B holds something else and must not matter?

:::step{why="B must not get through, so the second number is all zeros."}
$S_1S_0 = 10$.
:::

:::step{why="The 1 comes in as the first carry."}
$c = 1$, and $F = A + 0 + 1$.
:::

:::answer
**101.** A program counter is moved on in this way.
:::

:::machine{#fig-ex-inc spec="coa-05-ex-inc" depth="quick"}
:::
::::

::::example{#ex-dec view="row" level="medium" title="Two codes with one meaning" adds="different codes can do the same" depth="quick"}
What do the codes 110 and 111 do?

:::step{why="11 lets the ones through, and they are −1."}
110: $A - 1 + 0 = A - 1$.
:::

:::step{why="The first carry takes the −1 back."}
111: $A - 1 + 1 = A$.
:::

:::answer
110 is **A − 1**, and 111 is **A**, just like 100. Eight codes, but only seven operations.
:::

:::machine{#fig-ex-dec spec="coa-05-ex-dec" depth="quick"}
:::
::::

::::example{#ex-gates view="row" level="gate" title="Gates instead of a multiplexer" adds="the same choice, written as an equation" depth="quick"}
The second input of every adder slice is $y_i = S_0 \cdot b_i + S_1 \cdot b_i'$. The first carry is 1. What does the unit do for $S_1S_0 = 00, 01, 10, 11$?

:::step{why="Put the two values in. One of b and its opposite is always 1."}
$y_i = 0,\ b_i,\ b_i',\ 1$. As numbers: $0,\ B,\ -B-1,\ -1$.
:::

:::step{why="Add A and the first carry."}
$A+1,\ A+B+1,\ A-B,\ A$.
:::

:::answer
**A + 1, A + B + 1, A − B, A.** Two ANDs and an OR do the work of the multiplexer.
:::
::::

:::practice{id="nx-coa-05-01-q04" view="row" title="Name the function" depth="quick"}
:::
:::practice{id="nx-coa-05-01-q05" view="row" title="Which codes copy A?" depth="quick"}
:::
:::practice{id="nx-coa-05-01-q06" view="row" title="Find the result in four bits" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-all title="Not chosen does not mean not working" depth="quick"}
The gates that are not chosen still switch, still need time and still count as hardware. The multiplexer hides an answer. It does not stop the work.
:::

:::trap{#trap-turn title="Turning round is not the negative" depth="quick"}
$B'$ is $-B - 1$, not $-B$. Without the first carry, a “subtraction” comes out one too small.
:::

:::summary{#summary}
- All circuits of an ALU work all the time. A **multiplexer** lets one answer through.
- $k$ operations need $\lceil \log_2 k \rceil$ choosing wires, the same ones for all slices.
- The clock waits for the slowest circuit, then for the multiplexer.
- One adder gives many operations: $F = A + Y + c$.
- $B'$ is $-B-1$, and all ones are $-1$.
- The carry out of the adder does not pass the multiplexer.
:::
