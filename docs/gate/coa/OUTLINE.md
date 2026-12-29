# Computer Organisation and Architecture: master outline

From one switch to a whole computer, then the full GATE syllabus on the same machine. The job book, the split into parts and the rules are
in [`docs/gate/notes-pipeline/coa.md`](../notes-pipeline/coa.md); how figures are made is in
[`docs/ui/computer-figures.md`](../../ui/computer-figures.md). The extra part after GATE (how computers became what they are today) has
its own outline, [`BEYOND.md`](BEYOND.md), and starts at chapter 13.

- **Lesson heading:** `### coa-NN-MM-slug`. The file is `NN-folder/MM-slug.md` with `id: slug`. Slugs are fixed: links and progress are stored by them.
- **Live:** what the reader does with the main figure. Every lesson has at least one figure that answers to the reader.
- **Category table:** one row for each kind of question. The **animation** column is the idea to show. A better one is welcome, a weaker one is not. The part
  that owns a chapter may split, join or rename its categories here, on its own branch.
- **PYQs:** all 272 `coa` questions of `src/gate/questions.json`, each under exactly one category. `content/gate-notes/_checks/coa/outline_pyq_assignment.py`
  checks this. **Bold** ids are from 2016 or later.
- **—** means no past question under `coa`: the category is there because later ones stand on it, or because the 2027 syllabus names it (ALU design).
- **Scope:** all twelve chapters are GATE 2027. Number systems, floating point, Booth, latches and gates in depth are taught in Digital Logic: link to them, one
  reminder at most.

## Chapters
| # | Chapter | Folder | Part | Lessons | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|---|---|
| 1 | From a switch to a memory | `01-from-a-switch` | A | 5 | 11 | 0 | 0 |
| 2 | The whole computer | `02-the-whole-computer` | A | 5 | 9 | 4 | 1 |
| 3 | How fast is it? | `03-performance` | A | 2 | 5 | 7 | 3 |
| 4 | Instructions | `04-instructions` | B | 8 | 21 | 49 | 16 |
| 5 | Building the ALU | `05-alu-design` | C | 5 | 13 | 0 | 0 |
| 6 | Data path and control | `06-datapath-and-control` | C | 6 | 12 | 18 | 2 |
| 7 | Pipelining | `07-pipelining` | D | 9 | 23 | 56 | 17 |
| 8 | Main memory | `08-main-memory` | E | 5 | 10 | 20 | 5 |
| 9 | Cache | `09-cache` | F | 9 | 23 | 71 | 26 |
| 10 | Disk and virtual memory | `10-storage-and-virtual-memory` | E | 3 | 6 | 15 | 3 |
| 11 | Input and output | `11-input-output` | Base | 6 | 16 | 32 | 10 |
| 12 | The whole machine | `12-revision` | Base | 4 | 4 | 0 | 0 |
| | **Total** | | | **67** | **153** | **272** | **83** |

## Chapter 1: From a switch to a memory

### coa-01-01-bit-from-a-switch · A bit is a switch

- Goal: See how one electrical switch, worked by another wire, can stand for 0 or 1, and how many things n bits can name.
- Live: Tap the gate of a transistor and watch the way open and close; set eight switches and read the number.
- Traps: The transistor does not know 0 and 1; we agree on them. n bits name 2^n things, the largest number is one less.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| A switch worked by a wire | A lamp, a battery and a switch; the finger is replaced by a second wire: a transistor | — |
| How many things can n bits name? | Each new bit copies the whole list and puts 0 before one copy, 1 before the other | — |

### coa-01-02-gates-from-switches · Gates out of switches

- Goal: Build NOT, NAND and NOR from transistors, and every other gate from NAND.
- Live: Every circuit is live: tap the inputs, watch which transistors close and where the 1 comes from.
- Traps: Two transistors in a row are AND of the ways, but the output is turned round: NAND. An output joined to both power and ground is a short circuit.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| What does this circuit of switches do? | Follow the closed way from the output to power or to ground | — |
| Any gate from NAND | One NAND, both inputs tied: NOT; the picture grows gate by gate to AND, OR, XOR | — |

### coa-01-03-adding-with-gates · Gates that add

- Goal: Add two bits, then two bits and a carry, then whole numbers.
- Live: Set two four-bit numbers by tapping; the carry runs through the four adders.
- Traps: The last carry is a result too. The slowest input decides when the sum is right.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| One column of an addition | The column on paper stands above the half adder and the full adder that do it | — |
| A row of adders | The carry walks from column to column, exactly as the hand does it | — |

### coa-01-04-circuit-that-remembers · A circuit that remembers

- Goal: Get from two gates that feed each other to a register that keeps a word until the clock says otherwise.
- Live: Pull set and reset of a latch; then change D whenever you like and see when Q takes it.
- Traps: Between two clock edges a register does not listen. A latch listens as long as its enable is 1.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Two gates that hold a bit | The output runs back into the input; let go of the switch and the bit stays | — |
| The clock says when | A wave above, D and Q below: Q takes D only at the rising edge | — |
| A word: the register | Eight cells on one clock, with a load wire that says whether to listen | — |

### coa-01-05-memory-from-boxes · A row of numbered boxes

- Goal: Build a small memory: an address chooses one box, a wire says read or write.
- Live: Type an address, press read or write.
- Traps: The address is not kept in the box. n address bits serve 2^n boxes.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| The address opens one box | The decoder: two address bits, four wires out, exactly one of them 1 | — |
| Read or write? | The same four boxes, the same address: once the word comes out, once it goes in | — |

