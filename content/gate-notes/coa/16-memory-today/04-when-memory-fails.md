---
id: when-memory-fails
subject: coa
chapter: memory-today
title: When memory fails
order: 4
prerequisites: [dram-today, flash-and-ssd]
pyq_topics: []
scope: beyond
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch16_faults.py."
  - "Memory faults in a large fleet: Schroeder, Pinheiro, Weber, DRAM Errors in the Wild, Google, 2009."
  - "Drives that fail in a year: Backblaze Drive Stats, first quarter of 2026."
  - "RAID: Patterson, Gibson, Katz, A Case for Redundant Arrays of Inexpensive Disks, 1988. Codes that repair: Hamming, 1950."
updated: "2026-12-28"
---

A bit in memory falls over, from 0 to 1. Nobody touched it. Your bank balance is now 16,384 rupees higher.

On another day a drive does not start any more. It held the only copy of ten years of photos.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** Memory cells and drives fail, without a warning. The larger the machine, the more often.
- **The obvious way:** Keep everything twice.
- **Where it hurts:** That doubles the price. And if the two copies differ, **which one is right**?
- **The idea:** Store a little more than the data: a few bits that depend on all others. From them a fault can be found, and even repaired.
:::

:::terms{#terms}
- **Parity bit:** One more bit, chosen so that the number of 1s is even.
- **ECC:** Error-correcting code. Check bits that also tell which bit is wrong.
- **SECDED:** Single error correction, double error detection. What server memory does.
- **XOR, ⊕:** 1 if the number of 1s is odd. Adding bits without a carry.
- **RAID:** Several drives that work as one and survive the loss of a drive.
:::

## How often does it happen?

- **Memory:** Google watched its servers for two and a half years. More than **8 in 100 modules** had errors in a year. Mostly the chip was damaged, more seldom a particle had passed by.
- **Drives:** Among some 340,000 hard drives of the storage company Backblaze, about **1.2 in 100** fail in a year.

::::example{#ex-fleet level="easy" title="One drive, ten thousand drives" depth="quick"}
In a year 1.2 of 100 drives fail. A data centre has 10,000. How many must be changed in a month?

:::step{why="The share of all drives, in a year."}
$10{,}000 \times 1.2 / 100 = 120$.
:::

:::step{why="Spread over twelve months."}
$120 / 12 = 10$.
:::

:::answer
**Ten a month.** At home it is bad luck. In a data centre it is Tuesday.
:::
::::

## Memory that repairs itself

**Picture it:** a class walks in rows of two. If one child is left alone at the end, somebody is missing. You know it at once, but not who.

That is a parity bit. It notices **one** wrong bit. Two wrong bits cancel out, and it notices nothing.

Now count in several groups that overlap. Each bit belongs to a different set of groups, so the groups that complain **spell its place**:

:::machine{#fig-checks spec="coa-16-checks" depth="quick"}
:::

- Check 1 counts all places whose number contains a 1 in binary, check 2 those with a 2, and so on.
- **One wrong bit:** the red checks add up to its place. It is turned round, and the program never hears of it.
- **Two wrong bits:** some checks are red, but the count over all is even. The computer stops rather than going on with a wrong number.

**Rule:** to find one wrong bit among $m$ data bits, $r$ check bits are needed with $2^r \ge m + r + 1$. One more tells one fault from two.

::::example{#ex-bits level="medium" title="Check bits for one word" depth="quick"}
Main memory hands out words of 64 bits. How many check bits does each need, for repairing one and noticing two?

:::step{why="Try r. The checks must be able to spell every place, and also “all is well”."}
$r = 6$: $2^6 = 64$, but $64 + 6 + 1 = 71$. Too few.
$r = 7$: $2^7 = 128 \ge 64 + 7 + 1 = 72$. Enough.
:::

:::step{why="One more for the count over all."}
$7 + 1 = 8$.
:::

:::answer
**8 check bits, 72 in all.** One eighth more memory, not twice as much.
:::
::::

You can see these 8 bits. Tap the parts of the module:

:::lab{lab="module-parts"}
:::

## Four drives that work as one

A whole drive is more than one bit. But here we have a great advantage: we **know** which one is dead. Then a single sum is enough.

**Picture it:** three friends pay a bill of 900 together. You know the total and what two of them paid. So you know what the third paid.

The word HOLIDAYS lies on four drives. Pull one out, look at the sum below, then pull out another one:

:::lab{lab="pull-a-drive"}
:::

- **RAID 0:** The pieces lie on all drives in turn. That is fast, but one dead drive destroys everything.
- **RAID 1:** Each drive has a twin.
- **RAID 5:** One piece in each row is P, the XOR of the others. It moves from drive to drive, so that no drive has to write all the sums.
- **RAID 6:** Two different sums, P and Q. Any two drives may fail.

**Rule:** $P = D_1 \oplus D_2 \oplus D_3$. Whatever single piece is missing, it is the XOR of all the others.

| Four drives | Room for data | May fail |
|---|---|---|
| RAID 0 | 4 drives | none |
| RAID 1, in pairs | 2 drives | one, or two of different pairs |
| RAID 5 | 3 drives | any one |
| RAID 6 | 2 drives | any two |

::::example{#ex-xor level="easy" title="Work out a lost piece" depth="quick"}
Drives 1 and 3 hold $1011$ and $0110$. The sum P on drive 4 is $0111$. What was on drive 2?

:::step{why="XOR of all that is left, column by column: 1 where the number of 1s is odd."}
$1011 \oplus 0110 = 1101$
:::

:::step{why="And the sum."}
$1101 \oplus 0111 = 1010$
:::

:::answer
**1010.** Check: $1011 \oplus 1010 \oplus 0110 = 0111$, which is P.
:::
::::

::::example{#ex-room level="easy" title="How much room is left?" depth="quick"}
Eight drives of 10 TB each. How much data fits with RAID 5, and how much with RAID 6?

:::step{why="RAID 5 gives up the room of one drive."}
$(8 - 1) \times 10 = 70$ TB.
:::

:::step{why="RAID 6 gives up two."}
$(8 - 2) \times 10 = 60$ TB.
:::

:::answer
**70 TB and 60 TB.** The more drives, the smaller the share that is given up.
:::
::::

## Nothing is free

If one letter changes, its sum must change too:

:::machine{#fig-change spec="coa-16-change" depth="quick"}
:::

With RAID 5, one small change costs **four** accesses: read the old piece and the old P, write the new ones. That is why databases that change a lot often use RAID 1.

:::intuition{#picture title="Keep this picture" depth="quick"}
A check bit is a witness who saw everything, but remembers only odd or even. One witness knows **that** something is wrong. Several, who each watched another part, know **where**.
:::

:::world{#world}
- **A RAID is no backup:** Delete a file, and it is deleted on all drives at once. Fire and thieves take all of them too. A copy must be somewhere else.
- **The dangerous days:** After a change, the new drive is filled from all the others. With large drives this takes many hours, and in this time RAID 5 cannot lose another one. That is why RAID 6 exists.
- **Your laptop:** Most have no ECC for the main memory. DDR5 chips repair single bits inside the chip, but do not watch over the way to the processor.
- **The same idea elsewhere:** Hamming's code is from 1950. Relatives of it are in every SSD, on every CD, in QR codes and in the signals of space probes.
:::

## The next wall

You now know what a memory cell does, what it costs to move a number, and how it survives a fault. But who can build a chip with hundreds of layers, and straight holes through all of them? The next chapter goes into the factory.

:::practice{id="nx-coa-16-04-q01" view="row" title="Two bits fall over" depth="quick"}
:::
:::practice{id="nx-coa-16-04-q02" view="row" title="Which bit is it?" depth="quick"}
:::
:::practice{id="nx-coa-16-04-q03" view="row" title="Work out a lost piece" depth="quick"}
:::
:::practice{id="nx-coa-16-04-q04" view="row" title="Room on six drives" depth="quick"}
:::
:::practice{id="nx-coa-16-04-q05" view="row" title="Which are true?" depth="quick"}
:::

:::summary{title="On one screen"}
- One parity bit notices one wrong bit, but does not know which.
- Overlapping checks spell the place of the wrong bit. Server memory: 8 check bits for 64.
- RAID 0 is fast and unsafe, RAID 1 keeps twins, RAID 5 one sum, RAID 6 two.
- A missing piece is the XOR of all others in its row.
- One small change costs four accesses with RAID 5. And a RAID is no backup.
:::
