---
id: what-an-isa-is
subject: coa
chapter: instructions
title: What a processor promises
order: 1
prerequisites: [instruction-cycle]
pyq_topics: [coa/isa]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The two machines of the figures are versions of N16, and every run of them is computed."
  - "Facts checked against Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendices A and K, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 2."
  - "Real machines: RISC-V Unprivileged ISA Specification, chapter “RV32I” (32 registers, load-store); Intel 64 and IA-32 Architectures Software Developer's Manual, volume 1, chapters 2 and 3."
updated: "2026-12-28"
---

You buy a new phone. Your old apps still open, although the processor inside is a different one. Buy a laptop of another kind, and a program from your old one may refuse to start.
**What must stay the same for a program to go on running, and what may change freely?**

You have seen one processor run its instructions. Now we look at the line between what it **promises** to programs and how it is **built** inside.

Scope: **GATE 2027**. Questions on instruction sets, on RISC and CISC, and on load-store machines.

:::why{#why}
- **The problem:** A program is a list of bits. It was made once, and it shall run on this year's processor and on next year's.
- **The obvious way:** Write every program for one certain machine, with all its wires and speeds in mind.
- **Where it hurts:** Each new processor would make every old program useless. In the 1950s this really happened.
- **The idea:** Write down a **promise**: these instructions exist, these are their bits, this is what they do. Programs trust the promise only. Behind it, engineers may change what they like.
:::

:::terms{#terms}
- **Instruction set architecture (ISA):** The promise: everything a machine program can see or rely on.
- **Organisation:** How a machine keeps the promise: its caches, pipeline, buses, clock. Also called microarchitecture.
- **Opcode:** The bits that say which instruction this is.
- **Compiler:** The program that turns C into the instructions of one ISA.
- **Data trip:** One word that travels between processor and memory for an operand or a result.
:::

## First at a counter

A canteen gives each dish a number. You carry a note with numbers, and you never see the kitchen.

:::machine{#fig-menu spec="coa-04-menu" depth="quick"}
:::

The list on the wall is the **ISA**. The kitchen is the **organisation**. Your note is a **compiled program**: nothing but numbers from the list.

In a real processor the list has these entries:

- the instructions, and **which bits** mean which instruction
- the registers a program can name, how many and how wide
- the ways to say where an operand is (addressing modes)
- the kinds of data, and how memory is addressed

The kitchen holds the rest: cache, clock rate, pipeline, how the control unit is made.

:::intuition{#picture title="Keep this picture" depth="quick"}
Ask one question about anything: **could a program that is already compiled notice the change, except by a clock?** If yes, it is part of the promise. If it only gets faster or slower, it is part of the kitchen.
:::

:::world{#world}
- **Intel and AMD:** They build very different chips that keep the same promise, x86-64. One copy of a program runs on both.
- **RISC-V:** An ISA without any chip: a free document. Everybody may build a processor that keeps it. It names 32 registers, and x0 is always 0.
- **Your phone app:** It is delivered for ARM. The same source, compiled for a PC, becomes other bits.
- **When the line is not sharp:** An ISA may leave a size open and let the program ask for it. And code that measures time can notice a cache after all.
:::

## Promise or construction?

**Picture it:** take the bits of a finished program and put them into a second machine. Do not compile again. Then watch which change breaks it.

:::machine{#fig-promise spec="coa-04-promise" depth="quick"}
:::

- **Cache and clock:** the result is the same, only the time differs.
- **Fewer registers:** the program names R6, and there is no R6. It breaks.
- **Exchanged opcodes:** it runs, but it subtracts where it should add. That is worse.

**Rule:** what a compiled program names or relies on is **ISA**. What only changes the time, the price or the power is **organisation**.

::::example{#ex-regs level="medium" title="Eight registers become sixteen" depth="quick"}
A new version of a processor has 16 registers instead of 8. Old programs shall still run. Is the number of registers part of the ISA, and may it change this way?

:::step{why="The compiler puts register numbers into the instructions."}
So the number is visible: it belongs to the ISA.
:::

:::step{why="Old programs only name R0 to R7, and these are still there."}
They run, if the bits of the old instructions still mean the same.
:::

:::answer
It **is** part of the ISA, and it changed by **adding**. A promise may grow. It may not take anything back.
:::
::::

**Spot it:** “which of these is part of the ISA”, “visible to the assembly programmer”, “needs recompiling”.

:::trick{#trick-twin title="The same bits in a twin machine" depth="quick"}
Imagine two machines that differ only in this one point. Run the same bits on both. If the **result** can differ, it is ISA.

- **Works when:** the program computes with data and does not measure time.
- **Fails when:** the program looks at a clock, or asks the machine for its cache size.
- **Example:** 2 cache levels or 3? Same result, later or sooner. Not ISA.
:::

::::example{#ex-clock view="row" level="easy" title="Twice the clock rate" adds="a change in time alone" depth="quick"}
Machine A runs at 1 GHz, machine B at 2 GHz. Everything else is equal. Does a program for A have to be compiled again?

:::step{why="The clock rate stands in no instruction."}
The bits are understood in the same way on B.
:::

:::answer
**No.** It gives the same result, in about half the time.
:::

:::machine{#fig-ex-clock spec="coa-04-ex-clock" depth="quick"}
:::
::::

::::example{#ex-new view="row" level="medium" title="The promise read backwards" adds="old to new works, new to old does not" depth="quick"}
The ISA got a new instruction, SLT. A program uses it. Does it run on the **older** machine without SLT?

:::step{why="The old decoder has no entry for this opcode."}
It stops there, whatever comes later.
:::

:::answer
**No.** Old programs run on new machines. New programs on old machines need not run.
:::

:::machine{#fig-ex-new spec="coa-04-ex-new" depth="quick"}
:::
::::

::::example{#ex-sort view="row" level="gate" title="Sort five cards" adds="five features at once, each tried on two machines" depth="quick"}
Size of the cache, number of registers, clock rate, the bits that mean ADD, stages of the pipeline. Which of them belong to the ISA? Sort them first, then read on.

:::machine{#fig-ex-sort spec="coa-04-sort" depth="quick"}
:::

:::step{why="Which of them does a compiled program name?"}
Registers by their number, and ADD by its bits.
:::

:::step{why="The other three only change the time."}
Cache, clock and pipeline: the same result, sooner or later.
:::

:::answer
**Number of registers** and **the bits that mean ADD**.
:::
::::

:::pyq{id="cse-2025-2-cs-18" view="row" title="Which one belongs to the ISA?" tests="fig-promise,trick-twin" depth="quick"}
:::
:::practice{id="nx-coa-04-01-q01" view="row" title="Four changes to a processor" depth="quick"}
:::
:::practice{id="nx-coa-04-01-q02" view="row" title="Two machines, one ISA" depth="quick"}
:::

## RISC or CISC?

**Picture it:** you want tea. Either one machine with one button does it all, or you have a kettle, a cup and a spoon. The button is short to press. But if you want four cups, it boils the water four times.

- **CISC** (complex instruction set): one instruction does much, and may work on memory directly.
- **RISC** (reduced instruction set): each instruction does one small thing, on registers.

:::machine{#fig-risc spec="coa-04-risc" depth="quick"}
:::

| | RISC | CISC |
|---|---|---|
| Instructions, addressing modes | few, simple | many |
| Length | one length | several lengths |
| Arithmetic | registers only | also in memory |
| Registers | many | few |
| Control unit | wired | often microprogrammed |

One thing leads to the next. If only LOAD and STORE touch memory, values must stay in registers, so there are many. If instructions are few and equally long, simple wires can decode them.

**Rule:** for $n$ results from the same two numbers in memory, a memory-to-memory machine makes $3n$ data trips, a load-store machine only

$$\text{data trips} = 2 + n$$

::::example{#ex-cups level="easy" title="Two results" depth="quick"}
Z1 = X + Y and Z2 = X − Y. How many data trips on each machine?

:::step{why="The big instruction reads both numbers and writes, every time."}
$3 \times 2 = 6$.
:::

:::step{why="The load-store machine reads X and Y once, then writes twice."}
$2 + 2 = 4$.
:::

:::answer
**6 against 4.** With one result it would be 3 against 3.
:::
::::

**Spot it:** “characteristics of RISC”, “hardwired control”, “fixed-length format”, “register-to-register”.

:::trick{#trick-simple title="Does it make the machine simpler?" depth="quick"}
For each feature ask: does it make **one instruction** simpler to decode or to carry out? Yes: RISC. Does it make one instruction do more? CISC.

- **Works when:** the question asks what is **typical** of the two families.
- **Fails when:** a real chip is meant. Many x86 chips split big instructions into small steps inside.
- **Example:** Fixed length is simpler to decode: RISC. Arithmetic in memory does more: CISC.
:::

::::example{#ex-risc-1 view="row" level="easy" title="One result, no winner" adds="with one use there is nothing to save" depth="quick"}
For Z = X + Y alone, which machine makes fewer data trips?

:::step{why="Read X, read Y, write Z. Nobody can avoid that."}
3 trips on both.
:::

:::answer
**Neither:** 3 against 3. Registers only pay when a value is used again.
:::

:::machine{#fig-ex-risc-1 spec="coa-04-ex-risc-1" depth="quick"}
:::
::::

::::example{#ex-risc-4 view="row" level="medium" title="Four results" adds="the loads are paid only once" depth="quick"}
The same X and Y are used for four results. How many data trips on each machine?

:::step{why="Three trips each time."}
$3 \times 4 = 12$.
:::

:::step{why="Two loads, then four stores."}
$2 + 4 = 6$.
:::

:::answer
**12 against 6.** The gap grows with every use.
:::

:::machine{#fig-ex-risc-4 spec="coa-04-ex-risc-4" depth="quick"}
:::
::::

::::example{#ex-family view="row" level="gate" title="Four statements" adds="statement type, judged one by one" depth="quick"}
Which are typical of RISC? I. One instruction adds a number in memory to another one in memory. II. Every instruction is 32 bits long. III. A microprogram is needed. IV. 32 general registers.

:::step{why="I and III make one instruction do more, or need more to carry it out."}
CISC.
:::

:::step{why="II and IV keep each instruction simple."}
RISC.
:::

:::answer
**II and IV.** Take the statements one by one. A single wrong one rules out most options.
:::
::::

:::pyq{id="cse-2018-cs-5" view="row" title="Three design characteristics" tests="fig-risc,trick-simple" depth="quick"}
:::
:::pyq{id="cse-1999-a-47" view="row" title="How RISC differs from CISC" tests="fig-risc,trick-simple" depth="quick"}
:::
:::practice{id="nx-coa-04-01-q03" view="row" title="Typical of a RISC machine" depth="quick"}
:::
:::practice{id="nx-coa-04-01-q04" view="row" title="Trips for five results" depth="quick"}
:::

## Write it for a load-store machine

**Picture it:** a carpenter does not saw in the store room. The boards come to the bench, are sawn there, and go back. The bench is the registers.

- Only `LOAD` and `STORE` may touch memory.
- The ALU takes both numbers from registers and leaves the result in one.

:::machine{#fig-loadstore spec="coa-04-loadstore" depth="quick"}
:::

**Rule:** for one statement in memory variables, write three groups: a `LOAD` for each variable that is read, the arithmetic on registers, one `STORE`.

::::example{#ex-check level="medium" title="Is this sequence legal?" depth="quick"}
On a load-store machine, for Z = X − Y: `LOAD R0, X`, then `SUB R1, R0, Y`, then `STORE Z, R1`.

:::step{why="Look at every line that is not LOAD or STORE."}
`SUB R1, R0, Y` names Y, and Y is in memory.
:::

:::answer
**Not legal.** Y needs a LOAD of its own, before the SUB. A right sequence has 4 lines.
:::
::::

**Spot it:** “load-store architecture”, “memory operands X, Y, Z”, and options that are short programs.

:::trick{#trick-letters title="Look for a letter in the arithmetic" depth="quick"}
Cross out every option where `ADD`, `SUB` or `MUL` names a **memory** variable. Then check the order of the rest.

- **Works when:** the question says that the machine is a load-store machine.
- **Fails when:** operands may be in memory. Then `ADD R1, X` is legal, and often shorter.
- **Example:** `ADD Z, R0, Y` names Z and Y: out.
:::

::::example{#ex-self view="row" level="easy" title="X = X + Y" adds="the same variable is loaded and stored" depth="quick"}
A variable that is read and written. How many instructions, how many data trips?

:::step{why="X and Y must both come in."}
2 LOADs.
:::

:::step{why="Add, then write the new X back."}
1 ADD, 1 STORE.
:::

:::answer
**4 instructions, 3 data trips.** X travels twice, once each way.
:::

:::machine{#fig-ex-self spec="coa-04-ex-ls-self" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="medium" title="Z = X + Y − W" adds="two operations, three loads" depth="quick"}
How many instructions does a load-store machine need?

:::step{why="Three variables are read."}
3 LOADs.
:::

:::step{why="Two operations on registers."}
ADD and SUB.
:::

:::step{why="One result goes to memory."}
1 STORE.
:::

:::answer
$3 + 2 + 1 = $ **6 instructions**, 4 data trips.
:::

:::machine{#fig-ex-three spec="coa-04-ex-ls-three" depth="quick"}
:::
::::

::::example{#ex-general view="row" level="gate" title="Count without writing" adds="a formula instead of a program" depth="quick"}
A statement reads 5 **different** variables, has 7 operators, and stores one result. X appears three times in it. How many instructions, with enough registers?

:::step{why="X is loaded once and stays in its register."}
5 LOADs, not 7.
:::

:::step{why="Each operator is one instruction."}
7.
:::

:::step{why="One result."}
1 STORE.
:::

:::answer
$5 + 7 + 1 = $ **13**. Count variables, not how often they appear.
:::
::::

:::pyq{id="cse-2026-1-cs-5" view="row" title="Z = X + Y, which sequence?" tests="fig-loadstore,trick-letters" depth="quick"}
:::
:::practice{id="nx-coa-04-01-q05" view="row" title="Find the legal sequence" depth="quick"}
:::
:::practice{id="nx-coa-04-01-q06" view="row" title="How many instructions?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-cache title="Cache is not in the promise" depth="quick"}
Cache size, cache levels, pipeline and clock are named in no instruction. They are organisation, however important they are for speed.
:::

:::trap{#trap-fewer title="Fewer kinds, not shorter programs" depth="quick"}
RISC has fewer **kinds** of instructions. Its programs often have **more** instructions than those of a CISC machine.
:::

:::summary{#summary}
- The **ISA** is the promise to programs: instructions and their bits, registers, addressing modes.
- The **organisation** keeps the promise: cache, pipeline, clock, control unit.
- Test: same bits on a twin machine. Another result means ISA, another time means organisation.
- A promise may grow. It may not take anything back.
- **RISC:** few simple instructions of one length, many registers, wired control.
- **Load-store:** only LOAD and STORE touch memory. $n$ results from two numbers cost $2 + n$ data trips.
:::