## Chapter 2: The whole computer

### coa-02-01-first-machine · The parts of a computer

- Goal: Name the parts of a computer, what each does and which wires join them.
- Live: Tap a part of the computer and read what it does and what it cannot do.
- Traps: Program and data stand in the same memory; only the moment of the fetch says which is which.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Who does what? | A cook, a recipe book, a shelf and a waiter turn into control unit, program, memory and buses | — |
| A program is numbers too | The same word read once as an instruction, once as a number | — |

### coa-02-02-instruction-cycle · How one instruction runs

- Goal: Follow any instruction through fetch, decode and execute, say what each register holds, and count the trips to memory.
- Live: Choose an instruction or write a program; the whole computer performs it move by move.
- Traps: PC already points to the next instruction while this one runs. An indirect operand costs one more trip than it seems.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Follow the PC | PC, MAR, memory, MDR, IR: one word goes round, and PC counts on by the length of the instruction | `cse-2006-cs-9` |
| Count the memory trips | Every trip is one crossing of the bus; a counter ticks for the instruction, each address and each operand | `cse-2005-cs-65` |

### coa-02-03-program-runs · A program runs

- Goal: Run a program with a loop by hand and say what every register holds at the end.
- Live: Write a program for N16 and watch it, one instruction a step.
- Traps: The loop test runs once more than the body when the test stands at the top.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| What does the program leave behind? | A register table fills row by row beside the running machine | — |
| How often does the loop run? | PC jumps back; a tally mark for each pass, the last test jumps out | — |

### coa-02-04-from-c-to-machine-code · From C to machine code

- Goal: See one line of C become assembly and then bits, and know what assembler, linker and loader each add.
- Live: Choose a line of C; it falls apart into instructions, and these into words.
- Traps: One line of C is often several instructions. The first pass of an assembler only finds out where names stand.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| What does each program do to your program? | One file passes compiler, assembler, linker, loader; each leaves its mark on it | `cse-1994-b-39-b` |
| Fill in the missing instruction | The C statement on the left, arrows to the instructions that do it, one gap | **`cse-2023-cs-31`** |

### coa-02-05-whole-computer-at-work · One key press, from finger to screen

- Goal: Follow one key press through the whole computer, and know where each later chapter lives.
- Live: The big scene: tap any part to jump to its act.
- Traps: Nothing in the machine knows the letter A; every part passes on a number.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Follow one key press | Acts on one computer: the key, the interrupt, the handler, the number in memory, the pixels | — |

## Chapter 3: How fast is it?

### coa-03-01-clock-and-cpi · Clock, CPI and time

- Goal: Work out the time of a program from the number of instructions, cycles per instruction and the clock.
- Live: Pull instructions, CPI and clock; the bar of time answers.
- Traps: A faster clock with a worse CPI may be slower. MIPS compares only programs with the same instructions.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Time of a program | A bar made of instructions, each as long as its cycles, each cycle as long as the clock says | `cse-2004-cs-64`, **`cse-2025-2-cs-51`** |
| Which of two machines is faster? | Two bars for the same program, above each other on one ruler | `cse-2014-1-cs-55` |
| Waiting for memory, added to CPI | Grey waiting cycles slip in between the working ones | **`cse-2024-1-cs-46`** |

### coa-03-02-amdahls-law · Amdahl's law

- Goal: Say how much a program gains when only a part of it gets faster.
- Live: Pull the share and the speedup; the untouched part stays.
- Traps: The share is of the old time, not of the new one. Even an endless speedup leaves the rest.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Speed up one part | The bar of time: only the coloured piece shrinks | `it-2004-it-50`, `it-2007-cs-36` |
| Many cores | The piece splits over cores, the rest waits for one | **`cse-2024-1-cs-45`** |

## Chapter 4: Instructions

### coa-04-01-what-an-isa-is · What a processor promises

- Goal: Tell what belongs to the instruction set and what is only the way it is built; tell RISC from CISC.
- Live: Sort cards into promise and construction.
- Traps: Cache size and pipeline are not part of the ISA. Load-store means only LOAD and STORE touch memory.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Promise or construction? | Two machines, one program: what may differ behind the counter | **`cse-2025-2-cs-18`** |
| RISC or CISC? | One copy-and-add instruction beside the four simple ones that do the same | `cse-1999-a-47`, **`cse-2018-cs-5`** |
| Write it for a load-store machine | Z = X + Y as four moves on the board; nothing adds in memory | **`cse-2026-1-cs-5`** |

### coa-04-02-instruction-formats · The bits of an instruction

- Goal: Split an instruction word into fields, and work out how wide each can be.
- Live: Pull the number of registers and instructions; the fields share out the 32 bits.
- Traps: Round up each field on its own. An unused bit is not given away unless the question says so.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| How wide is each field? | A bar of 32 bits; opcode and registers take their part, what is left is the constant | `cse-2014-1-cs-9`, **`cse-2016-2-cs-10`**, **`cse-2024-2-cs-47`**, **`cse-2024-2-cs-51`**, **`cse-2025-1-cs-27`** |
| How much memory does a program take? | Instructions of so many bits laid into bytes | **`cse-2016-2-cs-31`** |
| Three, two, one or no address | One sum on four machines, the operands moving out of the instruction | `cse-2015-1-cs-8` |

