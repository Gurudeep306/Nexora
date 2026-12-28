---
id: direct-mapped
subject: coa
chapter: cache
title: "Direct mapping: one place for each block"
order: 2
prerequisites: [why-a-cache]
pyq_topics: [coa/cache]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every field and every line number is computed from the sizes, and checked by a second program."
  - "Facts checked against Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix B, and Patterson and Hennessy, Computer Organization and Design, chapter 5."
updated: "2026-12-28"
---

A cache of 32 KB has 512 lines of 64 bytes. The processor asks for one address, and the answer must be there in about a nanosecond. **Is this block in one of the 512 lines?**

Looking through all of them would take longer than going to memory. The cache has to know the right line without any search. This lesson shows how the address itself tells it.

Scope: **GATE 2027**. Some of these marks come up nearly every year.

:::why{#why}
- **The problem:** A block was put somewhere in the cache. Now we have to find it again, at once.
- **The obvious way:** Put a block into any free line, and look through all lines when it is needed.
- **Where it hurts:** 512 lines would need 512 comparisons for every single read. One after the other is too slow, and all at once needs 512 comparators.
- **The idea:** Give every block **one fixed line**, worked out from its number. Then there is only one line to look at.
:::

:::terms{#terms}
- **Direct mapped:** Each block of memory has exactly one line where it may stand.
- **Offset:** The bits of the address that say which byte inside the block is meant.
- **Index:** The bits that say which line. Older books call it the line field.
- **Tag:** The remaining bits. The line keeps them as the name of its block.
- **Valid bit:** Says whether the line holds a block at all.
- **a mod b:** The remainder when $a$ is divided by $b$. For example $13 \bmod 4 = 1$.
:::

## A cloakroom with eight hooks

Tickets have running numbers, and there are only eight hooks. The rule is on the wall: **divide your number by 8, the remainder is your hook**.

:::machine{#fig-tickets spec="coa-09-tickets" depth="quick"}
:::

- Nobody has to search. The number itself leads to the hook.
- Tickets 5, 13, 21 and 29 all want hook 5. Only one coat fits.
- So a label on the coat must say **whose** it is. Otherwise ticket 13 walks away with the coat of 21.

## The same with bits

The hook is a **line**, the ticket is the number of a **block**, and the label is the **tag**. For a machine this is even easier than for us. Dividing by 8 means cutting off 3 bits, so nobody has to calculate.

:::machine{#fig-split spec="coa-09-split" depth="quick"}
:::

The address falls into three pieces, from right to left:

1. **Offset:** which byte of the block.
2. **Index:** which line to look at.
3. **Tag:** compare it with the tag in that line. Equal and valid means a hit.

The two others work without storing them. The offset is only needed at the end, and the index is known because we are **standing** at that line. Only the tag has to be written down.

:::intuition{#picture title="Why the index is in the middle" depth="quick"}
If the top bits chose the line, neighbouring blocks would share one line and throw each other out. The middle bits change from one block to the next. So a long array spreads over all lines.
:::

:::world{#world}
- **Real chips:** The Alpha 21064 of 1992 had two direct mapped caches of 8 KB. One line to check made a hit very quick.
- **Compilers and databases:** A hash table without lists does the same: number mod size gives the place, and the stored key says who is there.
- **Post boxes:** The last digits lead to the box, the name on the letter is checked at the end.
- **When it is not used:** First caches of today have 8 or more places for a block, because blocks that share a line throw each other out. The next lesson shows this.
:::

## Split the address

**Picture it:** a phone number like 011 2345 678. The front names the city, the middle the exchange, the end the telephone. Nobody writes the commas, but everyone knows where to cut.

Change a size and watch which of the three fields answers.

:::machine{#fig-fields spec="coa-09-fields" depth="quick"}
:::

**Rule:** cut from the right.

$$\text{offset} = \log_2(\text{block}) \qquad \text{index} = \log_2(\text{lines}) \qquad \text{tag} = \text{address} - \text{index} - \text{offset}$$

with $\text{lines} = \text{size of the cache} / \text{size of a block}$. All sizes are in units of one address: bytes, or words if every address names a word.

::::example{#ex-fields level="easy" title="16 KB with blocks of 64 bytes" depth="quick"}
Addresses have 32 bits and name bytes. The cache is direct mapped. How long are tag, index and offset?

:::step{why="The offset must be able to name each byte of a block."}
$64 = 2^6$, so 6 bits.
:::

:::step{why="The index must be able to name each line."}
$2^{14}/2^6 = 2^8$ lines, so 8 bits.
:::

:::step{why="What is left must be stored as the name of the block."}
$32 - 8 - 6 = 18$ bits.
:::

:::answer
**18, 8 and 6 bits.** Check: they add up to 32.
:::
::::

**Spot it:** “number of bits needed for cache indexing”, “the size of the tag field”, “what are the tag and the line address of …”.

:::trick{#trick-tag title="Memory divided by cache" depth="quick"}
In a direct mapped cache, index and offset together count the bytes of the **whole cache**. So

$$\text{tag} = \log_2 \frac{\text{memory}}{\text{cache}}$$

- **Works when:** direct mapped. The size of a block is not even needed.
- **Fails when:** a set has several lines. Then add $\log_2(\text{ways})$, as in the next lesson.
- **Example:** 32 bits and 16 KB: $32 - 14 = 18$.
:::

:::trick{#trick-hex title="Cut the hex digits" depth="quick"}
One hex digit is 4 bits. If the fields are 4, 8 or 12 bits long, cut between the digits and calculate nothing.

- **Works when:** every cut lies between two digits.
- **Fails when:** a field has 5 or 6 bits. Then write the digits in binary and cut there.
- **Example:** 16 bits, offset 4, index 8: `3A7C` is tag 3, line A7, offset C.
:::

::::example{#ex-words view="row" level="easy" title="Every address names a word" adds="sizes in words, addresses in words" depth="quick"}
Addresses have 24 bits, and each names a word of 4 bytes. A direct mapped cache holds 8 K words in blocks of 16 words. Find the three fields.

:::step{why="Count in words, because an address names a word."}
$16 = 2^4$ words: offset 4 bits.
:::

:::step{why="Lines are words of the cache divided by words of a block."}
$2^{13}/2^4 = 2^9$ lines: index 9 bits.
:::

:::answer
Tag $24 - 9 - 4 =$ **11**, index 9, offset 4. The 4 bytes of a word play no part at all.
:::

:::machine{#fig-ex-words spec="coa-09-ex-words" depth="quick"}
:::
::::

::::example{#ex-hex view="row" level="medium" title="Where does 0x3A7C go?" adds="read the fields straight from the digits" depth="quick"}
Addresses have 16 bits. The cache has 4 KB, direct mapped, in blocks of 16 bytes. Which line and which tag has `0x3A7C`?

:::step{why="Find the lengths first."}
Offset 4 bits, $2^{12}/2^4 = 2^8$ lines: index 8 bits, tag 4 bits.
:::

:::step{why="4, 8 and 4 bits are 1, 2 and 1 digits."}
`3 | A7 | C`
:::

:::answer
**Tag 3, line A7** (167 in decimal), byte C of the block.
:::

:::machine{#fig-ex-hex spec="coa-09-ex-hex" depth="quick"}
:::
::::

::::example{#ex-next view="row" level="gate" title="Two bytes side by side" adds="neighbours can stand in two lines" depth="quick"}
Addresses have 12 bits. The cache has 512 bytes in blocks of 32. Do the bytes at `0x5DF` and `0x5E0` stand in the same line?

:::step{why="Offset 5 bits, 16 lines: index 4 bits, tag 3 bits."}
`5DF` = 010 1110 11111, `5E0` = 010 1111 00000.
:::

:::step{why="The first offset is all ones, so the next byte begins a new block."}
Lines 14 and 15.
:::

:::answer
**No.** The tag is 2 for both, but they are in lines 14 and 15.
:::

:::machine{#fig-ex-next spec="coa-09-ex-next" depth="quick"}
:::
::::

:::pyq{id="cse-2005-cs-67" view="row" title="Index and tag of 32 KB" tests="fig-fields,ex-fields" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-14" view="row" title="Tag and line of E201F" tests="trick-hex,ex-hex" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-53" view="row" title="Tag with 512 lines" tests="fig-fields" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-22" view="row" title="Tag of a 32 KB cache" tests="trick-tag" depth="quick"}
:::
:::pyq{id="cse-2025-2-cs-29" view="row" title="From the bits to the two sizes" tests="fig-fields,trick-tag" depth="quick"}
:::
:::practice{id="nx-coa-09-02-q01" view="row" title="Tag of a 256 KB cache" depth="quick"}
:::
:::practice{id="nx-coa-09-02-q02" view="row" title="Line of an address" depth="quick"}
:::
:::practice{id="nx-coa-09-02-q03" view="row" title="What the block size changes" depth="quick"}
:::

## Which line, which size?

Some questions leave out the bits and give the number of a block. Others give the line and ask for the size of the cache. Both use the same picture.

**Picture it:** a tape with the numbers of all blocks is wound round and round a drum with 8 lines. What lies over line 6 after each turn? 6, 14, 22, 30.

:::machine{#fig-wrap spec="coa-09-wrap" depth="quick"}
:::

**Rule:**

$$\text{line} = \text{block} \bmod \text{lines} \qquad \text{tag} = \left\lfloor \frac{\text{block}}{\text{lines}} \right\rfloor$$

- Two blocks share a line exactly when their numbers differ by a multiple of the number of lines.
- Two addresses share a line and are not the same block: they throw each other out.

::::example{#ex-rivals level="easy" title="Who shares a line with block 22?" depth="quick"}
The cache has 8 lines. Which of the blocks 6, 14, 20, 30 want the same line as block 22?

:::step{why="Only the remainder counts."}
$22 \bmod 8 = 6$.
:::

:::step{why="Do the same with the others."}
6, 6, 4, 6.
:::

:::answer
**6, 14 and 30.** Check: they differ from 22 by 16, 8 and 8, all multiples of 8.
:::
::::

**Spot it:** “is mapped to cache block number …”, “the maximum possible size of the cache”, or two addresses and the question whether they collide.

:::trick{#trick-zeros title="Zeros above the line number" depth="quick"}
Write the address in binary and find the line number in it. An index may begin with zeros. So the largest cache takes in **all zeros** that stand directly above it.

- **Works when:** one address and its line are given, and the size is asked.
- **Fails when:** the line number fits in several places. Then compare all of them.
- **Example:** `…1 0 11010 000000`, line 26 with 6 offset bits: one zero more, so the index has 6 bits.
:::

::::example{#ex-place view="row" level="easy" title="Block 13 in four lines" adds="quotient and remainder in one step" depth="quick"}
A direct mapped cache has 4 lines. Where does block 13 go, and which tag does it get?

:::step{why="Divide once and use both results."}
$13 = 3 \times 4 + 1$.
:::

:::answer
**Line 1, tag 3.** In binary: 13 = 11 01. The last two bits are the line, the rest is the tag.
:::

:::machine{#fig-ex-place spec="coa-09-ex-place" depth="quick"}
:::
::::

::::example{#ex-memory view="row" level="medium" title="How large is the memory?" adds="the rule read from right to left" depth="quick"}
A direct mapped cache holds 64 KB, and the tag has 6 bits. How large can main memory be?

:::step{why="Index and offset together name each byte of the cache."}
$2^{16}$ bytes: 16 bits.
:::

:::step{why="Add the tag to get the whole address."}
$16 + 6 = 22$ bits.
:::

:::answer
$2^{22}$ bytes = **4 MB**. Without a trick: 64 different tags, so memory is 64 times the cache.
:::

:::machine{#fig-ex-memory spec="coa-09-ex-memory" depth="quick"}
:::
::::

::::example{#ex-largest view="row" level="gate" title="The largest cache that fits" adds="leading zeros may belong to the index" depth="quick"}
Addresses have 18 bits, and a block has 64 bytes. The byte at `0x1D680` goes to line 26 of a direct mapped cache. How large can this cache be at most?

:::step{why="Cut off 6 bits for the offset."}
01 1101 0110 10 | 00 0000
:::

:::step{why="26 is 11010. Look for it at the end, and count the zeros above."}
011101 **0** 11010: one zero, then a 1.
:::

:::step{why="The index can have 5 or 6 bits. A 7th would change the line."}
$2^6 \times 2^6 = 2^{12}$ bytes.
:::

:::answer
**4 KB** at most. With 5 index bits it would be 2 KB.
:::

:::machine{#fig-ex-largest spec="coa-09-ex-largest" depth="quick"}
:::
::::

Now cut an address without help.

:::machine{#fig-cut spec="coa-09-cut" depth="quick"}
:::

:::pyq{id="cse-2026-2-cs-46" view="row" title="The largest cache for line 176" tests="trick-zeros,ex-largest" depth="quick"}
:::
:::practice{id="nx-coa-09-02-q04" view="row" title="Which blocks collide?" depth="quick"}
:::
:::practice{id="nx-coa-09-02-q05" view="row" title="The largest cache for line 44" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-line-block title="Lines, not blocks of memory" depth="quick"}
The index comes from the number of lines **in the cache**. The number of blocks in memory only decides how long index and tag are together.
:::

:::trap{#trap-field title="“12 bits are used to index into …”" depth="quick"}
Read twice which field is given. If a block is one byte, there is no offset, and tag and index are the whole address.
:::

:::summary{#summary}
- Direct mapped: every block has one line, so only one tag is compared.
- Cut from the right: offset (block), index (lines), tag (the rest).
- Tag = $\log_2$(memory ÷ cache). The size of a block does not change it.
- line = block mod lines, and the quotient is the tag.
- Blocks that differ by a multiple of the number of lines throw each other out.
- Only the tag is stored. The place in the cache says the index.
:::
