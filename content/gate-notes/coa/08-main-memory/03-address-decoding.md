---
id: address-decoding
subject: coa
chapter: main-memory
title: Which chip answers?
order: 3
prerequisites: [memory-from-chips]
pyq_topics: [coa/memory]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 5, and Mano, Computer System Architecture, chapter 12."
updated: "2026-12-28"
---

The processor puts C9A3 on its address lines. Ten chips hang on the same wires, and all of them can hear it. **One** answers.
How did it know that it was meant?

You can count chips and lines by now. This lesson looks at the few gates between them, and reads from them which addresses belong to which chip.

Scope: **GATE 2027**. Both recent questions show a small circuit and ask for addresses.

:::why{#why}
- **The problem:** All chips hang on the same data wires. If two of them speak at once, the bits are destroyed.
- **The obvious way:** Give every chip a wire of its own from the processor.
- **Where it hurts:** Every new chip would need another pin on the processor, and the program would have to know which chip it wants.
- **The idea:** The program knows only **one long row of addresses**. A few gates look at the first bits of the address and wake the chip that owns this part.
:::

:::terms{#terms}
- **Address space:** All addresses a processor can name, from all zeros to all ones.
- **Select logic:** The gates between the address lines and the chip select inputs.
- **Memory map:** The list that says which addresses belong to which chip.
- **Hexadecimal:** One digit for four bits, 0 to 9 and A to F. C is 1100.
- **Free line:** An address line that goes into the chip. It may be 0 or 1.
- **Active low:** An input that is on when it gets a **0**. It is drawn with a small ring.
:::

## Two walls, one number

There are two walls of letterboxes now, built exactly alike. Choose a number, and see which bit decides about the wall.

:::machine{#fig-walls spec="coa-08-walls" depth="quick"}
:::

- One bit was enough to choose between two walls. The other four mean the same on both.
- The wall that is not meant does not look at the rest at all.

## The same out of gates

Four chips, two address lines. Each AND gate waits for one pattern of A15 and A14. Tap the lines: there is always exactly one lamp on.

:::machine{#fig-gates spec="coa-08-select-gates" depth="quick"}
:::

This is what is inside a 2 × 4 decoder. Read a gate like a sentence: “wake chip 2 if A15 is 1 **and** A14 is 0”.

:::intuition{#picture title="Keep this picture" depth="quick"}
An address has two parts. The **first part** says who is meant, and the select logic reads it. The **rest** says which place, and the chip reads it. What the select logic does not look at, it does not care about.
:::

:::world{#world}
- **Your computer:** Not only memory stands in the address space. A write to some address may move the mouse pointer or start the disk.
- **Start-up:** The processor begins at a fixed address. The map has to put a ROM exactly there.
- **A small controller:** In a washing machine there is room enough, so designers often leave some lines undecoded and save gates.
- **When it is not this simple:** In a PC the map is not soldered any more. The start-up program finds out which modules are there and sets the ranges.
:::

## The range of a chip

**Picture it:** “All phone numbers that begin with 98 belong to this company.” The lowest is 98 followed by zeros, the highest 98 followed by nines. Everything in between begins with 98 as well.

:::machine{#fig-select spec="coa-08-select" depth="quick"}
:::

**Rule:** write one row of 16 boxes and fill it in three moves.

1. Put in the bits the select logic **demands**: 1 for a line that goes in directly, 0 for one that is inverted.
2. Free lines all 0: this is the **lowest** address.
3. Free lines all 1: this is the **highest** address.

With $n$ free lines the chip has $2^n$ places, and

$$\text{highest} = \text{lowest} + 2^n - 1$$

::::example{#ex-range level="easy" title="Four fixed bits" depth="quick"}
A chip is selected when A15 to A12 are 0, 1, 1, 0. The lines A11 to A0 go into it. Which addresses are its own?

:::step{why="All free lines 0."}
0110 0000 0000 0000 is 6000.
:::

:::step{why="All free lines 1."}
0110 1111 1111 1111 is 6FFF.
:::

:::answer
**6000 to 6FFF.** Check: 12 free lines make 4K places, and FFF + 1 is 1000 in hex, which is 4K.
:::
::::

:::machine{#fig-ex-range spec="coa-08-ex-range" depth="quick"}
:::

**Spot it:** a figure with a gate or a decoder at CS, or “range of addresses”, “starting locations”, “enabled by the chip select”.

:::trick{#trick-digits title="Four lines are one digit" depth="quick"}
Cut the pattern into groups of four from the right. A group that is all free runs from 0 to F. Only the group where fixed meets free needs a thought.

- **Works when:** the fixed lines are the highest ones.
- **Fails when:** a line above is not connected, or the select lines stand in the middle. Then there are several pieces.
- **Example:** 1010 1xxx xxxx xxxx: A, then 8 to F, then 00 to FF. So A800 to AFFF.
:::

::::example{#ex-output view="row" level="easy" title="Output 5 of a decoder" adds="a decoder instead of gates" depth="quick"}
A15, A14 and A13 go into a 3 × 8 decoder, A15 as the highest. Its output 5 selects a chip that gets A12 to A0. Which addresses does the chip have?

:::step{why="Output 5 is on when the three inputs are 5 in binary."}
A15 A14 A13 = 101.
:::

:::answer
1010 0…0 to 1011 1…1: **A000 to BFFF**. The eight outputs cut 64K into eight parts of 8K, and this is number 5.
:::
::::

::::example{#ex-twice view="row" level="medium" title="A line that nobody looks at" adds="the same chip at two places" depth="quick"}
A chip of 8K gets A12 to A0. Its select logic wants A15 = 1 and A13 = 0. **A14 is not connected.** Where does the chip answer?

:::step{why="A14 = 0: the pattern is 100 and 13 free bits."}
8000 to 9FFF.
:::

:::step{why="A14 = 1: the pattern is 110, and the chip cannot tell the difference."}
C000 to DFFF.
:::

:::answer
**At both.** 8005 and C005 are the same cell. Each line left out doubles the number of places.
:::

:::machine{#fig-ex-twice spec="coa-08-ex-twice" depth="quick"}
:::
::::

::::example{#ex-middle view="row" level="gate" title="Select bits in the middle" adds="a chip gets many short pieces" depth="quick"}
A memory of 128 bytes has four blocks of 32. A3 and A2 choose the block, all other lines go into it. Which addresses belong to block 1?

:::step{why="Block 1: A3 A2 = 01. The lowest address has all other lines 0."}
$0100_2 = 4$.
:::

:::step{why="A1 A0 are free below: four neighbours. The lines above A3 repeat this."}
4 to 7, then every 16 further: 20 to 23, 36 to 39, …
:::

:::answer
**4–7, 20–23, 36–39, …**: eight pieces of 4. Each block begins at a multiple of 4: 0, 4, 8, 12.
:::

:::machine{#fig-ex-middle spec="coa-08-ex-middle" depth="quick"}
:::
::::

::::example{#ex-low view="row" level="gate" title="A ring at the select input" adds="0 wakes it" depth="quick"}
CS is active low. It comes from a NAND gate with the inputs A15, A14 and inverted A13. Lines A12 to A0 go into the chip. What is its range?

:::step{why="Active low: the chip wakes at 0. A NAND gives 0 only when all inputs are 1."}
A15 = 1, A14 = 1, A13 = 0.
:::

:::step{why="13 free lines behind 110."}
Lowest 1100…0 is C000, highest 1101 1…1 is DFFF.
:::

:::answer
**C000 to DFFF.** The ring and the NAND cancel each other, as if it were an AND at a normal input.
:::
::::

:::pyq{id="cse-2019-cs-2" view="row" title="Read the select logic" tests="fig-select,trick-digits" depth="quick"}
:::
:::pyq{id="cse-2023-cs-32" view="row" title="Where does each block begin?" tests="fig-ex-middle" depth="quick"}
:::
:::practice{id="nx-coa-08-03-q01" view="row" title="From gates to a range" depth="quick"}
:::
:::practice{id="nx-coa-08-03-q02" view="row" title="How many addresses for one cell?" depth="quick"}
:::
:::practice{id="nx-coa-08-03-q03" view="row" title="Which block is it?" depth="quick"}
:::

## Draw the memory map

**Picture it:** parking spaces along a wall. A long bus fits in best if it begins at a multiple of its own length. If a car stands in the first metres, the bus leaves a gap and takes the next full stretch.

:::machine{#fig-map spec="coa-08-map" depth="quick"}
:::

**Rule:** put every chip at a **multiple of its own size**. Then its select logic only has to compare the first bits.

- A chip of $2^n$ places takes the lowest $n$ lines. The other lines choose it.
- Begin with the large chips. Small ones fit into what is left.
- Something that must be at a certain address, such as the ROM for the start, goes there first.

::::example{#ex-map level="medium" title="A ROM and two RAMs" depth="quick"}
16 address lines. Put a ROM of 8 KB at 0, and then two RAMs of 16 KB, so that the select logic stays small. Give the map.

:::step{why="8K = 2¹³ = 2000 in hex."}
ROM: 0000 to 1FFF, select bits 000.
:::

:::step{why="16K = 4000 in hex, so a RAM begins at a multiple of 4000."}
RAM 1: 4000 to 7FFF, select bits 01. RAM 2: 8000 to BFFF, select bits 10.
:::

:::answer
2000 to 3FFF stays empty. In return, each RAM needs only **two** lines to be compared.
:::
::::

**Spot it:** “design a memory map”, “to reduce the decoding logic”, a table with chips of different sizes.

:::trick{#trick-size title="Sizes in hex" depth="quick"}
1K is 400, 4K is 1000, 16K is 4000, 64K is 10000. The end of a chip is its start plus the size, minus one.

- **Works when:** each size is a power of two and each start is a multiple of the size.
- **Fails when:** a chip starts somewhere else. Then its first bits change inside the chip, and comparing them is not enough.
- **Example:** 32K from 8000: 8000 + 8000 − 1 = FFFF.
:::

::::example{#ex-sizes view="row" level="easy" title="Large, middle, small" adds="the order that leaves no gap" depth="quick"}
Put 32 KB RAM, 16 KB ROM and 256 bytes for devices into 64 KB, the largest first. Where does each begin?

:::step{why="32K is 8000, 16K is 4000 in hex. Both are multiples of what comes after."}
RAM 0000, ROM 8000, devices C000.
:::

:::answer
**0000–7FFF, 8000–BFFF, C000–C0FF.** No gap in between, because the sizes fall. From C100 on, nobody answers.
:::

:::machine{#fig-ex-sizes spec="coa-08-ex-sizes" depth="quick"}
:::
::::

::::example{#ex-end view="row" level="medium" title="It starts at FFF0" adds="a place that is given" depth="quick"}
A processor reads its first instruction at FFF0. There is a ROM of 4 KB and a RAM of 16 KB. Where does the ROM have to be?

:::step{why="FFF0 begins with F, and a block of 4K has one hex digit in front."}
All of F000 to FFFF.
:::

:::answer
ROM at **F000 to FFFF**, select bits 1111. The RAM goes to 0000 to 3FFF, where programs expect it.
:::

:::machine{#fig-ex-end spec="coa-08-ex-end" depth="quick"}
:::
::::

::::example{#ex-aligned view="row" level="gate" title="Why not right behind it?" adds="what a crooked start costs" depth="quick"}
A RAM of 16 KB is put at 2000, right behind the ROM of 8 KB. Which first bits do its addresses have?

:::step{why="It goes from 2000 to 5FFF."}
2…, 3…, 4…, 5…: the first three bits are 001 **and** 010.
:::

:::step{why="Inside the chip, A13 to A0 start at 2000, not at 0."}
Cell 0 of the chip would answer at 4000.
:::

:::answer
Two patterns instead of one, so **more gates** and a mixed-up order. At 4000, the two bits 01 are enough.
:::
::::

:::pyq{id="cse-1992-b-6-a" view="row" title="A map for four kinds of chips" tests="fig-map,trick-size" depth="quick"}
:::
:::practice{id="nx-coa-08-03-q04" view="row" title="Last address of a chip" depth="quick"}
:::
:::practice{id="nx-coa-08-03-q05" view="row" title="The next good place" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-open title="A line you do not see" depth="quick"}
Count the lines: those in the select logic and those into the chip together must be all of them. Is one missing? Then every cell has **two** addresses.
:::

:::trap{#trap-order title="Which line is the high one?" depth="quick"}
In a decoder, the labels A1 and A0 are its own. Look at which **address** line goes into them. Only this tells you the weight.
:::

:::trap{#trap-hex title="Hex is not decimal" depth="quick"}
From C000 on, 4K places end at CFFF, not at C999 and not at C4000. Write the four bits when you are not sure.
:::

:::summary{#summary}
- The first bits of an address choose the chip, the rest choose the place in it.
- Range: demanded bits stay; free bits all 0, then all 1.
- $n$ free lines: $2^n$ places.
- A line that is not decoded doubles the addresses of every cell.
- Select bits in the middle: many short pieces, each block starts a small step further.
- In a map, every chip begins at a multiple of its own size.
:::
