---
id: disk-time
subject: coa
chapter: storage-and-virtual-memory
title: How long a disk takes
order: 2
prerequisites: [disk-geometry]
pyq_topics: [coa/memory, coa/io]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 5, and Patterson and Hennessy, Computer Organization and Design, chapter 5."
updated: "2026-12-28"
---

A processor adds two numbers in less than a nanosecond. A disk needs about 10 milliseconds until the first byte comes.
In that time the processor could have done ten million additions. What on earth is the disk doing?

It is **moving things**. In this lesson you watch the two movements and put a time on each.

Scope: **GATE 2027**. Nearly every year one question asks for a disk time. It is always the same three pieces, paid once or many times.

:::why{#why}
- **The problem:** You know where a sector stands. The program wants to know **when** it will have it.
- **The obvious way:** Look at the box: “200 MB per second”. Divide the bytes by it.
- **Where it hurts:** For a file in small scattered pieces, the real time can be a hundred times longer.
- **The idea:** Split the time into three: move the arm, wait for the sector, read it. Then ask how often each is paid.
:::

:::terms{#terms}
- **Seek time:** The arm moves to the right track and comes to rest.
- **Rotational latency:** The wait until the sector has come round to the head.
- **Transfer time:** The sector passes under the head.
- **Access time:** Seek and wait together, before the first byte.
- **Controller time:** What the electronics need. Add it only if it is given.
- **Contiguous:** The sectors stand in a row.
- **Random:** They stand anywhere, so each one is a new search.
:::

## Your bag at the airport

You walk to the belt, wait for your bag, and lift it. Change where the bag is when you arrive.

:::machine{#fig-belt spec="coa-10-belt" depth="quick"}
:::

- **Walking** is the seek. It depends on how far away you are.
- **Waiting** is chance: anything from nothing to a full round. On average it is **half a round**.
- **Lifting** is the transfer. It is what you came for, and it takes the least time.

## One access, watched slowly

Now the same on a real disk. Make it turn faster, and see which of the three pieces becomes shorter.

:::machine{#fig-spin spec="coa-10-spin" depth="quick"}
:::

A faster motor helps the waiting and the reading. It does not help the arm.

What helps the arm is to leave it where it is. Read six sectors in a row, then six scattered ones, and compare the strip of time.

:::lab{lab="hard-disk"}
:::

:::world{#world}
- **Opening a program:** It reads hundreds of small files. On a hard disk you can hear the arm.
- **Copying a film:** One file in a row runs at full speed. A folder with a thousand small photos crawls.
- **SSD:** No arm and no turning, so a random access takes about 0.1 ms instead of 10.
- **When it is not this simple:** Real disks keep whole tracks in a small memory and change the order of the requests. In a question, count only what it names.
:::

## One access

**Picture it:** walk, wait, lift. Three pieces of time, one after another, so they are **added**.

The wait is the piece that changes. Here you know which sector is under the head at the start. Ask for sector 5, then for sector 6, and compare.

:::machine{#fig-count spec="coa-10-count" depth="quick"}
:::

One sector further, and you nearly save a whole turn. If nobody tells you where the disk stands, take the average: half a turn.

**Rule:** first the time of one turn, then the three pieces:

$$\text{one turn} = \frac{60{,}000\ \text{ms}}{\text{RPM}}$$

$$T = \text{seek} + \frac{\text{one turn}}{2} + \frac{\text{one turn}}{\text{sectors on a track}}$$

If a transfer rate is given instead of the sectors, the last piece is bytes divided by rate.

::::example{#ex-access level="easy" title="12,000 turns a minute" depth="quick"}
A disk turns at 12,000 RPM. The average seek time is 4 ms, and a track has 250 sectors. How long does it take on average to read one sector?

:::step{why="60,000 ms in a minute."}
One turn: $60{,}000 / 12{,}000 = 5$ ms.
:::

:::step{why="Half a turn of waiting."}
$2.5$ ms.
:::

:::step{why="One of 250 sectors passes."}
$5 / 250 = 0.02$ ms.
:::

:::answer
$4 + 2.5 + 0.02 = $ **6.52 ms**.
:::
::::

**Spot it:** “RPM”, “average seek time”, “rotational latency”, “transfer rate”, “from random locations”, “controller overhead”.

:::trick{#trick-half title="60,000, then halve" depth="quick"}
Divide 60,000 by the RPM: that is a turn in ms. Halve it for the wait. Four pairs come again and again: 6000 gives 10 and 5, 7500 gives 8 and 4, 12,000 gives 5 and 2.5, 15,000 gives 4 and 2.

- **Works when:** nothing is known about where the disk stands.
- **Fails when:** the question says which sector is under the head. Then count sectors.
- **Example:** 6000 RPM, seek 10 ms: $10 + 5 = 15$ ms.
:::

::::example{#ex-fast view="row" level="easy" title="A fast disk" adds="other numbers, same three pieces" depth="quick"}
15,000 RPM, seek 3 ms, 400 sectors on a track. How long does one random sector take?

:::step{why="One turn is 4 ms."}
Wait 2 ms, read $4/400 = 0.01$ ms.
:::

:::answer
$3 + 2 + 0.01 = $ **5.01 ms**.
:::

:::machine{#fig-ex-spin spec="coa-10-ex-spin" depth="quick"}
:::
::::

::::example{#ex-rate view="row" level="medium" title="With a transfer rate" adds="a rate and a controller" depth="quick"}
7500 RPM, seek 5 ms. The disk transfers 100 MB a second, the controller needs 0.2 ms for each access. How long does a block of 4000 bytes take? (1 MB = 10⁶ bytes)

:::step{why="One turn is 8 ms."}
Wait: 4 ms.
:::

:::step{why="Bytes divided by the rate."}
$4000 / 10^8\ \text{s} = 0.04$ ms.
:::

:::answer
$5 + 4 + 0.04 + 0.2 = $ **9.24 ms**.
:::
::::

::::example{#ex-steps view="row" level="medium" title="The seek is not given" adds="average over all tracks" depth="quick"}
A disk has 400 tracks with 100 sectors each and turns at 6000 RPM. The arm needs 0.05 ms from one track to the next. How long does a random sector take on average?

:::step{why="GATE takes half of all tracks as the average way."}
$200 \times 0.05 = 10$ ms.
:::

:::step{why="One turn is 10 ms."}
Wait 5 ms, read $10/100 = 0.1$ ms.
:::

:::answer
**15.1 ms.** Between two random tracks a third of the way is more exact. Take it only if the question says so.
:::
::::

::::example{#ex-exact view="row" level="gate" title="Count the sectors that pass" adds="the place of the disk is known" depth="quick"}
3000 RPM, 10 sectors on a track, numbered from 1. The end of sector 3 is under the head. The arm then moves for 6 ms to another track, where sector 9 is to be read. How long does it take?

:::step{why="One turn is 20 ms, so a sector passes in 2 ms."}
In 6 ms **3 sectors** pass: the end of sector 6 is there.
:::

:::step{why="Sectors 7 and 8 come first."}
$2 \times 2 = 4$ ms of waiting.
:::

:::answer
$6 + 4 + 2 = $ **12 ms**.
:::

:::machine{#fig-ex-exact spec="coa-10-ex-exact" depth="quick"}
:::
::::

:::pyq{id="cse-2011-cs-44" view="row" title="100 libraries at startup" tests="fig-spin,trick-half" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-49" view="row" title="Rate and controller" tests="ex-rate,trick-half" depth="quick"}
:::
:::pyq{id="it-2007-cs-44" view="row" title="Half of 500 tracks" tests="ex-steps,trick-half" depth="quick"}
:::
:::pyq{id="it-2005-cs-81-2" view="row" title="From sector 5 to sector 4" tests="fig-count,ex-exact" depth="quick"}
:::
:::practice{id="nx-coa-10-02-q01" view="row" title="One sector at 10,000 RPM" depth="quick"}
:::
:::practice{id="nx-coa-10-02-q02" view="row" title="How fast does it turn?" depth="quick"}
:::
:::practice{id="nx-coa-10-02-q03" view="row" title="The exact wait" depth="quick"}
:::

## A whole file

**Picture it:** you fetch twenty books. If they stand side by side, you walk once. If they stand all over the library, you walk twenty times.

:::machine{#fig-file spec="coa-10-file" depth="quick"}
:::

**Rule:** ask of each piece: once, or for **every** sector? For $n$ random sectors:

$$T = n \times (\text{seek} + \text{wait} + \text{transfer})$$

For $n$ sectors in a row:

$$T = \text{seek} + \text{wait} + n \times \text{transfer}$$

And if the arm visits tracks in a given order, add its real steps:

$$T = \text{tracks moved} \times \text{step} + n \times (\text{wait} + \text{transfer})$$

::::example{#ex-file level="medium" title="A thousand sectors, two ways" depth="quick"}
7500 RPM, seek 4 ms, 400 sectors on a track. A file has 1000 sectors. How long does it take to read it if they stand anywhere, and if they stand in a row?

:::step{why="One turn is 8 ms."}
Wait 4 ms, transfer $8/400 = 0.02$ ms.
:::

:::step{why="Anywhere: all three, a thousand times."}
$1000 \times 8.02 = 8020$ ms.
:::

:::step{why="In a row: seek and wait once."}
$4 + 4 + 1000 \times 0.02 = 28$ ms.
:::

:::answer
**8.02 seconds** against **28 ms**. Here the short steps to the next track are not counted.
:::
::::

**Spot it:** “located randomly”, “contiguous”, “in the order”, “10 randomly located sectors in each of the tracks”, “initially, the head is on track 0”.

:::trick{#trick-each title="Which times go into the bracket?" depth="quick"}
Write $n \times (\ \ )$. Put into the bracket only what happens again for every sector. Everything else stands outside, once.

- **Works when:** all sectors are treated alike.
- **Fails when:** only some of them need a seek. Then make a line for each track.
- **Example:** 10 random sectors on **one** track: the seek stays outside, the wait goes in.
:::

::::example{#ex-row view="row" level="easy" title="Two tracks full" adds="seek and wait only once" depth="quick"}
7500 RPM, seek 4 ms, 400 sectors on a track. How long do 800 sectors in a row take? Moving to the next track costs nothing.

:::step{why="800 sectors are two full turns of 8 ms."}
$16$ ms of transfer.
:::

:::answer
$4 + 4 + 16 = $ **24 ms**.
:::

:::machine{#fig-ex-row spec="coa-10-ex-row" depth="quick"}
:::
::::

::::example{#ex-tour view="row" level="medium" title="From track to track" adds="the arm's real way" depth="quick"}
The arm is at track 10 and visits the tracks 25, 5, 15, in this order. One track further costs 0.5 ms. On each, 4 random sectors are read. 6000 RPM, 100 sectors on a track.

:::step{why="Up, down, up: distances, never negative."}
$15 + 20 + 10 = 45$ tracks, $22.5$ ms.
:::

:::step{why="Each of the 12 sectors waits half a turn."}
$12 \times (5 + 0.1) = 61.2$ ms.
:::

:::answer
**83.7 ms.**
:::

:::machine{#fig-ex-tour spec="coa-10-ex-tour" depth="quick"}
:::
::::

::::example{#ex-next view="row" level="gate" title="Every new track waits again" adds="the step to the next track counts" depth="quick"}
A file fills 3 neighbouring tracks. 6000 RPM, first seek 6 ms, 1 ms to the next track. After each move the disk waits half a turn. How long does the file take?

:::step{why="One turn is 10 ms. First track: seek, wait, one full turn."}
$6 + 5 + 10 = 21$ ms.
:::

:::step{why="Two more: step, wait, one full turn."}
$2 \times (1 + 5 + 10) = 32$ ms.
:::

:::answer
**53 ms.** Without the waits in between it would be 43.
:::
::::

:::pyq{id="cse-2024-2-cs-43" view="row" title="3000 random sectors" tests="fig-file,trick-each" depth="quick"}
:::
:::pyq{id="cse-2026-1-cs-49" view="row" title="Tracks 5, 12 and 7" tests="fig-ex-tour,trick-each" depth="quick"}
:::
:::practice{id="nx-coa-10-02-q04" view="row" title="500 sectors anywhere" depth="quick"}
:::
:::practice{id="nx-coa-10-02-q05" view="row" title="The same 500 in a row" depth="quick"}
:::
:::practice{id="nx-coa-10-02-q06" view="row" title="Three tracks in order" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-half title="Half a turn, not a whole one" depth="quick"}
One sector may come at once, another after a full turn. The average is **half**. For the transfer you need the whole turn again, divided by the sectors.
:::

:::trap{#trap-units title="Milliseconds and microseconds" depth="quick"}
Turns are in ms, transfers of small blocks in µs. Write everything in ms before you add. $10\ \mu\text{s} = 0.01$ ms.
:::

:::trap{#trap-back title="The arm does not go home" depth="quick"}
After track 12 the arm stands **at 12**. The way to track 7 is 5 steps, not 7. Take distances from stop to stop.
:::

:::summary{#summary}
- One access: seek + half a turn + transfer.
- One turn in ms: 60,000 divided by the RPM.
- Is the place of the disk known? Then count sectors instead of taking half a turn.
- Random sectors pay everything every time.
- Sectors in a row pay seek and wait once.
- Given tracks in order: add the distances from stop to stop.
:::
