---
id: memory-from-boxes
subject: coa
chapter: from-a-switch
title: A row of numbered boxes
order: 5
prerequisites: [circuit-that-remembers]
pyq_topics: [coa/isa]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The figures work out every value themselves; _checks/coa/ch01_memory_from_boxes.py does it a second time."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, appendix A, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 8."
updated: "2026-12-28"
---

A register keeps one word. A photo needs millions of them. Suppose you had a million registers: how do you tell the machine **which one** you mean, without running a million wires through the whole computer?

:::why{#why}
- **The problem:** A program works with thousands of numbers, and each one has to be found again later.
- **The obvious way:** One register for each number, each with its own load wire to the processor.
- **Where it hurts:** A thousand registers need a thousand load wires. A million of them would leave no room for anything else.
- **The idea:** Give every box a **number**. Then ten wires are enough to call one of 1024 boxes, because ten bits have 1024 patterns.
:::

:::terms{#terms}
- **Word:** The bits that are kept in one box and travel together.
- **Address:** The number of a box.
- **Decoder:** The circuit that turns an address into one opened box.
- **Read:** Let a copy of the word out. The box keeps it.
- **Write:** Put a new word in. The old one is gone.
- **RAM:** A memory in which every box can be reached equally fast, in any order.
:::

## Lockers with numbers

:::machine{#fig-lockers spec="coa-01-lockers" depth="quick"}
:::

Two things in this story will stay with us through the whole course:

- the **number** of the locker, which tells where;
- the **thing inside**, which can change while the number stays.

:::intuition{#picture title="Keep this picture" depth="quick"}
A memory is a long row of lockers. Outside stands a number, inside lies a word. You never say “give me the bag”. You say “open number 1”, and take what is there.
:::

:::world{#world}
- **Your variables:** A variable in a program is a name for such a box. The compiler replaces the name by its number, and a pointer in C is a box in which the number of **another** box lies.
- **8 GB in a phone:** That is a row of $2^{33}$ boxes, one byte in each. 33 address bits are enough to call every single one.
- **When it is built differently:** One gate for each of a billion boxes would be too many. So real chips arrange the boxes in rows and columns and split the address in two. The chapter on main memory shows this.
:::

## The address opens one box

**Picture it:** a doorman hears the number and turns exactly one key. He must never turn two, and never none.

- Two address wires have four patterns: 00, 01, 10, 11.
- For each pattern we want one gate that says 1 for it and 0 for all others.
- “A1 is 1 and A0 is 0” is an AND, with a NOT in front of A0. The other three are built in the same way.

:::machine{#fig-decoder spec="coa-01-decoder" depth="quick"}
:::

This circuit is a **decoder**. With one more address wire it has twice as many outputs, because every old pattern can now be followed by a 0 or by a 1. How much memory does that give? Try it:

:::machine{#fig-size spec="coa-01-size" depth="quick"}
:::

**Rule:** $n$ address bits serve $2^n$ boxes. With $w$ bits in each box the memory holds $2^n \cdot w$ bits.

::::example{#ex-gate level="easy" title="Which gate opens box 2?" depth="quick"}
Two address wires A1 and A0. Which gate gives 1 only for box 2?

:::step{why="The number of the box, written with two bits, tells what the wires carry."}
2 is 10: A1 = 1 and A0 = 0.
:::

:::step{why="An AND wants 1 at all its inputs, so every 0 has to be turned round first."}
A1 as it is, A0 through a NOT.
:::

:::answer
$A_1 \cdot \overline{A_0}$. For the other three addresses at least one input is 0, so the box stays shut.
:::
::::

**Spot it:** “how many address lines”, “n to 2ⁿ decoder”, “exactly one output is 1”.

:::trick{#trick-halve title="Double until it is enough" depth="quick"}
How many address bits do you need? Start with 1 and double until you reach the number of boxes. Count the doublings.

- **Works when:** every box has an address of its own.
- **Fails when:** the size is given in bytes, but a box holds more than one. Divide by the size of a box first.
- **Example:** 600 boxes: $2^9 = 512$ is too small, $2^{10} = 1024$ is enough, so 10 bits.
:::

::::example{#ex-six-hundred view="row" level="easy" title="600 boxes" adds="round up to the next power" depth="quick"}
A memory shall have 600 boxes. How many address wires are needed, and how many addresses are left over?

:::step{why="Nine wires name only 512 boxes."}
So 10 wires, with 1024 addresses.
:::

:::answer
**10 wires**, and $1024 - 600 = 424$ addresses lead to no box.
:::

:::machine{#fig-ex-600 spec="coa-01-ex-600" depth="quick"}
:::
::::

::::example{#ex-line view="row" level="medium" title="One line of a larger decoder" adds="three address bits" depth="quick"}
A decoder has three address wires. Which gate gives line 5?

:::step{why="5 is 101."}
A2 = 1, A1 = 0, A0 = 1.
:::

:::step{why="Only the 0 has to be turned round."}
One AND with three inputs, and one NOT at A1.
:::

:::answer
$A_2 \cdot \overline{A_1} \cdot A_0$. The whole decoder has 8 such gates, but only 3 NOTs: all gates share them.
:::

:::machine{#fig-ex-line spec="coa-01-ex-line" depth="quick"}
:::
::::

::::example{#ex-bytes view="row" level="gate" title="8 KB with boxes of 16 bits" adds="bytes are not boxes" depth="quick"}
A memory holds 8 KB. One address always means 16 bits. How many address wires does it have?

:::step{why="16 bits are 2 bytes, so divide."}
$8\,\text{KB} \div 2 = 4\,\text{K} = 4096$ boxes
:::

:::step{why="Double from 1 until 4096."}
$2^{12} = 4096$
:::

:::answer
**12 wires.** With one byte in each box it would be 13.
:::

:::machine{#fig-ex-bytes spec="coa-01-ex-bytes" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-05-q01" view="row" title="The lines that stay 0" depth="quick"}
:::
:::practice{id="nx-coa-01-05-q02" view="row" title="Address wires for 64 KB" depth="quick"}
:::
:::practice{id="nx-coa-01-05-q03" view="row" title="Four gates and a mistake" depth="quick"}
:::

## Read or write?

**Picture it:** the door of a locker is open. Now you can look, or you can put something in. The number is the same. So one more piece of information is needed: **what** do you want to do?

- One more wire, **write**. 0 means: only show me the word. 1 means: take the word that stands ready.
- Each box is a register, and its load is 1 only when **its own line** and **write** are both 1.
- So a write needs three things: the address, the word, and the order.

:::machine{#fig-ram spec="coa-01-ram" depth="quick"}
:::

**Rule:** read copies the word and changes nothing. Write replaces the word in exactly one box, at the tick.

::::example{#ex-three-orders level="easy" title="Three orders in a row" depth="quick"}
The boxes hold 5, 9, 12, 3. The orders are: read box 1; write 7 into box 2; read box 2. What comes out, and what do the boxes hold at the end?

:::step{why="A read shows a copy."}
9 comes out. The boxes are unchanged.
:::

:::step{why="Only box 2 is open, and write is 1."}
12 is replaced by 7.
:::

:::step{why="The new word stands there now."}
7 comes out.
:::

:::answer
**9 and 7** come out. The boxes hold **5, 9, 7, 3**.
:::
::::

**Spot it:** a list of reads and writes with addresses, or a program whose variables stand at given addresses.

:::trick{#trick-last-write title="Look for the last write to this address" depth="quick"}
What does a read give? Go back to the last write **with the same address**. Skip all others.

- **Works when:** every address is given as a number.
- **Fails when:** an address is itself read from a box. Then first find out what stands in that box at this moment.
- **Example:** write 4 at 1, write 6 at 3, write 8 at 1, write 2 at 0. A read at 1 gives 8.
:::

::::example{#ex-out view="row" level="easy" title="How only one word comes out" adds="the inside of a read" depth="quick"}
All boxes hang on the same output wires. Why do their words not mix?

:::step{why="Behind each box stands an AND with its line from the decoder."}
A box that is not chosen gives only 0.
:::

:::step{why="An OR joins them, and OR with 0 changes nothing."}
The chosen bit gets through as it is.
:::

:::answer
All boxes that are not chosen are **silenced to 0**. It is the multiplexer of the last lesson.
:::

:::machine{#fig-ex-out spec="coa-01-ex-out" depth="quick"}
:::
::::

::::example{#ex-exchange view="row" level="medium" title="Exchange two boxes" adds="only one box is open at a time" depth="quick"}
Box 0 holds 5 and box 1 holds 9. Exchange them. How many reads and writes do you need, if there are two registers outside?

:::step{why="A write destroys the old word, so save both first."}
2 reads
:::

:::step{why="Now write each word at the other address."}
2 writes
:::

:::answer
**4 orders.** Two registers could do it at one edge. A memory opens only one box at a time, and this will be the reason why it is slow.
:::
::::

::::example{#ex-pointer view="row" level="gate" title="A box that holds an address" adds="the word read is used as an address" depth="quick"}
Boxes 0 to 3 hold 2, 3, 1, 7. Read box 0, use the word as an address, read there, and once more in the same way. What comes out last?

:::step{why="Box 0 holds 2."}
Go to box 2.
:::

:::step{why="Box 2 holds 1."}
Go to box 1.
:::

:::answer
Box 1 holds **3**. Three reads were needed. For the memory an address is a word like any other.
:::

:::machine{#fig-ex-ram spec="coa-01-ex-chain" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-05-q04" view="row" title="Five orders" depth="quick"}
:::
:::practice{id="nx-coa-01-05-q05" view="row" title="What is true of a memory?" depth="quick"}
:::
:::practice{id="nx-coa-01-05-q06" view="row" title="Follow the pointer" depth="quick"}
:::

You began with one switch. Now you have gates that decide, adders that calculate, registers that keep a word and a memory that keeps many. This is all it takes. In the next chapter we join them into a computer.

## Mistakes that cost marks

:::trap{#trap-address title="The address is not in the box" depth="quick"}
A box of 8 bits holds 8 bits of content and nothing else. Its number is given only by the wire from the decoder. So the address bits are never added to the size of the memory.
:::

:::trap{#trap-width title="Two different widths" depth="quick"}
The number of address wires depends on **how many** boxes there are. The number of data wires depends on **how wide** a box is. One says nothing about the other.
:::

:::trap{#trap-last title="The last address" depth="quick"}
Counting begins at 0. With 1024 boxes the last address is 1023, not 1024.
:::

:::summary{#summary}
- An address is the number of a box. What lies inside is something else.
- A decoder makes exactly one of its $2^n$ lines 1.
- $n$ address bits and $w$ bits in a box: $2^n \cdot w$ bits in all.
- Size given in bytes: first divide by the bytes in one box.
- Read copies, write replaces, and only the opened box takes part.
- Only one box is open at a time.
:::
