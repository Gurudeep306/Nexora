---
id: records-in-blocks
subject: dbms
chapter: storage
title: Records in blocks
order: 2
prerequisites: []
pyq_topics: []
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch09_lessons.py, ch09_tricks.py and ch09_practice.py."
  - "Blocking factor, spanned and unspanned records and the slotted page checked against Elmasri and Navathe, Fundamentals of Database Systems, and Silberschatz, Korth and Sudarshan, Database System Concepts. Facts about ctid and long values from the PostgreSQL documentation."
updated: "2026-12-26"
---


The college has 20,000 students, and each row takes 200 bytes. How many boxes of 4096 bytes does the disk need for them? If your answer is a division, you are nearly
right. The two places where you must **round** are what exam questions are about.

:::why{#why}
- **The problem:** A table is a list of rows, but a disk knows only blocks of a fixed size. Somebody must decide which row stands in which block, and where in it.
- **The obvious way:** Write all rows one after another, like one long text, and cut the text into blocks.
- **Where it hurts:** Some rows are then cut in two, and reading one of them takes two block accesses. When a row is deleted or grows, everything behind it has to move.
- **The idea:** Treat each block as a small box of its own. Whole rows go in, with a little table of contents that says where each one begins.
:::

:::terms{#terms}
- **Record:** One row as it lies on the disk.
- **Blocking factor (bfr):** How many whole records one block holds.
- **Unspanned:** No record is cut. What is left at the end of a block stays empty.
- **Spanned:** A record may begin in one block and end in the next one.
- **Slot:** An entry in the table of contents of a page. It says where its record begins.
- **Record id (RID):** The address of a record: the number of the block and the number of the slot.
:::

## One row becomes bytes

A row of the student table has five columns. Put it into bytes in two ways, and watch where each column begins.

:::machine{#fig-record spec="dbms-09-record" depth="quick"}
:::

- **Fixed length:** every column always begins at the same place, so finding one is a simple addition. Short names waste room.
- **Variable length:** only the letters that are there are stored. The row is short, but each row has another length.

Exam questions nearly always give records of one fixed length. Real tables are mostly of the second kind, and this is why a page needs a table of contents.

## From rows to boxes

Now pack the rows. Improve the plan until nothing hurts any more.

1. **Cut the long text into blocks.** *Fails:* a row on the border needs two reads.
2. **Let a row that does not fit go to the next block.** A few bytes stay empty in each block, and every row is read with one access.
3. **Remember rows by their byte position.** *Fails:* delete one row, push the others together, and all addresses are wrong.
4. **Remember rows by a slot number.** The slot says where the row is now. The row may move, the slot stays.

Here is the college table. Its rows have 200 bytes, a block has 4096.

:::machine{#fig-college-block spec="dbms-09-college-block" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Eggs in boxes. A box has places for ten eggs, and you never put half an egg into one box and the other half into the next. 25 eggs need three boxes, though the third is half empty.
:::

:::world{#world}
- **PostgreSQL:** `SELECT ctid, * FROM student` shows the record id of each row: the number of its page and its place in the page.
- **Very long values:** A long text does not stay in its row. PostgreSQL moves it to a side table once the row gets longer than about 2 KB.
- **Narrow tables are fast:** A table with half the row length needs half the blocks, and a full scan takes about half the time.
:::

## How many blocks does the file need?

**Picture it:** you move house. First you find out how many plates fit in one carton: whole plates only. Then you count cartons, and the last one counts too, even with a single plate in it.

- In one block: **round down**. A part of a record does not count.
- For the file: **round up**. A part of a block is a block.

:::machine{#fig-fill spec="dbms-09-fill" depth="quick"}
:::

:::note{#rule-blocks title="Rule: down in the block, up for the file" depth="quick"}
$$\text{bfr} = \left\lfloor \frac{B}{R} \right\rfloor \qquad b = \left\lceil \frac{n}{\text{bfr}} \right\rceil$$

$B$ is the block size, $R$ the record size, $n$ the number of records. $B - \text{bfr} \cdot R$ bytes stay empty in a full block. If records may be cut, all bytes stand in a row and $b = \lceil n R / B \rceil$.
:::

::::example{#ex-blocks level="medium" title="A file step by step" depth="quick"}
15,000 records of 90 bytes are stored in blocks of 1024 bytes. No record is cut. How many blocks?


:::step{why="Whole records in one block."}
$\lfloor 1024/90 \rfloor = \lfloor 11.38 \rfloor = 11$
:::

:::step{why="All records, 11 at a time."}
$15{,}000/11 = 1363.6$
:::

:::step{why="The last block counts too."}
$\lceil 1363.6 \rceil = 1364$
:::

:::answer
**1364 blocks**. As a check: $1364 \times 11 = 15{,}004$ places are just enough.
:::
::::

Now you: work it out, then choose.

:::machine{#fig-ask-bfr spec="dbms-09-ask-bfr" depth="quick"}
:::

**Spot it:** “record size”, “block size”, “unspanned”, “block-aligned”, or “records are not split across blocks”.

:::trick{#trick-two-roundings title="Two divisions, two roundings" depth="quick"}
Never divide all bytes by the block size when records are not cut. First records per block, then blocks.


- **Works when:** the question says unspanned, block-aligned or not split.
- **Fails when:** records may be cut. Then one division is right: $\lceil nR/B \rceil$.
- **Example:** 1000 records of 300 bytes, blocks of 1000 bytes: 3 in a block, 334 blocks, not 300.
:::

:::trick{#trick-head-first title="Take the page head off first" depth="quick"}
If each block has a head of $H$ bytes, or a pointer to the next block, subtract it before you divide: $\lfloor (B - H)/R \rfloor$.


- **Works when:** the question gives bytes that every block needs once.
- **Fails when:** the extra bytes are needed for **each record**. Then they are added to $R$.
- **Example:** $B = 512$, $H = 12$, $R = 50$: exactly 10 records.
:::

::::example{#ex-exact view="row" level="easy" title="Nothing is left over" adds="when the division works out, no byte is lost" depth="quick"}
Blocks of 1024 bytes, records of 128 bytes, 70 records. How many blocks?


:::step{why="1024 is $8 \times 128$."}
bfr = 8, nothing is left
:::

:::step{why="$70/8 = 8.75$"}
Round up
:::

:::answer
**9 blocks**. The last one holds only 6 records.
:::


:::machine{#fig-ex-exact spec="dbms-09-ex-exact" depth="quick"}
:::
::::

::::example{#ex-cut view="row" level="medium" title="The same file, cut and not cut" adds="cutting saves blocks, but some records need two reads" depth="quick"}
1000 records of 300 bytes, blocks of 1000 bytes. Compare both ways.


:::step{why="Not cut: 3 in a block, 100 bytes stay empty."}
$\lceil 1000/3 \rceil = 334$
:::

:::step{why="Cut: all 300,000 bytes in a row."}
$300$ blocks
:::

:::answer
**334 and 300 blocks**. But of every ten records, two lie across a border.
:::


:::machine{#fig-ex-cut spec="dbms-09-ex-cut" depth="quick"}
:::
::::

::::example{#ex-waste view="row" level="gate" title="How much of the file is empty?" adds="the empty bytes are counted per block, not per record" depth="quick"}
A file has 5000 records of 230 bytes in blocks of 2048 bytes, unspanned. How many bytes at the ends of the **full** blocks are unused?


:::step{why="$\lfloor 2048/230 \rfloor = 8$, and $8 \times 230 = 1840$."}
208 bytes in each full block
:::

:::step{why="$5000/8 = 625$: all blocks are full."}
625 blocks
:::

:::answer
$625 \times 208 = $ **130,000 bytes**.
:::
::::

::::example{#ex-delete-bit view="row" level="gate" title="One more byte for each record" adds="bytes per record go into the record size" depth="quick"}
Each of 9000 records has 119 bytes of data and one byte that marks it as deleted. Each block of 1000 bytes has a head of 28 bytes. How many blocks, unspanned?


:::step{why="The mark belongs to the record."}
$R = 120$
:::

:::step{why="The head belongs to the block."}
$1000 - 28 = 972$
:::

:::step{why="Whole records."}
$\lfloor 972/120 \rfloor = 8$
:::

:::answer
$\lceil 9000/8 \rceil = $ **1125 blocks**.
:::
::::

:::practice{id="nx-dbms-09-02-q01" view="row" title="Blocks of a sales table" depth="quick"}
:::
:::practice{id="nx-dbms-09-02-q02" view="row" title="How large may a record be?" depth="quick"}
:::
:::practice{id="nx-dbms-09-02-q03" view="row" title="Cut or not cut?" depth="quick"}
:::

## Inside a slotted page

**Picture it:** a book of recipes in a ring binder. The first sheet lists them: 1 soup, 2 rice, 3 cake. When you move the rice to another place in the binder, you change the list, and “recipe 2” is still the rice.

- **Slots** grow from the front, **records** from the end. The free space lies between them, in one piece.
- A record id names the slot. So the page may move its records, and nobody outside notices.

:::machine{#fig-slotted spec="dbms-09-slotted" depth="quick"}
:::

:::note{#rule-slotted title="Rule: every record pays for its slot too" depth="quick"}
$$\text{records} = \left\lfloor \frac{P - H}{R + S} \right\rfloor$$

$P$ is the size of the page, $H$ its head, $S$ one slot. A new record needs $R + S$ bytes **in one piece**. If an empty slot can be used again, $R$ bytes are enough.
:::

::::example{#ex-slotted level="medium" title="Rows in a page of 8 KB" depth="quick"}
A page has 8192 bytes, a head of 24 bytes, and 4 bytes for each slot. How many records of 200 bytes does it hold?


:::step{why="Without the head."}
$8192 - 24 = 8168$
:::

:::step{why="Each record comes with its slot."}
$200 + 4 = 204$
:::

:::step{why="Whole records only."}
$8168/204 = 40.04$
:::

:::answer
**40 records**. Without head and slots one would also say 40, but with 8 bytes left in place of 192.
:::
::::

**Spot it:** “slotted page”, “record directory”, “record id”, “variable-length records”, or a page in which records are deleted.

:::trick{#trick-free-piece title="Only the middle counts" depth="quick"}
To see if a record fits, take the free space between slots and records. Holes count only after the page has been pressed together.


- **Works when:** the question asks if the record fits **without** moving others.
- **Fails when:** the page may be reorganised. Then add up all holes.
- **Example:** 62 bytes in the middle and a hole of 60: a record of 90 bytes fits only after pressing.
:::

:::trick{#trick-slot-stays title="The slot number never moves" depth="quick"}
After any number of moves inside the page, a record id is still right. Only the start in the slot changed.


- **Works when:** records move **inside** their page.
- **Fails when:** a record grows and must go to another page. Then a note with the new address stays behind, and reading takes two accesses.
- **Example:** record (7, 2) is slot 2 of block 7, wherever it stands there.
:::

::::example{#ex-reuse view="row" level="easy" title="A slot is used again" adds="the number of a deleted record may be given to a new one" depth="quick"}
Asha is in slot 0 and Ravi in slot 1, 60 bytes each. Asha is deleted, then Divya comes with 50 bytes. Which slot does Divya get?


:::step{why="Slot 0 is empty."}
It is used again, no new slot is needed.
:::

:::step{why="The record itself goes to the end of the free space."}
Not into the hole
:::

:::answer
**Slot 0**.
:::


:::machine{#fig-ex-reuse spec="dbms-09-ex-reuse" depth="quick"}
:::
::::

::::example{#ex-press view="row" level="medium" title="Two holes become one" adds="holes help only when they are joined" depth="quick"}
A page has 24 bytes free in the middle and two holes of 60 bytes. A record of 90 bytes comes, and an empty slot is there. Does it fit?


:::step{why="In the middle there are only 24 bytes."}
No, not as it is
:::

:::step{why="Press the records together."}
$24 + 60 + 60 = 144$ bytes in one piece
:::

:::answer
**Yes, after pressing**. No record id changes.
:::


:::machine{#fig-ex-press spec="dbms-09-ex-press" depth="quick"}
:::
::::

::::example{#ex-directory view="row" level="gate" title="Fixed or slotted?" adds="slots cost room, also when all records are equal" depth="quick"}
Records of 96 bytes, pages of 4096 bytes. Plan A has only a head of 64 bytes. Plan B has the same head and 4 bytes per slot. How many records more does A hold?


:::step{why="Plan A: $4032/96 = 42$"}
42 records
:::

:::step{why="Plan B: $4032/100 = 40.32$"}
40 records
:::

:::answer
**2 more**. B pays this price so that records can move and have any length.
:::
::::

:::practice{id="nx-dbms-09-02-q04" view="row" title="Records in a slotted page" depth="quick"}
:::
:::practice{id="nx-dbms-09-02-q05" view="row" title="What stays the same when records move?" depth="quick"}
:::
:::practice{id="nx-dbms-09-02-q06" view="row" title="Does the new record fit?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Records in a block: $\lfloor B/R \rfloor$, round **down**. Blocks of a file: $\lceil n/\text{bfr} \rceil$, round **up**.
- Records that may be cut: one division, $\lceil nR/B \rceil$.
- What a block needs once is taken from $B$. What a record needs is added to $R$.
- Slotted page: slots from the front, records from the end, one free piece between them.
- A record id is (block, slot). It stays right when the record moves inside its page.
:::

Next: in which order the records should stand, and what each order is good for.
