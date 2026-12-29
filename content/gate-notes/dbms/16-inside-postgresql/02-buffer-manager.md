---
id: buffer-manager
subject: dbms
chapter: inside-postgresql
title: The buffer manager
order: 2
prerequisites: [life-of-a-query, file-organisations]
pyq_topics: []
est_minutes: 28
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch16_lessons.py, ch16_tricks.py and ch16_practice.py. The bytes of the page and the two scans were read out of a real PostgreSQL 19 (scripts/gate-notes/postgres.mjs)."
  - "PostgreSQL documentation, Database Page Layout: https://www.postgresql.org/docs/current/storage-page-layout.html, and the notes of the buffer manager in its source: https://github.com/postgres/postgres/blob/master/src/backend/storage/buffer/README"
  - "Stonebraker, Operating System Support for Database Management, 1981 (why a database keeps its own buffer). Pins, clock and LRU checked against Ramakrishnan and Gehrke, Database Management Systems."
updated: "2026-12-29"
---


A thousand people look at the same train this morning. The rows of its bookings lie in one place on the disk. Must the disk bring them a thousand times?

This lesson is **beyond the GATE syllabus**. It shows how PostgreSQL keeps pages in memory, and which one has to go.

:::why{#why}
- **The problem:** A page can be used only while it stands in memory. The table has 1000 blocks, but memory has room for 100 pages.
- **The obvious way:** Read a page when it is needed, and forget it at once.
- **Where it hurts:** The same few pages are needed again and again: the first page of an index, the trains of today. Each time, 13 ms are paid for a page we just had.
- **The idea:** Keep pages in memory as long as there is room. When it is full, let the page go that will probably be missed the least.
:::

:::terms{#terms}
- **Buffer:** The part of memory that holds copies of pages from the disk.
- **Frame:** A place in the buffer for one page.
- **Hit, miss:** The wanted page is in the buffer, or it must be read from disk.
- **Pinned:** Somebody is working on the page just now. It may not leave.
- **Dirty:** Changed in memory, but not yet on the disk.
- **Replacement policy:** The rule that chooses the page that leaves. Two of them: **LRU**, the page whose last use is longest ago, and **FIFO**, the page that came first.
:::

## A page of 8 KB

PostgreSQL never reads one row. It reads a **page** of 8192 bytes. These are the real bytes of the page with our 13 bookings.

:::machine{#fig-page spec="dbms-16-page" depth="quick"}
:::

- A cancelled booking is not written over. The new version is added, and the old one waits for `VACUUM`.
- An index points at a page and a **slot**. So a row can move inside its page, and no index has to change.

## Three frames

Now take a tiny buffer with three frames. A, B, C, D are pages of the train bookings. Seven requests come. Which ones reach the disk?

:::machine{#fig-desk spec="dbms-16-desk" depth="quick"}
:::

- Page A is asked for four times and read **once**.
- When D comes, the frames are full. B has not been used for the longest time, so B leaves.

That A is wanted so often is no accident. Every search in an index begins at the same page.

## Who may leave at all?

Before the policy chooses, two questions must be answered for each page.

1. **Is somebody using it?** A page that is being read must not vanish under the reader. The reader **pins** it, and gives the pin back at the end. A pinned page stays.
2. **Is it changed?** The disk still has the old version. A **dirty** page must be written before its frame is given away. A clean one can simply be forgotten.

:::machine{#fig-pins spec="dbms-16-pins" depth="quick"}
:::

So a miss can cost **two** accesses: one write for the old page, one read for the new one.

:::intuition{#picture title="Keep this picture" depth="quick"}
A cloakroom with a few hooks. A coat that somebody is just putting on is not moved. A coat that got wet is dried before it goes to the cellar. Of the others, the one that nobody has asked for in a long time goes.
:::

:::world{#world}
- **PostgreSQL:** The setting `shared_buffers` is this buffer. It has 128 MB unless you change it. Pages leave by a clock that counts uses, as its [source notes](https://github.com/postgres/postgres/blob/master/src/backend/storage/buffer/README) explain.
- **MySQL:** InnoDB calls it the buffer pool, usually the largest part of the memory of the server.
- **Why not the operating system?** It has a file cache too. But only the database knows which page comes next, which one is pinned, and which log entry must reach the disk first. [Stonebraker wrote this down in 1981](https://doi.org/10.1145/358699.358703).
:::

## Hit or miss?

**Picture it:** a teacher calls out page numbers, and you hold the book open at three places with three fingers. For each number you either have a finger there, or you move one. Which finger?

- **LRU** moves the finger that was used longest ago.
- **FIFO** moves the one that has been there longest, even if it was used a moment ago.
- **Clock** is a cheap version of LRU. Each page has one bit, set at each use. A hand goes round. It clears bits that are 1, and takes the first page whose bit is 0.

:::machine{#fig-buffer spec="dbms-16-buffer" depth="quick"}
:::

:::note{#rule-miss title="Rule: what one request costs" depth="quick"}
- **Hit:** 0 accesses.
- **Miss:** 1 read, and 1 write more if the page that leaves is dirty.
- A pinned page never leaves. If all are pinned, the request waits.

The number of misses is counted **with** the first use of each page: the buffer is empty at the start.
:::

::::example{#ex-trace level="medium" title="LRU by hand" depth="quick"}
Three frames, LRU. The requests are `P Q P R S Q`, all only for reading. How many pages are read?


:::step{why="P and Q come into empty frames, P again is a hit."}
2 reads
:::

:::step{why="R takes the last free frame."}
3 reads
:::

:::step{why="S comes. The last uses were Q, then P, then R, so Q leaves."}
4 reads
:::

:::step{why="Q comes back. Now P was used longest ago."}
5 reads
:::

:::answer
**5 reads**, 1 hit.
:::
::::

Now you.

:::machine{#fig-ask-reads spec="dbms-16-ask-reads" depth="quick"}
:::

**Spot it:** a list of page numbers with a number of frames, “LRU”, “clock”, “pin count”, “dirty”, “how many disk I/Os”.

:::trick{#trick-look-back title="Look back, not at the frames" depth="quick"}
With $M$ frames, look back to the last use of the same page. If fewer than $M$ **different** pages lie between, it is a hit.


- **Works when:** the policy is LRU and no page is pinned.
- **Fails when:** the policy is FIFO. There a page may leave right after it was used.
- **Example:** `A B B C A` with 3 frames: between the two A stand B and C, two pages, so a hit.
:::

:::trick{#trick-writes-last title="Count the writes apart" depth="quick"}
First mark hits and misses. Then go through the pages that left, and count a write for each that was dirty.


- **Works when:** reads and writes are asked together.
- **Fails when:** the question also counts the pages that are written at the end, when the database is closed. Add the dirty ones that are still in memory.
- **Example:** three dirty pages left, 8 misses: 11 accesses.
:::

::::example{#ex-fifo view="row" level="easy" title="FIFO forgets the uses" adds="coming first is not the same as being unused" depth="quick"}
Three frames, FIFO, requests `A B C A D A`. How many reads?


:::step{why="A, B, C are read, then A is a hit."}
3 reads
:::

:::step{why="D comes. A came first, so A leaves, although it was just used."}
4 reads
:::

:::step{why="A is wanted at once."}
5 reads
:::

:::answer
**5 reads**. LRU would need 4.
:::


:::machine{#fig-ex-fifo spec="dbms-16-ex-fifo" depth="quick"}
:::
::::

::::example{#ex-clock view="row" level="medium" title="One turn of the hand" adds="when all bits are 1 the clock acts like FIFO" depth="quick"}
Three frames with the clock, requests `A B C D A B`. How many reads?


:::step{why="A, B, C come in, each with bit 1. The hand is at A."}
3 reads
:::

:::step{why="For D the hand clears all three bits and is back at A. A leaves."}
4 reads
:::

:::step{why="A comes back: the next page, B, has bit 0."}
5 reads
:::

:::step{why="B comes back: the next page, C, has bit 0."}
6 reads
:::

:::answer
**6 reads**, no hit.
:::


:::machine{#fig-ex-clock spec="dbms-16-ex-clock" depth="quick"}
:::
::::

::::example{#ex-stuck view="row" level="medium" title="Everything is pinned" adds="a full buffer of pinned pages stops the next reader" depth="quick"}
Two frames. A and B are pinned. Then C is asked for. What happens?


:::step{why="A free frame would be needed."}
There is none
:::

:::step{why="A pinned page may not leave."}
Neither A nor B
:::

:::answer
The request **waits** until A or B is given back. Then C takes its frame.
:::


:::machine{#fig-ex-stuck spec="dbms-16-ex-stuck" depth="quick"}
:::
::::

::::example{#ex-hit-rate view="row" level="gate" title="What 95 hits in 100 are worth" adds="even a few misses decide the time" depth="quick"}
A page in memory takes 0.0001 ms, one from the disk 12 ms. Of 1000 requests, 950 are hits. What is the average time, and what if 990 are hits?


:::step{why="50 misses take $50 \times 12 = 600$ ms. The hits take less than 0.1 ms together."}
$0.6$ ms on average
:::

:::step{why="10 misses take 120 ms."}
$0.12$ ms on average
:::

:::answer
**0.6 ms and 0.12 ms**. Four hits more in a hundred make it five times as fast.
:::
::::

:::practice{id="nx-dbms-16-02-q01" view="row" title="LRU with four frames" depth="quick"}
:::
:::practice{id="nx-dbms-16-02-q02" view="row" title="Reads and writes together" depth="quick"}
:::
:::practice{id="nx-dbms-16-02-q03" view="row" title="Which pages may leave?" depth="quick"}
:::

## A scan that is one page too long

**Picture it:** a teacher reads out four names again and again, and you may note only three. You always strike the oldest one, and exactly that name comes next. You never have it.

This happens in databases every day: a small table is read again for each row of another table. LRU is a good guess in most cases, and the worst possible one here.

:::machine{#fig-loop spec="dbms-16-loop" depth="quick"}
:::

And how does it depend on the number of frames?

:::machine{#fig-policies spec="dbms-16-policies" depth="quick"}
:::

:::note{#rule-loop title="Rule: k scans of N pages, M frames, LRU" depth="quick"}
$$\text{reads} = \begin{cases} N & \text{if } N \le M \\ k \cdot N & \text{if } N > M \end{cases}$$

If all pages fit, only the first scan costs something. If a single page is missing, **every** request is a miss. There is nothing in between.
:::

::::example{#ex-loop level="medium" title="One frame decides" depth="quick"}
A table of 50 pages is scanned 20 times. How many reads with 50 frames, and how many with 49, both with LRU?


:::step{why="50 frames: the first scan brings all pages, and they stay."}
50 reads
:::

:::step{why="49 frames: page 50 pushes out page 1, which is needed next. Then it goes on like this."}
$20 \times 50 = 1000$ reads
:::

:::answer
**50 and 1000**. One frame more saves 950 reads.
:::
::::

**Spot it:** “sequential flooding”, “repeatedly scanned”, “the inner table is read again for each row”, or a page list that repeats.

:::trick{#trick-fits-or-not title="Does the whole circle fit?" depth="quick"}
For a list that repeats, compare only $N$ and $M$. No trace is needed.


- **Works when:** LRU or FIFO, and the pages always come in the same order.
- **Fails when:** the order changes, or the scan runs back and forth. Then trace it.
- **Example:** `1 2 3 4 5` ten times: 5 reads with 5 frames, 50 reads with 4.
:::

:::trick{#trick-loop-mru title="In a circle, let the newest go" depth="quick"}
The page just used is needed again last. So MRU, which lets the **most** recently used page leave, keeps the others in memory.


- **Works when:** a scan is repeated and does not fit.
- **Fails when:** some pages are used far more often than others. Then MRU throws out the favourites.
- **Example:** 4 pages, 3 frames, 3 scans: LRU reads 12, MRU reads 6.
:::

::::example{#ex-loop-fits view="row" level="easy" title="The scan fits" adds="with enough frames only the first scan costs" depth="quick"}
`A B C` three times, 3 frames, LRU. How many reads?


:::step{why="The first scan fills the frames."}
3 reads
:::

:::step{why="Afterwards every page is there."}
6 hits
:::

:::answer
**3 reads**.
:::


:::machine{#fig-ex-loop-fits spec="dbms-16-ex-loop-fits" depth="quick"}
:::
::::

::::example{#ex-loop-mru view="row" level="medium" title="The last one leaves" adds="MRU gives up one page and saves the rest" depth="quick"}
`A B C D E` twice, 4 frames, MRU. How many reads?


:::step{why="A to D fill the frames. E pushes out D, the newest."}
5 reads
:::

:::step{why="A, B, C are hits. D is missing and pushes out C."}
6 reads
:::

:::step{why="E is still there."}
a hit
:::

:::answer
**6 reads**. LRU would read all 10.
:::


:::machine{#fig-ex-loop-mru spec="dbms-16-ex-loop-mru" depth="quick"}
:::
::::

::::example{#ex-nested view="row" level="gate" title="The small table inside" adds="the right buffer size makes a join cheap" depth="quick"}
For each of 200 rows, a table of 10 pages is scanned from the start. LRU, and nothing else uses the frames. How many reads of this table with 10 frames, and with 9?


:::step{why="10 frames hold the whole table."}
10 reads
:::

:::step{why="9 frames: every request misses."}
$200 \times 10$
:::

:::answer
**10 and 2000**.
:::
::::

:::practice{id="nx-dbms-16-02-q04" view="row" title="Ten scans, one frame short" depth="quick"}
:::
:::practice{id="nx-dbms-16-02-q05" view="row" title="True about LRU and scans" depth="quick"}
:::

## What PostgreSQL does about it

One long report could push out the pages of everybody else. PostgreSQL guards against it: a table larger than a quarter of the buffer gets only a **few frames**, used in a ring. Here are two real scans.

:::machine{#fig-scans spec="dbms-16-scans" depth="quick"}
:::

- The small table stays in memory as a whole.
- Of the large one, 6016 pages were read and 98 stayed. The scan itself is no slower, and all other pages are still there.

:::summary{#summary title="On one screen" depth="quick"}
- Hit: no access. Miss: one read, plus one write if the page that leaves is dirty.
- Pinned pages stay. If all are pinned, the request waits.
- LRU looks at the last use, FIFO at the arrival. The clock is a cheap LRU with one bit.
- LRU hit: fewer than $M$ different pages since the last use of this page.
- A repeated scan of $N$ pages: $N$ reads if it fits, all requests if it does not.
- For such scans, MRU is better than LRU. PostgreSQL gives large scans a small ring of frames.
:::

Next: read a real plan, and find the step that makes a query slow.