### coa-04-03-expanding-opcodes · Expanding opcodes

- Goal: Count how many instructions of each kind fit when short opcodes leave room for longer ones.
- Live: Give codes to one group; the free ones open for the next.
- Traps: Count free codes, then multiply by the freed bits. Never count bits twice.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| How many of the last kind? | A tree of codes: taken branches close, free ones open into the operand field | `cse-1992-a-1-vi`, **`cse-2018-cs-51`**, **`cse-2020-cs-44`**, **`cse-2026-2-cs-34`** |
| When is it used? | The same instructions with a fixed and with a growing opcode | `cse-1994-a-3-2` |

### coa-04-04-addressing-modes · Where is the operand?

- Goal: Find the operand of any addressing mode, and name the mode that fits a piece of a program.
- Live: One memory, one instruction; choose the mode and see the trail change.
- Traps: Immediate needs no trip. Indirect needs two. Auto-increment adds the size of the item, after use.
- PYQs: 14

| Category | The animation | PYQs |
|---|---|---|
| Work out the effective address | The trail from the instruction over registers and memory to the operand | `cse-1993-ii-b-10`, `cse-2002-a-24`, `cse-2008-cs-33`, `cse-2011-cs-21` |
| Which mode for which data? | Constant, pointer, array, field of a struct: each asks for its own trail | `cse-1999-a-48`, `cse-2000-a-1-10`, `cse-2001-a-34`, `cse-2005-cs-66`, **`cse-2017-1-cs-11`**, **`cse-2026-1-cs-4`** |
| Which program can be moved? | The whole program slides in memory; which trails still end at the right box? | `cse-1996-a-16`, `cse-1998-a-19`, `cse-2004-cs-20`, `it-2006-cs-39` |

### coa-04-05-branches-and-offsets · Branches and distances

- Goal: Work out the distance a branch carries, and what a branch on a condition tests.
- Live: Move the target; the offset follows.
- Traps: The distance counts from the next instruction. Bytes or instructions: read the question.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| How far does it jump? | A ruler laid between the next instruction and the target | **`cse-2017-1-cs-49`** |
| What does the test look at? | One bit is shifted or masked out before the jump decides | `cse-2006-cs-43` |

### coa-04-06-bytes-and-words · Bytes, words and addresses

- Goal: Place words in a memory of bytes, in both byte orders, and give every instruction its address.
- Live: Type a number; store it big end first or little end first.
- Traps: Little endian: the low byte at the low address. Byte or word addressed changes every address.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Which byte stands where? | One word taken apart, its bytes dropped into the boxes from either end | **`cse-2021-2-cs-44`** |
| The address of an instruction | Instructions of one and two words laid out from the start address | `cse-2004-cs-63`, `cse-2007-cs-72` |

### coa-04-07-stack-and-calls · The stack and calls

- Goal: Push, pop, call and return, and say what SP and the stack hold after each.
- Live: Call and return as you like; the stack grows and shrinks.
- Traps: SP moves before or after the write: read the rule. The return address is that of the next instruction.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Push and pop | The pointer moves, the word lands; the other order beside it | `cse-1995-a-2`, `it-2008-it-38` |
| What does a call leave on the stack? | PC and PSW go down onto the stack, SP walks by their size | `cse-2001-a-10`, `cse-2015-2-cs-42` |
| Calls without memory | Register windows that overlap: the caller's output is the callee's input | `cse-2008-cs-37` |

### coa-04-08-trace-a-program · Trace a program

- Goal: Take any short assembly program and say what it leaves in registers and memory.
- Live: The programs of the past questions run on the board.
- Traps: Write down only what changes. Watch auto-increment and the last pass of the loop.
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| What is in the register, in memory? | A table with one row for each instruction | `it-2006-cs-40`, `cse-2007-cs-71`, **`cse-2021-1-cs-55`** |
| What does the program compute? | Bits fall out of A one by one and are counted | `cse-1999-b-65-a`, `cse-1999-b-65-b`, `cse-2003-cs-48`, `cse-2003-cs-49` |
| With few registers | Swap two registers without a third; evaluate an expression with one | `cse-1994-b-35-a`, `cse-1997-a-34` |

## Chapter 5: Building the ALU

### coa-05-01-one-bit-alu · One bit of an ALU

- Goal: Build a slice that can AND, OR and add, and let two wires choose.
- Live: Tap the inputs and the two choosing wires.
- Traps: All the gates always work; the multiplexer only chooses which answer counts.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Choose the operation | Three answers stand ready, the multiplexer lets one through | — |
| The code of an operation | A table: choosing wires on the left, the operation on the right | — |

### coa-05-02-whole-alu · Add, subtract, compare

- Goal: Put slices together, subtract with the same adder, and set the flags zero, carry, sign and overflow.
- Live: Two numbers and an operation; the flags light up.
- Traps: Overflow is not carry. For unsigned numbers look at carry, for signed ones at overflow.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Subtract with an adder | B is turned round bit by bit and a 1 comes in as the first carry | — |
| Which flags are set? | The four flags read off the sum, one gate each | — |
| Compare two numbers | Subtract, look at sign and overflow | — |

### coa-05-03-faster-carry · Faster than the ripple

