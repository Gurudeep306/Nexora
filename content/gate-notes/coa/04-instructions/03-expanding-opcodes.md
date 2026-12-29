---
id: expanding-opcodes
subject: coa
chapter: instructions
title: Expanding opcodes
order: 3
prerequisites: [instruction-formats]
pyq_topics: [coa/isa]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count is worked out twice, in codes and in whole words."
  - "Facts checked against Tanenbaum and Austin, Structured Computer Organization, chapter 5.3.2, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 2."
  - "Real codes: RISC-V Unprivileged ISA Specification, chapters “Introduction” and “C” (lowest two bits); RFC 3629 (UTF-8)."
updated: "2026-12-28"
---

An instruction of 16 bits names three registers with 4 bits each. Four bits are left for the opcode: 16 instructions, and that is all.
But some instructions name only one register, or none. **Must they really live with the same 4 bits?**

You can share out the bits of one format. Now several formats live in the same length, and they must not be mixed up.

Scope: **GATE 2027**. Three of the last nine years asked exactly this, for two marks.

:::why{#why}
- **The problem:** Instructions with three operands leave few bits for the opcode. Instructions with none leave nearly all of them, and waste them.
- **The obvious way:** One opcode length for all, long enough for every instruction there is.
- **Where it hurts:** Every instruction gets longer, also the ones that are used most. Programs grow, and so does the time to fetch them.
- **The idea:** Give short opcodes to the instructions with many operands. Keep a few short codes **free**. A free code says: my opcode goes on, read further.
:::

:::terms{#terms}
- **Code:** One pattern of bits in the opcode field. $k$ bits make $2^k$ codes.
- **Taken code:** It belongs to an instruction. It is finished.
- **Free code:** It belongs to nobody yet, so longer codes may begin with it.
- **Expanding opcode:** An opcode that grows into bits which this kind of instruction does not need for operands.
- **Kind of instruction:** All instructions with the same operand fields.
:::

## First on a house telephone

Short numbers for those who are called often. But a number that is given away can begin no other.

:::machine{#fig-phones spec="coa-04-phones" depth="quick"}
:::

Now with bits. The word has 16 of them, a register takes 4:

- three registers: 12 bits gone, 4 left, so 16 codes
- leave some of these 16 codes **free**
- an instruction with only two registers has 4 bits more. Behind a free code it writes 4 further opcode bits
- so **each free code opens into $2^4 = 16$ longer ones**

:::intuition{#picture title="Keep this picture" depth="quick"}
A tree. A taken branch ends in a leaf, and nothing grows there. A free branch forks again, once for every bit that the operands give back.
:::

:::world{#world}
- **RISC-V:** The lowest two bits decide: `11` begins a 32-bit instruction, the other three patterns begin a short one of 16 bits.
- **x86:** In old programs one byte names the operation. The byte `0F` was free, and today it opens a second page of opcodes.
- **Text on this page:** UTF-8 does it with letters: `a` takes one byte, `अ` three. The first bits say how long it is.
- **When nobody does it:** Many RISC machines keep the opcode at one fixed place. The decoder then need not look twice.
:::

## How many of the last kind?

**Picture it:** the tree of codes, one row for each kind of instruction, the kind with the **most operand bits** first.

:::machine{#fig-grow spec="coa-04-grow" depth="quick"}
:::

**Rule:** go from the kind with the most operand bits to the one with the fewest. In each row:

$$\text{open here} = \text{free above} \times 2^{\,\text{bits given back}}$$

Then subtract what this kind uses. What remains is free for the next row.

- “Bits given back” is the difference of the operand bits of two rows.
- Two kinds with **equally many** operand bits share one row. Nothing opens between them.

::::example{#ex-tree level="medium" title="Two rows by hand" depth="quick"}
16 bits, registers of 4 bits. There are 13 instructions with three registers. How many with two registers can there be?

:::step{why="Three registers take 12 bits."}
$2^4 = 16$ codes, 13 taken, 3 free.
:::

:::step{why="Two registers give 4 bits back."}
$3 \times 2^4 = 48$.
:::

:::answer
At most **48**. Check in words: $13 \cdot 2^{12} + 48 \cdot 2^8 = 2^{16}$, so the word is full.
:::
::::

**Spot it:** a fixed length, two or more types of instructions, and “the maximum number of” one type. Or simply “expanding opcode”.

:::trick{#trick-words title="Count words, not opcodes" depth="quick"}
An instruction with $o$ operand bits uses up $2^o$ of the $2^{\text{length}}$ words. Subtract all kinds but the last. Divide the rest by the $2^o$ of the last kind.

- **Works when:** every other kind has at least as many operand bits as the last one.
- **Fails when:** the unknown kind has **more** operand bits than another. Its codes come in larger blocks, so round down.
- **Example:** $2^{16} - 13 \cdot 2^{12} = 12288$, and $12288 / 2^8 = 48$.
:::

::::example{#ex-grow-two view="row" level="easy" title="Twelve bits, two kinds" adds="only one step down the tree" depth="quick"}
12 bits, registers of 4 bits. 10 instructions name two registers. How many can name one?

:::step{why="Two registers leave 4 bits."}
16 codes, 6 free.
:::

:::step{why="One register gives 4 bits back."}
$6 \times 16$.
:::

:::answer
**96.**
:::

:::machine{#fig-ex-grow-two spec="coa-04-ex-grow-two" depth="quick"}
:::
::::

::::example{#ex-grow-mixed view="row" level="medium" title="Registers of two sizes" adds="two kinds share a row" depth="quick"}
16 bits, 16 integer registers (4 bits), 64 float registers (6 bits). 5 instructions name three integer registers, 6 name two float ones. How many can name one float register?

:::step{why="$3 \times 4 = 12$ and $2 \times 6 = 12$: the same operand bits, so one row."}
$16 - 5 - 6 = 5$ free.
:::

:::step{why="One float register gives $12 - 6 = 6$ bits back."}
$5 \times 2^6$.
:::

:::answer
**320.**
:::

:::machine{#fig-ex-grow-mixed spec="coa-04-ex-grow-mixed" depth="quick"}
:::
::::

::::example{#ex-grow-imm view="row" level="medium" title="A constant beside a register" adds="a constant counts like a register" depth="quick"}
16 bits, 32 registers. 50 instructions name two registers. How many can have one register and a 3-bit constant?

:::step{why="Two registers take 10 bits."}
$2^6 = 64$ codes, 14 free.
:::

:::step{why="$5 + 3 = 8$ operand bits, so 2 come back."}
$14 \times 2^2$.
:::

:::answer
**56.** What an operand means does not matter, only how many bits it takes.
:::

:::machine{#fig-ex-grow-imm spec="coa-04-ex-grow-imm" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="gate" title="Asked backwards" adds="three rows, and a check in words" depth="quick"}
12 bits, registers of 4 bits. There shall be 14 instructions with two registers, 25 with one, and as many as possible with none. How many?

:::step{why="$16 - 14 = 2$ free codes open into 32."}
$32 - 25 = 7$ free.
:::

:::step{why="No register at all: 4 more bits."}
$7 \times 16$.
:::

:::answer
**112.** Check in words: $14 \cdot 256 + 25 \cdot 16 + 112 = 4096$.
:::
::::

:::pyq{id="cse-2026-2-cs-34" view="row" title="M-type, R-type and C-type" tests="fig-grow,trick-words" depth="quick"}
:::
:::pyq{id="cse-2020-cs-44" view="row" title="I-type and R-type in 16 bits" tests="fig-grow,trick-words" depth="quick"}
:::
:::pyq{id="cse-2018-cs-51" view="row" title="Four types, two register files" tests="fig-grow,trick-words" depth="quick"}
:::
:::pyq{id="cse-1992-a-1-vi" view="row" title="Five and thirty-two, 11 bits" tests="fig-grow,trick-words" depth="quick"}
:::
:::practice{id="nx-coa-04-03-q01" view="row" title="Two kinds in 16 bits" depth="quick"}
:::
:::practice{id="nx-coa-04-03-q02" view="row" title="Three kinds, the last without operands" depth="quick"}
:::
:::practice{id="nx-coa-04-03-q03" view="row" title="The larger blocks are asked for" depth="quick"}
:::

## When is it used?

**Picture it:** two post offices. In one, every address has 6 digits, and a machine sorts letters by looking at fixed places. In the other, addresses are short or long. That saves ink, but somebody has to read first.

:::machine{#fig-compared spec="coa-04-compared" depth="quick"}
:::

| | One opcode length | Growing opcode |
|---|---|---|
| Decoder | looks once | looks in steps |
| Bits | some are wasted | few are wasted |
| At home in | RISC | CISC, small machines |

**Rule:** growing opcodes save bits when the kinds differ much in their operand bits. A machine that wants the simplest and fastest decoding keeps **one** length and one place.

::::example{#ex-save level="medium" title="What does it save?" depth="quick"}
60 instructions name one register, 3 name two. A register takes 6 bits. How long is an instruction with a fixed, and with a growing opcode?

:::step{why="Fixed: 63 instructions need 6 bits, two registers 12."}
18 bits.
:::

:::step{why="Growing: 2 bits give 4 codes, 3 taken, 1 free. It opens into $2^6 = 64 \ge 60$."}
$2 + 12 = 14$ bits.
:::

:::answer
**18 against 14 bits**, for every instruction of the program.
:::
::::

**Spot it:** “commonly employed in RISC”, “variable-sized opcodes”, “fixed-length format”.

:::trick{#trick-look title="How often must the decoder look?" depth="quick"}
Once: RISC style. First the short part, then perhaps more: expanding opcode, CISC style.

- **Works when:** the question asks what is **common** in a family.
- **Fails when:** it asks what is possible. RISC-V has short 16-bit forms, and still counts as RISC.
- **Example:** “Commonly employed in RISC machines”: false.
:::

::::example{#ex-compared-small view="row" level="easy" title="Few large, many small" adds="the best case for growing" depth="quick"}
3 instructions with two registers and 60 with one, 6 bits each. Which way is shorter?

:::step{why="The large kind needs only 3 codes."}
2 opcode bits are enough for it.
:::

:::answer
The **growing** opcode, by 4 bits.
:::

:::machine{#fig-ex-compared-small spec="coa-04-ex-compared-small" depth="quick"}
:::
::::

::::example{#ex-compared-even view="row" level="medium" title="Nothing to gain" adds="equal operand bits" depth="quick"}
40 instructions with 15 operand bits and 24 with the same 15. Does a growing opcode help?

:::step{why="No kind has bits to give back."}
Both ways: 6 opcode bits.
:::

:::answer
**No:** 21 bits both ways. If the operands are equally long, nothing can grow.
:::

:::machine{#fig-ex-compared-even spec="coa-04-ex-compared-even" depth="quick"}
:::
::::

::::example{#ex-statements view="row" level="gate" title="Judge three statements" adds="opcode length is not instruction length" depth="quick"}
I. Expanding opcodes give frequent, operand-rich instructions a short opcode. II. They make the decoder simpler. III. They need instructions of several lengths.

:::step{why="The short codes go to the kinds with many operands."}
I is true.
:::

:::step{why="The decoder must look in steps."}
II is false.
:::

:::step{why="All kinds may have the same length, as in every example above."}
III is false.
:::

:::answer
**Only I.** The **opcode** varies in length, the instruction need not.
:::
::::

:::pyq{id="cse-1994-a-3-2" view="row" title="Common in RISC machines?" tests="fig-compared,trick-look" depth="quick"}
:::
:::practice{id="nx-coa-04-03-q04" view="row" title="Fixed or growing" depth="quick"}
:::
:::practice{id="nx-coa-04-03-q05" view="row" title="True about expanding opcodes" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-order title="Start with the most operand bits" depth="quick"}
Sort the kinds by operand bits before you begin, whatever the order in the question. The kind with a register **and** a constant may be the largest.
:::

:::trap{#trap-multiply title="Subtract, then multiply" depth="quick"}
First take away the used codes, then multiply. $16 \times 16 - 13$ counts a taken code as if it closed only one word.
:::

:::summary{#summary}
- A **free** short code opens into longer ones. A taken one stays closed.
- Most operand bits first. Then: free above × $2^{\text{bits given back}}$ − used.
- Kinds with equally many operand bits share a row.
- Check in words: an instruction with $o$ operand bits uses $2^o$ words.
- Larger kind asked for: round down.
- RISC machines usually keep one opcode length. It is decoded in one look.
:::
