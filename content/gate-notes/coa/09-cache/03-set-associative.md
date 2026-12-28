---
id: set-associative
subject: coa
chapter: cache
title: "Sets: a choice of places"
order: 3
prerequisites: [direct-mapped]
pyq_topics: [coa/cache]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every set, tag and miss is computed, and checked by a second program."
  - "Facts checked against Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix B, and the Intel 64 and IA-32 Architectures Optimization Reference Manual (first level data cache: 48 KB, 12 ways)."
updated: "2026-12-28"
---

A program copies one table into another. By bad luck the two tables lie exactly one cache size apart. With direct mapping, every read throws out what the last write brought, and every write throws out what the read brought. **All misses, although almost the whole cache is empty.**

One more place for each block would end this. What does that place cost, and where does it show in the address?

Scope: **GATE 2027**. This is the most asked page of the chapter.

:::why{#why}
- **The problem:** Two blocks that want the same line throw each other out for ever. The lines beside them stay empty.
- **The obvious way:** Let every block stand anywhere. Then only a full cache makes trouble.
- **Where it hurts:** Now all tags must be compared at once. A cache of 512 lines needs 512 comparators, and each hit gets slower.
- **The idea:** Take the middle. The address chooses a small **set** of lines, and inside it the block may stand anywhere. Two to sixteen comparisons are cheap.
:::

:::terms{#terms}
- **Set:** A small group of lines. The address says which set, but not which line in it.
- **Way:** One of the places in a set. With 4 lines in each set the cache is **4-way** set associative.
- **Associativity:** The number of ways.
- **Fully associative:** Only one set. A block may stand in any line.
- **Direct mapped:** One line in each set. It is the 1-way case.
:::

## Two hooks in every row

A guard keeps keys on a board with four rows. The number divided by 4 gives the row, as before. But each row has **two** hooks now.

:::machine{#fig-keys spec="coa-09-keys" depth="quick"}
:::

- Keys 11 and 31 belong to the same row, and both can hang there.
- To find a key, the guard looks at **two** hooks and no more.
- A third key of this row would need a decision: which one goes back? That is the next lesson.

## The clash, and how it ends

Now the same in the cache. Blocks 0 and 4 want the same line. Run it, then give each set two lines and run it again.

:::machine{#fig-clash spec="coa-09-clash" depth="quick"}
:::

The cache has not grown. The same four lines are only **grouped** in another way. Watch what the grouping does to the address:

:::machine{#fig-fold spec="coa-09-fold" depth="quick"}
:::

Each fold makes half as many sets. So the index loses one bit, and the tag gets it:

| 8 lines grouped as | Sets | Index | Places for a block |
|---|---|---|---|
| direct mapped | 8 | 3 bits | 1 |
| 2-way | 4 | 2 bits | 2 |
| 4-way | 2 | 1 bit | 4 |
| fully associative | 1 | 0 bits | 8 |

:::world{#world}
- **A laptop with an Intel processor:** Its first data cache has 48 KB in 12 ways, with lines of 64 bytes. That makes 64 sets.
- **A parking garage:** Your ticket names the floor, and on that floor you take any free space.
- **Page tables:** Main memory itself is used like a fully associative cache of the disk. A page may stand anywhere.
- **When more ways do not help:** From 8 ways on, few clashes are left. More ways then cost time and power, and bring little.
:::

## Set, tag and offset

**Picture it:** a cinema ticket. It says the row, and in the row you sit where you like. To check who sits there, the usher reads the names of one row only.

Give the cache more ways and watch one bit move with each doubling.

:::machine{#fig-sets spec="coa-09-sets" depth="quick"}
:::

**Rule:** first count the **sets**, then cut the address as before.

$$\text{sets} = \frac{\text{size of the cache}}{\text{size of a block} \times \text{ways}} \qquad \text{index} = \log_2(\text{sets})$$

The offset still comes from the block, and the tag is the rest. In a fully associative cache there is one set, so the index has 0 bits.

::::example{#ex-sets level="easy" title="32 KB, 4 ways, blocks of 64 bytes" depth="quick"}
Addresses have 32 bits. Find tag, index and offset.

:::step{why="Lines first, then group them."}
$2^{15}/2^6 = 512$ lines, and $512/4 = 128$ sets.
:::

:::step{why="The index names a set, not a line."}
$128 = 2^7$: 7 bits. The offset has 6 bits.
:::

:::answer
Tag $32 - 7 - 6 =$ **19**, index **7**, offset **6**. Check with direct mapping: tag 17, and 4 ways add 2 bits.
:::
::::

**Spot it:** “TAG, SET and WORD fields”, “K-way set associative … how many bits”, “are mapped to the same cache set”.

:::trick{#trick-one-way title="Think of one way" depth="quick"}
Take one line out of every set. That is **one way**, and it is a small direct mapped cache. Its bytes are counted by index and offset together:

$$\text{tag} = \text{address} - \log_2 \frac{\text{cache}}{\text{ways}}$$

- **Works when:** you need the tag. The block may be unknown.
- **Fails when:** index and offset are asked one by one. Then you need the block.
- **Example:** 32 KB in 4 ways: one way has 8 KB, $32 - 13 = 19$.
:::

:::trick{#trick-same-set title="Same set? Compare the middle" depth="quick"}
Cut the offset off both addresses and compare only the index bits. Tag and offset play no part.

- **Works when:** several addresses are given and you look for collisions.
- **Fails when:** you forget that the index may begin inside a hex digit. Write that digit in binary.
- **Example:** offset 8, index 6: from `0x42C8A4` take `C8`, and of it the last 6 bits, 001000.
:::

::::example{#ex-set-words view="row" level="easy" title="Counted in words" adds="ways and words together" depth="quick"}
Addresses have 18 bits and name words. A 4-way cache holds 2 K words in blocks of 32 words. Find the fields.

:::step{why="Everything is in words already."}
$2048/32 = 64$ lines, $64/4 = 16$ sets.
:::

:::answer
Offset 5, index 4, tag $18 - 9 =$ **9**.
:::

:::machine{#fig-ex-set-words spec="coa-09-ex-set-words" depth="quick"}
:::
::::

::::example{#ex-all view="row" level="medium" title="Any line will do" adds="no index at all" depth="quick"}
Addresses have 24 bits. A fully associative cache holds 2 KB in blocks of 32 bytes. How long is the tag, and how many tags are compared for one access?

:::step{why="There is one set, so nothing has to be chosen."}
Index 0 bits, offset 5 bits.
:::

:::step{why="Each line may hold the block."}
$2048/32 = 64$ lines.
:::

:::answer
Tag **19 bits**, and **64 tags** are compared at once.
:::

:::machine{#fig-ex-all spec="coa-09-ex-all" depth="quick"}
:::
::::

::::example{#ex-set-split view="row" level="gate" title="Two addresses, one set?" adds="the index cuts through hex digits" depth="quick"}
Addresses have 20 bits. A 4-way cache of 16 KB has blocks of 32 bytes. Do `0x4D2A6` and `0x5D2A6` go to the same set? Can both stay?

:::step{why="One way has 4 KB: 12 bits for index and offset."}
The last three hex digits are index and offset. They are `2A6` in both.
:::

:::step{why="The offset has 5 bits, the index 7."}
`2A6` = 0010101 00110: set 21, byte 6.
:::

:::answer
**The same set, 21**, with the tags `4D` and `5D`. Both can stay, because a set has 4 places.
:::

:::machine{#fig-ex-set-split spec="coa-09-ex-set-split" depth="quick"}
:::
::::

:::machine{#fig-cut-set spec="coa-09-cut-set" depth="quick"}
:::

:::pyq{id="cse-1995-a-50" view="row" title="SET and WORD of a 4K word cache" tests="fig-sets,ex-set-words" depth="quick"}
:::
:::pyq{id="cse-2001-b-57-b" view="row" title="Tag of 256 KB in 4 ways" tests="trick-one-way" depth="quick"}
:::
:::pyq{id="cse-2001-b-57-d" view="row" title="Bits for the byte in the block" tests="fig-sets" depth="quick"}
:::
:::pyq{id="cse-2007-cs-10" view="row" title="TAG, LINE and WORD of 128 lines" tests="fig-sets,ex-set-words" depth="quick"}
:::
:::pyq{id="it-2008-it-80" view="row" title="TAG, SET and WORD of 8 KB" tests="fig-sets,trick-one-way" depth="quick"}
:::
:::pyq{id="it-2008-it-81" view="row" title="The tag of 0C795H" tests="ex-set-split" depth="quick"}
:::
:::pyq{id="cse-2012-cs-54" view="row" title="Tag of a write back cache" tests="trick-one-way" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-9" view="row" title="Tag with blocks of 8 words" tests="trick-one-way" depth="quick"}
:::
:::pyq{id="cse-2019-cs-1" view="row" title="Fully associative: tag and index" tests="ex-all" depth="quick"}
:::
:::pyq{id="cse-2020-cs-30" view="row" title="Four addresses, which share a set?" tests="trick-same-set,ex-set-split" depth="quick"}
:::
:::practice{id="nx-coa-09-03-q01" view="row" title="Index of an 8-way cache" depth="quick"}
:::
:::practice{id="nx-coa-09-03-q02" view="row" title="Which addresses share a set?" depth="quick"}
:::

## Work backwards from a field

Often the tag is given and something else is missing: the ways, the size, or the change from one design to another.

**Picture it:** a block of flats. You know there are 64 flats and 8 on each floor, so there are 8 floors. Any two of the three numbers give the third.

:::machine{#fig-back spec="coa-09-back" depth="quick"}
:::

**Rule:** everything follows from **one way**.

$$\text{one way} = \frac{\text{cache}}{\text{ways}} = 2^{\,\text{address} - \text{tag}}$$

And if only the ways change, with the same cache: **K ways make the tag $\log_2 K$ bits longer** than direct mapping.

::::example{#ex-back level="easy" title="How many ways?" depth="quick"}
Addresses have 32 bits, the cache has 8 KB, and the tag has 21 bits. What is the associativity?

:::step{why="What the tag does not say, index and offset say."}
$32 - 21 = 11$ bits, so one way has $2^{11} = 2$ KB.
:::

:::step{why="The cache is made of such ways."}
$8 / 2 = 4$.
:::

:::answer
**4 ways.** The size of a block was not needed.
:::
::::

:::machine{#fig-ex-ways spec="coa-09-ex-ways" depth="quick"}
:::

**Spot it:** “the width of the tag field is … the associativity is …”, “if it is now designed as a 16-way cache”, letters such as $P$, $N$, $M$ instead of numbers.

:::trick{#trick-log-ways title="Add the logarithm of the ways" depth="quick"}
Start from direct mapping: tag = address − cache, in powers of two. Then add $\log_2(\text{ways})$.

- **Works when:** the capacity stays the same. Block, words and letters all cancel.
- **Fails when:** the cache grows by adding ways. Then the sets stay, and so does the tag.
- **Example:** 10 bits direct mapped become $10 + 3 = 13$ bits with 8 ways.
:::

::::example{#ex-more-ways view="row" level="easy" title="From one way to eight" adds="compare two designs of one cache" depth="quick"}
Addresses have 28 bits, and the cache has 128 KB. How long is the tag with direct mapping, and with 8 ways?

:::step{why="Direct mapped: one way is the whole cache."}
$28 - 17 = 11$ bits.
:::

:::step{why="Eight ways: one way is an eighth."}
$28 - 14 = 14$ bits.
:::

:::answer
**11 and 14 bits.** The difference is $\log_2 8 = 3$.
:::

:::machine{#fig-ex-more-ways spec="coa-09-ex-more-ways" depth="quick"}
:::
::::

::::example{#ex-size view="row" level="medium" title="How large is the cache?" adds="the size from tag and ways" depth="quick"}
Addresses have 30 bits. An 8-way cache keeps tags of 17 bits. How large is it?

:::step{why="Index and offset take the other bits."}
$30 - 17 = 13$ bits: one way has 8 KB.
:::

:::answer
$8 \times 8 =$ **64 KB**.
:::

:::machine{#fig-ex-size spec="coa-09-ex-size" depth="quick"}
:::
::::

::::example{#ex-add-ways view="row" level="gate" title="More ways that make it larger" adds="sets stay, so the tag stays" depth="quick"}
A direct mapped cache of 16 KB has a tag of 18 bits. A second way with the same number of sets is added. How long is the tag now?

:::step{why="Read what stays the same: the sets, not the capacity."}
The cache has 32 KB now, but one way still has 16 KB.
:::

:::answer
Still **18 bits**. Only if the 16 KB were split into two ways would it be 19.
:::
::::

:::pyq{id="cse-2016-2-cs-32" view="row" title="Tag of 512 KB in 8 ways" tests="trick-one-way,fig-back" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-54" view="row" title="From direct mapped to 16 ways" tests="trick-log-ways,ex-more-ways" depth="quick"}
:::
:::pyq{id="cse-2018-cs-34" view="row" title="The tag in letters" tests="trick-log-ways" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-19" view="row" title="Associativity from the tag" tests="ex-back" depth="quick"}
:::
:::pyq{id="cse-2025-1-cs-26" view="row" title="All the tags together" tests="trick-one-way" depth="quick"}
:::
:::pyq{id="cse-2026-1-cs-28" view="row" title="M bits and N bits" tests="trick-log-ways" depth="quick"}
:::
:::practice{id="nx-coa-09-03-q03" view="row" title="Associativity from 20 tag bits" depth="quick"}
:::
:::practice{id="nx-coa-09-03-q04" view="row" title="Twice the ways" depth="quick"}
:::

## Which set, which lines?

**Picture it:** rows of two seats, numbered through the whole hall: row 0 has the seats 0 and 1, row 1 has 2 and 3. If you know your row, you know both seat numbers.

:::machine{#fig-which spec="coa-09-which" depth="quick"}
:::

**Rule:** set = block mod **sets**. If the lines are numbered set after set, set $s$ of a $k$-way cache has the lines $s \cdot k$ to $s \cdot k + k - 1$.

::::example{#ex-which level="easy" title="Where may block 27 stand?" depth="quick"}
A cache has 16 lines, 2 in each set, numbered set after set. Which lines may hold block 27?

:::step{why="Divide by the number of sets, not of lines."}
$16/2 = 8$ sets, and $27 \bmod 8 = 3$.
:::

:::step{why="Three sets with 2 lines each come before it."}
$3 \times 2 = 6$.
:::

:::answer
**Lines 6 and 7.**
:::
::::

:::machine{#fig-ex-lines spec="coa-09-ex-lines" depth="quick"}
:::

**Spot it:** “block $k$ of the main memory maps to the set …”, “any one of the cache lines from …”.

:::trick{#trick-small-numbers title="Put in small numbers" depth="quick"}
Options with letters? Choose a tiny cache, for example 4 sets of 2 lines, and one block, say 6. Work it out, and cross out options that say something else.

- **Works when:** the options are formulas.
- **Fails when:** your numbers are special, such as block 0 or as many sets as ways. Then several options agree.
- **Example:** 6 mod 4 = 2, so the lines 4 and 5.
:::

::::example{#ex-count-rivals view="row" level="easy" title="How many blocks share a set?" adds="all rivals of one block" depth="quick"}
Memory has 4096 blocks, and a 4-way cache has 128 lines. How many blocks of memory compete for one set?

:::step{why="Every set gets the same share."}
$128/4 = 32$ sets, and $4096/32 = 128$ blocks.
:::

:::answer
**128 blocks** for 4 places.
:::
::::

::::example{#ex-three view="row" level="medium" title="Three rivals, two places" adds="the order of the reads decides" depth="quick"}
A 2-way cache has 4 sets. The one unused for longest leaves. How many misses give 1, 5, 9, 1, 5, 9? And 1, 5, 1, 5, 9, 9?

:::step{why="All three are 1 mod 4."}
They share set 1, which has two places.
:::

:::step{why="In the first list, the one that comes next has always just left."}
6 misses. In the second list only 1, 5 and 9 are new: 3 misses.
:::

:::answer
**6 and 3.**
:::

:::machine{#fig-ex-three spec="coa-09-ex-three" depth="quick"}
:::
::::

::::example{#ex-unchanged view="row" level="gate" title="What does doubling the ways not touch?" adds="every part of the cache in one question" depth="quick"}
The ways are doubled, capacity and block stay. Which stays the same: comparators, tag, index, or offset?

:::step{why="Half as many sets."}
The index gets shorter, the tag longer. Wider tags need wider comparators, and twice as many.
:::

:::step{why="The block is as large as before."}
The offset stays. So does everything between cache and memory.
:::

:::answer
Only the **offset** stays.
:::

:::machine{#fig-ex-unchanged spec="coa-09-ex-unchanged" depth="quick"}
:::
::::

:::pyq{id="cse-1999-a-22" view="row" title="The set of block k" tests="trick-small-numbers,fig-which" depth="quick"}
:::
:::pyq{id="cse-2013-cs-20" view="row" title="From which line to which line?" tests="ex-which,trick-small-numbers" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-44" view="row" title="Guaranteed not affected" tests="ex-unchanged" depth="quick"}
:::
:::practice{id="nx-coa-09-03-q05" view="row" title="The lines of block 100" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-sets title="Mod sets, not mod lines" depth="quick"}
With more than one way, divide by the number of **sets**. “128 lines, 4-way” has 32 sets, so the index has 5 bits and not 7.
:::

:::trap{#trap-way-bits title="The way is not in the address" depth="quick"}
No bit of the address says which line of the set it is. That is found only by comparing the tags.
:::

:::summary{#summary}
- A set is a small group of lines. The address gives the set, the tag finds the line.
- Sets = lines ÷ ways. Index = $\log_2$(sets). Set = block mod sets.
- One way = cache ÷ ways, and tag = address − $\log_2$(one way).
- Each doubling of the ways moves one bit from the index to the tag.
- 1 way is direct mapped. One single set is fully associative, with no index.
- $k$ ways need $k$ comparators.
:::
