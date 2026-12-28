---
id: branches-and-offsets
subject: coa
chapter: instructions
title: Branches and distances
order: 5
prerequisites: [addressing-modes]
pyq_topics: [coa/isa]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every distance is worked out, and compared with a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 2.4, and Patterson and Hennessy, Computer Organization and Design, chapter 2."
  - "Real branches: RISC-V Unprivileged ISA Specification, chapter “RV32I”, conditional branches; Intel 64 and IA-32 Architectures Software Developer's Manual, volume 2, Jcc and BT."
updated: "2026-12-28"
---

A loop jumps back. In the source you wrote a name, `loop:`. In the machine code there is no name, only a small number, and often it is negative.
**What does this number count, and from where?**

You know PC-relative addressing for data. A branch uses it for the next instruction.

Scope: **GATE 2027**. One line of arithmetic, and one classic mistake.

:::why{#why}
- **The problem:** A branch must name the instruction that comes next, but most of its bits are taken by the condition.
- **The obvious way:** Write the full address of the target into the branch.
- **Where it hurts:** An address of 32 bits fills a whole instruction. And if the program is moved, every jump in it is wrong.
- **The idea:** Most jumps are short: a loop, an `if`. So store only the **distance**. A few bits are enough, and a distance survives a move.
:::

:::terms{#terms}
- **Branch:** An instruction that may put a new address into PC.
- **Target:** The instruction it leads to.
- **Taken:** The condition holds, and the jump happens.
- **Offset:** The distance to the target, as it stands in the branch.
- **Mask:** A pattern of bits that covers what you do not want to see.
:::

## First in a street

“Three houses back” is a good message, if both sides agree from which house to count.

:::machine{#fig-street spec="coa-04-street" depth="quick"}
:::

You are PC. While you read a message, you walk on to the next house. The processor does the same: the **fetch** moves PC on before the instruction runs.

So on most machines the offset is counted from the **next** instruction.

:::intuition{#picture title="Keep this picture" depth="quick"}
Put your finger on the line **after** the branch. From there count to the target: down is plus, up is minus.
:::

:::world{#world}
- **x86:** A short jump has one byte for the offset, −128 to 127, counted from the next instruction.
- **A loop in C:** Its branch has a negative offset. An `if` jumps forward, over the lines that are left out.
- **Permission bits:** `if (mode & 4)` in C tests one bit with a mask, as in the second half of this lesson.
- **When it is not the next one:** RISC-V counts from the branch **itself**. That is why a good question says what the offset is relative to.
:::

## How far does it jump?

**Picture it:** a ruler. Its zero lies at the instruction after the branch, and you read off the target.

:::machine{#fig-branch spec="coa-04-branch" depth="quick"}
:::

**Rule:** if the offset is relative to the next instruction

$$\text{offset} = \text{target} - (\text{branch} + \text{length})$$

- For the way back: target = PC + offset, where PC already holds the next address.
- If the offset counts **instructions**, divide the bytes by the length of one.

::::example{#ex-loop5 level="medium" title="A loop of five lines" depth="quick"}
Instructions have 4 bytes. The loop begins at 1000, and the branch back is its 5th instruction. Which offset, in bytes?

:::step{why="The 5th stands 4 lengths behind the 1st."}
Branch at 1016.
:::

:::step{why="The next one is one length further."}
$1020$.
:::

:::step{why="Target minus next."}
$1000 - 1020 = -20$.
:::

:::answer
**−20 bytes**, five instructions back. Check: $1020 - 20 = 1000$.
:::
::::

**Spot it:** “PC-relative”, “Offset is with respect to the address of the next instruction”, “target of the branch”.

:::trick{#trick-count title="Count the instructions you jump over" depth="quick"}
Backwards: count from the target up to **and including** the branch. That many lengths, with a minus. Forwards: count only the lines **between** branch and target.

- **Works when:** the offset starts from the next instruction, and all have one length.
- **Fails when:** it starts from the branch itself. Then backwards leaves the branch out, forwards takes it in.
- **Example:** target $i$, branch $i+3$: 4 lines, so $-4 \times 4 = -16$ bytes.
:::

::::example{#ex-forward view="row" level="easy" title="A jump forward" adds="a positive distance" depth="quick"}
4-byte instructions. The branch at 2004 leads to 2020. Which offset in bytes?

:::step{why="The next instruction is at 2008."}
$2020 - 2008$.
:::

:::answer
**12**: the three instructions between them.
:::

:::machine{#fig-ex-forward spec="coa-04-ex-forward" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="medium" title="Counted in instructions" adds="another unit" depth="quick"}
2-byte instructions, the offset counts instructions. The branch at 608 leads to 602. What stands in it?

:::step{why="Next is 610."}
$602 - 610 = -8$ bytes.
:::

:::step{why="One instruction is 2 bytes."}
$-8 / 2 = -4$.
:::

:::answer
**−4.** The hardware multiplies by 2 before it adds.
:::

:::machine{#fig-ex-count spec="coa-04-ex-count" depth="quick"}
:::
::::

::::example{#ex-reach view="row" level="gate" title="How far can it reach?" adds="the range of the offset field" depth="quick"}
The offset has 8 bits, in two's complement, and counts 4-byte instructions from the next one. The branch stands at 5000. Which is the highest address it can reach?

:::step{why="Largest number in 8 bits."}
$127$.
:::

:::step{why="Next is 5004."}
$5004 + 127 \times 4$.
:::

:::answer
**5512.** For a target further away, the compiler jumps over a jump: a short branch around one with a full address.
:::
::::

:::pyq{id="cse-2017-1-cs-49" view="row" title="The offset of a beq" tests="fig-branch,trick-count" depth="quick"}
:::
:::practice{id="nx-coa-04-05-q01" view="row" title="A branch forward" depth="quick"}
:::
:::practice{id="nx-coa-04-05-q02" view="row" title="Where does it go?" depth="quick"}
:::
:::practice{id="nx-coa-04-05-q03" view="row" title="Bits for the offset" depth="quick"}
:::

## What does the test look at?

**Picture it:** you want to know if one lamp in a long corridor is on. Cover all the others with a board that has a single hole. If you still see light, it is that lamp.

A branch can ask “is this register zero?”. It cannot ask for one bit. So a **mask** covers the rest.

:::machine{#fig-mask spec="coa-04-mask" depth="quick"}
:::

**Rule:** to test bit $p$, counted from 0 at the right:

$$\text{temp} = \text{reg AND } 2^p$$

- `1 << p` makes this mask: a single 1, moved $p$ places to the left.
- temp is **not zero** exactly when bit $p$ is 1.
- AND with 1 keeps a bit, AND with 0 clears it.

::::example{#ex-bit3 level="medium" title="Is bit 3 set?" depth="quick"}
reg = `0101 1010`. Which mask, which temp, does “branch if bit 3 is set” jump?

:::step{why="A 1 moved 3 places."}
mask = `0000 1000`
:::

:::step{why="AND, bit by bit."}
temp = `0000 1000`, that is 8.
:::

:::answer
**It jumps**, because temp is not zero. Note: temp is 8, not 1.
:::
::::

**Spot it:** “bit in position pos”, “mask must be generated by”, “branch if temp is non-zero”.

:::trick{#trick-bad-reg title="Look for one register that breaks it" depth="quick"}
For each mask in the options, choose a register where the asked bit is 0 and **all others are 1**. The right mask gives temp = 0. Then set only the asked bit: temp must not be 0.

- **Works when:** the test is “temp is zero” or “temp is not zero”.
- **Fails when:** the test compares temp with a number. Then check that number too.
- **Example:** mask `0xffffffff >> pos` has many ones: temp is not 0 for the first register. Wrong.
:::

::::example{#ex-mask-two view="row" level="easy" title="Bit 2 of a register" adds="the bit is 0, its neighbours are 1" depth="quick"}
reg = `0100 1011`. Is bit 2 set?

:::step{why="mask = `0000 0100`."}
temp = 0.
:::

:::answer
**No**, so there is no jump. The three ones to the right and left of it do not matter.
:::

:::machine{#fig-ex-mask-two spec="coa-04-ex-mask-two" depth="quick"}
:::
::::

::::example{#ex-mask-sign view="row" level="medium" title="The highest bit" adds="the sign bit is a bit like the others" depth="quick"}
reg = `1000 0110` is a signed number of 8 bits. How can a branch ask whether it is negative?

:::step{why="The sign is bit 7."}
mask = `1 << 7` = 128.
:::

:::step{why="AND."}
temp = 128, not zero.
:::

:::answer
It is **negative**. Real machines keep a flag for this bit, because it is asked so often.
:::

:::machine{#fig-ex-mask-sign spec="coa-04-ex-mask-sign" depth="quick"}
:::
::::

::::example{#ex-clear view="row" level="gate" title="Branch if the bit is clear" adds="the condition is turned round, not the mask" depth="quick"}
“Branch to L if bit $p$ of reg is **0**” shall be done with `temp = reg AND mask` and one branch. Which mask, which branch?

:::step{why="The mask looks at the bit, and that does not change."}
`1 << p`
:::

:::step{why="Bit 0 gives temp = 0."}
Branch if temp **is zero**.
:::

:::answer
Same mask, the opposite test. With the inverted mask `~(1 << p)` you would see all bits **except** the one you want.
:::
::::

:::pyq{id="cse-2006-cs-43" view="row" title="The mask for branch-on-bit-set" tests="fig-mask,trick-bad-reg" depth="quick"}
:::
:::practice{id="nx-coa-04-05-q04" view="row" title="Two bits at once" depth="quick"}
:::
:::practice{id="nx-coa-04-05-q05" view="row" title="What is left after the AND?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-self title="Counting from the branch itself" depth="quick"}
Whoever measures from the branch gets −12 in the 2017 question, and not −16. PC had moved on. Read what the offset is relative to, then draw the ruler.
:::

:::trap{#trap-unit title="Bytes or instructions" depth="quick"}
−16 bytes and −4 instructions are the same jump. The question says which one it wants, often in half a sentence.
:::

:::summary{#summary}
- A branch stores a **distance**, not an address.
- Offset = target − address of the **next** instruction. Backwards is negative.
- In instructions: divide by the length of one.
- $k$ bits reach from $-2^{k-1}$ to $2^{k-1} - 1$.
- One bit: AND with `1 << p`, then ask “zero or not”.
- Bits are counted from 0, at the right end.
:::