- Goal: Work out the delay of a ripple adder and of carry look-ahead, and design with them.
- Live: Pull the width; both delays are measured on one ruler.
- Traps: The last sum bit waits for the last carry. Count gate levels, not gates.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| How long does the sum take? | The front of the carry walks through the slices | — |
| Look ahead | Generate and propagate say at once where carries arise | — |
| Shift by any number | Rows of multiplexers: by 1, by 2, by 4 | — |

### coa-05-04-multiply-and-divide · Multiply and divide with one adder

- Goal: Follow the registers of a sequential multiplier and divider, cycle by cycle.
- Live: Choose two numbers; the registers shift and add.
- Traps: The product needs twice the width. Restoring division may add the divisor back.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Shift and add | Paper and circuit side by side: one partial product each cycle | — |
| Shift and subtract | The remainder grows, the divisor is tried, a bit of the quotient falls | — |

### coa-05-05-floating-point-unit · Numbers with a point, and products at once

- Goal: Follow two floats through the adder and the multiplier, and count the levels of a tree of carry-save adders. Not in the GATE list for this subject; written so that nothing of a university course is missing.
- Live: Tap the eight bits of a small float; choose two numbers and send them through the adder.
- Traps: The bias counts once. A carry-save adder turns three numbers into two, not into one.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Align, add, normalise, round | The digits move, and G, R, S catch what falls out | — |
| Many rows at once | Six rows melt into two on three levels | — |
| Divide by guessing | The number of right bits doubles | — |

## Chapter 6: Data path and control

### coa-06-01-register-transfer · Moves between registers

- Goal: Write what an instruction does as moves between registers, and read such a list back.
- Live: Drop the moves of a fetch into the right order.
- Traps: Two moves fit one step only when they do not need the same bus. Memory is ready when the question says so.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Write the moves | Each move lights one way on the board | `cse-1991-b-7-a` |
| Which operation is this? | The list plays; at the end you see what it did | `cse-2013-cs-28` |

### coa-06-02-one-bus · A data path with one bus

- Goal: Count the steps of an instruction when every value has to use the same bus.
- Live: Choose an instruction of N16; its steps run on the single-bus machine, with the signals that are on.
- Traps: One value on the bus in one step. The ALU needs a register to hold its first number.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| How many clock cycles? | The bus as a single-lane bridge: one car a cycle | `cse-2001-a-38`, `cse-2005-cs-79`, `cse-2005-cs-80` |
| Order the control steps | Steps that would collide flash; the right order is free of collisions | **`cse-2020-cs-4`** |

### coa-06-03-more-buses · Two and three buses

- Goal: Say what a data path can do in one cycle from its picture.
- Live: The same instruction on one, two and three buses.
- Traps: Look for the way each operand can take. A way that is not drawn does not exist.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| What can this data path do? | Every possible way is tried and lit | **`cse-2025-1-cs-17`** |
| Follow a data path through a loop | The registers change cycle by cycle | `it-2006-cs-41` |

### coa-06-04-hardwired-control · Control from gates

- Goal: Get the equation of each control signal from the table of steps.
- Live: Fill the table; the gates draw themselves.
- Traps: A signal that is on in a step for every instruction needs no instruction in its term.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| The equation of a signal | Rows and columns of the table light up and become AND and OR | `it-2004-it-49`, `it-2005-cs-45` |
| The whole controller | Step counter, decoder, gates, signals on one board | `cse-1991-b-7-b` |

### coa-06-05-microprogrammed-control · Control from a memory

- Goal: Follow the micro PC through the control memory, and work out its size.
- Live: Change the microprogram and see the machine do something else.
- Traps: The next-address field is as wide as the control memory needs, no wider.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| How large is the control memory? | Words by width: the fields of a microinstruction laid side by side | `cse-2004-cs-67`, `it-2008-it-39` |
| Which control is faster? | The same step through gates and through a memory | `cse-1999-a-44` |

### coa-06-06-horizontal-and-vertical · Wide or coded microinstructions

- Goal: Count the control bits when each signal has its own bit, and when groups are coded.
- Live: Put signals into groups; the word shrinks, the decoders grow.
- Traps: A group needs one extra code for “none” when the question allows that.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| How many control bits? | Groups that exclude each other fold into codes | `cse-1996-a-50`, `cse-1997-a-38`, `it-2005-cs-49` |
| What is the price? | More at once against fewer bits | `cse-2002-a-32` |

## Chapter 7: Pipelining

### coa-07-01-why-overlap · Why instructions overlap

- Goal: See why overlapping makes a program faster and one instruction not.
- Live: Send as many instructions as you like through a pipe of k stages.
- Traps: One instruction takes at least as long as before. The first one still needs all k cycles.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Is one instruction faster? | A laundry with one and with four baskets on the way | `cse-1992-a-1-iv`, `cse-2000-a-1-8` |
| What spoils it? | Three things that stop the line, one short scene each | `cse-2002-a-31` |

### coa-07-02-five-stages · The five stages

- Goal: Say what IF, ID, EX, MEM and WB do for each kind of instruction and what the registers between them carry.
- Live: Five instructions on the pipelined board, a cycle a step.
- Traps: Every instruction walks through all five stages, also when it has nothing to do there.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which stage does what? | One instruction lights its stage; the unused ones stay grey | `cse-2008-cs-38` |
| Read the space-time diagram | Rows are instructions, columns cycles; the board and the diagram move together | — |

### coa-07-03-pipeline-clock · The clock of a pipeline

