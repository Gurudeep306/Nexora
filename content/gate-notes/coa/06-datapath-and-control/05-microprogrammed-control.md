---
id: microprogrammed-control
subject: coa
chapter: datapath-and-control
title: Control from a memory
order: 5
prerequisites: [hardwired-control]
pyq_topics: [coa/datapath]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every step of the machine N16 is computed from its control signals, and checked against its instruction set."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 7, and Mano, Computer System Architecture, chapters 4, 5 and 7."
updated: "2026-12-28"
---

In the last lesson a new instruction meant new gates. In 1951 Maurice Wilkes had another thought: the steps of an instruction are a list. And lists can be **stored**.

So put a tiny program inside the processor, one that switches signals on.

Scope: **GATE 2027**. The usual question asks for the size of this small memory and the fields of its words.

:::why{#why}
- **The problem:** A processor with hundreds of instructions has thousands of terms in its equations.
- **The obvious way:** Draw the gates with great care.
- **Where it hurts:** One mistake, or one new instruction, and the gates have to be drawn again. A chip that is already sold cannot be changed at all.
- **The idea:** A step is a row of zeros and ones, one for each signal. Store these rows in a small fast memory, and read one in each cycle. To change an instruction means to change a word.
:::

:::terms{#terms}
- **Microinstruction:** One word of the control memory. It holds the signals of one step.
- **Microprogram:** All of these words. The part for one instruction is a **routine**.
- **Control memory:** The memory inside the control unit that holds them.
- **Micro PC, control address register:** Holds the address of the microinstruction that is running.
- **Next-address field:** The part of the word that says where to go on.
- **Condition field:** Chooses which flag decides about a jump.
:::

## A music box

A cylinder with pins turns, and each pin lifts one tooth of a comb. Each row of pins is a moment, each tooth a tone.

:::machine{#fig-music spec="coa-06-music" depth="quick"}
:::

Another cylinder, another song. The comb stays the same.

## The same in the processor

The rows are microinstructions, the teeth are control signals. Press “With Sub”: one word is different, and `ADD` subtracts.

:::machine{#fig-micro spec="coa-06-micro" depth="quick"}
:::

:::world{#world}
- **Updates for your processor:** Intel and AMD repair mistakes in processors that are already sold with a “microcode update”. It is loaded when the computer starts.
- **The IBM System/360:** From 1964 on, large and small machines ran the same programs. Many of them had different microprograms inside.
- **Player pianos:** Paper rolls with holes, the same idea a hundred years ago.
- **When it is not this simple:** Today only rare and long instructions of a PC come from the control memory. The common ones go through gates.
:::

## How large is the control memory?

**Picture it:** you print a book. You need the number of pages, and the width of a line. Multiply them, and you know how much paper to buy.

:::machine{#fig-size spec="coa-06-size" depth="quick"}
:::

**Rule:** work out the depth first, then the width.

$$\text{words} = \text{instructions} \times \text{steps of each}$$

$$\text{width} = \text{signals} + \lceil \log_2 \text{conditions} \rceil + \lceil \log_2 \text{words} \rceil$$

The last part is the next address. The control address register is **just as wide** as that field, because it holds the same addresses.

Backwards it works as well: a next-address field of $a$ bits reaches at most $2^a$ words.

::::example{#ex-fields level="medium" title="From the width to the size" depth="quick"}
A microinstruction has 32 bits: 20 for signals, the rest for the next address and the choice between 16 conditions. How many words has the control memory at most?

:::step{why="16 conditions at a multiplexer."}
4 bits.
:::

:::step{why="What is left is the next address."}
$32 - 20 - 4 = 8$ bits.
:::

:::answer
$2^8 = $ **256 words**, together $256 \times 32 = 8192$ bits.
:::
::::

**Spot it:** “next address field”, “MUX select field”, “status bits”, “size of the control address register”.

:::trick{#trick-size title="Words, address, rest" depth="quick"}
Always in this order: words, then $\log_2$ of them, then the rest of the width.

- **Works when:** each microinstruction names one next address, and the routines share nothing.
- **Fails when:** the fetch is shared by all instructions. Then count it once: fetch + instructions × own steps.
- **Example:** 140 instructions with 7 steps: 980 words, 10 bits.
:::

::::example{#ex-size view="row" level="easy" title="60 instructions" adds="words are no power of two" depth="quick"}
60 instructions with 5 steps each, 40 signals, one next address, no conditions. How wide is a word?

:::step{why="Words."}
$60 \times 5 = 300$.
:::

:::step{why="8 bits reach 256, too few."}
9 bits for the address.
:::

:::answer
$40 + 9 = $ **49 bits.** The address register has 9 bits.
:::

:::machine{#fig-ex-size spec="coa-06-ex-size" depth="quick"}
:::
::::

::::example{#ex-cond view="row" level="medium" title="With conditions" adds="two logarithms" depth="quick"}
64 instructions with 8 steps, 30 signals, 12 conditions. How wide is a word?

:::step{why="Words and address."}
$64 \times 8 = 512$ words: 9 bits.
:::

:::step{why="12 conditions do not fit into 3 bits."}
4 bits.
:::

:::answer
$30 + 4 + 9 = $ **43 bits.** Four of the sixteen condition codes stay unused.
:::

:::machine{#fig-ex-cond spec="coa-06-ex-cond" depth="quick"}
:::
::::

::::example{#ex-shared view="row" level="gate" title="The fetch is stored once" adds="shared words" depth="quick"}
100 instructions. The fetch has 3 microinstructions and is the same for all. Afterwards each has 4 of its own. How many bits has the next address? And without sharing?

:::step{why="Shared: the fetch counts once."}
$3 + 100 \times 4 = 403$ words: 9 bits.
:::

:::step{why="Not shared: 7 words for each."}
$700$ words: 10 bits.
:::

:::answer
**9 bits instead of 10.** So read carefully whether “7 cycles each” means 7 words each.
:::
::::

:::pyq{id="cse-2004-cs-67" view="row" title="Fields of 26 bits" tests="fig-size,ex-fields,trick-size" depth="quick"}
:::
:::pyq{id="it-2008-it-39" view="row" title="Control word and address register" tests="fig-size,trick-size" depth="quick"}
:::
:::practice{id="nx-coa-06-05-q01" view="row" title="Bits of the control memory" depth="quick"}
:::
:::practice{id="nx-coa-06-05-q02" view="row" title="How many signals fit?" depth="quick"}
:::
:::practice{id="nx-coa-06-05-q03" view="row" title="Shared or not" depth="quick"}
:::

## Which control is faster?

**Picture it:** a waiter who knows the menu by heart answers at once. Another one looks it up in a book for each question. A third one has a book written in abbreviations.

:::machine{#fig-race spec="coa-06-race" depth="quick"}
:::

**Rule:** from fast to slow:

1. **Hardwired:** a few gates.
2. **Horizontal microprogram:** read the control memory, and the bits are the signals.
3. **Vertical microprogram:** read it, then decode the codes. It is the topic of the next lesson.

The clock cycle must be long enough for the signals **and** for the work of the data path. So slower control makes every step slower.

::::example{#ex-cycle level="medium" title="What does it do to the clock?" depth="quick"}
A step of the data path takes 12 ns. The signals come after 3 ns from gates, or after 9 ns from a control memory. How much slower is the second processor?

:::step{why="First the signals, then the work."}
$3 + 12 = 15$ ns against $9 + 12 = 21$ ns.
:::

:::answer
$21 / 15 = $ **1.4 times slower.** It would be the same if the next word were already read while the current step is at work.
:::
::::

**Spot it:** “arrange in decreasing order of speed”, “advantage of microprogrammed control”.

:::trick{#trick-order title="Each step on the way costs" depth="quick"}
Count what stands between the step and its signals: gates only, a memory, a memory and a decoder. More on the way is slower.

- **Works when:** a memory takes longer than the gates it replaces. That is what exams assume.
- **Fails when:** exact times are given. Then add them up.
- **Example:** 4 gates of 2 ns are 8 ns, a memory of 5 ns wins.
:::

::::example{#ex-race view="row" level="easy" title="With given times" adds="the usual order can turn round" depth="quick"}
Gates take 2 ns each. The gates of the hardwired control are 4 deep, a decoder is 3 deep, the control memory answers in 5 ns. Order the three.

:::step{why="Add up each way."}
Gates $4 \times 2 = 8$. Wide word 5. Coded word $5 + 6 = 11$ ns.
:::

:::answer
**Wide word, gates, coded word.** With numbers, never answer from memory.
:::

:::machine{#fig-ex-race spec="coa-06-ex-race" depth="quick"}
:::
::::

::::example{#ex-routine view="row" level="medium" title="A new instruction without new gates" adds="why it is flexible" depth="quick"}
The instruction shall work out $R3 = 2 \cdot R1 + R2$. What has to change in a microprogrammed control?

:::step{why="Only the list of steps is new. Every signal exists already."}
R1 goes to Y, R1 is added, the sum goes to Y, R2 is added, the sum goes to R3.
:::

:::answer
**Five new words** in the control memory, nothing else. The figure runs them.
:::

:::machine{#fig-ex-routine spec="coa-06-ex-routine" depth="quick"}
:::
::::

::::example{#ex-choose view="row" level="gate" title="Which one would you take?" adds="weigh speed against change" depth="quick"}
(a) A processor with 30 simple instructions, as fast as possible. (b) One with 400 instructions, some with 50 steps, that must be repaired later. Which control?

:::step{why="Few and simple: short equations."}
(a) Hardwired.
:::

:::step{why="Long lists, and changes are expected."}
(b) Microprogrammed.
:::

:::answer
**Gates for (a), a memory for (b).** Processors of PCs do both: gates for common instructions, a control memory for the rare long ones.
:::
::::

:::pyq{id="cse-1999-a-44" view="row" title="Order three kinds of control" tests="fig-race,trick-order" depth="quick"}
:::
:::practice{id="nx-coa-06-05-q04" view="row" title="True statements about control" depth="quick"}
:::
:::practice{id="nx-coa-06-05-q05" view="row" title="Speed with given times" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-address title="The address is as wide as the depth needs" depth="quick"}
The next-address field depends on the number of **words**, not on the number of instructions. 140 instructions are 980 words: 10 bits, not 8.
:::

:::trap{#trap-memory title="Two memories, two program counters" depth="quick"}
PC points to an instruction in main memory. The micro PC points to a step in the control memory. One instruction moves PC once, and the micro PC many times.
:::

:::summary{#summary}
- A step is a stored word: one bit for each signal.
- The opcode chooses the routine. Each word says where to go on.
- Words: instructions times steps. A shared fetch counts once.
- Width: signals + conditions coded + next address.
- The control address register is as wide as the next address.
- Fast to slow: gates, wide words, coded words. Easy to change: the other way round.
:::
