---
id: instruction-formats
subject: coa
chapter: instructions
title: The bits of an instruction
order: 2
prerequisites: [what-an-isa-is]
pyq_topics: [coa/isa]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every width in the figures is worked out, and compared with a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 2, and Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix A."
  - "Real formats: RISC-V Unprivileged ISA Specification, chapter “RV32I”; Intel 64 and IA-32 Architectures Software Developer's Manual, volume 2, chapter 2; The Java Virtual Machine Specification, chapter 2.11."
updated: "2026-12-28"
---

You ask a processor to add 25 to a register, and it does. Ask it to add a million, and one instruction is suddenly not enough.
**Who decided how large the number in an instruction may be?**

You know that an instruction names an operation and its operands. In this lesson you see where these names are kept: in a few bits, shared out with care.

Scope: **GATE 2027**. The 32-bit instruction and its fields were asked in 2014, 2016, 2024 and 2025.

:::why{#why}
- **The problem:** One word of 32 bits must say **what** to do and **with what**. More room there is not.
- **The obvious way:** Give every part plenty of bits, so that nothing ever runs out.
- **Where it hurts:** Two memory addresses of 32 bits need 64 bits already. The instruction would be longer than the numbers it works on.
- **The idea:** Cut the word into **fields**. Each field gets as few bits as its choices need. What is left goes to one last field, usually the constant.
:::

:::terms{#terms}
- **Field:** A group of neighbouring bits with one meaning.
- **Format:** The plan that says which bits belong to which field.
- **Opcode:** The field that says what to do.
- **Register field:** The number of a register, not its content.
- **Immediate operand:** A constant that stands in the instruction itself.
- **Text of a program:** Its instructions in memory, without the data.
- **Accumulator:** One register that is used without being named.
:::

## First on a library slip

Six boxes, no more. What the shelf takes, the book loses.

:::machine{#fig-slip spec="coa-04-slip" depth="quick"}
:::

An instruction is such a slip, only with bits in place of digits:

- $k$ boxes for **digits** tell $10^k$ things apart. $k$ **bits** tell $2^k$ things apart.
- 64 registers need 6 bits, because $2^6 = 64$. For 65 registers, 6 bits are one code short, and 7 are needed.
- The field does not hold the register's content. It holds its **number**.

:::intuition{#picture title="Keep this picture" depth="quick"}
The word is a chocolate bar with 32 pieces. Opcode and registers break off what they need. The constant gets the rest, and nobody asks whether that is much.
:::

:::world{#world}
- **RISC-V:** 32 bits: opcode 7, three registers of 5 bits each, and 10 more bits that pick the operation.
- **Large constants:** The rest is 12 bits there, so −2048 to 2047. A compiler builds a million with **two** instructions.
- **Java:** Its bytecode names no register at all. It works on a stack, like the no-address machine below.
- **When it is not one length:** x86 instructions have 1 to 15 bytes. Programs become shorter, but the decoder must first find out where the next one begins.
:::

## How wide is each field?

**Picture it:** a bar of 32 bits. One field after the other takes its share, and the last one gets what remains.

:::machine{#fig-split spec="coa-04-split" depth="quick"}
:::

**Rule:** a field with $n$ choices needs

$$b = \lceil \log_2 n \rceil \text{ bits}$$

Round **up**, for each field on its own. Then subtract all fields from the length of the instruction.

What $k$ bits of rest can hold:

- **unsigned:** 0 to $2^k - 1$
- **signed**, in two's complement: $-2^{k-1}$ to $2^{k-1} - 1$

::::example{#ex-fields level="medium" title="What is left for the constant?" depth="quick"}
32 bits, 100 instructions, 32 registers. The format has an opcode, **two** registers and a constant. How large is the largest unsigned constant?

:::step{why="6 bits give only 64 codes, 7 give 128."}
Opcode: 7 bits.
:::

:::step{why="$2^5 = 32$ fits exactly."}
Two registers: $2 \times 5 = 10$ bits.
:::

:::step{why="The rest is the constant."}
$32 - 7 - 10 = 15$ bits.
:::

:::answer
$2^{15} - 1 = $ **32,767**. Check: $7 + 5 + 5 + 15 = 32$.
:::
::::

**Spot it:** “distinct instructions”, “general purpose registers”, “bits available for the immediate field”, “maximum value”.

:::trick{#trick-share title="Powers of two, then subtract" depth="quick"}
Next to each number write the power of two that reaches it: 45 → 64 → 6. Then go down from 32.

- **Works when:** every instruction has the same format and a field for the opcode.
- **Fails when:** opcodes have different lengths. Then count codes, as in the next lesson.
- **Example:** 40 instructions, 24 registers twice: $32 - 6 - 5 - 5 = 16$.
:::

:::trick{#trick-one-bit title="A type bit is part of the opcode" depth="quick"}
If one bit tells two types apart, each type needs bits only for **its own** instructions. The opcode is this bit plus those.

- **Works when:** the types are equally large, or the larger one sets the width.
- **Fails when:** no type bit is given. Then code all instructions together.
- **Example:** 150 in two halves: $1 + \lceil\log_2 75\rceil = 8$.
:::

::::example{#ex-ops view="row" level="easy" title="What is left for the opcode" adds="here the opcode is the rest" depth="quick"}
A 24-bit instruction names three of 32 registers and nothing else. How many operations can there be?

:::step{why="$2^5 = 32$, three times."}
15 bits.
:::

:::step{why="The rest is the opcode."}
$24 - 15 = 9$ bits.
:::

:::answer
$2^9 = $ **512** operations.
:::

:::machine{#fig-ex-ops spec="coa-04-ex-ops" depth="quick"}
:::
::::

::::example{#ex-signed view="row" level="medium" title="A signed constant" adds="the range of a signed field" depth="quick"}
16 bits, 20 instructions, 8 registers. Format: opcode, **one** register, constant in two's complement. What is its range?

:::step{why="$2^4 = 16 < 20 \le 32$."}
5 bits for the opcode, 3 for the register.
:::

:::step{why="The rest."}
$16 - 5 - 3 = 8$ bits.
:::

:::answer
**−128 to 127.** One half of the codes is for negative numbers.
:::

:::machine{#fig-ex-signed spec="coa-04-ex-signed" depth="quick"}
:::
::::

::::example{#ex-spare view="row" level="gate" title="A format with unused bits" adds="unused bits are counted, too" depth="quick"}
32 bits. One bit gives the type. Type R has 60 operations and names three of 40 registers. How many bits stay unused?

:::step{why="$2^5 < 60 \le 2^6$."}
1 + 6 = 7 bits for the opcode.
:::

:::step{why="$2^5 < 40 \le 2^6$, three times."}
18 bits.
:::

:::answer
$32 - 7 - 18 = $ **7 bits**. They stay empty so that all types are 32 bits long.
:::

:::machine{#fig-ex-spare spec="coa-04-ex-spare" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-27" view="row" title="ADD R1, #25 in 32 bits" tests="fig-split,trick-share" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-47" view="row" title="Opcodes beside eight modes" tests="fig-split,trick-share" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-51" view="row" title="R-type and I-type, X + 2Y + Z" tests="fig-split,trick-one-bit" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-10" view="row" title="40 instructions, 24 registers" tests="fig-split,trick-share" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-9" view="row" title="The largest constant" tests="fig-split,trick-share" depth="quick"}
:::
:::practice{id="nx-coa-04-02-q01" view="row" title="Bits for the constant" depth="quick"}
:::
:::practice{id="nx-coa-04-02-q02" view="row" title="Sixteen more registers" depth="quick"}
:::

## How much memory does a program take?

**Picture it:** eggs are sold in boxes of eight. You need 34 eggs every day, so you buy 5 boxes every day. The six eggs too many do not wait for tomorrow.

An address names a whole **byte**. So an instruction must begin at a byte, and its length is rounded up.

:::machine{#fig-packed spec="coa-04-packed" depth="quick"}
:::

**Rule:** round up **one** instruction, then multiply by their number $N$:

$$\text{memory} = N \cdot \lceil b / 8 \rceil \text{ bytes}$$

If instructions must begin at a word, round up to whole words in place of bytes.

::::example{#ex-text level="easy" title="100 instructions of 30 bits" depth="quick"}
Each instruction is stored byte-aligned. How many bytes?

:::step{why="$30 / 8 = 3.75$."}
4 bytes for one.
:::

:::step{why="All are alike."}
$100 \times 4 = 400$.
:::

:::answer
**400 bytes.** Whoever multiplies first gets 375, and most instructions would begin in the middle of a byte.
:::
::::

**Spot it:** “byte-aligned”, “program text”, “amount of memory consumed by the program”.

:::trick{#trick-round title="Round first, multiply last" depth="quick"}
Add up the fields, round up to 8, 16, 24, … bits, and only then multiply.

- **Works when:** each instruction starts at an address of its own.
- **Fails when:** instructions are packed without gaps, as in a compressed file. Then multiply first.
- **Example:** 34 bits → 40 bits = 5 bytes. 100 of them: 500 bytes.
:::

::::example{#ex-packed-20 view="row" level="easy" title="20 bits in bytes" adds="4 bits are lost each time" depth="quick"}
A program has 50 instructions of 20 bits, byte-aligned. How large is it?

:::step{why="$20 \to 24$ bits."}
3 bytes.
:::

:::answer
$50 \times 3 = $ **150 bytes**, and not 125.
:::

:::machine{#fig-ex-packed-20 spec="coa-04-ex-packed-20" depth="quick"}
:::
::::

::::example{#ex-packed-word view="row" level="medium" title="36 bits in words" adds="aligned to words, not bytes" depth="quick"}
200 instructions of 36 bits. Each must begin at a **word** of 32 bits. How large is the program?

:::step{why="36 bits do not fit into one word."}
2 words = 8 bytes.
:::

:::answer
$200 \times 8 = $ **1600 bytes**. With byte alignment it would be $200 \times 5 = 1000$.
:::

:::machine{#fig-ex-packed-word spec="coa-04-ex-packed-word" depth="quick"}
:::
::::

::::example{#ex-fetch view="row" level="gate" title="Packed or aligned?" adds="the price of alignment" depth="quick"}
1000 instructions of 18 bits. How many bytes does alignment to bytes cost, compared with packing them without gaps?

:::step{why="Aligned: 18 bits take 3 bytes."}
3000 bytes.
:::

:::step{why="Packed: $18000 / 8$."}
2250 bytes.
:::

:::answer
**750 bytes**, a third more. For this price, each instruction has an address that PC can hold.
:::
::::

:::pyq{id="cse-2016-2-cs-31" view="row" title="100 instructions with five fields" tests="fig-packed,trick-round" depth="quick"}
:::
:::practice{id="nx-coa-04-02-q03" view="row" title="Size of a program" depth="quick"}
:::
:::practice{id="nx-coa-04-02-q04" view="row" title="Aligned to words" depth="quick"}
:::

## Three, two, one or no address

**Picture it:** you ask somebody to add. “Add this and that, and write it there” names three places. “Add this to that” names two, “add this to what you have in mind” one. With a pile of slips, “add the upper two” names none.

Fewer places make each instruction shorter, and the program longer.

:::machine{#fig-addresses spec="coa-04-addresses" depth="quick"}
:::

| Machine | An ADD | Where the result goes |
|---|---|---|
| three addresses | `ADD Z, X, Y` | to the first place |
| two addresses | `ADD R1, X` | over the first operand |
| one address | `ADD X` | to the accumulator |
| no address | `ADD` | on top of the stack |

An address field that is **written** can name a memory place or a register. An operand that is **implied**, such as the accumulator, needs no field.

**Rule:** no address: one `PUSH` for each variable, one instruction for each operator, one `POP`. For $v$ variables and $p$ operators

$$\text{instructions} = v + p + 1$$

::::example{#ex-stackcount level="medium" title="Count for the stack" depth="quick"}
How many instructions does Z = (X + Y) × (W − V) need on a no-address machine?

:::step{why="Each variable is pushed."}
4 PUSH.
:::

:::step{why="Each operator takes the upper two."}
3 instructions.
:::

:::step{why="The result goes to Z."}
1 POP.
:::

:::answer
$4 + 3 + 1 = $ **8**. Only the PUSH and POP carry an address.
:::
::::

**Spot it:** “three-address format”, “accumulator machine”, “zero-address”, “implied operand”.

:::trick{#trick-implied title="Written or implied?" depth="quick"}
A field in the instruction names a register **or** a memory place. What is implied has no field, and so no address names it.

- **Works when:** the question is about the address fields themselves.
- **Fails when:** the accumulator has a register number too, as on x86. Then a field can name it.
- **Example:** Three-address: S1 or S2, but not the implied accumulator.
:::

::::example{#ex-one view="row" level="easy" title="Only an accumulator" adds="one address is enough" depth="quick"}
Write Z = X × Y − W for a one-address machine.

:::step{why="The accumulator is filled first."}
`LOAD X`
:::

:::step{why="Then it works with one place after the other."}
`MUL Y`, `SUB W`, `STORE Z`
:::

:::answer
**4 instructions**, 4 data trips.
:::

:::machine{#fig-ex-one spec="coa-04-ex-one" depth="quick"}
:::
::::

::::example{#ex-zero view="row" level="medium" title="Order on the stack" adds="X must wait under the product" depth="quick"}
Write Z = X − Y × W for a no-address machine.

:::step{why="SUB takes the second one from the top minus the top. So X goes first."}
`PUSH X`, `PUSH Y`, `PUSH W`
:::

:::step{why="The product comes first, then the difference."}
`MUL`, `SUB`, `POP Z`
:::

:::answer
**6 instructions.** The order is the one of postfix: X Y W × −.
:::

:::machine{#fig-ex-zero spec="coa-04-ex-zero" depth="quick"}
:::
::::

::::example{#ex-codesize view="row" level="gate" title="Which program is shorter in bytes?" adds="instructions counted in bytes" depth="quick"}
Z = X × Y − W. Opcodes have 8 bits, addresses 16 bits. Compare one address with no address.

:::step{why="One address: 4 instructions, each with an address."}
$4 \times 3 = 12$ bytes.
:::

:::step{why="No address: 4 PUSH and POP with an address, 2 without."}
$4 \times 3 + 2 \times 1 = 14$ bytes.
:::

:::answer
**12 against 14 bytes.** The shorter instructions of the stack machine do not win here.
:::
::::

::::example{#ex-two view="row" level="gate" title="The first operand is lost" adds="copies that save an operand" depth="quick"}
Z = (X − Y) × (W + V) on a two-address machine with registers. X, Y, W and V must keep their values. How many instructions?

:::step{why="SUB writes over its first operand, so X is copied first."}
`MOV R1, X` · `SUB R1, Y`
:::

:::step{why="The same for W."}
`MOV R2, W` · `ADD R2, V`
:::

:::step{why="Join them and store."}
`MUL R1, R2` · `MOV Z, R1`
:::

:::answer
**6 instructions.** Two of them are copies that a three-address machine would not need.
:::

:::machine{#fig-ex-two spec="coa-04-ex-two" depth="quick"}
:::
::::

:::pyq{id="cse-2015-1-cs-8" view="row" title="What can an address field name?" tests="fig-addresses,trick-implied" depth="quick"}
:::
:::practice{id="nx-coa-04-02-q05" view="row" title="Bytes of two programs" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-each title="Each field on its own" depth="quick"}
50 registers three times are $3 \times 6 = 18$ bits. Rounding only the sum gives 17, and no register field has 5⅔ bits.
:::

:::trap{#trap-width title="The width of a register is not its number" depth="quick"}
“32 registers, each 64 bits wide”: the field needs 5 bits. The 64 plays no part in the instruction.
:::

:::summary{#summary}
- $n$ choices need $\lceil \log_2 n \rceil$ bits. Round up each field on its own.
- The last field gets the rest: unsigned up to $2^k - 1$, signed from $-2^{k-1}$ to $2^{k-1} - 1$.
- Unused bits stay unused.
- Program size: round up **one** instruction, then multiply.
- Three, two, one, no address: shorter instructions, but more of them.
- An implied operand has no field.
:::