- Goal: Work out the cycle time, the speedup and the throughput from the delays of the stages.
- Live: Pull the delay of each stage; the slowest sets the clock.
- Traps: Add the latch delay to the slowest stage. Without a pipeline there is no latch.
- PYQs: 13

| Category | The animation | PYQs |
|---|---|---|
| The slowest stage sets the clock | Stages as bars; the tallest draws the line for all | `cse-2014-3-cs-9`, **`cse-2016-2-cs-33`**, **`cse-2026-1-cs-50`** |
| Time for n instructions | k cycles for the first, then one more for each | `cse-2004-cs-69`, `it-2005-cs-44`, **`cse-2021-1-cs-53`**, **`cse-2023-cs-23`**, **`cse-2025-2-cs-46`** |
| Speedup against the old machine | Two rulers of time under each other | `it-2007-cs-6`, `it-2008-it-40`, `cse-2011-cs-41` |
| Split the slowest stage | The tall bar is cut and the clock line falls | **`cse-2016-1-cs-32`**, **`cse-2017-1-cs-50`** |

### coa-07-04-uneven-stages · When a stage takes several cycles

- Goal: Draw the space-time diagram when instructions need different numbers of cycles in a stage.
- Live: Set the cycles of each instruction; the diagram is worked out.
- Traps: A stage serves one instruction at a time. In these questions a finished instruction waits beside the stage, so the stage is free again (`cse-2009-cs-28` has no matching option otherwise).
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Count the cycles | The diagram grows; a waiting instruction holds up all behind it | `cse-1999-b-61`, `it-2004-it-47`, `cse-2009-cs-28`, **`cse-2018-cs-50`** |
| Cycles and dependence together | The value is waited for in a long stage | `cse-2007-cs-37`, `cse-2010-cs-33`, `cse-2015-2-cs-44` |

### coa-07-05-sharing-units · When two want the same part

- Goal: Find structural hazards, and schedule units and reservation tables.
- Live: Move operations between two units; the end time answers.
- Traps: One memory for instructions and data collides in every LOAD. Latency is a gap between starts.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Who has to wait? | Two instructions reach for one part in the same cycle | `cse-2003-cs-10` |
| Schedule the units | Work is laid into the free places of the units | **`cse-2016-2-cs-30`** |
| The reservation table | The table slides over itself; where crosses meet is a forbidden gap | `cse-2015-3-cs-51` |

### coa-07-06-data-hazards · When a value is not ready yet

- Goal: Find RAW, WAR and WAW, and count the stalls without forwarding.
- Live: Write instructions; arrows show who waits for whom.
- Traps: Only RAW is a real need for a value. Write in the first half and read in the second saves a cycle, if the question says so.
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| Which dependences are there? | Arrows from the writer to the reader, one colour for each kind | `it-2006-cs-78`, `cse-2015-3-cs-47`, **`cse-2024-2-cs-21`**, **`cse-2026-1-cs-6`** |
| Rename the registers | A second register with the same name: two of the three arrows vanish | `cse-2008-cs-36`, `cse-2012-cs-20` |
| Count the stalls | Bubbles slip in until the value is written | `cse-2001-b-60-a`, `cse-2001-b-60-b`, `cse-2001-b-60-c` |

### coa-07-07-forwarding · Hand the value over

- Goal: Use forwarding, and see the one stall that stays after a LOAD.
- Live: Switch forwarding on and off; count both.
- Traps: Forwarding goes to a later cycle, never back in time.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Which moves can be saved? | A value goes over the short way, and the trip through memory falls away | `it-2004-it-46`, `it-2007-cs-39` |
| Cycles with forwarding | An arrow from the end of one stage to the start of another | `cse-2005-cs-68`, `it-2006-cs-79`, `it-2007-cs-41`, **`cse-2021-2-cs-53`**, **`cse-2024-1-cs-20`** |

### coa-07-08-branch-hazards · Which way does it go?

- Goal: Count the cycles a branch costs, fill delay slots, and use prediction.
- Live: Move the stage in which the branch is decided; the lost cycles follow.
- Traps: The penalty is the number of stages before the decision, not the number of stages.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| What does a branch cost? | Wrong instructions enter and are thrown out | `cse-2000-b-12-a`, `cse-2000-b-12-b`, `cse-2006-cs-42`, `cse-2013-cs-45`, `cse-2014-3-cs-43` |
| The delay slot | An instruction that is needed anyway moves behind the branch | `cse-2008-cs-76`, `cse-2008-cs-77` |
| Guess and be right | The two-bit predictor walks between its four states | **`cse-2022-cs-51`** |

### coa-07-09-stalls-and-speedup · Stalls and the real speedup

- Goal: Put stalls into CPI and compare with the machine without a pipeline.
- Live: Pull the share of stalled instructions and the penalty.
- Traps: Compare times, not cycles: the clocks are often different.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| The CPI with stalls | One cycle, plus the grey ones shared among all instructions | `cse-2014-1-cs-43`, **`cse-2020-cs-43`** |
| Old machine against new | Two bars for the same instruction, each with its own clock | `cse-2015-1-cs-38`, **`cse-2024-2-cs-48`**, **`cse-2026-2-cs-47`** |

## Chapter 8: Main memory

### coa-08-01-memory-cells · Cells that keep a bit

