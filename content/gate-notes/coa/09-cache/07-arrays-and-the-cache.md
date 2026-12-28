---
id: arrays-and-the-cache
subject: coa
chapter: cache
title: How a program meets the cache
order: 7
prerequisites: [replacement]
pyq_topics: [coa/cache]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every loop is run address by address on a cache simulator, and checked by a second program."
  - "Facts checked against U. Drepper, What Every Programmer Should Know About Memory (2007), and Patterson and Hennessy, Computer Organization and Design, chapter 5."
updated: "2026-12-28"
---

Two programs add up the same matrix of numbers. They do the same additions and get the same sum. The only difference: one has `a[i][j]` in the loop, the other `a[j][i]`. For a large matrix, the second can take **several times as long**.

No instruction is slower. It is the way through memory. Whoever sees this way can write fast programs, and solves these GATE questions with one division.

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** A loop makes millions of accesses, and we want to know how many of them miss.
- **The obvious way:** Write down all addresses and go through them one by one.
- **Where it hurts:** A matrix of 512 by 512 has 262144 elements. Nobody does this on paper.
- **The idea:** Do not look at elements, look at **blocks**. How often does the loop enter a new block, and is an old one still there when it comes back?
:::

:::terms{#terms}
- **Row-major order:** The rows of a matrix stand one behind the other in memory. C does this.
- **Elements in a block:** Size of a block divided by the size of an element.
- **Stride:** How far the loop jumps from one access to the next.
- **Pass:** One walk over the whole array.
- **Aligned:** The array begins exactly where a block begins.
:::

## Stamps on sheets

An album has four sheets, with one row of four stamps on each. You can only have one sheet in your hand. You want to look at all 16 stamps.

:::machine{#fig-sheets spec="coa-09-sheets" depth="quick"}
:::

- Row by row: you take a sheet, look at four stamps, and take the next. **4 times.**
- Column by column: one stamp on each sheet, then all over again. **16 times.**

## The same walk in memory

A sheet is a **block**. Turn the walk round and watch the red fields. Then give the cache more lines, until the order does not matter any more.

:::machine{#fig-walk spec="coa-09-walk" depth="quick"}
:::

- Along a row, one miss brings the next elements too.
- Down a column, each step lands in another block. The neighbours that came along are of use only **if they are still there** when the next column begins.
- So for columns, one question decides everything: **is there room for one block of every row?**

:::world{#world}
- **Your own code:** Swapping two `for` lines is often the cheapest way to make a program faster. Good compilers sometimes do it for you.
- **Libraries for matrices:** They cut large matrices into small tiles that fit into the cache, and finish one tile before the next.
- **Games:** They keep all positions in one array and all names in another. A loop over positions then loads no names.
- **When it does not work:** A linked list jumps from node to node. Its nodes may lie anywhere, so each step can be a miss.
:::

## One pass over an array

**Picture it:** you read a book of 96 pages, 4 pages to a sheet. How often do you touch a new sheet? 24 times, forwards or backwards.

:::machine{#fig-pass spec="coa-09-pass" depth="quick"}
:::

**Rule:** the first pass misses once for each block that the array touches.

$$\text{misses} = \frac{\text{size of the array}}{\text{size of a block}}$$

$$\text{miss rate} = \frac{1}{\text{elements in a block}}$$

- The **direction** does not matter.
- For a **second** pass: if the array fits into the cache, nothing misses.
- An array of $n$ blocks in a direct mapped cache of $L$ lines, $L < n < 2L$: the last $n - L$ blocks go round and take the places of the first ones. These $n - L$ lines miss **twice** in every further pass.

::::example{#ex-pass level="easy" title="2000 numbers of 4 bytes" depth="quick"}
`int a[2000]` is read from start to end. An `int` has 4 bytes, a block 32 bytes, and the array is aligned. How many misses, and what is the hit rate?

:::step{why="Elements in a block."}
$32/4 = 8$.
:::

:::step{why="One miss opens each block."}
$2000/8 = 250$.
:::

:::answer
**250 misses**, hit rate $7/8 =$ **87.5%**. The size of the cache was not needed.
:::
::::

**Spot it:** a loop over one array, “the array is accessed twice”, “in reverse order”, or “hit ratio for this initialization loop”.

:::trick{#trick-hit-rate title="One in how many?" depth="quick"}
For one pass row by row, the miss rate is 1 ÷ elements in a block. Forget the size of array and cache.

- **Works when:** the loop goes through neighbours, one after the other, and the data is new.
- **Fails when:** it jumps, or the data was there before.
- **Example:** 8 bytes for an element, 16 for a block: every second access hits, **50%**.
:::

::::example{#ex-back view="row" level="easy" title="Backwards" adds="the direction changes nothing" depth="quick"}
16 words are read from the last to the first. A block has 4 words. How many misses?

:::step{why="Word 15 brings block 3 with the words 12 to 15."}
14, 13 and 12 hit.
:::

:::answer
**4 misses**, the same as forwards.
:::

:::machine{#fig-ex-back spec="coa-09-ex-back" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="medium" title="Twice, and it fits" adds="the second pass is free" depth="quick"}
16 words are read twice. A block has 4 words, the cache 4 lines. What is the hit rate?

:::step{why="The first pass opens 4 blocks."}
4 misses.
:::

:::step{why="All 4 blocks are still there."}
The second pass has no miss.
:::

:::answer
$28/32 =$ **87.5%**. For very many passes it comes close to 100%.
:::

:::machine{#fig-ex-twice spec="coa-09-ex-twice" depth="quick"}
:::
::::

::::example{#ex-overlap view="row" level="gate" title="A little too large" adds="only the lines used twice miss again" depth="quick"}
An array of 40 blocks begins at line 4 of a direct mapped cache with 32 lines. It is read twice. How many misses?

:::step{why="The first pass opens each block."}
40 misses.
:::

:::step{why="32 lines are filled, then 8 blocks go round."}
Lines 4 to 11 get a second block.
:::

:::step{why="In the second pass, both blocks of these lines come back."}
$2 \times 8 = 16$ misses.
:::

:::answer
**56 misses.** With LRU and any place for a block it would be 80.
:::

:::machine{#fig-ex-too-big spec="coa-09-ex-too-big" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-58-a" view="row" title="Who conflicts with A[0]?" tests="ex-pass" depth="quick"}
:::
:::pyq{id="cse-2002-b-58-b" view="row" title="In reverse order" tests="ex-back" depth="quick"}
:::
:::pyq{id="cse-2008-cs-73" view="row" title="Hit ratio of an initialization" tests="trick-hit-rate" depth="quick"}
:::
:::pyq{id="cse-2007-cs-80" view="row" title="50 × 50 bytes, read twice" tests="ex-overlap" depth="quick"}
:::
:::pyq{id="cse-2007-cs-81" view="row" title="Which lines are replaced?" tests="ex-overlap" depth="quick"}
:::
:::practice{id="nx-coa-09-07-q01" view="row" title="An array that is not aligned" depth="quick"}
:::
:::practice{id="nx-coa-09-07-q02" view="row" title="Twice over 36 blocks" depth="quick"}
:::

## By rows, by columns

**Picture it:** 300 letters for 300 streets, sorted by house number. The postman walks to every street for number 1, then to every street for number 2.

:::machine{#fig-matrix spec="coa-09-matrix" depth="quick"}
:::

**Rule:**

- **By rows:** misses = elements ÷ elements in a block.
- **By columns:** one column needs one block of **each row**. If they all stay until the next column, the misses are as few as by rows. If they do not, **every access misses**.

$$\frac{M_{\text{rows}}}{M_{\text{columns}}} = \frac{1}{\text{elements in a block}}$$

This ratio needs a column that does **not** fit.

Rows may also throw each other out before the cache is full. Look at how many lines the step from one row to the next covers.

::::example{#ex-matrix level="medium" title="256 by 256 numbers" depth="quick"}
`float a[256][256]`, 4 bytes each. The cache has 16 KB, direct mapped, blocks of 64 bytes. Count the misses by rows and by columns.

:::step{why="By rows: 16 elements in a block."}
$65536/16 = 4096$.
:::

:::step{why="By columns: a row has 1024 bytes, that is 16 lines further on."}
$256/16 = 16$ rows, then the lines begin again.
:::

:::step{why="Row 16 throws out row 0, long before the next column."}
Every access misses: 65536.
:::

:::answer
**4096 and 65536**, a ratio of 1 to 16.
:::
::::

**Spot it:** two loops, one with `A[i][j]` and one with `A[j][i]`, and $M_1$, $M_2$ or their ratio.

:::trick{#trick-column-fits title="Does one column fit?" depth="quick"}
Cache size ÷ bytes in a row = rows that find a place. Fewer than the matrix has? Then by columns everything misses.

- **Works when:** direct mapped, and a row is at least one block long.
- **Fails when:** the matrix has few rows. Then columns cost no more than rows.
- **Example:** 16 KB ÷ 1 KB = 16 rows, but there are 256: all miss.
:::

::::example{#ex-cols view="row" level="easy" title="Two lines for four rows" adds="count every step" depth="quick"}
A matrix has 4 rows with 8 elements, a block 4 elements, the direct mapped cache 2 lines. How many misses by columns?

:::step{why="One row is 2 blocks, so every row begins at line 0."}
Each step down throws out the block above.
:::

:::answer
**32 misses in 32 steps.** By rows it would be 8.
:::

:::machine{#fig-ex-cols spec="coa-09-ex-cols" depth="quick"}
:::
::::

::::example{#ex-cols-fit view="row" level="medium" title="The same with eight lines" adds="with enough room the order does not matter" depth="quick"}
The same matrix, now with 8 lines. How many misses by columns?

:::step{why="The matrix has 8 blocks, and each has a line of its own."}
Column 0 opens 4 blocks. Columns 1 to 3 only hit.
:::

:::answer
**8 misses**, as by rows.
:::

:::machine{#fig-ex-cols-fit spec="coa-09-ex-cols-fit" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="gate" title="Swap loops, or a larger cache?" adds="what a programmer can save" depth="quick"}
`double b[512][512]`, 8 bytes each, blocks of 64 bytes, a direct mapped cache of 32 KB. The loop runs by columns. How large must the cache be to miss as little as by rows?

:::step{why="By rows: 8 elements in a block."}
$262144/8 = 32768$ misses.
:::

:::step{why="By columns, all 512 rows of 4 KB need lines of their own."}
$512 \times 4\text{ KB} = 2$ MB.
:::

:::answer
**2 MB**, 64 times as much. Swapping the two loops does the same for nothing.
:::
::::

:::pyq{id="cse-2006-cs-80" view="row" title="M1: along the rows" tests="fig-matrix,ex-matrix" depth="quick"}
:::
:::pyq{id="cse-2006-cs-81" view="row" title="The ratio M1 / M2" tests="trick-column-fits,ex-matrix" depth="quick"}
:::
:::practice{id="nx-coa-09-07-q03" view="row" title="Ratio of two walks" depth="quick"}
:::

## Who throws out whom?

**Picture it:** four people share an office with 64 desks. Two of them are always given the same desk. The others never meet anyone.

:::machine{#fig-vars spec="coa-09-vars" depth="quick"}
:::

**Rule:** write for every variable its **block** and its **line**.

- Same block: friends. One brings the other.
- Same line, other block: rivals. In a direct mapped cache each throws out the other.
- Two addresses have the same line if they differ by a multiple of **one way**, give or take the offset.

Then run **two** rounds. From the second on, all rounds are alike.

::::example{#ex-vars level="medium" title="P, Q, R and S in turn" depth="quick"}
Direct mapped, 1 KB, blocks of 16 bytes. P = `1A40`, Q = `3A44`, R = `1A48` and S = `2B80` are read in turn, 10 times. Which of them always hit after the first round?

:::step{why="Cut off 4 bits, then take 6 for the line."}
P, Q and R: line 36. S: line 56. P and R even share a block.
:::

:::step{why="Order P, Q, R: Q throws out the block of P and R."}
R brings it back, and P of the next round finds it.
:::

:::answer
**P and S.** Q and R miss every time: $4 + 9 \times 2 = 22$ misses in 40 reads.
:::
::::

**Spot it:** a few hex addresses, “accessed in that order 10 times”, and statements about who is evicted.

:::trick{#trick-low-digits title="Compare the low digits" depth="quick"}
Look at the bits of one way only: `log2(cache ÷ ways)` bits from the right, without the offset. Equal: same line. Then compare the rest: equal means same block.

- **Works when:** direct mapped, or as a first step for sets.
- **Fails when:** a set has room for all its rivals. Then they stay side by side.
- **Example:** 4 KB, blocks of 16: `…B32` and `…B36` share line B3.
:::

::::example{#ex-friends view="row" level="easy" title="Two in one block" adds="one miss serves two variables" depth="quick"}
Direct mapped, 1 KB, blocks of 16 bytes. X = `2F08` and Y = `2F0C` are read in turn, 5 times. How many misses?

:::step{why="Without the last digit, both are 2F0."}
Same block.
:::

:::answer
**1 miss** in 10 reads.
:::

:::machine{#fig-ex-friends spec="coa-09-ex-friends" depth="quick"}
:::
::::

::::example{#ex-rivals view="row" level="medium" title="Same line, other tag" adds="two variables and not one hit" depth="quick"}
Now X = `2F08` and Y = `6F08`. How many misses in 10 reads?

:::step{why="The difference is 4000 in hex, a multiple of 1 KB."}
Same line, other block.
:::

:::answer
**10 misses.** Each read finds the block of the other.
:::

:::machine{#fig-ex-rivals spec="coa-09-ex-rivals" depth="quick"}
:::
::::

::::example{#ex-two-way view="row" level="gate" title="Rivals with two lines" adds="a second way helps two, not three" depth="quick"}
A 2-way cache of 2 KB, blocks of 16 bytes, LRU. X = `2F08`, Y = `6F08`, Z = `AF08` are read in turn, 3 times. How many misses? And without Z?

:::step{why="One way has 1 KB, so all three share a set."}
Three blocks take turns in two places: each one has just left.
:::

:::answer
**9 of 9** with Z, and only **2 of 6** without it.
:::

:::machine{#fig-ex-two-way spec="coa-09-ex-two-way" depth="quick"}
:::
::::

:::pyq{id="cse-2008-cs-72" view="row" title="Same index as ARR[0][0]" tests="fig-vars,ex-rivals" depth="quick"}
:::
:::pyq{id="cse-2022-cs-44" view="row" title="P, Q, R, S, ten times" tests="ex-vars,trick-low-digits" depth="quick"}
:::
:::pyq{id="cse-2026-2-cs-42" view="row" title="Which access always misses?" tests="trick-low-digits,ex-vars" depth="quick"}
:::
:::practice{id="nx-coa-09-07-q04" view="row" title="Three variables, five rounds" depth="quick"}
:::
:::practice{id="nx-coa-09-07-q05" view="row" title="Elements on the same line" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-start title="Where does the array begin?" depth="quick"}
If it does not begin at a block boundary, it can touch one block more. Divide the first and the last address by the block instead of the size.
:::

:::trap{#trap-order title="The order decides" depth="quick"}
P and R share a block, and Q is their rival. In the order P, Q, R only P profits. In the order P, R, Q only R would. Always follow one full round.
:::

:::summary{#summary}
- Count blocks, not elements.
- One pass: one miss for each block. Miss rate = 1 ÷ elements in a block.
- A second pass is free if the array fits. Else only the lines used twice miss again.
- By columns, everything misses if one block of every row does not fit.
- Same block: friends. Same line, other block: rivals.
- Run two rounds by hand, then multiply.
:::
