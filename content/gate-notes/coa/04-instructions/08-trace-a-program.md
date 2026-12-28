---
id: trace-a-program
subject: coa
chapter: instructions
title: Trace a program
order: 8
prerequisites: [stack-and-calls]
pyq_topics: [coa/isa]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every program is run by two engines that were written apart from each other."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 2, and Mano, Computer System Architecture, chapters 6 and 8."
  - "Real counterparts: Intel 64 and IA-32 Architectures Software Developer's Manual, volume 2 (POPCNT, XCHG); Aho, Lam, Sethi and Ullman, Compilers, chapter 8 (registers for expressions)."
updated: "2026-12-28"
---

Eight lines of a language you have never seen, and the question: “What is in R3 at the end?” There is nothing to look up, and no computer to run it.
**How do you follow a program by hand without losing the thread?**

You know addressing modes, branches and the stack. Here they come together, and the only new thing is a good way of writing down.

Scope: **GATE 2027**. Usually two marks, and they are safe marks for those who write a table.

:::why{#why}
- **The problem:** A loop of 7 lines that runs 10 times is 70 instructions. Each one changes a register that a later one needs.
- **The obvious way:** Keep the values in your head, or cross them out and write over them.
- **Where it hurts:** One slip in round 3 spoils everything after it, and you cannot find it any more.
- **The idea:** One **row** for each step, one **column** for each register. Write only what changes. After one or two rounds you see the pattern and can jump to the end.
:::

:::terms{#terms}
- **Trace:** The list of all changes, step by step.
- **Round:** One pass through the loop.
- **Zero flag:** A bit that is 1 when the last result was 0. BNZ and JZ look at it.
- **Carry flag:** A bit that takes what falls out of a register.
- **Shift right (SHR):** All bits move one place to the right. The last one falls out, a 0 comes in at the left.
- **Rotate through carry (RRC):** The last bit goes into the carry, the old carry comes in at the left.
:::

## First with a purse

Two numbers and a day full of small changes. Look at which boxes stay **empty**.

:::machine{#fig-purse spec="coa-04-purse" depth="quick"}
:::

Three habits make it safe:

1. **Columns first.** One for each register, one for memory. Write the values from the start in the first row.
2. **One row for one step.** Fill in only what changed. The current value is the last number in its column.
3. **Find the pattern.** After the first round write one row for a **whole** round. Then ask: how many rounds, and what happens in the last one?

:::intuition{#picture title="Keep this picture" depth="quick"}
You are not the processor. You are its accountant. The accountant need not understand the business to get the sum right, but after two pages he usually does.
:::

:::world{#world}
- **A debugger:** It shows the same table: registers at the side, what has just changed in another colour.
- **Counting ones:** x86 has one instruction for it, POPCNT. The loop of this lesson does the same work, bit by bit.
- **Registers are scarce:** A compiler solves the third part of this lesson for each line of C: which values may stay inside, which must wait in memory.
- **When nobody does it by hand:** A real program runs billions of steps. There you watch single places, or let tests do the work.
:::

## What is in the register, in memory?

**Picture it:** the program at the left, your table at the right. The finger moves down on the left, a row appears on the right.

:::machine{#fig-trace spec="coa-04-trace" depth="quick"}
:::

Read the notation before you begin, because each question has its own:

- `#5` is the number 5. `(5)`, and sometimes a plain `5`, is the **place** 5.
- `(R3)` is the place whose address is in R3.
- In most questions the **first** name is where the result goes. The comments tell.

**Rule:** if a loop runs $n$ times, with $r$ reads and $w$ writes of **data** in each round, and $k$ data trips outside of it

$$\text{data trips} = k + n\,(r + w)$$

::::example{#ex-round level="medium" title="Memory after a loop" depth="quick"}
`MOV R1, #3` · `MOV R2, #60` · `L: MOV (R2), R1` · `INC R2` · `DEC R1` · `BNZ L`. Which places does it write, and with what?

:::step{why="Round 1: R1 = 3, R2 = 60."}
M[60] = 3.
:::

:::step{why="Each round: R2 one up, R1 one down."}
M[61] = 2, M[62] = 1.
:::

:::step{why="DEC makes R1 zero in round 3."}
BNZ falls through.
:::

:::answer
**60: 3, 61: 2, 62: 1.** At the end R2 = 63, one beyond the last place written.
:::
::::

**Spot it:** a table “instruction, operation, size”, “after the execution of this program”, “number of memory references for accessing the data”.

:::trick{#trick-three title="Three numbers are enough" depth="quick"}
Write down: how many **rounds**, the **first** address, the **last** address. Most questions on such loops ask for one of them, or for a place just beside.

- **Works when:** each round does the same.
- **Fails when:** a value written in one round is read in a later one. Then trace at least two rounds.
- **Example:** 10 rounds from 3000: the last is 3009, and 3010 keeps its 50.
:::

::::example{#ex-straight view="row" level="easy" title="Five lines, no jump" adds="each line changes one box" depth="quick"}
`MOV R1, #6` · `MOV R2, R1` · `ADD R2, R1` · `SUB R1, #2` · `ADD R1, R2`. The result goes to the first register. What is in R1 and R2?

:::step{why="After three lines."}
R1 = 6, R2 = 12.
:::

:::step{why="Then R1 changes twice."}
4, then $4 + 12 = 16$.
:::

:::answer
R1 = **16**, R2 = **12**.
:::

:::machine{#fig-ex-straight spec="coa-04-ex-straight" depth="quick"}
:::
::::

::::example{#ex-store view="row" level="medium" title="A calculated address" adds="content becomes address" depth="quick"}
M[52] = 3. `MOV R1, #2` · `MOV R2, 50(R1)` · `ADD R2, #50` · `MOV (R2), #9`. Which place gets the 9?

:::step{why="$50 + 2 = 52$."}
R2 = 3, the content.
:::

:::step{why="ADD makes an address of it."}
R2 = 53.
:::

:::answer
**M[53] = 9.** What was a number a moment ago is used as an address now.
:::

:::machine{#fig-ex-store spec="coa-04-ex-store" depth="quick"}
:::
::::

::::example{#ex-loop-mem view="row" level="gate" title="A loop that adds into memory" adds="the counter is also the value" depth="quick"}
M[300] to M[304] all hold 10. `MOV R1, #4` · `MOV R2, #300` · `L: ADD (R2), R1` · `INC R2` · `DEC R1` · `BNZ L`. What do the five places hold, and how many data trips were made?

:::step{why="Four rounds, adding 4, 3, 2, 1."}
14, 13, 12, 11, and the fifth keeps 10.
:::

:::step{why="Each ADD reads and writes its place."}
$4 \times 2$.
:::

:::answer
**14, 13, 12, 11, 10** and **8** data trips.
:::

:::machine{#fig-ex-loop-mem spec="coa-04-ex-loop-mem" depth="quick"}
:::
::::

:::pyq{id="cse-2021-1-cs-55" view="row" title="The content of 3010" tests="fig-trace,trick-three" depth="quick"}
:::
:::pyq{id="cse-2007-cs-71" view="row" title="Data references of a loop" tests="fig-trace,trick-three" depth="quick"}
:::
:::pyq{id="it-2006-cs-40" view="row" title="Where does the 20 go?" tests="fig-trace,ex-store" depth="quick"}
:::
:::practice{id="nx-coa-04-08-q01" view="row" title="The last value" depth="quick"}
:::
:::practice{id="nx-coa-04-08-q02" view="row" title="Data trips of a copy loop" depth="quick"}
:::

## What does the program compute?

**Picture it:** people leave a room one by one through a door, and you hold a counter. You press it only when somebody wears a red cap. At the end the room is empty, and you know the number of red caps.

The register is the room. SHR lets one bit out in each round.

:::machine{#fig-bits spec="coa-04-bits" depth="quick"}
:::

**Rule:** try **small** inputs by hand, 0, 1, 2, 3, then say the rule in words. The usual suspects:

- shift right, count what falls out: the **number of ones**
- shift right until zero, count rounds: the **number of digits** in binary
- add one number, count the other down: **multiplication**

RRC on a register of $b$ bits turns a ring of $b + 1$ bits, because the carry is a part of it:

$$b + 1 \text{ turns} = \text{as before}$$

::::example{#ex-shiftback level="medium" title="Is the last bit 1?" depth="quick"}
R1 = 5. A program does `MOV R2, R1`, then SHR R1, SHL R1, then compares R1 with R2. When are they equal?

:::step{why="SHR throws the last bit away."}
101 → 010
:::

:::step{why="SHL brings a 0 in at the right."}
010 → 100
:::

:::answer
They are equal exactly when the last bit was **0**. For 5 they differ: 4 against 5. A roundabout way to ask “is it odd?”.
:::
::::

**Spot it:** SHR, RRC, `JC`, a counter that is increased only sometimes, and options such as “the number of 1 bits in A”.

:::trick{#trick-small title="Let small numbers decide" depth="quick"}
Run the program for A = 1 and for A = 3, and compare with every option. Two short traces usually leave one.

- **Works when:** the options are rules about A.
- **Fails when:** two options agree for these numbers. Then choose one with zeros in the middle, such as 5.
- **Example:** A = 3 gives 2: not A, not 8, not the zeros. The ones.
:::

:::trick{#trick-ring title="Count the ring with the carry" depth="quick"}
RRC: a ring of register bits **plus one**. Turns done plus turns missing must be a multiple of that.

- **Works when:** the instruction rotates **through** the carry.
- **Fails when:** it rotates without the carry (ROR). Then the ring has only the register bits.
- **Example:** 8 bits, 8 turns: one more RRC brings A back.
:::

::::example{#ex-ones view="row" level="easy" title="Count for A = 45" adds="write the number in binary first" depth="quick"}
How often does the counter grow in the loop of the figure, if A = 45?

:::step{why="45 = 32 + 8 + 4 + 1."}
`0010 1101`
:::

:::answer
**4 times.** The loop ends after 6 rounds, when only zeros are left.
:::

:::machine{#fig-ex-ones spec="coa-04-ex-ones" depth="quick"}
:::
::::

::::example{#ex-times view="row" level="medium" title="Add and count down" adds="a multiplication without MUL" depth="quick"}
`MOV R3, #0` · `L: CMP R2, #0` · `JZ END` · `ADD R3, R1` · `DEC R2` · `JMP L`. What is in R3 at the end, for R1 = 7 and R2 = 3, and in general?

:::step{why="Three rounds."}
7, 14, 21.
:::

:::step{why="R2 rounds, R1 added in each."}
R1 × R2.
:::

:::answer
**21**, the product. With R2 = 0 the test at the top ends it at once, and 0 is right as well.
:::

:::machine{#fig-ex-times spec="coa-04-ex-times" depth="quick"}
:::
::::

::::example{#ex-ring view="row" level="gate" title="A ring of nine bits" adds="the carry belongs to the ring" depth="quick"}
A has 8 bits, the carry is 0, A = 146. The program does RRC eight times. Is A the same afterwards? What would bring it back?

:::step{why="The ring has $8 + 1$ bits."}
After 8 turns one is missing.
:::

:::step{why="Now A = 36, and the carry holds a 1."}
One more RRC completes the ring.
:::

:::answer
**No**, A = 36. **One more RRC** gives 146 again. A NOP does not.
:::

:::machine{#fig-ex-ring spec="coa-04-ex-ring" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-48" view="row" title="B after eight rotations" tests="fig-bits,trick-small" depth="quick"}
:::
:::pyq{id="cse-2003-cs-49" view="row" title="Bring A back" tests="fig-bits,trick-ring" depth="quick"}
:::
:::pyq{id="cse-1999-b-65-a" view="row" title="Final values for 5" tests="fig-bits,trick-small" depth="quick"}
:::
:::pyq{id="cse-1999-b-65-b" view="row" title="The same for any n" tests="fig-bits,trick-small" depth="quick"}
:::
:::practice{id="nx-coa-04-08-q03" view="row" title="Rounds instead of ones" depth="quick"}
:::
:::practice{id="nx-coa-04-08-q04" view="row" title="What is it good for?" depth="quick"}
:::

## With few registers

**Picture it:** two full glasses, tea and milk, and no third glass. You cannot swap them. With **numbers** you can, because two numbers can be mixed and separated again.

:::machine{#fig-swap spec="coa-04-swap" depth="quick"}
:::

XOR ($\oplus$) compares two bits: 1 if they differ. So $x \oplus x = 0$ and $x \oplus 0 = x$. A number that is mixed in **twice** drops out.

**Rule:** three XORs, the target changing each time, swap two registers:

$$(a \oplus b) \oplus b = a$$

The other question of this kind is an expression on a machine with **one** register. Left operand in the register, right one from memory: this goes on as long as the next operation takes the running value as its **left** side.

:::machine{#fig-one spec="coa-04-one-register" depth="quick"}
:::

::::example{#ex-mix level="medium" title="Follow the letters" depth="quick"}
R1 = a, R2 = b. `XOR R1, R2` writes $R1 \oplus R2$ into R1. Then `XOR R2, R1`, then `XOR R1, R2`. Follow it with letters.

:::step{why="R1."}
$a \oplus b$
:::

:::step{why="R2: $b \oplus (a \oplus b)$."}
$a$
:::

:::step{why="R1: $(a \oplus b) \oplus a$."}
$b$
:::

:::answer
R1 = **b**, R2 = **a**. No third register and no memory was needed.
:::
::::

**Spot it:** “exchange the contents of the registers”, “CPU with a single register”, “without storing the value”.

:::trick{#trick-alternate title="Three, and always the other one" depth="quick"}
Swap by XOR: three instructions, and the register that is written alternates: 1, 2, 1 or 2, 1, 2.

- **Works when:** the two are different registers.
- **Fails when:** both names mean the **same** place. Then the first XOR makes it 0, and the number is lost.
- **Example:** twice in a row into the same register undoes itself.
:::

:::trick{#trick-binds title="Does the next one bind tighter?" depth="quick"}
One register: look at the operator that follows. If it is of the same or a lower rank, go on with the running value. If it binds tighter, the running value has to wait in memory.

- **Works when:** operators of one rank go from left to right.
- **Fails when:** brackets change the order. Then follow the brackets.
- **Example:** $(a \times b) \times c + d$ needs no store, $(a \times b) \times c \uparrow d$ does.
:::

::::example{#ex-one-left view="row" level="easy" title="From left to right" adds="same rank, left to right" depth="quick"}
X − Y − W with one accumulator. How many instructions until the result is in memory?

:::step{why="The running value is always the left side."}
`LOAD X`, `SUB Y`, `SUB W`, `STORE Z`
:::

:::answer
**4**, with no value put aside.
:::

:::machine{#fig-ex-one-left spec="coa-04-ex-one-left" depth="quick"}
:::
::::

::::example{#ex-one-wait view="row" level="medium" title="A value has to wait" adds="the product is the right side" depth="quick"}
X − Y × W with one accumulator. Where is a STORE needed, besides the last one?

:::step{why="Y × W comes first, but it is the **right** side of the minus."}
It must be put aside.
:::

:::step{why="Then X is loaded."}
`SUB T1`
:::

:::answer
**6 instructions** with one temporary place T1. With + in place of − it would be 4, because the sides may change places.
:::

:::machine{#fig-ex-one-wait spec="coa-04-ex-one-wait" depth="quick"}
:::
::::

::::example{#ex-swap-bad view="row" level="gate" title="The wrong order" adds="twice in a row is nothing" depth="quick"}
`XOR R1, R2` · `XOR R1, R2` · `XOR R2, R1`, with R1 = 9 and R2 = 6. What comes out?

:::step{why="The second line undoes the first."}
R1 = 9.
:::

:::step{why="The third mixes."}
R2 = $6 \oplus 9 = 15$.
:::

:::answer
R1 = **9**, R2 = **15**: no swap, and 6 stands nowhere now. It can be won back: $15 \oplus 9 = 6$.
:::

:::machine{#fig-ex-swap-bad spec="coa-04-ex-swap-bad" depth="quick"}
:::
::::

:::pyq{id="cse-1997-a-34" view="row" title="One register, no store" tests="fig-one,trick-binds" depth="quick"}
:::
:::pyq{id="cse-1994-b-35-a" view="row" title="Swap with XOR only" tests="fig-swap,trick-alternate" depth="quick"}
:::
:::practice{id="nx-coa-04-08-q05" view="row" title="Half way through a swap" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-last title="The last round" depth="quick"}
DEC, then BNZ: with R1 = 10 the body runs **10** times, and the pointer ends one beyond the last place used.
:::

:::trap{#trap-hash title="`5` or `#5`" depth="quick"}
One is a place, the other a number. Read the comment column before the first row of your table.
:::

:::trap{#trap-flags title="Which line set the flag?" depth="quick"}
A jump looks at the last instruction that **changed** the flags. MOV usually does not, DEC and CMP do.
:::

:::summary{#summary}
- One column for each register, one row for each step, only changes.
- After one or two rounds, write a row for a whole round.
- Loops: number of rounds, first address, last address.
- Data trips: outside + rounds × (reads + writes).
- Unknown program: try 1 and 3, then say the rule. Shift and count: number of ones.
- RRC turns a ring with the carry in it: $b + 1$ bits.
- Swap: three XORs, target alternating. One register: a tighter operator needs a store.
:::
