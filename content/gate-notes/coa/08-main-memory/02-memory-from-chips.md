---
id: memory-from-chips
subject: coa
chapter: main-memory
title: A large memory from small chips
order: 2
prerequisites: [memory-cells]
pyq_topics: [coa/memory]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 5, and Mano, Computer System Architecture, chapter 12."
updated: "2026-12-28"
---

Look at a memory module from a laptop. There is not one memory on it, but **eight black chips**, all the same.
Why eight? And how does one address find its way to the right cell?

You know how a chip keeps a bit. Now you put chips together, until the memory is as wide and as large as the processor wants it.

Scope: **GATE 2027**. Lines, chips and decoders are counted in one or two marks, and it is always the same way.

:::why{#why}
- **The problem:** A processor wants 64 bits at a time, out of billions of words. No single chip has so many pins or so many cells.
- **The obvious way:** Make a chip exactly for this memory.
- **Where it hurts:** The next computer wants twice as much, and you would have to design a new chip again.
- **The idea:** Make **one kind** of chip, and many of them. Side by side they make a wider word, below each other they make more words.
:::

:::terms{#terms}
- **Word:** What one address brings.
- **Capacity:** Number of words times bits in a word.
- **64K × 8:** 64K words of 8 bits each. The first number counts words, the second one bits.
- **Address lines:** The wires that carry the number of the word.
- **Data lines:** The wires that carry the word itself.
- **Decoder:** A circuit that turns a number into **one** wire that is on. A 2 × 4 decoder has 2 inputs and 4 outputs.
- **Chip select, CS:** The input that wakes a chip. A chip that is not selected stays silent.
- **Enable:** The same for a decoder: without it, all outputs are 0.
:::

## Sixteen doors

A wall with 16 letterboxes. How many wires does it take to say which door you mean? Not 16.

:::machine{#fig-doors spec="coa-08-doors" depth="quick"}
:::

- Every bit more **doubles** the number of doors.
- Half of the bits choose a row, the other half a column. Where they cross stands the door.

A memory chip does the same inside. That is why 24 wires are enough for 16 million places.

## Eight chips, one word

Now a real module. All eight chips get the same address. What comes out is put side by side.

:::machine{#fig-module spec="coa-08-module" depth="quick"}
:::

So there are two different kinds of wires, and they grow in different ways:

| | Address lines | Data lines |
|---|---|---|
| Say | which word | what is in it |
| Twice the words | one more | no change |
| Twice the width | no change | twice as many |

:::world{#world}
- **Your laptop:** A module has 64 data lines, usually from 8 chips with 8 bits each.
- **A server:** It uses 9 chips instead of 8. The extra bits help to find and repair errors.
- **Old computers:** A processor with 16 address lines could not have more than 64 KB. That was the end of the road for a whole generation.
- **When it is not this simple:** Real DRAM chips take the address in two halves over the same pins, to save half of them.
:::

## How many lines?

**Picture it:** a street with four-digit house numbers cannot have more than ten thousand houses. One digit more, and it is ten times as many. With bits, one more makes twice as many.

:::machine{#fig-lines spec="coa-08-lines" depth="quick"}
:::

**Rule:** for a memory of $W$ words with $b$ bits each:

$$\text{address lines} = \lceil \log_2 W \rceil$$

$$\text{data lines} = b, \qquad \text{capacity} = W \cdot b\ \text{bits}$$

Learn four steps by heart: $\text{K} = 2^{10}$, $\text{M} = 2^{20}$, $\text{G} = 2^{30}$, $\text{T} = 2^{40}$.

::::example{#ex-lines level="easy" title="Lines for 64K × 32" depth="quick"}
How many address lines and data lines does a memory of 64K × 32 have, and how many bytes does it hold?

:::step{why="The first number counts words."}
$64\text{K} = 2^6 \times 2^{10} = 2^{16}$: 16 address lines.
:::

:::step{why="The second number is the width of a word."}
32 data lines.
:::

:::step{why="32 bits are 4 bytes."}
$64\text{K} \times 4 = 256$ KB.
:::

:::answer
**16 address lines, 32 data lines, 256 KB.** Check: $2^{16} \times 2^2 = 2^{18}$ bytes.
:::
::::

**Spot it:** “size of the address bus”, “number of address lines”, “maximum memory the processor can support”, together with “byte addressable” or “word addressable”.

:::trick{#trick-exponent title="Letters first, then powers" depth="quick"}
K, M, G give 10, 20, 30. Add the exponent of the number in front. Then subtract the exponent of whatever **one address** names.

- **Works when:** the size is a power of two, which it nearly always is.
- **Fails when:** the size is given in bits, or an address names something else than a byte. Bring both to the same unit first.
- **Example:** 8 GB in words of 8 bytes: $3 + 30 - 3 = 30$ lines.
:::

::::example{#ex-byte view="row" level="easy" title="Number the bytes instead" adds="what does one address name?" depth="quick"}
A memory has 256K words of 32 bits. How many address lines does it need if every word has an address, and how many if every byte has one?

:::step{why="Words first."}
$256\text{K} = 2^{18}$: 18 lines.
:::

:::step{why="A word of 32 bits holds 4 bytes, and each needs its own number."}
$2^{18} \times 2^2 = 2^{20}$.
:::

:::answer
**18** for words, **20** for bytes. The memory is the same, only the counting is finer.
:::

:::machine{#fig-ex-byte spec="coa-08-ex-byte" depth="quick"}
:::
::::

::::example{#ex-pins view="row" level="medium" title="Half of the pins" adds="row and column share the pins" depth="quick"}
A DRAM chip of 16M × 4 takes row and column one after the other over the same pins. Both are equally long. How many address pins does it have?

:::step{why="Inside, the whole number is needed."}
$16\text{M} = 2^{24}$: 24 bits.
:::

:::answer
$24 / 2 = $ **12 pins**. Two more signals say which half is on them: RAS for the row, CAS for the column.
:::

:::machine{#fig-ex-pins spec="coa-08-ex-pins" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="gate" title="Backwards from the lines" adds="from lines to bytes" depth="quick"}
A processor has 34 address lines and 32 data lines. One address names one word. How many bytes can its memory have at most?

:::step{why="Each line doubles the number of words."}
$2^{34}$ words.
:::

:::step{why="Now to bytes: a word of 32 bits has 4 of them."}
$2^{34} \times 2^2 = 2^{36}$ bytes.
:::

:::answer
$2^6 \times 2^{30} = $ **64 GB**. Whoever forgets the width answers 16 GB.
:::
::::

:::pyq{id="cse-1995-a-27" view="row" title="Lines for 4K × 16" tests="fig-lines,trick-exponent" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-9" view="row" title="Address bus for words of two bytes" tests="fig-ex-byte,trick-exponent" depth="quick"}
:::
:::practice{id="nx-coa-08-02-q01" view="row" title="Address and data lines" depth="quick"}
:::
:::practice{id="nx-coa-08-02-q02" view="row" title="One address names 8 bytes" depth="quick"}
:::

## How many chips and decoders?

**Picture it:** you lay tiles. A tile is too narrow and too short for the floor. So you put some side by side until the width is right, and then repeat this row until the length is right.

:::machine{#fig-grid spec="coa-08-grid" depth="quick"}
:::

**Rule:** a memory of $W \times b$ from chips of $w \times c$:

$$\text{chips} = \left\lceil \frac{W}{w} \right\rceil \times \left\lceil \frac{b}{c} \right\rceil$$

- $W/w$ is the number of **rows**, $b/c$ the number of chips **in a row**.
- The low address lines go to all chips. The high ones go to a **decoder** that wakes one row.

If the decoders are too small for all rows, put them behind each other. Tap the four address lines and see which decoder is awake.

:::machine{#fig-tree spec="coa-08-tree" depth="quick"}
:::

**Rule:** count from the end. Rows divided by outputs, then the result divided by outputs again, until 1 is left. Add them all up.

::::example{#ex-count level="medium" title="A memory of 64K × 16" depth="quick"}
Build 64K × 16 from chips of 16K × 8. How many chips, and what do the 16 address lines do?

:::step{why="Width: every chip gives 8 of 16 bits."}
$16/8 = 2$ chips in a row.
:::

:::step{why="Depth: every row has 16K of 64K words."}
$64\text{K}/16\text{K} = 4$ rows.
:::

:::step{why="16K = 2¹⁴."}
14 lines into every chip, $16 - 14 = 2$ lines into the decoder.
:::

:::answer
$2 \times 4 = $ **8 chips** and one 2 × 4 decoder. Check: $8 \times 16\text{K} \times 8$ bits is $64\text{K} \times 16$ bits.
:::
::::

**Spot it:** two sizes of the form “K × something” in one question, and “how many chips” or “how many decoders with enable”.

:::trick{#trick-bits title="Bits by bits" depth="quick"}
For the number of chips alone, divide all bits by the bits of a chip. For decoders you need the **rows**, so divide the words alone.

- **Works when:** the chips fit without a rest, in width and in depth.
- **Fails when:** something does not divide. Then round up in each direction, before you multiply.
- **Example:** 512 KB from 64K × 1: $512 \cdot 8 / 64 = 64$ chips, in $512/64 = 8$ rows.
:::

::::example{#ex-grid view="row" level="easy" title="A megabyte from two chips" adds="only wider, or only deeper" depth="quick"}
You have chips of 512K × 4. How many make a memory of 1M × 8, and how many are awake at a time?

:::step{why="Two in a row for 8 bits, two rows for 1M words."}
$2 \times 2 = 4$ chips.
:::

:::answer
**4 chips**, of which **2** are awake: one row.
:::

:::machine{#fig-ex-grid spec="coa-08-ex-grid" depth="quick"}
:::
::::

::::example{#ex-tree view="row" level="medium" title="64 rows, decoders of 3 × 8" adds="count level by level" depth="quick"}
A memory has 64 rows of chips. How many 3 × 8 decoders with enable are needed, and nothing else?

:::step{why="Each decoder at the end reaches 8 rows."}
$64/8 = 8$.
:::

:::step{why="Their 8 enables are outputs of the level in front."}
$8/8 = 1$.
:::

:::answer
$8 + 1 = $ **9 decoders**. With 2 × 4 decoders it would be $16 + 4 + 1 = 21$.
:::

:::machine{#fig-ex-tree spec="coa-08-ex-tree" depth="quick"}
:::
::::

::::example{#ex-round view="row" level="gate" title="It does not fit exactly" adds="round up in each direction" depth="quick"}
A memory of 48K × 12 is built from chips of 16K × 8. How many chips are needed?

:::step{why="Width: one chip gives 8 bits, two give 16."}
$\lceil 12/8 \rceil = 2$ in a row; 4 bits stay unused.
:::

:::step{why="Depth fits."}
$48/16 = 3$ rows.
:::

:::answer
**6 chips.** Dividing bits by bits gives $576/128 = 4.5$, so 5, and that is not enough.
:::
::::

:::pyq{id="cse-2009-cs-7" view="row" title="256 KB from 32K × 1 chips" tests="fig-grid,trick-bits" depth="quick"}
:::
:::pyq{id="cse-2013-cs-46" view="row" title="Decoders for 16K × 16" tests="fig-tree" depth="quick"}
:::
:::practice{id="nx-coa-08-02-q03" view="row" title="Chips for a wide memory" depth="quick"}
:::
:::practice{id="nx-coa-08-02-q04" view="row" title="Only small decoders" depth="quick"}
:::
:::practice{id="nx-coa-08-02-q05" view="row" title="Lines into the chip" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-width title="Width does not touch the address" depth="quick"}
For 4K × 16, only 4K decides about address lines. The 16 decides about data lines. Do not multiply them first.
:::

:::trap{#trap-bytes title="Bits, bytes, words" depth="quick"}
Chips are given in **bits**, memories often in **bytes**, addresses may name **words**. Write the unit behind every number before you divide.
:::

:::trap{#trap-first title="The first decoder counts too" depth="quick"}
Four 2 × 4 decoders have 16 outputs. But then all four would be awake. One more has to choose among them.
:::

:::summary{#summary}
- W × b: W words, b bits in each. K, M, G are 2 to the 10, 20, 30.
- Address lines: the exponent of W. Data lines: b.
- One more address line doubles the words.
- Chips side by side widen the word, chips below each other add words.
- Chips = words ÷ words of a chip, times bits ÷ bits of a chip. Round up each.
- Low lines go into every chip, high lines to the decoder.
- Decoders behind each other: divide by the outputs until 1 is left, and add up.
:::
