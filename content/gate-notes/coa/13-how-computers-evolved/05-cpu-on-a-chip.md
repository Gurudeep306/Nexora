---
id: cpu-on-a-chip
subject: coa
chapter: how-computers-evolved
title: A whole processor on one chip
order: 5
prerequisites: [memory-evolves]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch13_steps.py."
  - "System/360: IBM, ibm.com/history/system-360, and Wikipedia, IBM System/360 and IBM System/360 Model 30 (8-bit data path)."
  - "4004: Intel, The Story of the Intel 4004."
updated: "2026-12-28"
---

You buy a new laptop. Your old programs still run on it, although every part inside is different. Who promised that?

And how did a machine that filled a room get onto a piece of silicon smaller than a fingernail? Both answers come from the years 1964 to 1971.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** Around 1960 each computer model has its own instructions. A company that grows and buys a larger one must write **all its programs again**.
- **The obvious way:** Never change the machine, or translate everything each time.
- **Where it hurts:** The programs soon cost more than the computers. Even one maker, IBM, had several families that could not run each other's programs.
- **The idea:** First agree on **what the instructions mean**, on paper. Then build as many different machines as you like that keep to it.
:::

:::terms{#terms}
- **Architecture (instruction set):** The promise to the program: which instructions there are, and what each one does.
- **Implementation:** How one model keeps that promise inside.
- **Compatible:** Runs the same programs with the same results.
- **Data path:** The way numbers take through registers and adder. Its **width** is how many bits go at once.
- **Microprocessor:** A processor on a single chip.
:::

## One promise, many machines

On 7 April 1964 IBM announced the **System/360**: six models, the largest about fifty times as fast as the smallest, and all of them ran the same programs. The bet was huge, because it made all of IBM's own older machines out of date.

How can a small, cheap machine run a program made for a large one? Add two numbers of 32 bits and see:

:::machine{#fig-widths spec="coa-13-widths" depth="quick"}
:::

- The small Model 30 worked on **8 bits** at a time. It had to go round four times.
- A large model takes all bits at once. More adder costs more money and saves time.
- The program sees **no difference** but the time.

:::intuition{#picture title="Keep this picture" depth="quick"}
A recipe says: “Mix the flour with the eggs.” A small kitchen does it by hand in four bowls, one after the other. A factory does it in one large machine.

The recipe is the **architecture**. The kitchen is the **implementation**. As long as the cake is the same, nobody has to write a new recipe.
:::

:::world{#world}
- **Your laptop:** If its processor is from Intel or AMD, it keeps a promise that goes back to 1978. The two companies build very different insides for the same instructions.
- **Your phone:** Nearly all phones use the instructions of Arm. Many companies build their own cores for them.
- **A byte:** That a byte has 8 bits everywhere is a gift of the System/360.
- **When the promise is broken:** Apple changed from Intel to Arm in 2020. It needed a program that translates the old instructions into new ones.
:::

## Architecture or implementation?

**Picture it:** a maker brings a new chip. The cache is twice as large, the clock is higher, and there is one new instruction. Which of these must a programmer know about?

- Ask: could a program get a **different result** because of it? Then it belongs to the architecture.
- If only the time changes, it is the implementation.

**Rule:** what an instruction does is architecture. How fast, with which parts and in what order inside is implementation.

::::example{#ex-which level="easy" title="Sort four changes" depth="quick"}
Architecture or implementation: (1) 16 registers instead of 8 for the program, (2) a larger cache, (3) an adder twice as wide, (4) a new instruction for encryption?

:::step{why="A program names registers and instructions."}
(1) and (4): **architecture**.
:::

:::step{why="A program cannot see them, except by the time."}
(2) and (3): **implementation**.
:::

:::answer
1 and 4 change the promise, 2 and 3 change only how it is kept.
:::
::::

::::example{#ex-passes level="medium" title="How much slower is the small one?" depth="quick"}
A 64-bit number is added on a data path of 8 bits and on one of 32 bits. How many passes does each need?

:::step{why="Bits of the number, divided by bits at a time."}
$64 / 8 = 8$ and $64 / 32 = 2$.
:::

:::answer
**8 passes against 2.** For this addition the wide one is four times as fast at the same clock.
:::
::::

## From a room to one chip

**Picture it:** in 1969 the Japanese company Busicom wants chips for a new calculator and asks a small firm called Intel. The plan needs many different chips. Intel's engineers propose something else: **one** general chip that reads a program, and a program that makes it a calculator.

It is the idea of the [stored program](lesson:stored-program) again. Follow the five parts on their way:

:::machine{#fig-room spec="coa-13-room" depth="quick"}
:::

- The **Intel 4004** came in November 1971: 2,300 transistors with lines of 10 µm. It worked on 4 bits at a time.
- It was sold for calculators. Soon people put such chips into traffic lights, scales, games, and then into the first computers for a home.
- Compare it with the room: control, arithmetic and registers are all still there. Only the walls between them have gone.

::::example{#ex-digit level="medium" title="Why 4 bits for a calculator?" depth="quick"}
A decimal digit is 0 to 9. How many bits does it need, and how many passes does the 4004 need for two numbers of 8 digits?

:::step{why="Three bits reach only to 7, four reach to 15."}
4 bits hold one digit.
:::

:::step{why="One digit in each pass, from the right, with the carry."}
8 digits: 8 passes.
:::

:::answer
**4 bits, 8 passes.** It adds as you do on paper, digit by digit. For a calculator that is fast enough.
:::
::::

## The next wall

From here everything got smaller, and with it faster, for thirty years. It seemed that this would never end. Then, around 2004, the chips became too **hot**. That is the next lesson.

:::practice{id="nx-coa-13-05-q01" view="row" title="What did System/360 change?" depth="quick"}
:::
:::practice{id="nx-coa-13-05-q02" view="row" title="Architecture or not?" depth="quick"}
:::
:::practice{id="nx-coa-13-05-q03" view="row" title="Passes on a narrow data path" depth="quick"}
:::
:::practice{id="nx-coa-13-05-q04" view="row" title="What made the 4004 special?" depth="quick"}
:::
:::practice{id="nx-coa-13-05-q05" view="row" title="Two makers, one program" depth="quick"}
:::

:::summary{title="On one screen"}
- **Architecture** is the promise: what each instruction does. **Implementation** is how a model keeps it.
- System/360 (1964): one architecture, six models. Programs survive a change of machine.
- A narrow data path does the same work in more passes: passes = bits of the number ÷ width.
- 4004 (1971): control, arithmetic and registers on one chip, with 2,300 transistors.
- One general chip and a program replaced many special chips.
:::