- Goal: Know how SRAM, DRAM and ROM keep a bit, why DRAM must be refreshed, and what that costs.
- Live: Let a DRAM cell stand; the charge leaks until you refresh it.
- Traps: Refresh goes row by row. A read empties a DRAM cell, so it is written back.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Which memory for which job? | Six transistors that hold each other, one bucket that leaks, a wire that is burnt | `cse-2002-a-13` |
| What does refreshing cost? | A brush runs over the rows while the others wait | `it-2005-cs-9`, `cse-2010-cs-7`, **`cse-2018-cs-23`** |

### coa-08-02-memory-from-chips · A large memory from small chips

- Goal: Work out address lines, data lines, the number of chips and the decoders.
- Live: Choose chip and memory; the chips lay themselves out in rows and columns.
- Traps: Side by side makes words wider, below each other makes more words.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| How many lines? | The address bus grows by a wire, the memory doubles | `cse-1995-a-27`, **`cse-2016-1-cs-9`** |
| How many chips and decoders? | Chips stand in a grid, the decoder chooses a row | `cse-2009-cs-7`, `cse-2013-cs-46` |

### coa-08-03-address-decoding · Which chip answers?

- Goal: Read the address range of a chip from its select logic, and design the map.
- Live: Tap the address lines; see which chip wakes up.
- Traps: A line that is not decoded makes the same chip answer at several addresses.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| The range of a chip | Fixed bits are held, free bits run from all 0 to all 1 | **`cse-2019-cs-2`**, **`cse-2023-cs-32`** |
| Draw the memory map | Chips slide into the address space | `cse-1992-b-6-a` |

### coa-08-04-interleaving · Several banks at once

- Goal: Work out the time to move a block when words are spread over banks.
- Live: Pull the number of banks and their time; the bus fills up.
- Traps: Low bits choose the bank for consecutive words. The bus still carries one word at a time.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Where does a word stand? | Words dealt out like cards to the banks | `cse-1991-a-1-ii` |
| Time to move a block | The banks work while the bus carries | `cse-2006-cs-41`, `it-2006-cs-42`, `cse-2014-2-cs-55`, **`cse-2019-cs-45`** |

### coa-08-05-memory-hierarchy · Small and fast, large and slow

- Goal: Work out the average access time of several levels, and say why it works.
- Live: Pull hit ratios and times; dots fall through the levels.
- Traps: Asked one after another, or all at once: the formula differs. Read which one it is.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Why does it work? | The addresses of a real loop as points over time | `cse-1995-a-6` |
| Average time over the levels | A thousand requests fall; each level catches its share | `cse-1992-b-5-a`, `cse-1993-ii-b-11`, `cse-1996-b-75` |

## Chapter 9: Cache

### coa-09-01-why-a-cache · Why a cache

- Goal: See hits and misses happen, and why whole blocks are fetched.
- Live: Send addresses at a tiny cache and guess hit or miss.
- Traps: A block brings its neighbours. The cache is asked for an address, not for a name.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Hit or miss? | The desk and the library: a book, and its neighbours, come along | `cse-2001-a-7` |
| How large should a block be? | Misses fall, then rise, as blocks grow | `cse-2014-2-cs-43` |

### coa-09-02-direct-mapped · One place for each block

- Goal: Split an address into tag, index and offset, and say where a block goes.
- Live: Type an address; its bits fall into the three fields and choose a line.
- Traps: The index counts lines, not bytes. The offset counts bytes when memory is byte addressed.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Split the address | The bar of address bits is cut twice | `cse-2005-cs-67`, `cse-2015-3-cs-14`, **`cse-2017-2-cs-53`**, **`cse-2021-1-cs-22`**, **`cse-2025-2-cs-29`** |
| Which line, which size? | Memory blocks laid round and round over the lines | **`cse-2026-2-cs-46`** |

### coa-09-03-set-associative · A choice of places

- Goal: Split the address for sets, and turn sizes, ways and field widths into one another.
- Live: Pull the ways from 1 to all; tag grows, index shrinks.
- Traps: Index bits count sets, not lines. Twice the ways moves one bit from index to tag.
- PYQs: 19

| Category | The animation | PYQs |
|---|---|---|
| Set, tag and offset | The lines fold into sets, the cut moves by one bit | `cse-1995-a-50`, `cse-2001-b-57-b`, `cse-2001-b-57-d`, `cse-2007-cs-10`, `it-2008-it-80`, `it-2008-it-81`, `cse-2012-cs-54`, `cse-2014-2-cs-9`, **`cse-2019-cs-1`**, **`cse-2020-cs-30`** |
| Work backwards from a field | One width is given, the others follow along the bar | **`cse-2016-2-cs-32`**, **`cse-2017-1-cs-54`**, **`cse-2018-cs-34`**, **`cse-2021-2-cs-19`**, **`cse-2025-1-cs-26`**, **`cse-2026-1-cs-28`** |
| Which set, which lines? | A block goes to one set and takes any line in it | `cse-1999-a-22`, `cse-2013-cs-20`, `cse-2014-2-cs-44` |

### coa-09-04-replacement · Who has to go?

