---
id: addressing-modes
subject: coa
chapter: instructions
title: Where is the operand?
order: 4
prerequisites: [instruction-formats]
pyq_topics: [coa/isa]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every address in the figures is worked out, and compared with a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 2.5, and Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix A."
  - "Real modes: Intel 64 and IA-32 Architectures Software Developer's Manual, volume 1, chapter 3.7; Arm Architecture Reference Manual, load and store with post-index; RISC-V Unprivileged ISA Specification, chapter “RV32I”."
updated: "2026-12-28"
---

In C you write `x`, `*p`, `a[i]` and `s.grade`. All four stand for one number somewhere in memory. The processor has only one kind of memory, with plain addresses.
**How does one instruction find its number in each of these cases?**

You know that an instruction has few bits, and that a register field is short. In this lesson these few bits point to any place in memory.

Scope: **GATE 2027**. The largest group of questions of this chapter.

:::why{#why}
- **The problem:** The numbers of a program stand in memory, some at fixed places, some at places that change while it runs.
- **The obvious way:** Write the full address of each number into the instruction.
- **Where it hurts:** To add up `a[0]` to `a[999]`, you would need a thousand instructions, or a program that rewrites itself. Early programs really did that.
- **The idea:** Let the instruction say **how to find** the address. Part of the rule may be a register, and a register can change in every round of a loop.
:::

:::terms{#terms}
- **Operand:** The number that an instruction works with.
- **Addressing mode:** The rule that leads from the instruction to the operand.
- **Effective address, EA:** The address in memory where the operand really stands.
- **Pointer:** A variable whose content is an address.
- **Displacement, offset:** A constant in the instruction that is added to a register.
- **Base register:** Holds where something begins: an array, a struct, a program.
- **Index register:** Holds how many items further.
:::

## First between shelves

One number, 500, and several ways to use it. Count the walks.

:::machine{#fig-shelves spec="coa-04-shelves" depth="quick"}
:::

The slip is the instruction, Ravi is a **register**, a walk is a **trip to memory**.

Two questions sort all modes:

1. **Where does the address come from?** From the instruction, from a register, from both, or from memory.
2. **How often do we walk?** Not at all, once or twice.

:::intuition{#picture title="Keep this picture" depth="quick"}
Each mode is a trail with arrows. It ends at the operand. The last place **in memory** before the end is the effective address. A trail that never enters memory has none.
:::

:::world{#world}
- **x86:** `[rbx + rcx*4 + 8]` is base, index, size of an item and displacement in one address.
- **Your phone (ARM):** `LDR W0, [X1], #4` loads a number and moves the pointer on: made for loops.
- **RISC-V:** Loads know a single mode, register plus 12-bit constant. Everything else is built with one more instruction.
- **When names lie:** Books do not agree on names. “Base indexed” may mean register plus constant. Read the example in the question, not the name.
:::

## Work out the effective address

**Picture it:** follow the arrows with your finger, and write down every number you pass. Memory at 500 holds 503.

:::machine{#fig-trail spec="coa-04-trail" depth="quick"}
:::

| Mode | Written | Effective address | Trips |
|---|---|---|---|
| Immediate | `#500` | none | 0 |
| Register | `R3` | none | 0 |
| Direct (absolute) | `500` | 500 | 1 |
| Indirect | `@500` | content of 500 | 2 |
| Register indirect | `(R2)` | R2 | 1 |
| Displacement | `20(R2)` | R2 + 20 | 1 |
| Base + index | `(R1+R2)` | R1 + R2 | 1 |
| PC-relative | `20(PC)` | PC + 20 | 1 |
| Auto-increment | `(R2)+` | R2, then R2 grows | 1 |
| Auto-decrement | `-(R2)` | R2 shrinks, then R2 | 1 |

**Rule:** with a constant $c$ and a register $R$

$$\text{EA} = R + c$$

For PC-relative, $R$ is PC, and it already holds the address of the **next** instruction. Adding to an address is work inside the processor, not a trip.

::::example{#ex-same level="medium" title="The same 40, three ways" depth="quick"}
R2 holds 60. Memory: 40 holds 100, 60 holds 7, 100 holds 9. What is loaded by `LOAD R1, 40`, by `LOAD R1, @40` and by `LOAD R1, 40(R2)`?

:::step{why="Direct: 40 is the address."}
EA = 40, operand 100.
:::

:::step{why="Indirect: 40 holds the address."}
EA = 100, operand 9.
:::

:::step{why="Displacement: add the register."}
EA = $60 + 40 = 100$, operand 9.
:::

:::answer
**100, 9 and 9.** Indirect and displacement end at the same place here, but indirect made two trips.
:::
::::

**Spot it:** “effective address”, `20(R2)`, “the register contains the address of the operand”, “inside the instruction”.

:::trick{#trick-inside title="What stands inside the instruction?" depth="quick"}
Finish the sentence “inside the instruction stands …”. The operand: immediate. Its address: direct. The address of its address: indirect. A register with the address: register indirect.

- **Works when:** the mode uses one thing only.
- **Fails when:** two things are added. Then name both: register plus constant is displacement.
- **Example:** “The address of the operand is inside the instruction”: direct, also called absolute.
:::

:::trick{#trick-step title="The step is the size of the item" depth="quick"}
Auto-increment uses the register **first**, and adds the size of one item **afterwards**. Auto-decrement subtracts first. So a pair of them works like a stack.

- **Works when:** the mode is written `(R)+` and `-(R)`.
- **Fails when:** a question defines it differently. Then its text wins.
- **Example:** `(R2)+` on 4-byte numbers, R2 = 2000: EA 2000, then R2 = 2004.
:::

::::example{#ex-disp view="row" level="easy" title="A register plus a constant" adds="plain addition" depth="quick"}
R2 = 600. What is the effective address of `LOAD R1, 16(R2)`?

:::step{why="The constant stands before the bracket, the register inside."}
$600 + 16$.
:::

:::answer
**616**, with one trip.
:::

:::machine{#fig-ex-disp spec="coa-04-ex-disp" depth="quick"}
:::
::::

::::example{#ex-auto view="row" level="medium" title="The register moves on" adds="use first, then step by the size" depth="quick"}
R2 = 2000, numbers have 4 bytes. `LOAD R1, (R2)+` runs **twice**. Which addresses are read, and what is R2 then?

:::step{why="Use first, then add 4."}
2000, then R2 = 2004.
:::

:::step{why="The second time."}
2004, then R2 = 2008.
:::

:::answer
Reads at **2000 and 2004**, R2 = **2008**.
:::

:::machine{#fig-ex-auto spec="coa-04-ex-auto" depth="quick"}
:::
::::

::::example{#ex-pcauto view="row" level="gate" title="Auto-increment on PC" adds="a mode applied to PC itself" depth="quick"}
The instruction `LOAD R1, (PC)+` stands at 300 and is one word long, memory is word addressable. Where is the operand, and what is PC afterwards?

:::step{why="The fetch has moved PC on."}
PC = 301, and that is the EA.
:::

:::step{why="After its use, PC grows by one more."}
PC = 302.
:::

:::answer
Operand at **301**, PC = **302**. A constant behind the instruction is read and stepped over: this is how some machines make “immediate”.
:::

:::machine{#fig-ex-pcauto spec="coa-04-ex-pcauto" depth="quick"}
:::
::::

:::pyq{id="cse-2011-cs-21" view="row" title="LW R1, 20(R2)" tests="fig-trail,ex-disp" depth="quick"}
:::
:::pyq{id="cse-2008-cs-33" view="row" title="Three statements on auto-increment" tests="fig-trail,trick-step" depth="quick"}
:::
:::pyq{id="cse-2002-a-24" view="row" title="The absolute mode" tests="fig-trail,trick-inside" depth="quick"}
:::
:::pyq{id="cse-1993-ii-b-10" view="row" title="Mode 2 with PC" tests="fig-trail,ex-pcauto" depth="quick"}
:::
:::practice{id="nx-coa-04-04-q01" view="row" title="Two loads and a register" depth="quick"}
:::
:::practice{id="nx-coa-04-04-q05" view="row" title="Which one goes to memory twice?" depth="quick"}
:::

## Which mode for which data?

**Picture it:** a house, a taxi and a friend on a train need different directions, because one stands still and the others move. Ask of each piece of data: what is **fixed** when the program is written, and what **changes** while it runs?

:::machine{#fig-data spec="coa-04-data" depth="quick"}
:::

| In C | Fixed | Changes | Mode |
|---|---|---|---|
| `5` | the value | nothing | immediate |
| `x` (global) | the address | nothing | direct |
| `*p` | where p stands | the address in p | indirect |
| `a[i]` | start, size | `i` | base + index |
| `s.grade` | distance in the struct | where s begins | displacement |
| `*q++` | the step | the pointer | auto-increment |

**Rule:** the array begins at $B$, each item has $s$ bytes. Then `a[i]` stands at

$$\text{EA} = B + i \cdot s$$

::::example{#ex-field level="medium" title="A field behind an array" depth="quick"}
`struct { int m[25]; int age; } s;` with 4-byte `int`. R1 holds the address of `s`. Which operand names `s.age`?

:::step{why="The compiler knows the distance: 25 items lie in front."}
$25 \times 4 = 100$.
:::

:::step{why="The start is in R1."}
Register plus constant.
:::

:::answer
`100(R1)`, displacement. The distance is a constant, so no second register is needed.
:::
::::

**Spot it:** “most natural addressing mode”, “match the following”, “can be accessed efficiently using”.

:::trick{#trick-pairs title="Set the sure pairs first" depth="quick"}
In a matching question begin with the pairs that leave no doubt: **constant – immediate**, **pointer – indirect**, **loop – auto-increment**. Often two of them leave one option.

- **Works when:** the question asks for the most natural pair.
- **Fails when:** two features share a mode. Then pass to the next pair before you choose.
- **Example:** constant 4, pointer 2: only one option begins P–4, Q–2.
:::

::::example{#ex-struct view="row" level="easy" title="A field of a struct" adds="one struct, one distance" depth="quick"}
`s` begins at 1000, `s.age` lies 80 bytes further, R1 = 1000. Write the operand and its address.

:::step{why="The constant is the distance."}
`80(R1)`
:::

:::answer
EA = **1080**.
:::

:::machine{#fig-ex-struct spec="coa-04-ex-struct" depth="quick"}
:::
::::

::::example{#ex-array view="row" level="medium" title="An index counted in items" adds="the size of an item as a factor" depth="quick"}
R1 = 3000 holds the start of an array of 8-byte numbers, R2 = 3 the index. Where is `a[3]`?

:::step{why="Three items lie in front of it."}
$3 \times 8 = 24$.
:::

:::answer
EA = **3024**. If the machine does not multiply by the size, the program must.
:::

:::machine{#fig-ex-array spec="coa-04-ex-array" depth="quick"}
:::
::::

::::example{#ex-local view="row" level="gate" title="A local variable in recursion" adds="one instruction, many copies of a variable" depth="quick"}
A function calls itself. Each call has its own `n`, on the stack. FP holds where the frame of the running call begins. Can `n` be reached by the direct mode?

:::step{why="Direct has one fixed address in the instruction."}
There are many `n`, one for each call that has not ended.
:::

:::step{why="Inside its frame, `n` always lies at the same distance."}
`-8(FP)`, for example.
:::

:::answer
**No.** Displacement from FP is needed: same instruction, another frame, another `n`.
:::
::::

:::pyq{id="cse-2026-1-cs-4" view="row" title="Four modes, four kinds of data" tests="fig-data,trick-pairs" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-11" view="row" title="The field student.grade" tests="fig-data,ex-field" depth="quick"}
:::
:::pyq{id="cse-2005-cs-66" view="row" title="Three lines of C" tests="fig-data,trick-pairs" depth="quick"}
:::
:::pyq{id="cse-2001-a-34" view="row" title="Indirect, indexed, base register" tests="fig-data,trick-pairs" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-10" view="row" title="Pointers, constants, loops" tests="fig-data,trick-pairs" depth="quick"}
:::
:::pyq{id="cse-1999-a-48" view="row" title="Only immediate and direct" tests="fig-data,ex-local" depth="quick"}
:::
:::practice{id="nx-coa-04-04-q02" view="row" title="Address of a[i]" depth="quick"}
:::
:::practice{id="nx-coa-04-04-q03" view="row" title="Choose the mode" depth="quick"}
:::

## Which program can be moved?

**Picture it:** “the third door after mine” is still right when the whole street is renumbered. “House 128” is not.

An operating system loads a program wherever there is room, and may move it later.

:::machine{#fig-slide spec="coa-04-slide" depth="quick"}
:::

| The instruction holds | After the move |
|---|---|
| an absolute address | wrong |
| the address of a word that holds an address | wrong, the word is old |
| a distance from a **base register** | right, once the base is changed |
| a distance from **PC** | right, nothing to change |

**Rule:** a program that moves by $d$ stays right without change if instruction and data move **together**, and only their distance is stored:

$$(\text{PC} + d) + \text{offset} = \text{EA} + d$$

::::example{#ex-shift level="medium" title="Moved by 500" depth="quick"}
An instruction at 100 (4 bytes long) reads a number at 180 by PC-relative addressing. Then the program moves by 500. Which offset is stored, and what is read?

:::step{why="PC is 104 when the address is worked out."}
Offset $180 - 104 = 76$.
:::

:::step{why="After the move PC is 604."}
$604 + 76 = 680$.
:::

:::answer
Offset **76**, before and after. It reads at **680**, exactly where the number is now.
:::
::::

**Spot it:** “relocation at run time”, “position-independent code”, “without any change whatsoever in the code”.

:::trick{#trick-distance title="Distance or address?" depth="quick"}
Ask what is stored. A **distance** survives the move, an address does not. “No change at all”: only PC-relative. “Suitable at run time”: base register too.

- **Works when:** code and data move together.
- **Fails when:** the target stays where it is, such as a device or a library at a fixed place. Then only the absolute address is right.
- **Example:** indirect: the word in memory holds an address, so it breaks.
:::

::::example{#ex-slide-abs view="row" level="easy" title="An absolute address" adds="the copied bits are the old ones" depth="quick"}
The program moves from 200 to 240. An instruction reads a number at 230 by its absolute address. Where does it look afterwards?

:::step{why="The bits were copied as they were."}
Still 230.
:::

:::step{why="The number moved with the program."}
It is at 270 now.
:::

:::answer
At **230**, 40 too low.
:::

:::machine{#fig-ex-slide-abs spec="coa-04-ex-slide-abs" depth="quick"}
:::
::::

::::example{#ex-slide-base view="row" level="medium" title="One register is corrected" adds="one change in place of hundreds" depth="quick"}
The program begins at 100, a number lies 40 further. It moves by 80. Base register addressing: what must be changed?

:::step{why="The instruction holds 40, and that is still right."}
Nothing to change in the code.
:::

:::step{why="The register holds the start."}
From 100 to 180.
:::

:::answer
**Only the base register.** It leads to $180 + 40 = 220$.
:::

:::machine{#fig-ex-slide-base spec="coa-04-ex-slide-base" depth="quick"}
:::
::::

::::example{#ex-fixed view="row" level="gate" title="When relative is wrong" adds="the target does not move along" depth="quick"}
A program writes to a screen controller at address 60000 with PC-relative addressing. It is moved by 1000. Does it still work?

:::step{why="The offset leads to PC + offset."}
60000 + 1000 = 61000.
:::

:::step{why="The controller did not move."}
It is still at 60000.
:::

:::answer
**No.** For a target that stays, the **absolute** address is the right one.
:::
::::

:::pyq{id="it-2006-cs-39" view="row" title="Which statement is false?" tests="fig-slide,trick-distance" depth="quick"}
:::
:::pyq{id="cse-2004-cs-20" view="row" title="Relocation at run time" tests="fig-slide,trick-distance" depth="quick"}
:::
:::pyq{id="cse-1998-a-19" view="row" title="No change whatsoever" tests="fig-slide,trick-distance" depth="quick"}
:::
:::pyq{id="cse-1996-a-16" view="row" title="What relative is for" tests="fig-slide,trick-distance" depth="quick"}
:::
:::practice{id="nx-coa-04-04-q04" view="row" title="What survives the move?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-imm title="Immediate has no address" depth="quick"}
`#500` **is** the operand. A question about its effective address has no answer, and it costs no trip after the fetch.
:::

:::trap{#trap-size title="The step is not always 1" depth="quick"}
`(R2)+` on 4-byte numbers adds 4, if memory is numbered in bytes. In a machine that is word addressable it adds 1 for one word.
:::

:::trap{#trap-pc-next title="PC is one instruction ahead" depth="quick"}
PC-relative counts from the **next** instruction. Starting from this one gives an address that is too low.
:::

:::summary{#summary}
- A mode is the trail from the instruction to the operand. EA is the last place in memory.
- Trips: immediate and register 0, indirect 2, all others 1.
- `c(R)`: EA = R + c. Adding is no trip.
- `(R)+`: use first, then step by the size of an item. `-(R)`: step first.
- Constant, pointer, `a[i]`, field: immediate, indirect, base + index, displacement.
- Distances survive a move. PC-relative needs no change, base needs one register.
:::
