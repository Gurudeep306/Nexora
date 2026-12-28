---
id: register-transfer
subject: coa
chapter: datapath-and-control
title: Moves between registers
order: 1
prerequisites: []
pyq_topics: [coa/datapath]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every step of the machine N16 is computed from its control signals, and checked against its instruction set."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 7, and Mano, Computer System Architecture, chapters 4, 5 and 7."
updated: "2026-12-28"
---

Look very closely at a processor, and you see only one thing happen: a number is copied from one register to another. Then the next one.

An instruction is a short list of such copies. In this lesson you learn to write that list, and to read one that somebody else has written.

Scope: **GATE 2027**. All six lessons of this chapter use this way of writing.

:::why{#why}
- **The problem:** “Load the number at 7 into R1” is one instruction. But the hardware has no wire from place 7 to R1.
- **The obvious way:** Describe in words what happens inside.
- **Where it hurts:** “Then the address goes over” can mean many things. Nobody can build a circuit from it, or count its steps.
- **The idea:** Write one short line for each copy: where to, an arrow, where from. The order of the lines is the order in time.
:::

:::terms{#terms}
- **Register transfer:** One copy, written `MAR ← PC`. The right side keeps its value.
- **Micro-operation:** Another word for the same: a piece of work done in one step.
- **M[MAR]:** The word in memory whose address stands in MAR.
- **MAR, MDR:** The address and the data register at the door of memory. Some books call MDR **MBR**.
- **Semicolon:** Two copies on one line happen in the same clock cycle.
:::

## Swap two drinks

There is tea in cup A and milk in cup B. They shall change places. Try it with an empty cup, then without.

:::machine{#fig-cups spec="coa-06-cups" depth="quick"}
:::

Without the empty cup, the tea is gone after the first line. **A copy overwrites what was there.** So the order of the lines matters, and sometimes a register is needed only to keep something safe.

## The list every instruction begins with

Here is the fetch, written the same way. Run the other two lists as well and see what goes wrong.

:::machine{#fig-fetch spec="coa-06-fetch" depth="quick"}
:::

:::world{#world}
- **Chip design:** Engineers describe circuits in languages such as Verilog. A line `MAR <= PC;` there is just such a move.
- **A debugger for hardware:** It shows the registers after each clock tick, exactly like the figure.
- **Your own code:** Swapping two variables with a third one is the same list with cups.
- **When it is not this simple:** In a fast processor hundreds of registers copy in every cycle. Each one still follows a line like these.
:::

## Write the moves

**Picture it:** a library with a closed store. You write the number of the book on a slip, the clerk brings the book to the desk, and you take it from the desk. You never go in yourself.

- The slip is **MAR**, the desk is **MDR**, the store is **memory**.

:::machine{#fig-write spec="coa-06-write" depth="quick"}
:::

**Rule:** a trip to memory always has the same shape.

- **Read:** `MAR ← address`, then `MDR ← M[MAR]`, then `target ← MDR`.
- **Write:** `MAR ← address` and `MDR ← value` in any order, then `M[MAR] ← MDR`.

Two moves may share a line when both of these hold:

1. Neither needs what the other one makes.
2. They do not need the same way at the same time.

On one line, all right sides are read **first**. Then all left sides are written.

::::example{#ex-indexed level="medium" title="Fetch, then work out an address" depth="quick"}
The lower 8 bits of an instruction are an address part. X is an index register. Write the fetch, and then the effective address into MAR.

:::step{why="The fetch is always the same."}
`MAR ← PC`; then `MDR ← M[MAR]`, `PC ← PC + 1`; then `IR ← MDR`.
:::

:::step{why="Only now is the address part known."}
`MAR ← IR[7..0] + X`.
:::

:::answer
**Four steps.** `PC ← PC + 1` shares a line with the reading, because it uses neither MAR nor MDR.
:::
::::

**Spot it:** “give the register transfer sequence”, “write the micro-operations of …”.

:::trick{#trick-door title="Slip, desk, shelf" depth="quick"}
For every trip to memory check three things: is the address in MAR, is the data going through MDR, is MDR emptied before the next trip?

- **Works when:** memory is reached through MAR and MDR alone.
- **Fails when:** instructions and data have memories of their own. Then two trips can overlap.
- **Example:** `R1 ← M[7]` is no single step. It needs MAR, then MDR, then R1.
:::

::::example{#ex-swap view="row" level="easy" title="Both on one line" adds="all sources are read first" depth="quick"}
A = 5, B = 9. What is left after `A ← B; B ← A` on one line? And on two lines?

:::step{why="One line: both sources are read at the start of the cycle."}
A gets 9, B gets 5.
:::

:::step{why="Two lines: the second one already sees the new A."}
A = 9, B = 9.
:::

:::answer
**9 and 5** on one line, **9 and 9** on two. Real registers can swap in one cycle, because they all take over at the same clock edge.
:::

:::machine{#fig-ex-swap spec="coa-06-ex-swap" depth="quick"}
:::
::::

::::example{#ex-indirect view="row" level="medium" title="An indirect load" adds="two trips, one after the other" depth="quick"}
Write the moves of `LOAD R1, @6` after the fetch. The place 6 holds the address of the number.

:::step{why="First trip: bring the address."}
`MAR ← 6`, `MDR ← M[MAR]`.
:::

:::step{why="Second trip: use it."}
`MAR ← MDR`, `MDR ← M[MAR]`, `R1 ← MDR`.
:::

:::answer
**Five moves**, each on its own line, because each one needs the one before.
:::

:::machine{#fig-ex-indirect spec="coa-06-ex-indirect" depth="quick"}
:::
::::

::::example{#ex-push view="row" level="gate" title="Push a register" adds="which moves can share a line" depth="quick"}
`PUSH R1`: SP first goes down by 1, then R1 is stored where SP points. SP can count by itself. What is the smallest number of steps, if several ways exist side by side?

:::step{why="MAR needs the new SP, so this cannot be the same step."}
`SP ← SP − 1`, then `MAR ← SP; MDR ← R1`.
:::

:::step{why="Memory needs both."}
`M[MAR] ← MDR`.
:::

:::answer
**3 steps.** With a single bus it would be 4, because SP and R1 could not travel together.
:::

:::machine{#fig-ex-push spec="coa-06-ex-push" depth="quick"}
:::
::::

:::pyq{id="cse-1991-b-7-a" view="row" title="Fetch with an indexed address" tests="fig-fetch,trick-door" depth="quick"}
:::
:::practice{id="nx-coa-06-01-q01" view="row" title="Order a read" depth="quick"}
:::
:::practice{id="nx-coa-06-01-q02" view="row" title="Two moves on one line" depth="quick"}
:::
:::practice{id="nx-coa-06-01-q03" view="row" title="What stands in the registers?" depth="quick"}
:::

## Which operation is this?

**Picture it:** someone leaves the house, notes on a slip which page of the book they were at, and puts the slip in a drawer. You need not ask: they want to come back.

:::machine{#fig-which spec="coa-06-which" depth="quick"}
:::

**Rule:** follow **PC**. It tells you nearly everything.

| What happens to PC | Operation |
|---|---|
| Goes to MAR, and the word ends in IR | Fetch |
| Goes to memory, then gets a new address | Subroutine call, or the start of an interrupt |
| Comes back from memory | Return |
| Gets a sum with an offset | Branch |
| Does not appear | Loading, storing or calculating |

**Call or interrupt?** Look where the new address comes from. Out of the instruction: a call. A fixed place that nobody wrote into the program: an interrupt.

::::example{#ex-branch level="easy" title="Three moves" depth="quick"}
`Y ← PC`, then `Z ← Y + IR[offset]`, then `PC ← Z`. What is it?

:::step{why="Follow PC: it is not saved anywhere, and gets a sum."}
The old PC plus an offset from the instruction.
:::

:::answer
A **relative branch**. If the old PC had gone to memory first, it would be a call.
:::
::::

**Spot it:** a list of micro-operations and the question “which operation is performed by this sequence”.

:::trick{#trick-pc title="Follow PC" depth="quick"}
Mark every line with PC. On the right side it is saved or used as an address. On the left side the program goes somewhere else.

- **Works when:** the list is one complete operation.
- **Fails when:** the return address goes to a register, as in `CALL` of N16. Then it is a call without any trip to memory.
- **Example:** `MDR ← PC` and later `PC ← V`: saved and replaced.
:::

::::example{#ex-return view="row" level="easy" title="Back again" adds="PC comes out of memory" depth="quick"}
`MAR ← SP`, then `MDR ← M[MAR]; SP ← SP + 1`, then `PC ← MDR`. What is it?

:::step{why="PC gets a word that came from the top of the stack."}
Something was saved there before: the return address.
:::

:::answer
A **return** from a subroutine. SP moves up, because the word is no longer needed.
:::

:::machine{#fig-ex-return spec="coa-06-ex-return" depth="quick"}
:::
::::

::::example{#ex-pop view="row" level="medium" title="Nearly the same list" adds="only the last target differs" depth="quick"}
The same list, but the last line is `R1 ← MDR`. What is it now?

:::step{why="PC does not appear, so the program simply goes on."}
A word from the stack goes to a register.
:::

:::answer
A **pop** into R1. One target makes the difference between data and a jump.
:::
::::

::::example{#ex-interrupt view="row" level="gate" title="Call or interrupt?" adds="where the new address comes from" depth="quick"}
List 1 ends with `PC ← IR[address]`, list 2 with `PC ← 0008`. Both save the old PC in memory first. Which is which?

:::step{why="In list 1 the program itself names the target."}
A call.
:::

:::step{why="In list 2 the hardware knows the address. No instruction mentions it."}
An interrupt.
:::

:::answer
**Call, then interrupt.** An interrupt usually saves the status flags as well, because the program did not expect it.
:::

:::machine{#fig-ex-interrupt spec="coa-06-ex-interrupt" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-28" view="row" title="Which operation saves PC?" tests="fig-which,trick-pc" depth="quick"}
:::
:::practice{id="nx-coa-06-01-q04" view="row" title="Name the operation" depth="quick"}
:::
:::practice{id="nx-coa-06-01-q05" view="row" title="Follow the numbers" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-arrow title="The arrow points at the target" depth="quick"}
`A ← B` changes **A**. B stays as it is. Read from right to left: “B goes to A”.
:::

:::trap{#trap-line title="One line is one moment" depth="quick"}
In `MDR ← M[MAR]; MAR ← SP` the reading uses the **old** MAR. Whoever reads the line like a program, from left to right, sometimes gets the right answer by luck only.
:::

:::summary{#summary}
- `target ← source`: a copy. The source keeps its value.
- Read: address to MAR, word to MDR, MDR to its target.
- Write: address to MAR, value to MDR, then memory.
- One line, one clock cycle. All sources are read before anything is written.
- Follow PC: saved and replaced is a call or an interrupt, from memory is a return.
- An interrupt goes to an address that no instruction has named.
:::