- Goal: Follow FIFO, LRU and optimal through a list of blocks, and name the kind of each miss.
- Live: Type a list of blocks; the cache plays it.
- Traps: A hit changes the order for LRU, not for FIFO. A first access is always a miss.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Count hits and misses | Blocks come in, the oldest leaves | `cse-2004-cs-65`, `it-2004-it-48`, `it-2005-cs-61`, `it-2007-cs-37`, `cse-2009-cs-29` |
| When does LRU miss? | Between two uses of a block, count the different others | `cse-2014-1-cs-44` |
| First, capacity or conflict? | The same list on a cache with free choice shows whose fault it was | **`cse-2017-1-cs-51`** |

### coa-09-05-cache-writes · What a write does

- Goal: Compare write through and write back, with and without fetching on a write miss.
- Live: Read and write as you like; count the words on the bus.
- Traps: Only write back needs a dirty bit. A read miss can cause a write.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| True or false about writing | One write and one eviction under both rules | **`cse-2022-cs-14`**, **`cse-2024-1-cs-43`** |
| Average time with writes | Four kinds of access, each with its share and its time | `cse-2014-3-cs-44` |

### coa-09-06-cache-hardware · Inside the cache

- Goal: Count tag memory, comparators and multiplexers, and add up the hit time.
- Live: Follow one address through the circuit of a two-way cache.
- Traps: Valid, dirty and replacement bits belong to each line. Compare all ways at the same time.
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| How large is the tag memory? | One row for each line: tag, valid, dirty | `cse-2001-b-57-a`, `cse-2001-b-57-c`, `cse-2001-b-57-e`, `cse-2008-cs-71`, `cse-2011-cs-43`, `cse-2012-cs-55`, **`cse-2023-cs-54`** |
| How long does a hit take? | The signal races through comparator and multiplexer | `cse-2006-cs-74`, `cse-2006-cs-75` |

### coa-09-07-arrays-and-the-cache · Programs and the cache

- Goal: Count the misses of a loop over an array.
- Live: Walk a matrix by rows or by columns; the lines light up.
- Traps: Find out how many elements share a block, then whether two arrays share a line.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| One pass over an array | Every block misses once, then its neighbours hit | `cse-2002-b-58-a`, `cse-2002-b-58-b`, `cse-2007-cs-80`, `cse-2007-cs-81`, `cse-2008-cs-73` |
| By rows, by columns | Two walks over the same grid | `cse-2006-cs-80`, `cse-2006-cs-81` |
| Who throws out whom? | Four variables, their lines worked out first | `cse-2008-cs-72`, **`cse-2022-cs-44`**, **`cse-2026-2-cs-42`** |

### coa-09-08-average-access-time · The average access time

- Goal: Work out the average time from hit time, miss rate and miss penalty, in every wording.
- Live: Pull the three numbers; a thousand accesses are weighed.
- Traps: Does the miss time already hold the hit time? Read the sentence twice.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| From hit rate to time | A heap of hits and a few long misses are spread evenly | `cse-1998-b-70`, `cse-2015-2-cs-24`, **`cse-2020-cs-21`** |
| What must the hit rate be? | The wished time is a line; the share moves until it fits | **`cse-2022-cs-23`** |

### coa-09-09-two-level-caches · Two levels of cache

- Goal: Work out local and global miss rates, average time and inclusion for two levels.
- Live: Requests fall through L1 and L2 in front of you.
- Traps: The miss rate of L2 is of what reaches L2. Inclusion is a rule that must be kept up.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| Average time with two levels | What L1 misses falls on to L2 | `it-2004-it-12`, **`cse-2017-2-cs-29`**, **`cse-2017-2-cs-45`**, **`cse-2025-1-cs-43`**, **`cse-2025-2-cs-45`** |
| Misses per instruction | Out of 1,000 instructions, how many arrive below? | **`cse-2017-1-cs-25`** |
| Moving blocks between levels | A large block is carried over in pieces | `it-2006-cs-43`, `cse-2010-cs-48`, `cse-2010-cs-49` |
| Which statements about inclusion hold? | A block leaves L2; what must L1 do? | `cse-2008-cs-35`, **`cse-2021-2-cs-27`** |

## Chapter 10: Disk and virtual memory

### coa-10-01-disk-geometry · Where data stands on a disk

- Goal: Turn surface, cylinder and sector into a number and back, and work out capacities.
- Live: Turn the disk, choose a sector; its number is worked out.
- Traps: Count surfaces, not platters. Fill a cylinder before you move the arm.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| How much fits on it? | Surfaces, tracks and sectors multiply up | `it-2004-it-51`, `it-2005-cs-81-1`, `cse-2007-cs-11`, **`cse-2024-1-cs-44`** |
| The number of a sector | Sector by sector, surface by surface, then the arm moves | `cse-2009-cs-51`, `cse-2009-cs-52`, `cse-2013-cs-29` |

### coa-10-02-disk-time · How long a disk takes

- Goal: Add seek, rotation and transfer for any layout of a file.
- Live: Pull speed and seek time; the head waits for its sector.
- Traps: The average wait is half a turn. Sectors in a row need one seek only.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| One access | The arm moves, the disk turns, the sector passes | `it-2005-cs-81-2`, `it-2007-cs-44`, `cse-2011-cs-44`, `cse-2015-2-cs-49` |
| A whole file | Neighbouring sectors or scattered ones | **`cse-2024-2-cs-43`**, **`cse-2026-1-cs-49`** |

### coa-10-03-virtual-memory-in-hardware · The TLB and the cache

