---
id: many-kinds-of-parallel
subject: coa
chapter: inside-todays-cpu
title: The many kinds of parallel
order: 7
prerequisites: [big-and-small-cores]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch14_parallel.py."
  - "The four classes: Flynn, 1966 and 1972; Wikipedia, Flynn's taxonomy. Where the name Harvard comes from: Wikipedia, Harvard architecture."
  - "Near and far memory, 80 and 138 ns: Memory Performance of AMD EPYC Rome and Intel Cascade Lake SP Server Processors, 2022."
  - "The rules of the figures are in client/src/motion/computer/beyond/rules/together.ts."
updated: "2026-12-28"
---

A graphics chip, a server with two processors and a hall full of computers all claim the same: “We work in parallel.”

But they do very different things. A program that flies on one of them crawls on the next.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** One core cannot get much faster, so everybody builds machines that do several things at once.
- **The obvious way:** Call all of them “parallel” and hope that programs run faster.
- **Where it hurts:** A program must fit the machine. Who gives the orders? Where do the numbers lie?
- **The idea:** Ask **three questions** about any machine. How many instructions at once? How many ways to memory? And whose memory is it?
:::

:::terms{#terms}
- **SISD, SIMD, MISD, MIMD:** Single or Multiple Instruction, Single or Multiple Data.
- **Harvard:** Separate memories, or separate ways, for instructions and for data.
- **Shared memory:** Every processor can read every address.
- **Message passing:** Each computer has its own memory. Others must ask by message.
- **UMA, NUMA:** Uniform and non-uniform memory access. Is all memory equally far away?
:::

## Question 1: how many instructions, how many data?

**Picture it:** a kitchen. One cook peels one potato. Or one chef calls “cut!”, and four cooks cut. Or four cooks each make their own dish.

In 1966 Michael Flynn sorted all computers with this question. Try the four classes:

:::machine{#fig-classes spec="coa-14-classes" depth="quick"}
:::

| Class | You have met it as |
|---|---|
| SISD | The simple processor of chapters 4 to 6 |
| SIMD | Vector instructions; nearly the same idea fills a graphics chip |
| MISD | Hardly ever. Closest: flight computers that work out the same thing and vote |
| MIMD | Several cores, servers, supercomputers |

**One machine is often several of them.** A laptop has several cores (MIMD), and each has rows of adders (SIMD).

::::example{#ex-both level="medium" title="Cores times lanes" depth="quick"}
A chip has 8 cores. Each adds 8 numbers with one instruction. An array has 6,400 numbers, and each needs one addition. How many additions does each core start, if the work is shared out evenly?

:::step{why="First the cores: many instructions."}
$6{,}400 / 8 = 800$ numbers for each core.
:::

:::step{why="Then the lanes: one instruction, 8 numbers."}
$800 / 8 = 100$.
:::

:::answer
**100 instructions in place of 6,400.** Both kinds of parallel multiply: $8 \times 8 = 64$.
:::
::::

## Question 2: one way to memory, or two?

**Picture it:** a narrow door between kitchen and dining room. If the waiter carries plates out, nobody can bring orders in. A second door costs little and helps both.

Instructions and data usually lie in **one** memory: von Neumann's plan. But a pipeline wants to fetch an instruction and read a number in the same cycle:

:::machine{#fig-ports spec="coa-14-ports" depth="quick"}
:::

- **Harvard:** One memory for instructions, another for data. The name reminds of the Harvard Mark I, which read its instructions from a paper tape.
- **Pure today:** Small chips such as the AVR in an Arduino. The program lies in flash, the data in a small RAM.
- **Mixed, in your laptop:** One large memory for both, but **two level 1 caches**: one for instructions, one for data. Outside von Neumann, inside Harvard.

**Rule:** with one way in, every read or write of data costs a fetch. That is the structural hazard of the pipeline chapter.

## Question 3: whose memory is it?

| | Shared memory | Message passing |
|---|---|---|
| Who | The cores of one computer | Many computers with a network |
| How they talk | One writes, the other reads the same address | One sends, the other receives |
| Comfortable | Yes: just use the variable | No: you decide what travels |
| The danger | Two write at once; caches must agree | Waiting for a message that never comes |
| Grows to | Some hundred cores | Millions |

In a laptop all cores are equally far from the memory: that is **UMA**. A large server has two processors, and **each has its own memory modules**. Both can read everything, but the memory of the other one is further away: **NUMA**.

Processor 1 needs the pieces A and B, processor 2 needs C and D. Play it, then move the pieces:

:::lab{lab="whose-memory"}
:::

- **One thread filled it:** All pieces lie at processor 1. Its memory has all the work, the other one sleeps.
- **Each its own part:** Everything is next door, and both memories work at once.
- Most systems put a page where it is **first written**. So the thread that will use the data should also fill it.

The model is simple: 80 ns near and 140 ns far, as measured on such a server, and one piece after the other. Real memories serve many at once, but the picture stays.

::::example{#ex-average level="medium" title="A program that does not care" depth="quick"}
Near memory takes 80 ns, far memory 140 ns. A program spreads its data evenly over both processors' memories and reads them at random. How long is a read on average? What if 9 of 10 reads were near?

:::step{why="Half of the reads are far."}
$0.5 \times 80 + 0.5 \times 140 = 110$ ns.
:::

:::step{why="Only a tenth is far."}
$0.9 \times 80 + 0.1 \times 140 = 86$ ns.
:::

:::answer
**110 ns and 86 ns.** The machine is the same. Only the place of the data has changed.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
**Shared memory** is one whiteboard for the whole team. **NUMA** is a board in each of two rooms: you may read the other one, but you have to walk. **Message passing** is a team that only writes letters.
:::

:::world{#world}
- **Databases on large servers:** They split their memory by processor, so that each thread mostly stays at home.
- **Supercomputers use everything at once:** Messages between the computers, shared memory within one, and SIMD in each core and graphics chip.
- **Chips made of several pieces:** Even inside one package, some memory can be nearer than other memory.
- **Attackers and Harvard:** A program that cannot write to its own instructions is harder to take over. Laptops do it page by page: writable or executable, not both.
:::

## Where we stand now

One chip now has wide cores that overtake and guess, rows of adders, several cores of two kinds, and split caches. A CPU is built to finish **one line of work** as soon as possible.

But a screen has two million pixels, and they want to be drawn 60 times a second. None of them is in a hurry. They only want to be done **all together**. For this you would build something quite different.

:::practice{id="nx-coa-14-07-q01" view="row" title="Which class?" depth="quick"}
:::
:::practice{id="nx-coa-14-07-q02" view="row" title="One way to memory" depth="quick"}
:::
:::practice{id="nx-coa-14-07-q03" view="row" title="Near and far" depth="quick"}
:::
:::practice{id="nx-coa-14-07-q04" view="row" title="No common memory" depth="quick"}
:::
:::practice{id="nx-coa-14-07-q05" view="row" title="Which are true?" depth="quick"}
:::

:::summary{title="On one screen"}
- Flynn's question: one or many instructions, one or many data. SIMD: one order for many. MIMD: everybody has their own.
- Harvard: separate ways for instructions and data. Today: two level 1 caches in front of one memory.
- Shared memory is comfortable, message passing grows further.
- NUMA: all memory can be read, but the near one is faster. So put data where it is used.
- The next chapter is about a processor that is built for doing everything together.
:::
