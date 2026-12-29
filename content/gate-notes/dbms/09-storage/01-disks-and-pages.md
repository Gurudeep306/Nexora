---
id: disks-and-pages
subject: dbms
chapter: storage
title: Disks, SSDs and pages
order: 1
prerequisites: []
pyq_topics: [db/indexing]
est_minutes: 30
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch09_lessons.py, ch09_tricks.py and ch09_practice.py."
  - "The parts of an access time checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Ramakrishnan and Gehrke, Database Management Systems (disks and files). Page sizes from the documentation of PostgreSQL, MySQL and SQLite."
updated: "2026-12-26"
---


It is ten in the morning, and the seats for the festival trains are open. Thousands of people look up their bookings in the same minute. One booking is only 200 bytes, less than a short message. Why does the page still hang? The answer is not how much is read, but **how often the disk is asked**.

:::why{#why}
- **The problem:** The rows must survive when the power goes off, so they live on a disk. A program can compute only with what stands in memory.
- **The obvious way:** Fetch each row from the disk at the moment it is needed, one row at a time.
- **Where it hurts:** One trip to a disk takes about 13 milliseconds. For 20,000 bookings, one trip each, that is more than four minutes.
- **The idea:** Make **few** trips and carry **much** each time. Rows travel in blocks, and a good database is one that needs few blocks.
:::

:::terms{#terms}
- **Memory:** Fast, but empty after a power cut. Also called main memory or RAM.
- **Disk:** Keeps its data without power. A hard disk has turning platters and an arm. An SSD has chips and no moving parts.
- **Block:** The piece in which a disk hands out data, for example 4096 bytes. Never less than one block is read.
- **Page:** The same piece once it stands in memory. Many books use both words for both.
- **Track:** One circle on a platter. The arm stands over one track at a time.
- **Block access:** One read or one write of one block. Also called an I/O.
:::

## One booking comes from the disk

Somebody opens booking 4107. The row lies on a hard disk. Here is one with its lid taken off. Follow the bright sector.

:::machine{#fig-disk spec="dbms-09-disk" depth="quick"}
:::

- The look into memory is so short that it does not matter.
- The arm and the turning platter are the whole waiting time. The reading itself is over at once.
- A block brings neighbours with it. When booking 4108 is wanted next, it is already there, for nothing.

How large is the difference really? Nobody can feel a nanosecond, so let us stretch the clock.

:::machine{#fig-ladder spec="dbms-09-ladder" depth="quick"}
:::

While the disk brings one block, the processor could look into memory **a hundred thousand** times.

This is why everything in this chapter and the next one is counted in **block accesses**.
The comparisons and additions in between are left out, because they do not show.

## An SSD has no arm

Many computers have an SSD in place of a hard disk. It is about a hundred times faster, but it too hands out whole blocks.

:::machine{#fig-flash spec="dbms-09-flash" depth="quick"}
:::

- Every page takes the same time, wherever it lies.
- It is still a thousand times slower than memory. So block accesses are what counts here as well.

## Three ways to ask for less

The disk will not get faster because we want it to. So the database works around it. Each point below is a chapter of its own later.

1. **Fill the blocks well.** Many rows in one block mean fewer blocks for the same table.
2. **Put things that are used together beside each other.** Then one trip brings all of them, or the next block passes right behind the first.
3. **Do not search the whole file.** An index is a small extra file that says in which block a row stands.
4. **Keep what was read.** A page that stays in memory costs nothing the second time.

:::intuition{#picture title="Keep this picture" depth="quick"}
Memory is your desk, the disk is an archive in another town. You would never send a messenger there for one sheet of paper. He brings a whole box, and you plan so that he goes only once.
:::

:::world{#world}
- **PostgreSQL:** Reads and writes pages of 8 KB. Put `EXPLAIN (ANALYZE, BUFFERS)` before a query, and it tells you how many it used.
- **MySQL and SQLite:** InnoDB, the usual storage of MySQL, has pages of 16 KB. SQLite uses 4 KB. Both can be changed when a database is created.
- **Your laptop:** Open a large program twice. The second start is faster: its blocks are still in memory.
:::

## How long does one access take?

**Picture it:** you stand at a turning table in a restaurant and want the rice.

- First you walk to the right table. That is the **seek**: the arm moves to the track.
- Then you wait until the rice comes round. That is the **rotational delay**: the platter turns.
- Taking it is quick. That is the **transfer**: the block passes under the head.

:::machine{#fig-access spec="dbms-09-access" depth="quick"}
:::

:::note{#rule-access title="Rule: seek, half a turn, transfer" depth="quick"}
$$T = T_{seek} + \tfrac{1}{2} \cdot \tfrac{60{,}000}{\text{rpm}} + \tfrac{\text{block}}{\text{rate}}$$

Read it as: move, wait, copy, all in milliseconds. One turn takes $60{,}000/\text{rpm}$ ms, and on average the block is half a turn away. The first two parts do not depend on the block size.
So a larger block costs hardly more.
:::

::::example{#ex-access level="medium" title="One block, step by step" depth="quick"}
A disk has a seek time of 5 ms, turns 12,000 times a minute and copies 80 MB per second (1 MB = $10^6$ B). How long does a random access to a block of 8000 bytes take?


:::step{why="A minute has 60,000 ms."}
One turn: $60{,}000 / 12{,}000 = 5$ ms
:::

:::step{why="On average half a turn is missing."}
Wait: $2.5$ ms
:::

:::step{why="80 MB per second is 80,000 bytes per millisecond."}
Copy: $8000 / 80{,}000 = 0.1$ ms
:::

:::answer
$5 + 2.5 + 0.1 = $ **7.6 ms**. As a check: only the last part would grow with the block.
:::
::::

Now read many blocks. It makes a great difference where they lie.

:::machine{#fig-sequential spec="dbms-09-sequential" depth="quick"}
:::

:::note{#rule-sequential title="Rule: blocks in a row pay the seek once" depth="quick"}
$$T_{\text{scattered}} = k\,(T_{seek} + T_{wait} + T_{copy})$$

$$T_{\text{in a row}} = T_{seek} + T_{wait} + k\,T_{copy}$$

For $k = 1$ both are the same. For large $k$ the first one grows by a whole access for each block, the second one only by the short copy.
:::

**Spot it:** “average access time”, “rpm”, “seek time”, “random” or “sequential”, or a file that is “stored contiguously”.

:::trick{#trick-half-turn title="30,000 over rpm" depth="quick"}
The average wait in milliseconds is $30{,}000 / \text{rpm}$. Do it in one step.


- **Works when:** the **average** rotational delay is asked.
- **Fails when:** the question says worst case. Then a full turn is needed: $60{,}000/\text{rpm}$.
- **Example:** at 6000 rpm the wait is 5 ms, at 15,000 rpm it is 2 ms.
:::

:::trick{#trick-count-seeks title="Count the seeks first" depth="quick"}
Ask how often the arm must move. Multiply that by seek plus wait. Add the copying at the end.


- **Works when:** a few seconds of a plan are compared, and the blocks are small.
- **Fails when:** very much is read in a row. For 10,000 blocks in a row the copying is the largest part.
- **Example:** 100 scattered blocks at 13 ms each: about 1.3 s. In a row: one seek, about 0.02 s.
:::

::::example{#ex-half-turn view="row" level="easy" title="Only the wait" adds="the wait depends on the speed alone" depth="quick"}
A disk turns 6000 times a minute. What is the average rotational delay?


:::step{why="6000 turns in 60,000 ms."}
One turn takes 10 ms.
:::

:::step{why="The block is half a turn away on average."}
$10 / 2$
:::

:::answer
**5 ms**, whatever the block size and the seek time are.
:::


:::machine{#fig-ex-half-turn spec="dbms-09-ex-half-turn" depth="quick"}
:::
::::

::::example{#ex-ten-blocks view="row" level="medium" title="Ten blocks, two ways" adds="how much a good place on the disk saves" depth="quick"}
Seek 6 ms, 10,000 rpm, 160 MB/s, blocks of 8192 bytes. How long do ten blocks take, scattered and in a row?


:::step{why="Seek 6 ms, wait $30{,}000/10{,}000 = 3$ ms, copy $8192/160{,}000 = 0.0512$ ms."}
One access: 9.0512 ms
:::

:::step{why="Scattered: everything ten times."}
$90.5$ ms
:::

:::step{why="In a row: seek and wait once, the copy ten times."}
$9 + 0.512 = 9.5$ ms
:::

:::answer
**90.5 ms and 9.5 ms**.
:::


:::machine{#fig-ex-ten-blocks spec="dbms-09-ex-ten-blocks" depth="quick"}
:::
::::

::::example{#ex-track-rate view="row" level="gate" title="The rate is hidden in the track" adds="the transfer rate can be worked out from the track" depth="quick"}
A track holds 500 KB and the disk turns at 7200 rpm. How fast does it copy (1 KB = 1000 B)?


:::step{why="In one turn, the whole track passes under the head."}
500 KB for each turn
:::

:::step{why="7200 turns a minute."}
120 turns a second
:::

:::answer
$500 \times 120 = 60{,}000$ KB/s = **60 MB/s**.
:::
::::

::::example{#ex-ssd view="row" level="gate" title="Does the order still matter on an SSD?" adds="without moving parts the gap is smaller, not gone" depth="quick"}
An SSD needs 0.1 ms for a random read of a 4096 byte block, and copies 512 MB/s in a row ($10^6$ B in 1 MB). Compare 1000 blocks both ways, one request after another.


:::step{why="Scattered: a new request for each block."}
$1000 \times 0.1 = 100$ ms
:::

:::step{why="In a row: one start, then only copying."}
$0.1 + 4{,}096{,}000 / 512{,}000 = 8.1$ ms
:::

:::answer
About **12 times** faster in a row. On a hard disk with 9 ms for seek and wait, and 160 MB/s, it is about 260 times.
:::
::::

:::practice{id="nx-dbms-09-01-q01" view="row" title="Average time of one access" depth="quick"}
:::
:::practice{id="nx-dbms-09-01-q02" view="row" title="A whole file, scattered or in a row" depth="quick"}
:::
:::practice{id="nx-dbms-09-01-q03" view="row" title="What makes the access faster?" depth="quick"}
:::
:::practice{id="nx-dbms-09-01-q04" view="row" title="Which statements are true?" depth="quick"}
:::

## How are values stored?

**Picture it:** a paper form has small boxes, one for each character. The number −4711 needs five boxes. But a computer can count in bits, and then the same number needs much less room.

Shorter values mean more rows in a block, and so fewer trips to the disk.

- **As text:** one byte for each character, and the sign is a character too.
- **As an integer:** a fixed number of bytes, usually 1, 2, 4 or 8. It must be large enough for the **largest** value.

:::machine{#fig-values spec="dbms-09-values" depth="quick"}
:::

:::note{#rule-saving title="Rule: saving against the text form" depth="quick"}
$$\text{saving} = \frac{\text{bytes as text} - \text{bytes as integer}}{\text{bytes as text}}$$

$b$ bytes hold the values up to $2^{8b} - 1$, or up to $2^{8b-1} - 1$ when one bit is needed for the sign. Take the smallest $b$ whose limit reaches the largest value.
:::

::::example{#ex-year level="easy" title="A year" depth="quick"}
A year from 0 to 9999 is kept in every row. How much smaller is the integer?


:::step{why="Four digits, no sign."}
4 bytes as text
:::

:::step{why="One byte ends at 255. Two bytes end at 65,535."}
2 bytes as an integer
:::

:::answer
$(4 - 2)/4 = $ **50%** less.
:::
::::

**Spot it:** “character form”, “stored as an integer”, “percentage of reduction in storage space”.

:::trick{#trick-ten-bits title="Three digits are ten bits" depth="quick"}
$10^3$ is nearly $2^{10}$. So count $\tfrac{10}{3}$ bits for each digit, add one for the sign, and round up to 8, 16, 32 or 64.


- **Works when:** you need the size of an integer quickly.
- **Fails when:** the zeros in front count, as in the PIN `0042`. As an integer it is 42, and the zeros are lost.
- **Example:** 6 digits and a sign: $20 + 1 = 21$ bits, so 32 bits or 4 bytes.
:::

::::example{#ex-age view="row" level="easy" title="An age of two digits" adds="the integer can be as small as one byte" depth="quick"}
How much smaller is an age from 0 to 99 as an integer than as text?


:::step{why="Two digits, no sign."}
2 bytes as text
:::

:::step{why="One byte reaches 255."}
1 byte as an integer
:::

:::answer
**50%** less.
:::


:::machine{#fig-ex-age spec="dbms-09-ex-age" depth="quick"}
:::
::::

::::example{#ex-six-digits view="row" level="medium" title="The step from 2 to 4 bytes" adds="integers do not come in 3 bytes" depth="quick"}
An amount has up to six digits and a sign. Compare both forms.


:::step{why="Six digits and a sign."}
7 bytes as text
:::

:::step{why="Two bytes end at 32,767. The largest value is 999,999."}
4 bytes as an integer
:::

:::answer
$3/7$, about **43%** less.
:::


:::machine{#fig-ex-six spec="dbms-09-ex-six" depth="quick"}
:::
::::

::::example{#ex-phone view="row" level="gate" title="Ten digits" adds="ten digits just miss four bytes" depth="quick"}
A phone number has ten digits and no sign. How many bytes as an integer, and what is saved?


:::step{why="Four bytes end at 4,294,967,295. The largest number is 9,999,999,999."}
Too small
:::

:::step{why="The next size is 8 bytes."}
$(10 - 8)/10$
:::

:::answer
8 bytes, only **20%** less. As nobody adds phone numbers, text is the better choice here.
:::


:::machine{#fig-ex-phone spec="dbms-09-ex-phone" depth="quick"}
:::
::::

:::pyq{id="cse-1998-a-55" view="row" title="Four digits and a sign" tests="rule-saving" depth="quick"}
:::
:::practice{id="nx-dbms-09-01-q05" view="row" title="Bytes saved in a whole table" depth="quick"}
:::
:::practice{id="nx-dbms-09-01-q06" view="row" title="The smallest integer that is enough" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The unit of cost is one **block access**. Work in memory is not counted.
- Random access: seek + half a turn + copy. Only the copy depends on the block size.
- The average wait is $30{,}000/\text{rpm}$ ms.
- Blocks in a row pay the seek and the wait once.
- On an SSD the gap between scattered and in a row is smaller, but it is there.
- Text: one byte for each character, the sign included. Integer: 1, 2, 4 or 8 bytes.
:::

Next: how many rows go into one block, and how many blocks a table needs.