- Goal: Follow an address through TLB, page table and cache, and say when both can be asked at once.
- Live: Send virtual addresses; TLB hit, miss, page fault.
- Traps: The page offset is not translated. Index bits above it can give two names to one block.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Size of the page and the tables | An address of 46 bits is cut into indexes and an offset | `cse-2013-cs-52` |
| Two names for one block | Index bits stick out above the page offset; colours cure it | `cse-2013-cs-53` |

## Chapter 11: Input and output

### coa-11-01-talking-to-devices · Talking to a device

- Goal: Know how the processor reaches a device, how both keep in step, and what polling costs.
- Live: Press a key at any moment; the polling loop finds it.
- Traps: Bits on the line are more than bits of data. Polling costs time even when nothing happens.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Reach a device | A device answers at an address like memory, or on its own line | `cse-2005-cs-20` |
| Keep in step | Request and answer rise and fall in turns; start and stop bits frame a byte | `cse-1992-a-1-v`, `cse-1998-a-16`, `it-2004-it-11` |
| What does polling cost? | The loop looks and looks; short marks on a long line of time | **`cse-2023-cs-24`** |

### coa-11-02-interrupts · The device calls

- Goal: Follow an interrupt from the wire to the handler and back.
- Live: Raise an interrupt at any step of a running program.
- Traps: The running instruction is finished first. The address that is saved is that of the next one.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| In which order does it happen? | The program stops between two instructions; PC and status are put aside | `cse-1998-a-20`, `cse-2009-cs-8`, **`cse-2018-cs-9`**, **`cse-2025-1-cs-1`** |
| Which address is saved? | The program laid out in memory, a bookmark at the next instruction | `cse-2007-cs-73` |
| The way back | One instruction restores mode and PC together | `cse-2008-cs-34` |

### coa-11-03-interrupt-priority · Who is served first?

- Goal: Compare vectored interrupts, polling and the daisy chain, and give out priorities.
- Live: Raise two at once; the grant runs along the chain.
- Traps: The device nearest to the processor wins. A vector says who called, not who is first.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Vectored or not? | The device says its number, or the handler asks round | `cse-1995-a-3`, **`cse-2020-cs-3`**, **`cse-2026-2-cs-8`** |
| The daisy chain | The grant passes from device to device until one keeps it | `cse-1996-a-24`, `cse-2005-cs-19` |
| Which device goes first? | Three devices and masks: who may break into whose handler | `cse-1992-b-5-b`, `cse-1998-a-18`, `cse-2011-cs-11` |

### coa-11-04-cost-of-io · What a transfer costs

- Goal: Work out the share of processor time for polling and for interrupts.
- Live: Pull the rate and the overhead; the line of time fills.
- Traps: Work out one second, or one byte, never a mix of both.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Share of time for interrupts | One period: overhead, then work | `cse-1993-ii-a-6-8` |
| Program or interrupt? | The same 500 bytes, moved in both ways | `cse-2005-cs-69`, `cse-2011-cs-28` |

### coa-11-05-dma · The transfer without the processor

- Goal: Follow a DMA transfer in burst mode and by cycle stealing, and work out what it costs.
- Live: Choose the mode; the bus changes hands.
- Traps: The processor works only at the start and the end. A full count register means one more transfer.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Which way for which device? | Bulk data and single key strokes choose their way | `cse-1997-a-14`, `it-2006-cs-8`, **`cse-2022-cs-7`**, **`cse-2024-1-cs-5`** |
| Share of processor time | Start, long silence, end; or a stolen cycle now and then | `cse-1996-b-74`, `cse-2004-cs-68`, `cse-2005-cs-70`, **`cse-2021-2-cs-20`**, **`cse-2024-2-cs-1`** |
| How many transfers? | The count register runs down to nothing and is filled again | **`cse-2016-1-cs-31`** |

### coa-11-06-who-gets-the-bus · Who may use the bus?

- Goal: Say who gets the bus next under each kind of arbitration, and work out what a block over a synchronous bus costs. Not named in the GATE list.
- Live: Tap the masters that ask, and change the rule.
- Traps: A chain is not fair. A wait lasts whole cycles.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Who is next? | The grant runs along a chain, a counter calls numbers, an arbiter sees all requests, the largest number stays on the wires | — |
| Words for one address | Address, wait, and then a word in each cycle | — |

## Chapter 12: The whole machine

### coa-12-01-whole-machine · The whole machine in one picture

- Goal: Run one program through everything: pipeline, cache, TLB, disk, interrupt and DMA on one board.
- Live: The big scene of the course, one act for each chapter.
- Traps: Each part is simple; what is hard is knowing which one is waiting for which.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Name what happens now | The running machine stops; which chapter is this? | — |

### coa-12-02-formula-sheet · Every formula, with its picture

- Goal: Find every formula of the course with where it comes from.
- Live: Each formula opens its figure.
- Traps: A formula without its condition is worth nothing.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which formula? | The question's words on the left, the formula on the right | — |

### coa-12-03-trick-sheet · Every trick, and when it fails

- Goal: Repeat every trick with the case that breaks it.
- Live: Cover the answer, try it, uncover.
- Traps: Use a trick only when its condition stands in the question.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which trick fits? | Works when, fails when, side by side | — |

### coa-12-04-mock-tests · Three timed tests

- Goal: Solve COA questions at GATE speed, and see what to repeat.
- Live: A test with a clock, marked at the end with links to the lessons.
- Traps: Two marks for three minutes: leave what is stuck.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Under time | None: the exam screen itself | — |
