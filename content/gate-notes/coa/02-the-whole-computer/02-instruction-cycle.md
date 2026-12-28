---
id: instruction-cycle
subject: coa
chapter: the-whole-computer
title: How one instruction runs
order: 2
prerequisites: []
pyq_topics: [coa/isa]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The machine N16 is ours; every step of it is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapters 2 and 7, and Patterson and Hennessy, Computer Organization and Design, chapter 4."
updated: "2026-12-28"
---

You press a key, and a letter appears. In between, the processor ran thousands of instructions. It never saw your program: only **one instruction at a time**.
How does it know what to do, and what comes next?

By now you know the parts of a computer. In this lesson they start to work together. Everything after it, from pipelines to interrupts, is a change to the few moves you see here.

Scope: **GATE 2027**. Every later chapter stands on this lesson.

:::why{#why}
- **The problem:** A program has a million instructions. They stand in memory, and the processor has room for a handful of words.
- **The obvious way:** Give the processor the whole program at once, so that it can look anything up.
- **Where it hurts:** One instruction of 16 bits needs 16 wires. A million of them would need 16 million wires, all for the one instruction that is at work now.
- **The idea:** Fetch **one** instruction, do it, then fetch the next. All the processor has to remember is **where it is**. One small register is enough for that.
:::

:::terms{#terms}
- **Address:** The number of a place in memory.
- **Word:** What one place holds, and what one trip to memory brings.
- **PC, program counter:** The register with the address of the next instruction.
- **MAR, memory address register:** Holds the address that memory shall open.
- **MDR, memory data register:** Holds the word that has just come, or is about to go. Some books call it MBR.
- **IR, instruction register:** Holds the instruction that is running now.
- **Operation code (opcode):** The bits of an instruction that say what to do.
:::

## First as a person would do it

Ravi has to follow a list. He sees one line at a time, so he keeps a **finger** on it. His slate holds only a few numbers, and everything else is in numbered boxes.

:::machine{#fig-recipe spec="coa-02-recipe" depth="quick"}
:::

For each line he did the same three things:

1. **Fetch:** read the line under the finger, and move the finger on.
2. **Decode:** understand what the line asks for.
3. **Execute:** do it. Sometimes he had to walk to a box, sometimes not.

That is all a processor does, a few billion times a second. This round is the **instruction cycle**.

## The same round in the machine

Here is the same story with real parts. The finger is **PC**, the slate is the **registers**, the boxes are **memory**. Tap a part to read what it does.

:::machine{#fig-parts spec="coa-02-parts" depth="quick"}
:::

Now let it run. The program adds the numbers at 5 and 6 and stores the sum at 7. Watch where the instruction goes, and when PC changes.

:::machine{#fig-cycle spec="coa-02-cycle" depth="quick"}
:::

**Fetch is the same for every instruction.** In short form, with an arrow for “is copied into”:

| Move | Why it is needed |
|---|---|
| MAR ← PC | Memory is asked through MAR only |
| MDR ← Memory[MAR] | The word comes back over the data bus |
| IR ← MDR | MDR must be free again for data |
| PC ← PC + 1 | The next instruction stands right behind this one |

What comes after the fetch depends on the opcode. Press + in the figure and compare:

- `LOAD` goes to memory a second time, for its number.
- `ADD` stays inside the processor. Both numbers are in registers already.
- `STORE` goes to memory too, but the word travels the other way.

:::intuition{#picture title="Keep this picture" depth="quick"}
An instruction and a number look exactly the same in memory: 16 bits. Only **when** a word is read makes the difference. What arrives during a fetch goes to IR and is obeyed. What arrives later goes to a register and is calculated with.
:::

:::world{#world}
- **Your phone:** Its processor has several cores. Each has a PC of its own, and goes round this cycle by itself.
- **A debugger:** “Step” runs one line and stops. The arrow at the left of your code is the PC, shown to you.
- **A crash report:** “Illegal instruction at 0x4005d0” means that PC led to a word that is no instruction, usually after a wrong jump.
- **When it is not this simple:** Fast processors work on many instructions at once. They still have to leave everything as if the cycle had run one by one.
:::

## Where does PC point?

**Picture it:** you walk along a street where every house is three doors wide. You always stop at the first door of a house. Start at door 300, and you can only ever stand at 303, 306, 309. Nobody will meet you at 304.

- The doors are bytes, and a house is one instruction.
- PC always steps on by the **length of the instruction it has just fetched**.

:::machine{#fig-pc spec="coa-02-pc" depth="quick"}
:::

**Rule:** while an instruction runs, PC already holds the address of the **next** one:
$$\text{PC} = \text{address of this instruction} + \text{its length}$$
If all instructions are $s$ long and none jumps, then after $k$ of them $\text{PC} = \text{start} + k \cdot s$.

The length is counted in the units of an address. If memory is numbered in bytes, it is counted in bytes. If every address names a word, it is counted in words.

::::example{#ex-stride level="easy" title="Five instructions later" depth="quick"}
Memory is byte addressable. Instructions are 32 bits long, and the program starts at 1000. What is in PC when the 5th instruction has just been fetched?

:::step{why="An address names a byte, so the length must be in bytes."}
$32 / 8 = 4$ bytes.
:::

:::step{why="PC moves on in the fetch, also in the fetch of the 5th."}
$1000 + 5 \times 4 = 1020$.
:::

:::answer
**1020**, the address of the 6th instruction. Check: the 1st stands at 1000, so the 6th stands five lengths further.
:::
::::

**Spot it:** “legal value of the program counter”, “which address is saved”, “the value of PC during the execution of …”. All of them ask for this one rule.

:::trick{#trick-stride title="Start plus a multiple" depth="quick"}
Subtract the start address, then divide by the length of an instruction. A remainder means that PC can never hold this value.

- **Works when:** all instructions have the same length. Jumps change nothing, because they land on instructions too.
- **Fails when:** lengths differ. Then add them up, one after the other.
- **Example:** start 300, 3 bytes: is 401 legal? $101 = 33 \times 3 + 2$, so no.
:::

::::example{#ex-units view="row" level="easy" title="Words instead of bytes" adds="the length is counted in units of the address" depth="quick"}
The same program, but now every address names a **word** of 32 bits. It starts at 1000. What is in PC when the 5th instruction has just been fetched?

:::step{why="One instruction fills exactly one word, and a word has one address."}
The length is 1.
:::

:::answer
$1000 + 5 \times 1 = $ **1005**. Always look for “byte addressable” or “word addressable” first.
:::
::::

::::example{#ex-mixed view="row" level="medium" title="Instructions of different lengths" adds="lengths are added one by one" depth="quick"}
I1 and I3 are 4 bytes long, I2 and I4 are 8. The program starts at 1000. What does PC hold while I3 runs?

:::step{why="Add the length of everything that has been fetched, including I3 itself."}
$1000 + 4 + 8 + 4 = 1016$.
:::

:::answer
**1016**, where I4 begins. An interrupt during I3 would save exactly this address.
:::

:::machine{#fig-ex-mixed spec="coa-02-ex-mixed" depth="quick"}
:::
::::

::::example{#ex-jump view="row" level="gate" title="A jump counts from the next instruction" adds="PC has already moved when the jump is worked out" depth="quick"}
In N16, `BNE R1, R0, −3` stands at address 3 and jumps. Which instruction runs next?

:::step{why="The fetch has moved PC on already."}
PC is 4, not 3.
:::

:::step{why="A taken jump adds its distance to that."}
$4 + (-3) = 1$.
:::

:::answer
The one at **address 1**. Whoever starts from 3 gets 0, one instruction too early.
:::

:::machine{#fig-ex-jump spec="coa-02-ex-jump" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-9" view="row" title="Which program counter is legal?" tests="fig-pc,trick-stride" depth="quick"}
:::
:::practice{id="nx-coa-02-02-q01" view="row" title="PC after a few instructions" depth="quick"}
:::
:::practice{id="nx-coa-02-02-q02" view="row" title="Which values are possible?" depth="quick"}
:::
:::practice{id="nx-coa-02-02-q03" view="row" title="Lengths that differ" depth="quick"}
:::

## How often does it go to memory?

An instruction seems to be one piece of work. But memory is far slower than the processor, so its time depends mostly on the **number of trips**.

**Picture it:** you ask in an office for a file. The clerk says: “The number of the shelf is written in the book over there.” You walk to the book, read the number, then walk to the shelf. That was two walks for one file. If the clerk had told you the shelf at once, it would have been one.

- A **trip** is one word over the data bus, there or back.
- Work inside the processor is no trip: registers, the ALU, adding to an address.

:::machine{#fig-trips spec="coa-02-trips" depth="quick"}
:::

**Rule:** count in this order, and add up:

1. **Fetch:** one trip for each **word of the instruction**.
2. **Each operand that is read:** in a register or in the instruction 0, in memory 1, **indirect** (`@`) 2.
3. **The result:** in a register 0, in memory 1.

`ADD A, B` reads **both** A and B and then writes A. `MOV A, B` reads only B.

::::example{#ex-count level="medium" title="Count for ADD R1, @B" depth="quick"}
The instruction is 2 words long. The second word is the address B. How many trips in all?

:::step{why="Fetch first: one trip for each word."}
2 trips.
:::

:::step{why="@B is indirect: B holds an address, and the operand stands there."}
2 trips: the address, then the operand.
:::

:::step{why="R1 is a register, for reading and for the result."}
0 trips.
:::

:::answer
**4 trips**: 2 to fetch, 2 to execute. Check: with `B` instead of `@B` it would be one less.
:::
::::

**Spot it:** “memory cycles”, “memory references” or “memory accesses”, together with `@`, `A[R0]` or an instruction of several words.

:::trick{#trick-trips title="Words, reads, writes" depth="quick"}
Write three numbers in a row: words of the instruction, reads, writes. Then see which part is asked. “During the **execution** cycle” leaves the first number out.

- **Works when:** one trip brings one word, and there is no cache in the question.
- **Fails when:** a trip brings more than a word, or an operand is longer than a word. Then divide by what one trip brings, and round up.
- **Example:** `MOV A, B` with 3 words: 3, 1, 1. In all 5, in execution 2.
:::

::::example{#ex-both view="row" level="easy" title="ADD A, B" adds="the destination is read too, then written" depth="quick"}
Three words long, both operands in memory. How many trips?

:::step{why="Write the three numbers: words, reads, writes."}
3 words, 2 reads (A and B), 1 write (A).
:::

:::answer
**6 trips.** The forgotten one is nearly always the read of A.
:::

:::machine{#fig-ex-both spec="coa-02-ex-both" depth="quick"}
:::
::::

::::example{#ex-pointer view="row" level="medium" title="In C it is one star" adds="the same trips in a language you know" depth="quick"}
`p` is a pointer in memory, `x` is kept in R1. The compiler turns `x = *p;` into the 2-word instruction `MOV R1, @p`. How many trips, and which of them would `x = p[1];` add?

:::step{why="Fetch, then the pointer, then what it points to."}
2 + 1 + 1 = 4.
:::

:::step{why="p[1] adds 1 to the pointer inside the processor."}
No further trip, if the machine can do both in one instruction.
:::

:::answer
**4 trips**, and `p[1]` adds none. Adding to an address is work for the ALU, not for memory.
:::

:::machine{#fig-ex-pointer spec="coa-02-ex-pointer" depth="quick"}
:::
::::

::::example{#ex-loop view="row" level="gate" title="A whole program in trips" adds="add up over all instructions that run" depth="quick"}
Every N16 instruction is one word. The program of the big figure is `LOAD, LOAD, ADD, STORE, HALT`. How many trips does it make?

:::step{why="Each instruction is fetched once."}
5 trips.
:::

:::step{why="LOAD and STORE have one operand in memory, ADD has none."}
$2 + 0 + 1 = 3$ trips.
:::

:::answer
**8 trips** for 5 instructions. In a loop, count every pass: an instruction that runs ten times is fetched ten times.
:::
::::

:::pyq{id="cse-2005-cs-65" view="row" title="Memory cycles of ADD A[R0], @B" tests="fig-trips,trick-trips" depth="quick"}
:::
:::practice{id="nx-coa-02-02-q04" view="row" title="Two words, one operand in memory" depth="quick"}
:::
:::practice{id="nx-coa-02-02-q05" view="row" title="Order of the moves" depth="quick"}
:::
:::practice{id="nx-coa-02-02-q06" view="row" title="Trips of a loop" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-pc title="PC is one ahead" depth="quick"}
While an instruction runs, PC does **not** hold its address any more. Distances of jumps and saved addresses all start from the next instruction.
:::

:::trap{#trap-fetch title="Fetching costs trips too" depth="quick"}
An instruction of three words needs three trips before anything happens. Leave them out only when the question asks for the **execution** cycle alone.
:::

:::summary{#summary}
- A processor repeats one round: **fetch, decode, execute**.
- Fetch is always the same: MAR ← PC, MDR ← memory, IR ← MDR, PC moves on.
- PC moves by the length of the instruction, and is one instruction ahead of the work.
- Legal PC values: start plus multiples of the length, if all lengths are equal.
- Trips: words of the instruction, then reads, then writes. Indirect costs two.
- The same word is an instruction or a number. Only the moment of reading decides.
:::
