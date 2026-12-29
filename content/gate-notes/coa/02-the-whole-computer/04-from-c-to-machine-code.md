---
id: from-c-to-machine-code
subject: coa
chapter: the-whole-computer
title: From C to machine code
order: 4
prerequisites: [program-runs]
pyq_topics: [coa/isa]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The small compiler, the assembler and the linker in the figures really work on what you type."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 2, and Patterson and Hennessy, Computer Organization and Design, chapter 2 (Translating and Starting a Program)."
  - "Past questions: GATE CSE 1994 and 2023, with their official keys where one exists."
updated: "2026-12-28"
---

Nobody writes a game in ADD and LOAD. People write `x = a + b`. But the machine knows no x, no `=` and no brackets. **Who turns your line into words the machine can obey**, and what gets lost or added on the way?

:::why{#why}
- **The problem:** People think in names and formulas. The machine takes only 16-bit words.
- **The obvious way:** Write the bits yourself. The first programmers did.
- **Where it hurts:** Insert one instruction, and everything behind it moves. Every jump now has a wrong address, and you must find them all.
- **The idea:** Translating is dull, exact work, so let programs do it. Each of them does one job and hands its file to the next.
:::

:::terms{#terms}
- **Compiler:** Turns C into assembly language.
- **Assembler:** Turns assembly language into bits.
- **Object file:** Bits with gaps, and a note about each gap.
- **Linker:** Joins several object files and fills the gaps.
- **Loader:** Puts the finished program into memory and starts it.
- **Symbol table:** The list of names with their addresses.
- **Location counter:** The address of the line the assembler is at.
- **Opcode table:** The list of all instructions, with their code and their length.
:::

## A page that is not written yet

:::machine{#fig-contents spec="coa-02-contents" depth="quick"}
:::

The printer has a problem on the very first page: a number that nobody knows yet. The way out is to **go through twice**. First count, then fill in. An assembler has the same problem and the same way out.

:::intuition{#picture title="Keep this picture" depth="quick"}
Four people work on one letter. The first translates it, the second types it, the third staples the enclosures to it and writes the page numbers, the fourth carries it to the right desk. None of them knows the whole journey.
:::

:::world{#world}
- **An app from the store:** The bits arrive ready. Only the loader still has work when you tap the icon.
- **“undefined reference”:** This message comes from the linker. Every file was correct, but one name was found in none of them.
- **One C file, two machines:** The compiler for a phone and the one for a laptop write different instructions from the same line.
- **When it is not so:** Python reads your lines while the program runs. Java is translated to bits for an imagined machine first, and to real ones at run time.
:::

## What does each program do to your program?

**Picture it:** your file on a conveyor belt with four stations.

:::machine{#fig-stages spec="coa-02-stages" depth="quick"}
:::

The first station does the hardest work. Here is a small compiler. It has never seen your line before:

:::machine{#fig-line spec="coa-02-c-line" depth="quick"}
:::

- **One line of C becomes several instructions**: fetch the values, calculate, put the result back.
- The names a, b and x are gone. Only addresses are left.

Now the assembler. It turns one line into one word, but a jump forward stops it:

:::machine{#fig-two-pass spec="coa-02-two-pass" depth="quick"}
:::

**Rule:** pass 1 finds out **where every name stands**, pass 2 **writes the bits**. To count correctly, pass 1 must know how long each instruction is, and that stands in the opcode table.

The last two stations change addresses only:

:::machine{#fig-link spec="coa-02-link" depth="quick"}
:::

::::example{#ex-count-words level="easy" title="How many words does a line need?" depth="quick"}
`x = a + b - 3;` for N16, with all variables in memory. How many instructions, and how many trips to memory for data?

:::step{why="The ALU works on registers, so a and b come first."}
2 LOAD
:::

:::step{why="One sum, one small constant that fits in the instruction."}
1 ADD, 1 ADDI
:::

:::step{why="x stands in memory."}
1 STORE
:::

:::answer
**5 instructions**, 3 trips for data. The five fetches come on top of that.
:::
::::

**Spot it:** “in the first pass”, “symbol table”, “location counter”, “which of these is done by the linker?”.

:::trick{#trick-first-pass title="Does it need an address or a length?" depth="quick"}
Is something done in pass 1? Ask what it is for. Lengths, names and the location counter belong to pass 1, the finished bits to pass 2.

- **Works when:** the assembler has two passes, and forward references are allowed.
- **Fails when:** a table serves both. The opcode table gives the **length** in pass 1 and the **code** in pass 2.
- **Example:** “The symbol table is filled in pass 2”: false. It is read there.
:::

::::example{#ex-line view="row" level="easy" title="A variable and a constant" adds="the constant needs no trip" depth="quick"}
`y = x - 5;` with x in box 30 and y in box 31. Which instructions does it become?

:::step{why="Fetch, calculate, put back."}
LOAD R1, 30 · ADDI R1, R1, −5 · STORE R1, 31
:::

:::answer
**Three.** The 5 stands in the instruction itself and comes with the fetch.
:::

:::machine{#fig-ex-line spec="coa-02-ex-line" depth="quick"}
:::
::::

::::example{#ex-lengths view="row" level="medium" title="Where does each name stand?" adds="instructions of different length" depth="quick"}
The program begins at 100. The lines take 3, 3, 2, 2 and 1 bytes. `again` names the first, `done` the last. Which addresses?

:::step{why="The location counter grows by the length of each line."}
100, 103, 106, 108, 110
:::

:::answer
`again` = **100**, `done` = **110**. Without the lengths nobody could say this. That is why pass 1 opens the opcode table.
:::

:::machine{#fig-ex-lengths spec="coa-02-ex-lengths" depth="quick"}
:::
::::

::::example{#ex-link view="row" level="gate" title="The address changes twice" adds="linker and loader" depth="quick"}
`main` has 4 words and calls `plus2`, the first line of a second file. The loader puts the program at 100. Which address does the call hold in the end?

:::step{why="The linker puts the second file behind the first."}
$0 + 4 = 4$
:::

:::step{why="The loader moves everything by 100."}
$4 + 100 = 104$
:::

:::answer
**104.** An address that counts from PC, as in BEQ, would not have changed at all.
:::

:::machine{#fig-ex-link spec="coa-02-ex-link" depth="quick"}
:::
::::

:::pyq{id="cse-1994-b-39-b" view="row" title="The opcode table in pass 1" tests="fig-two-pass,trick-first-pass" depth="quick"}
:::
:::practice{id="nx-coa-02-04-q01" view="row" title="From one line to instructions" depth="quick"}
:::
:::practice{id="nx-coa-02-04-q02" view="row" title="Addresses after pass 1" depth="quick"}
:::
:::practice{id="nx-coa-02-04-q03" view="row" title="Who does what?" depth="quick"}
:::

## Fill in the missing instruction

**Picture it:** a translated letter with three words cut out. You know the original, so you know what must have stood there.

:::machine{#fig-gap spec="coa-02-gap" depth="quick"}
:::

In N16 every box holds one number. In nearly all other machines **an address names one byte**, and a number of 32 bits takes four of them:

:::machine{#fig-walk spec="coa-02-walk" depth="quick"}
:::

- The pointer moves by **the size of one element**, counted in addresses.
- A shift to the left by k places multiplies by $2^k$: each place is worth twice the one to its right.
- The jump goes back to the **test**, not behind it.

**Rule:** step of the pointer = size of the element ÷ size of one address.

::::example{#ex-doubles level="easy" title="The next element" depth="quick"}
R3 holds the address of `d[0]`, where `d` is an array of 64-bit numbers. The memory is byte-addressable. What is added to R3 for the next element?

:::step{why="64 bits, and 8 of them share one address."}
$64 \div 8 = 8$
:::

:::answer
**8.** In C you write `p + 1`, and the compiler makes 8 of it.
:::
::::

**Spot it:** a loop in C, the same loop in assembly language, and U1, U2 … or blanks in between.

:::trick{#trick-one-gap title="Settle one gap, cross out options" depth="quick"}
Take the gap that you can settle at once, usually the shift or the pointer. Cross out all options that do not fit. Often one more gap is enough.

- **Works when:** the options are whole sets of values.
- **Fails when:** you mix up the number and the shift: ×8 is a shift by **3**.
- **Example:** (8, 4), (3, 4), (8, 1), (3, 1) with `int` and ×8: the shift leaves two, the step of 4 leaves one.
:::

::::example{#ex-halfway view="row" level="easy" title="Half a step too short" adds="what is read in between" depth="quick"}
`b` holds 3, 6, 9, 4 as 32-bit numbers, the smallest byte first. The pointer moves by 2 instead of 4. What does the second pass read?

:::step{why="Bytes 2 to 5: the last two of the 3, the first two of the 6."}
0, 0, 6, 0
:::

:::step{why="The third byte is worth 65536."}
$6 \cdot 65536 = 393216$
:::

:::answer
**393216**, neither 3 nor 6. No error is reported. The program simply goes on with nonsense.
:::

:::machine{#fig-ex-walk spec="coa-02-ex-walk" depth="quick"}
:::
::::

::::example{#ex-sum view="row" level="medium" title="A sum with two gaps" adds="which register is which" depth="quick"}
sum = b[0] + b[1] + b[2]. One register points, one collects, one counts, one holds the element. Fill the two gaps.

:::step{why="Added is what was just loaded."}
U1 = R4
:::

:::step{why="The pointer must go on by one box."}
U2 = R1, R1
:::

:::answer
**R4** and **R1, R1**. Give every register its job in one word before you look at the gaps.
:::

:::machine{#fig-ex-sum spec="coa-02-ex-sum" depth="quick"}
:::
::::

::::example{#ex-records view="row" level="gate" title="One field of each record" adds="the step is the whole record" depth="quick"}
A record has a 4-byte number, an 8-byte price and a 4-byte count, without gaps. A loop adds up the counts. Where does the pointer start, and how far does it move? The memory is byte-addressable.

:::step{why="The count stands behind number and price."}
start = base + $4 + 8$ = base + 12
:::

:::step{why="From one count to the next lies one whole record."}
$4 + 8 + 4 = 16$
:::

:::answer
Start at **base + 12**, step **16**. Whoever adds only 4 lands in the number of the next record.
:::
::::

:::pyq{id="cse-2023-cs-31" view="row" title="Four operands of a loop" tests="fig-walk,trick-one-gap" depth="quick"}
:::
:::practice{id="nx-coa-02-04-q04" view="row" title="Shift and step" depth="quick"}
:::
:::practice{id="nx-coa-02-04-q05" view="row" title="The missing jump" depth="quick"}
:::
:::practice{id="nx-coa-02-04-q06" view="row" title="Walking through a table" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-one-line title="One line is not one instruction" depth="quick"}
In **assembly language** one line is one instruction. In **C** one line can be twenty.
:::

:::trap{#trap-pass title="Pass 1 writes no bits" depth="quick"}
It fills the symbol table. But it does look into the opcode table, for the lengths.
:::

:::trap{#trap-step title="i goes up by 1, the pointer by 4" depth="quick"}
`i = i + 1` counts elements. The address counts bytes. Both can stand in the same loop.
:::

:::summary{#summary}
- Compiler: C to assembly language. Assembler: to bits. Linker: joins files. Loader: into memory.
- One line of C is often several instructions: fetch, calculate, put back.
- Pass 1: lengths and names. Pass 2: codes and addresses.
- The opcode table is used in both passes.
- Pointer step = size of one element in addresses.
- Shift left by k = times $2^k$.
:::
