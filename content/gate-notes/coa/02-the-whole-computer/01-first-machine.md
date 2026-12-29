---
id: first-machine
subject: coa
chapter: the-whole-computer
title: The parts of a computer
order: 1
prerequisites: [memory-from-boxes]
pyq_topics: [coa/isa]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The machine N16 is ours; every step of it is computed, and checked by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 1, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 1."
  - "J. von Neumann, First Draft of a Report on the EDVAC, 1945: the program kept in the same memory as the data."
updated: "2026-12-28"
---

A pocket calculator can add. So can the circuit you built in the last chapter. But neither can play music, send a message or show a map. What does a computer have that a calculator lacks?

:::why{#why}
- **The problem:** You want one machine for a thousand jobs, also for jobs that nobody has thought of yet.
- **The obvious way:** Wire the adders and registers for the job. The first electronic computers were set up like this, with cables and switches.
- **Where it hurts:** A new job means new cables. That took people days, and the machine stood still.
- **The idea:** Write the orders down as **numbers** and put them into memory like any other word. For a new job you only change what is in memory. The machine stays the same.
:::

:::terms{#terms}
- **ALU:** The part that calculates and compares.
- **Registers:** A few boxes right beside the ALU.
- **Control unit:** Reads an order and switches on the parts that carry it out.
- **Processor (CPU):** ALU, registers and control unit together.
- **Memory:** The long row of numbered boxes. Program and data are kept in it.
- **Bus:** A bundle of wires that several parts share: one for addresses, one for data, one for orders.
- **Device:** Screen, keyboard, disk: what joins the machine to the world outside.
:::

## A kitchen works the same way

:::machine{#fig-kitchen spec="coa-02-kitchen" depth="quick"}
:::

Give the cook another book, and the same kitchen makes another dish. Nothing had to be rebuilt.

:::intuition{#picture title="Keep this picture" depth="quick"}
Every part of a computer does one of four things: it **keeps**, it **moves**, it **calculates**, or it **gives orders**. When you meet a new part, first ask which of the four it is.
:::

:::world{#world}
- **One idea, many sizes:** A washing machine, a phone and a supercomputer all have these parts. What differs is how many, how wide and how fast.
- **Who wrote it down first:** Keeping the program in the same memory as the data was described in 1945, in a report by John von Neumann. That is why books speak of a von Neumann machine.
- **When it is not so:** Some small chips, in toys for example, keep the program in a memory of its own. And in most processors the first cache is split into one for instructions and one for data.
:::

## Who does what?

**Picture it:** build the machine yourself. Begin with the one part that can calculate, and add something only when you cannot go on without it.

:::machine{#fig-grow spec="coa-02-grow" depth="quick"}
:::

Each part was the answer to a question:

1. **ALU:** who calculates?
2. **Registers:** where do the numbers wait meanwhile?
3. **Memory:** where is room for all the others?
4. **Control unit:** who says what is to be done?
5. **PC:** which order comes next?
6. **Devices:** how does the result get out?

**Rule:** the ALU only calculates, the control unit only gives orders, registers and memory only keep. What passes between processor and outside goes over the buses.

Now try it yourself:

:::machine{#fig-who spec="coa-02-who" depth="quick"}
:::

::::example{#ex-sum level="easy" title="Which parts take part?" depth="quick"}
Two numbers stand in registers. They are to be added, and the sum goes into a third register. Which parts work, and is the memory needed?

:::step{why="The order itself has to come from somewhere."}
Memory gives the instruction; it goes into IR.
:::

:::step{why="Somebody has to read the order."}
The control unit switches on two registers and the ALU.
:::

:::step{why="The numbers were already inside, and the result stays inside."}
No second visit to memory.
:::

:::answer
**Memory once**, only for the instruction. Then registers, ALU and control unit do the rest among themselves.
:::
::::

**Spot it:** “which unit …”, “which register holds …”, or how many address and data wires a processor has.

:::trick{#trick-four title="Keep, move, calculate, order" depth="quick"}
Ask which of the four the sentence is about. Keep: register or memory. Move: bus. Calculate: ALU. Order: control unit.

- **Works when:** the sentence names one single job.
- **Fails when:** a part does two. PC keeps an address and also counts on.
- **Example:** “Compares two numbers” is calculating, so the ALU does it, although the answer is only yes or no.
:::

::::example{#ex-way view="row" level="easy" title="From memory to the screen" adds="the way of one word" depth="quick"}
A word shall go from memory to the screen. Which stations does it pass?

:::step{why="Each word from memory first arrives in MDR. LOAD then takes it to a register."}
memory, MDR, R1
:::

:::step{why="OUT sends it back through the same door."}
R1, MDR, screen
:::

:::answer
Memory, MDR, R1, MDR, screen: **four moves and two instructions**.
:::

:::machine{#fig-ex-way spec="coa-02-ex-way" depth="quick"}
:::
::::

::::example{#ex-bus view="row" level="medium" title="Two buses, two questions" adds="what each bus decides" depth="quick"}
A processor has 16 address wires and 8 data wires. How much memory can it use, one byte for each address?

:::step{why="The address bus decides how many boxes can be called."}
$2^{16} = 64\,\text{K}$ boxes
:::

:::step{why="The data bus decides how many bits come at once: here just one box."}
$64\,\text{K} \cdot 8$ bits
:::

:::answer
**64 KB.** With 16 data wires it would not get more memory, only two bytes at a time.
:::

:::machine{#fig-ex-bus spec="coa-02-ex-bus" depth="quick"}
:::
::::

::::example{#ex-stuck view="row" level="gate" title="A broken wire" adds="find the part by its fault" depth="quick"}
A machine calculates correctly, but after every STORE the old number is still in memory. LOAD works. Which wire is broken?

:::step{why="LOAD works, so address and data arrive."}
Address bus and data bus are fine.
:::

:::step{why="The memory shows a word but never takes one."}
It never hears “write”.
:::

:::answer
The **read/write wire** from the control unit is stuck at “read”.
:::
::::

:::practice{id="nx-coa-02-01-q01" view="row" title="Who remembers?" depth="quick"}
:::
:::practice{id="nx-coa-02-01-q02" view="row" title="Twenty address wires" depth="quick"}
:::
:::practice{id="nx-coa-02-01-q03" view="row" title="The memory does not listen" depth="quick"}
:::

## A program is numbers too

**Picture it:** in a box lies a slip with “4681”. Is it a price, a telephone number, or the code for “open the door”? The slip does not say. It depends on who picked it up, and why.

:::machine{#fig-word spec="coa-02-word" depth="quick"}
:::

- Each instruction is one word. Its first bits, the operation code, say what to do; the rest says with which registers, numbers or addresses.
- The memory knows nothing of this. It keeps 16 bits, and that is all.

**Rule:** a word is an **instruction** when PC fetched it, and **data** when an instruction fetched it. The word itself carries no mark.

So a program can also read and change its own words. Watch box 3:

:::machine{#fig-change spec="coa-02-change" depth="quick"}
:::

::::example{#ex-six level="easy" title="Why does the screen show 6?" depth="quick"}
In the figure box 3 holds LI R2, 5. Nobody wrote a 6 anywhere. Where does it come from?

:::step{why="LOAD R1, 3 treats box 3 as data. The machine does not object."}
R1 holds the number of this instruction, 29701.
:::

:::step{why="The last bits of the word are the 5. Adding 1 makes them 6."}
29702 is the instruction LI R2, 6.
:::

:::step{why="STORE puts it back, and only then PC arrives at box 3."}
The changed instruction is carried out.
:::

:::answer
The program **changed its own instruction** before it ran. Today one avoids this, but every compiler and every download does the same in a large way: it writes a program as data.
:::
::::

**Spot it:** “stored program”, “von Neumann”, or a program in which PC runs into data.

:::trick{#trick-who title="Ask who sent for the word" depth="quick"}
Do not look at the word, look at the address. Did it come from PC? Then the word is obeyed. Did it come from an instruction? Then it is a number.

- **Works when:** program and data share one memory.
- **Fails when:** the chip has two memories. There a LOAD cannot reach the program at all.
- **Example:** PC = 7 and box 7 holds 0. In N16 this is HALT, whatever you meant by the 0.
:::

::::example{#ex-order view="row" level="easy" title="4681 as an order" adds="read the operation code" depth="quick"}
In N16 the first four bits of an instruction are the operation code, and 0001 is ADD. The word is 4681. What would the machine do with it?

:::step{why="4681 in binary, 16 bits."}
0001 001 001 001 001
:::

:::step{why="0001 is ADD, and each group of three bits names a register."}
to R1, from R1 and R1
:::

:::answer
**ADD R1, R1, R1**: it doubles R1. The last three bits are not used.
:::

:::machine{#fig-ex-word spec="coa-02-ex-word" depth="quick"}
:::
::::

::::example{#ex-forgot view="row" level="medium" title="HALT was forgotten" adds="PC runs on into the data" depth="quick"}
A program is LI R1, 5 and OUT R1. Behind it stand the data 4681 and 0. What happens after the OUT?

:::step{why="PC counts on by itself. Nothing tells it that the program is over."}
4681 is fetched and obeyed: R1 = 10.
:::

:::step{why="The next word is 0, and operation code 0 is HALT."}
The machine stops.
:::

:::answer
The screen shows 5, but **R1 ends at 10**, and the machine stops only by luck.
:::

:::machine{#fig-ex-forgot spec="coa-02-ex-forgot" depth="quick"}
:::
::::

::::example{#ex-codes view="row" level="gate" title="How many different orders?" adds="bits of the operation code" depth="quick"}
An instruction has 16 bits. Two operands name one of 8 registers each, and 6 bits hold a number. How many operations can there be at most?

:::step{why="8 registers need 3 bits each."}
$16 - 3 - 3 - 6 = 4$ bits are left.
:::

:::step{why="Every pattern of these 4 bits can be one operation."}
$2^4 = 16$
:::

:::answer
**16.** Every bit that you give to a register or a number is missing in the operation code.
:::
::::

:::practice{id="nx-coa-02-01-q04" view="row" title="An instruction as a number" depth="quick"}
:::
:::practice{id="nx-coa-02-01-q05" view="row" title="What does the screen show?" depth="quick"}
:::
:::practice{id="nx-coa-02-01-q06" view="row" title="Program and data" depth="quick"}
:::

You know the parts now. In the next lesson they move: one instruction, from the first address to the last result.

## Mistakes that cost marks

:::trap{#trap-control title="The control unit does not calculate" depth="quick"}
Even “is it zero?” is worked out by the ALU. The control unit only uses the answer.
:::

:::trap{#trap-register title="A register is not a small memory" depth="quick"}
A register has a name inside the instruction, not an address on the bus. Reading it needs no trip to memory.
:::

:::trap{#trap-mark title="No mark on the word" depth="quick"}
“The memory knows which words are instructions” is false. Only the way by which a word is fetched makes the difference.
:::

:::summary{#summary}
- Every part keeps, moves, calculates or gives orders.
- Processor = ALU + registers + control unit. Memory and devices are outside, joined by buses.
- Address wires decide how many boxes, data wires how many bits at once.
- Program and data stand in the same memory, both as numbers.
- Fetched by PC: an instruction. Fetched by an instruction: data.
- Without HALT or a jump, PC runs on into whatever comes next.
:::
