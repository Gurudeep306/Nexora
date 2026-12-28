---
id: bytes-and-words
subject: coa
chapter: instructions
title: Bytes, words and addresses
order: 6
prerequisites: [branches-and-offsets]
pyq_topics: [coa/isa]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every address and every byte is worked out, and compared with a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 2.2, and Patterson and Hennessy, Computer Organization and Design, chapter 2 and appendix A."
  - "Byte orders: Intel 64 and IA-32 Architectures Software Developer's Manual, volume 1, chapter 1.3; RFC 791, appendix B (network order); PNG Specification, section 7.1."
updated: "2026-12-28"
---

You save the number 769 to a file on one machine. Another one opens the same file, reads the same two bytes, and finds 259. No bit was changed on the way.
**Who is right?**

Both are. A number of several bytes can be laid into memory from either end, and memory does not tell which end came first.

Scope: **GATE 2027**. Byte order, and the address of every instruction of a program.

:::why{#why}
- **The problem:** A number has 32 bits, but one place in memory often holds only 8.
- **The obvious way:** Make every place as wide as the largest number.
- **Where it hurts:** A letter needs one byte. In places of 32 bits, three quarters of every text would be empty.
- **The idea:** Number the **bytes**. A larger number takes several neighbouring bytes, and its address is the lowest of them. Then only one thing is left to agree on: which byte goes first.
:::

:::terms{#terms}
- **Byte addressable:** Each address names one byte.
- **Word addressable:** Each address names one whole word.
- **High byte:** The byte that counts most. In `0x1234` it is `12`.
- **Big endian:** The high byte at the lowest address.
- **Little endian:** The low byte at the lowest address.
- **Hexadecimal digit:** Four bits. Two digits are one byte.
:::

## First on a form

Three boxes for a date. Everybody fills them in properly, and still they are read wrongly.

:::machine{#fig-date spec="coa-04-date" depth="quick"}
:::

The boxes are the **addresses**, the parts of the date are the **bytes**. There are two sensible agreements:

- the part that counts most comes first: **big endian**
- the part that counts least comes first: **little endian**

One machine alone never notices, because it writes and reads in the same order. Trouble begins when bytes travel.

:::intuition{#picture title="Keep this picture" depth="quick"}
Read memory from the lowest address upward. Big endian looks like the number on paper. Little endian looks as if someone had written its **bytes** backwards, but not the digits inside a byte.
:::

:::world{#world}
- **Laptops and phones:** x86 is little endian, and ARM is used that way nearly everywhere.
- **The Internet:** Addresses and lengths in packet headers travel big end first. So most machines turn them round.
- **A PNG picture:** It writes its width and height big end first, on every machine.
- **When it does not matter:** A text in single bytes has no order problem. Neither has a register: inside the processor there are no addresses.
:::

## Which byte stands where?

**Picture it:** a train of four carriages backs into a station with four platforms. Engine first or last, the carriages are the same. Only who stands at platform 1 differs.

:::machine{#fig-endian spec="coa-04-endian" depth="quick"}
:::

**Rule:** of a number with $n$ bytes at address $A$, the byte at $A + i$ counts

- little endian: $256^{\,i}$
- big endian: $256^{\,n-1-i}$

For **two** bytes, let the little-endian machine read the high byte $H$ and the low byte $L$. The big-endian machine reads the same two bytes the other way round:

$$\text{little} - \text{big} = (256H + L) - (256L + H) = 255\,(H - L)$$

::::example{#ex-lay level="medium" title="Lay down 0xCAFE12" depth="quick"}
A 4-byte number `0x00CAFE12` is stored at address 80. Which byte stands at 81, in both orders?

:::step{why="Write it with all its bytes first, zeros included."}
`00 CA FE 12`
:::

:::step{why="Big: from the left."}
80: 00, 81: **CA**
:::

:::step{why="Little: from the right."}
80: 12, 81: **FE**
:::

:::answer
**CA** in big endian, **FE** in little endian. The leading zeros are a byte like the others.
:::
::::

**Spot it:** “little endian computer”, “numerical value of the unsigned integer”, a number in hexadecimal and an address.

:::trick{#trick-255 title="Compare the two bytes" depth="quick"}
For two bytes, little minus big is $255 \times (H - L)$, with $H$ and $L$ as the little-endian machine reads them. Divide the difference by 255, then compare the bytes.

- **Works when:** the number has exactly two bytes.
- **Fails when:** it has four. Then turn all bytes round and subtract.
- **Example:** difference 255: $H = L + 1$. `0x6665` fits, `0x4243` gives −255.
:::

::::example{#ex-end-two view="row" level="easy" title="Two bytes, little end first" adds="the bytes are turned, not the digits" depth="quick"}
`0x1234` is stored at 40 on a little-endian machine. What stands at 40 and 41?

:::step{why="The low byte goes first."}
40: `34`, 41: `12`
:::

:::answer
`34` and `12`. Not `43`: the digits of a byte stay together.
:::

:::machine{#fig-ex-end-two spec="coa-04-ex-end-two" depth="quick"}
:::
::::

::::example{#ex-end-four view="row" level="medium" title="Which byte stands at 202?" adds="four bytes, one of them read alone" depth="quick"}
`0x0A1B2C3D` is stored at 200, little endian. What does a program read as a single byte at 202?

:::step{why="Count from the low end: 3D at 200, 2C at 201."}
1B at 202.
:::

:::answer
`0x1B`. In big endian it would be `2C`.
:::

:::machine{#fig-ex-end-four spec="coa-04-ex-end-four" depth="quick"}
:::
::::

::::example{#ex-end-swap view="row" level="medium" title="Read by the other machine" adds="the riddle from the beginning" depth="quick"}
A big-endian machine writes 769 = `0x0301` into two bytes. A little-endian machine reads them. Which number does it see?

:::step{why="In memory: 03, then 01."}
It takes 01 as the high byte.
:::

:::answer
`0x0103` = **259**. Check: $769 - 259 = 510 = 255 \times 2$.
:::

:::machine{#fig-ex-end-swap spec="coa-04-ex-end-swap" depth="quick"}
:::
::::

::::example{#ex-c-test view="row" level="gate" title="What does this C program print?" adds="a test for your own computer" depth="quick"}
`int x = 1; char *p = (char *)&x; printf("%d", *p);` What does it print on each kind of machine, with a 4-byte `int`?

:::step{why="p points to the lowest address of x."}
So `*p` is the first of the four bytes.
:::

:::step{why="x = `00 00 00 01`."}
Little: the first byte is 01. Big: it is 00.
:::

:::answer
**1** on a little-endian machine, **0** on a big-endian one. Three short lines tell you which one you have.
:::
::::

:::pyq{id="cse-2021-2-cs-44" view="row" title="255 more on the little one" tests="fig-endian,trick-255" depth="quick"}
:::
:::practice{id="nx-coa-04-06-q01" view="row" title="Little endian, one byte" depth="quick"}
:::
:::practice{id="nx-coa-04-06-q02" view="row" title="How much more?" depth="quick"}
:::

## The address of an instruction

**Picture it:** books of different thickness on one shelf, and the shelf has a ruler. Where a book begins depends on all the books to its left.

:::machine{#fig-layout spec="coa-04-layout" depth="quick"}
:::

**Rule:** an instruction begins where the one before it ends. For instructions of $w_1, w_2, \dots$ words, and words of $s$ addresses

$$A_k = \text{start} + s \cdot (w_1 + \dots + w_{k-1})$$

- Byte addressable: $s$ is the number of **bytes** in a word.
- Word addressable: $s = 1$.
- While instruction $k$ runs, PC holds $A_{k+1}$. This is the address that an interrupt saves.

::::example{#ex-shelf level="medium" title="A shelf of four" depth="quick"}
Instructions of 2, 1, 2 and 1 words, words of 4 bytes, memory byte addressable, start 1000. Where does the 4th begin?

:::step{why="Words in front of it."}
$2 + 1 + 2 = 5$.
:::

:::step{why="In bytes."}
$5 \times 4 = 20$.
:::

:::answer
**1020.** With word addresses it would be 1005.
:::
::::

**Spot it:** a table with “instruction size (in words)”, “loaded starting from memory location”, “return address saved in the stack”.

:::trick{#trick-sum title="Add words, multiply once" depth="quick"}
Add the words from the top down to the line you need, then multiply **once** by the bytes of a word, then add the start.

- **Works when:** the sizes are given in words.
- **Fails when:** they are given in bytes, as in the 2021 question. Then only add.
- **Example:** 2 + 1 + 1 + 2 + 1 = 7 words of 4 bytes from 1000: PC = 1028 after the last fetch.
:::

:::trick{#trick-touched title="Is this address touched at all?" depth="quick"}
Asked for the content of one place? First find the **last** address that the loop writes. The place may lie just behind it.

- **Works when:** the pointer grows by one step in each round.
- **Fails when:** the pointer is moved before its use. Then the last address is one step further.
- **Example:** 10 rounds from 2000 write 2000 to 2009. Place 2010 keeps its old value.
:::

::::example{#ex-lay-word view="row" level="easy" title="Word addressable" adds="s = 1" depth="quick"}
MOVE (1 word), LOAD (2), ADD (1), STORE (2) from address 500, and every address names a **word**. Where does STORE begin?

:::step{why="Words in front of it."}
$1 + 2 + 1 = 4$.
:::

:::answer
**504.** The size of a word in bytes does not matter here.
:::

:::machine{#fig-ex-lay-word spec="coa-04-ex-lay-word" depth="quick"}
:::
::::

::::example{#ex-lay-int view="row" level="medium" title="An interrupt in the middle" adds="the saved address in a real layout" depth="quick"}
LOAD (2 words), CALL (2), ADD (1), HALT (1), words of 2 bytes, start 200, byte addressable. An interrupt comes while CALL runs. If the processor saves PC now, what does it save?

:::step{why="LOAD and CALL have been fetched."}
4 words = 8 bytes.
:::

:::answer
**208**, where ADD begins.
:::

:::machine{#fig-ex-lay-int spec="coa-04-ex-lay-int" depth="quick"}
:::
::::

::::example{#ex-lay-loop view="row" level="gate" title="The address in a jump" adds="layout and branch offset together" depth="quick"}
Sizes in bytes: `MOV` 4, `L: LOAD` 4, `ADD` 2, `DEC` 2, `BNZ L` 4, from address 3000. L is given as an **absolute** address and as an offset from the next instruction. Which numbers stand in BNZ?

:::step{why="L is the second instruction."}
$3004$.
:::

:::step{why="BNZ begins at $3000 + 4 + 4 + 2 + 2 = 3012$, the next one at 3016."}
$3004 - 3016$.
:::

:::answer
**3004** as an address, **−12** as an offset.
:::
::::

:::pyq{id="cse-2007-cs-72" view="row" title="What stands at 2010?" tests="fig-layout,trick-touched" depth="quick"}
:::
:::pyq{id="cse-2004-cs-63" view="row" title="The return address after HALT" tests="fig-layout,trick-sum" depth="quick"}
:::
:::practice{id="nx-coa-04-06-q03" view="row" title="Where does the last one begin?" depth="quick"}
:::
:::practice{id="nx-coa-04-06-q04" view="row" title="PC during the 3rd instruction" depth="quick"}
:::
:::practice{id="nx-coa-04-06-q05" view="row" title="The place behind the array" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-digits title="Bytes turn, digits do not" depth="quick"}
`0x1234` in little endian is `34 12`, not `43 21`. The smallest thing with an address is a byte.
:::

:::trap{#trap-unit-addr title="Byte or word addressable?" depth="quick"}
1007 and 1028 are both options in the 2004 question. One half-sentence decides, so underline it before you calculate.
:::

:::summary{#summary}
- The address of a number is the lowest address of its bytes.
- **Big endian:** high byte first. **Little endian:** low byte first.
- Two bytes: little − big = $255\,(H - L)$.
- An instruction begins where the one before it ends.
- Byte addressable: words times bytes per word. Word addressable: words only.
- PC and saved addresses point to the **next** instruction.
- $n$ rounds from A write A to A + n − 1.
:::
