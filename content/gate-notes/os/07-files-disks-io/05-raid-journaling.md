---
id: raid-journaling
subject: os
chapter: files-disks-io
title: "RAID and crash consistency"
order: 5
prerequisites: [file-systems, file-allocation]
pyq_topics: [os/files]
est_minutes: 90
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every RAID capacity, parity bit, GF(2^8) product, rebuild time, journal write count and fsck repair is computed by content/gate-notes/_checks/os/oslib_c7_05.py and re-checked in ch7_l05_raid-and-journaling.py."
  - "The POSIX parity program shown in the lesson is compiled with gcc in ch7_l05_raid-and-journaling.py and its printed output is asserted byte for byte."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 12 (mass-storage structure: disks, disk scheduling and RAID levels) and ch. 13-14 (file-system interface and implementation, recovery and journaling)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., ch. 5 (input/output: disk hardware and RAID) and ch. 4 (file systems)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., ch. 11 (I/O management and disk scheduling, RAID) and ch. 12 (file management: consistency and recovery)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, ch. 37 (hard disk drives), ch. 38 (RAID), ch. 42 (crash consistency: fsck and journaling) and ch. 43 (log-structured file systems)."
  - "Hailperin, Operating Systems and Middleware (CC BY-SA), ch. 9 (file systems: journaling and crash recovery)."
  - "POSIX / Linux man pages (fsync(2)) and xv6 (MIT), fs.c and log.c, for write ordering and the write-ahead log."
  - "PYQs from src/gate/questions.json: cse-1999-a-43; its key is re-derived in ch7_l05_raid-and-journaling.py."
updated: "2026-12-03"
---

Picture a small shop that keeps its only ledger in one notebook. If that notebook burns, the shop
loses every record it has. Now picture ten shops on the same street, each keeping a copy of the same
ledger: a fire in one shop changes nothing for the others. And picture a third shop that, instead of
copying the whole ledger, keeps only a one-line checksum of every page — enough to reconstruct any
single lost page from the other nine. Those are the two ideas behind **RAID**: spread data over many
disks (**striping**) for speed, and add **mirroring** or **parity** for fault tolerance.

The second half of this lesson is about a different failure: not a dead disk, but a **power cut in
the middle of a write**. A file update touches several on-disk structures at once, and a crash between
two of those writes leaves them contradicting each other. We will see exactly how that happens, how
**fsck** repairs it at the next boot, and how **journaling** (a write-ahead log) makes tearing
impossible in the first place.

This lesson is beyond the GATE syllabus, but GATE has asked the one conceptual question about it
(1999), and the ideas — redundancy, XOR, write-ahead — show up in interviews and in the virtual-memory
and database courses.

## Where this fits

This lesson builds on [file systems](lesson:file-systems) and [file allocation](lesson:file-allocation):
you should know that a disk is a row of numbered **blocks**, that the file system keeps structures like
the inode, the data bitmap and the directory on those blocks, and that every one of those structures
lives in blocks that can be read or written only one at a time. The disk-scheduling lesson of this
chapter shows how the arm visits those blocks; this lesson shows what happens when several disks are
used together, and what happens when the power dies mid-write.

:::table{#radar title="GATE radar: RAID and crash consistency" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 1 (1999, MSQ, 2 marks) |
| Pattern 1 | What RAID is for: fault tolerance and high speed (1999) — everything else on this topic is beyond the GATE syllabus |
| What examiners test | Only the purpose of RAID; the numerical RAID and journaling material is university-course depth, taught here in full |
:::

## Why disks fail, and what that costs

:::intuition{#disk-failure title="A thousand disks in a data centre" depth="standard"}
A single modern disk has a mean time between failures (MTBF, often quoted as MTTF) of roughly
100,000 hours — about 11 years. That sounds safe until you run 1,000 disks: then one disk dies every
100 hours, about five a month. Failure is not a rare accident; at scale it is a daily event. So the
question is never "will a disk fail?" but "when it fails, what breaks?". RAID is the answer to the
second question.
:::

:::definition{#raid-def term="RAID" depth="standard"}
**RAID** (Redundant Array of Independent Disks, also called Inexpensive Disks) is a technique that
combines several physical disks into one logical unit the operating system sees as a single disk. The
**RAID level** fixes how data is laid out across the disks:

- **striping** — split the data into chunks and write chunk $i$ to disk $i \bmod n$;
- **mirroring** — write every block to two disks;
- **parity** — store, per group of blocks, an extra block computed so that any one lost block can be
  recomputed from the rest.

The OS (or a RAID controller) manages the array; to the file system it looks like one big, fast,
more reliable disk.
:::

:::note{#raid-gate title="Why this matters in GATE" depth="quick"}
GATE 1999 (embedded in full below) asks what RAID configurations are used to provide: **fault
tolerance** and **high speed** — never higher data density, because density is a property of each
disk's platters, not of the array. **Common mistake:** answering "high capacity": redundancy always
*reduces* usable capacity.
:::

::::example{#ex-mttf level="easy" title="Why one disk is not enough" depth="quick"}
A disk has MTTF 100,000 hours. (a) What is the expected time to the first failure among 1,000 such
disks? (b) How many failures per year is that, roughly?

:::step{why="Failures of independent disks add up: with 1,000 disks, the rate is 1,000 times one disk's rate."}
Rate $= 1000 / 100{,}000$ per hour $= 0.01$ per hour, so the mean time to the first failure is
$1/0.01 = 100$ hours.
:::

:::step{why="Per year: 100 hours each, and a year has 8,760 hours."}
$8760 / 100 \approx 87.6$ failures per year — about one every 4 days.
:::

:::answer
(a) 100 hours. (b) about 88 failures a year. At data-centre scale, disk failure is routine, which
is exactly why RAID exists.
:::
::::

## The three primitives: striping, mirroring, parity

Think of a warehouse with four conveyor belts (the disks) and a row of boxes (the data chunks).
**Striping** means box $i$ goes on belt $i \bmod 4$, so all four belts move at once when you ship a
large order. **Mirroring** means every box is packed twice, once for belt A and once for belt B.
**Parity** means that for every four boxes you pack a fifth "checksum box" that can rebuild any one
missing box.

:::definition{#stripe-def term="Striping and the stripe unit" depth="standard"}
In **striping**, the disk array is divided into **chunks** (also called **stripes units** or
**stripe elements**) of a fixed size, typically 16–256 KB. Chunk $i$ of the logical disk is stored on
physical disk $i \bmod n$, at stripe row $\lfloor i/n \rfloor$. A **stripe** is one row: the set of
chunks $\{kn, kn+1, \dots, kn+n-1\}$ that sit on the $n$ disks at the same row. Striping alone is
**RAID 0**.
:::

:::viz{#stripe-viz spec="os-raid-and-journaling-stripe" mode="animate" depth="standard"}
:::

:::definition{#mirror-def term="Mirroring" depth="standard"}
In **mirroring**, every write goes to **two** disks (a mirror pair), so the two disks hold identical
copies. A read can be served from either disk — the controller picks the one whose head is closer.
Mirroring alone is **RAID 1**.
:::

:::viz{#mirror-viz spec="os-raid-and-journaling-mirror" mode="animate" depth="standard"}
:::

:::definition{#parity-def term="Parity" depth="standard"}
In **parity** protection, each stripe stores one extra **parity block** $P$ computed as the bitwise
XOR of the stripe's data blocks: $P = D_0 \oplus D_1 \oplus \dots \oplus D_{k-1}$. Because XOR is its
own inverse, any ONE missing block — data or parity — equals the XOR of all the others. Parity with
a dedicated parity disk is **RAID 4**; parity rotated across all disks is **RAID 5**.
:::

:::note{#primitives-gate title="Why this matters in GATE" depth="quick"}
Every RAID level is just a combination of these three primitives, so every question reduces to:
which disks hold data, which hold copies/parity, and how many disks can die. **Common mistake:**
thinking a level does something it does not — RAID 0 has no redundancy at all, and RAID 1 halves
capacity.
:::

::::example{#ex-stripe-map level="easy" title="Where does chunk 11 live?" depth="quick"}
An array of 5 disks stripes chunks round-robin. Which disk holds chunk 11, and in which stripe row?

:::step{why="Chunk i lives on disk i mod n."}
Disk $= 11 \bmod 5 = 1$. Row $= \lfloor 11/5 \rfloor = 2$.
:::

:::answer
Chunk 11 is on disk 1, stripe row 2 (chunks 10–14 form that row).
:::
::::

::::example{#ex-stripe-time level="medium" title="Parallel read speed" depth="standard"}
Four disks are striped; reading one chunk from one disk takes 10 ms. How long does it take to read
chunks 0–3, and chunks 0–5? Compare with one disk.

:::step{why="Chunks 0-3 sit one per disk, so all four read in parallel: one round of 10 ms."}
$\lceil 4/4 \rceil \times 10 = 10$ ms.
:::

:::step{why="Chunks 0-5 need ceil(6/4) = 2 rounds (four disks, then one)."}
$\lceil 6/4 \rceil \times 10 = 20$ ms.
:::

:::step{why="One disk reads all chunks in sequence."}
$4 \times 10 = 40$ ms and $6 \times 10 = 60$ ms.
:::

:::answer
10 ms and 20 ms with striping, against 40 ms and 60 ms on one disk — up to 4× faster for large
transfers. Small requests that fit in one chunk gain nothing, which is why the chunk size is chosen
to match typical request sizes.
:::
::::

## The six standard levels

:::viz{#levels-viz spec="os-raid-and-journaling-levels" mode="animate" depth="standard"}
:::

:::definition{#levels-def term="RAID levels 0, 1, 4, 5, 6, 10" depth="standard"}
With $n$ disks of $d$ bytes each:

| Level | Layout | Usable capacity | Failures survived |
|:--|:--|--:|--:|
| 0 | striping only | $n \cdot d$ | 0 |
| 1 | mirror pairs | $d$ per pair ($n/2$ pairs) | 1 per pair |
| 4 | stripes + one dedicated parity disk | $(n-1)\,d$ | 1 |
| 5 | stripes + parity rotated over all disks | $(n-1)\,d$ | 1 |
| 6 | stripes + two parity blocks (P and Q) | $(n-2)\,d$ | 2 |
| 10 | stripe of mirror pairs | $(n/2)\,d$ | 1 per pair |
:::

The capacity column is the one GATE-style numericals come from, and the failure column is the one
"which level should we use" questions come from.

:::viz{#capacity-viz spec="os-raid-and-journaling-capacity" mode="animate" depth="standard"}
:::

:::viz{#failures-viz spec="os-raid-and-journaling-failures" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** only the conceptual side is on the syllabus (1999, below), but the capacity
formula $(n-1)d$ for parity levels and $d$ for mirroring is the same arithmetic everywhere. *Common
mistake:* forgetting that the array's capacity is limited by the **smallest** disk — a 4-disk RAID 5
with three 2 TB and one 1 TB disk gives only $3 \times 1$ TB $= 3$ TB.

::::example{#ex-raid5-cap level="medium" title="Five 2 TB disks in RAID 5" depth="standard"}
What is the usable capacity and fault tolerance of a RAID 5 array of five 2 TB disks?

:::step{why="RAID 5 spends one disk's worth of every array on parity."}
Usable $= (n-1)\,d = 4 \times 2 = 8$ TB.
:::

:::step{why="One parity block per stripe recovers any single lost disk."}
Survives exactly 1 disk failure; a second failure during the rebuild loses the array.
:::

:::answer
8 TB usable, survives 1 failure. Raw capacity was 10 TB, so 20% is spent on parity.
:::
::::

::::example{#ex-raid6-cap level="medium" title="Eight 4 TB disks in RAID 6" depth="standard"}
Usable capacity and fault tolerance?

:::step{why="RAID 6 spends two disks on P and Q parity."}
Usable $= (n-2)\,d = 6 \times 4 = 24$ TB.
:::

:::answer
24 TB usable, survives any 2 simultaneous failures. This is the level chosen when the rebuild
window of RAID 5 is considered too risky (next sections).
:::
::::

::::example{#ex-raid10-cap level="medium" title="Four 4 TB disks in RAID 10" depth="standard"}
Usable capacity and fault tolerance?

:::step{why="RAID 10 = stripe of mirror pairs: two pairs, each pair holds one copy."}
Usable $= (n/2)\,d = 2 \times 4 = 8$ TB.
:::

:::step{why="Each pair tolerates losing one of its two disks."}
Survives one failure per pair — with 4 disks that is up to 2 failures, IF they are in different pairs.
:::

:::answer
8 TB usable, survives one failure per mirror pair. Losing both disks of the same pair loses the array.
:::
::::

:::trick{#trick-capacity title="Shortcut: capacity in one line" depth="standard"}
Count the disks that hold real data: RAID 0 → all $n$; RAID 1 → 1 per pair; RAID 4/5 → $n-1$;
RAID 6 → $n-2$; RAID 10 → $n/2$. Multiply by the **smallest** disk's size. *Worked use:* 6 disks of
1 TB: R0 6 TB, R5 5 TB, R6 4 TB, R10 3 TB — the answer is always "data disks × smallest disk".
:::

:::trap{#trap-smallest-disk title="Mixed disk sizes" depth="standard"}
In any parity or mirror array, every disk is treated as if it were the size of the **smallest** one;
the leftover space on bigger disks is wasted. GATE-style numericals sometimes hide this. Also: RAID is
**not a backup** — mirroring copies corruption and deletion just as faithfully as good data.
:::

## RAID 4 vs RAID 5: why the parity disk must rotate

Picture a toll booth where every car must pay at one specific booth (RAID 4): that booth becomes the
bottleneck no matter how many other booths are free. Now rotate the toll collector across booths
each hour (RAID 5): the load spreads out.

:::viz{#raid5-viz spec="os-raid-and-journaling-raid5" mode="animate" depth="standard"}
:::

:::definition{#small-write term="The small-write penalty" depth="standard"}
A **small write** is a write smaller than one stripe. With parity, updating one data block $D_i$
requires the new parity $P' = P \oplus D_i^{old} \oplus D_i^{new}$, so the controller must **read the
old data block and the old parity**, then **write the new data block and the new parity**: 2 reads +
2 writes. In RAID 4 all those parity reads/writes hit the single parity disk; in RAID 5 they spread
over all disks. A **large (full-stripe) write** computes parity directly from the new data and skips
the reads entirely.
:::

::::example{#ex-small-write level="medium" title="Counting a small write's accesses" depth="standard"}
A RAID 5 array gets a write of one chunk. How many disk accesses does it cost, and why? What does a
full-stripe write (one chunk to every disk) cost?

:::step{why="New parity needs the old data and old parity: P' = P ⊕ D_old ⊕ D_new."}
2 reads (old data, old parity) + 2 writes (new data, new parity) = 4 accesses.
:::

:::step{why="A full-stripe write has all new data blocks, so P' = XOR of the new blocks directly."}
$n$ writes, 0 reads.
:::

:::answer
4 accesses for a small write (that is the read-modify-write penalty), $n$ writes for a full-stripe
write. This is why RAID 5 is preferred for large sequential I/O and RAID 10 for many small writes.
:::
::::

::::example{#ex-parity-bottleneck level="gate" title="RAID 4's parity disk vs RAID 5" depth="standard"}
100 independent small writes arrive at a 5-disk array. How many of them touch the parity disk in
RAID 4, and how are they distributed in RAID 5?

:::step{why="In RAID 4 every small write updates the one parity disk."}
All 100 parity updates hit the same disk — it can do at most ~100 IOPS while the 4 data disks idle.
:::

:::step{why="In RAID 5 the parity block rotates one disk left per stripe, so parity updates spread evenly."}
About $100/5 = 20$ parity updates per disk; all five disks share the load.
:::

:::answer
RAID 4: 100 on one disk (the bottleneck). RAID 5: about 20 per disk. Same capacity, same single-failure
tolerance — the rotation is the entire difference.
:::
::::

## Parity computed bit by bit

:::intuition{#xor-analogy title="The torn receipt" depth="standard"}
Suppose three friends each write a number on a slip, and you keep a fourth slip with the XOR of the
three. If any one slip is lost, you can recompute it: the XOR of the other three. XOR is addition
without carry — flipping a bit twice cancels it — so the "checksum" slip always balances the set.
:::

:::viz{#parity-viz spec="os-raid-and-journaling-parity" mode="animate" depth="standard"}
:::

:::theorem{#xor-recovery name="One parity block recovers any single lost block" depth="standard"}
If $P = D_0 \oplus D_1 \oplus \dots \oplus D_{k-1}$, then for any index $j$,
$D_j = P \oplus \bigoplus_{i \ne j} D_i$. In particular $D_0 \oplus D_1 \oplus \dots \oplus D_{k-1}
\oplus P = 0$.
:::

:::proof{#xor-recovery-proof of="xor-recovery" depth="standard"}
XOR is associative and commutative, and every element is its own inverse ($x \oplus x = 0$). So
XOR-ing all $k+1$ blocks gives $D_j \oplus (D_j \oplus \text{rest}) = 0$ for the lost block's slot.
Rearranging, $D_j$ equals the XOR of all the others — the parity block included. No matter which
single block is lost, the same computation recovers it.
:::

Here is the same computation in C — small and complete. It XORs three 4-byte blocks into a parity
block, then recovers a "lost" middle block from the other three, and prints everything as bits:

```c
#include <stdio.h>

static void show(const char *name, const unsigned char *b, int n) {
    printf("%s = ", name);
    for (int i = 0; i < n; i++)
        for (int bit = 7; bit >= 0; bit--)
            putchar((b[i] >> bit) & 1 ? '1' : '0');
    printf("\n");
}

int main(void) {
    unsigned char d0[4] = {0xD3, 0xB5, 0x6C, 0x00};
    unsigned char d1[4] = {0x66, 0x3C, 0x0F, 0x00};
    unsigned char d2[4] = {0x0A, 0x96, 0x33, 0x00};
    unsigned char p[4] = {0}, r[4] = {0};
    for (int i = 0; i < 4; i++) {
        p[i] = d0[i] ^ d1[i] ^ d2[i];      /* parity block          */
        r[i] = d0[i] ^ d2[i] ^ p[i];       /* rebuild the lost d1   */
    }
    show("D0", d0, 4); show("D1", d1, 4); show("D2", d2, 4);
    show("P ", p, 4);  show("recovered D1", r, 4);
    return 0;
}
```

On Linux it prints exactly:

```text
D0 = 11010011101101010110110000000000
D1 = 01100110001111000000111100000000
D2 = 00001010100101100011001100000000
P  = 10111111000111110101000000000000
recovered D1 = 01100110001111000000111100000000
```

Both checks compile and run this program; the printed output is asserted byte for byte, and
`recovered D1` is bit-for-bit `D1`.

::::example{#ex-parity-compute level="easy" title="Compute the parity block" depth="quick"}
Three 8-bit data blocks are $D_0 = 11010011$, $D_1 = 10110101$, $D_2 = 01101100$. Compute $P$.

:::step{why="XOR column by column; XOR is addition without carry."}
$1\oplus1\oplus0=0$, $1\oplus0\oplus1=0$, $0\oplus1\oplus1=0$, $1\oplus1\oplus0=0$, $0\oplus0\oplus1=1$,
$0\oplus1\oplus1=0$, $1\oplus0\oplus0=1$, $1\oplus1\oplus0=0$.
:::

:::answer
$P = 00001010$. Check: XOR of all four blocks is $00000000$.
:::
::::

::::example{#ex-parity-recover level="medium" title="Recover the lost block" depth="standard"}
In a RAID 5 stripe, disk 1 fails. The survivors are $D_0 = 11010011$, $D_2 = 01101100$ and
$P = 00001010$. Recover $D_1$.

:::step{why="The theorem: the lost block is the XOR of all survivors, parity included."}
$D_1 = D_0 \oplus D_2 \oplus P = 11010011 \oplus 01101100 \oplus 00001010$.
:::

:::step{why="Column by column: e.g. bit 0: 1⊕0⊕0 = 1; bit 4: 0⊕1⊕1 = 0."}
$D_1 = 10110101$ — exactly the block that was lost.
:::

:::answer
$D_1 = 10110101$, recovered bit for bit from three survivors.
:::
::::

:::trick{#trick-parity title="Shortcut: parity updates without reading the old block" depth="standard"}
When a data block $D_i$ is overwritten, the new parity is $P' = P \oplus D_i^{old} \oplus D_i^{new}$
— you still need the OLD data block. But if you keep the old block in memory (the write was just
issued), no read is needed at all. *Worked use:* $P = 00001010$, $D_1$ changes from $10110101$ to
$00000000$: $P' = 00001010 \oplus 10110101 \oplus 00000000 = 10111111$. Verify by XOR-ing all four
new blocks: they give zero.
:::

## Rebuilding a failed disk

When a disk in a parity array dies, the array keeps running in **degraded mode** — every read of a
chunk on the dead disk is served by XOR-ing the other disks' chunks in that stripe. Then a
replacement disk is inserted and **rebuilt**: every stripe is read, the missing block is recomputed
by XOR, and written to the new disk.

:::viz{#rebuild-viz spec="os-raid-and-journaling-rebuild" mode="animate" depth="standard"}
:::

:::definition{#rebuild-def term="Rebuild and the degraded window" depth="standard"}
The **rebuild time** is the time to rewrite the failed disk's whole contents onto the replacement at
the array's sustained rebuild rate: $t_{rebuild} = \text{disk size} / \text{rebuild rate}$. During the
whole rebuild the array is **degraded**: for RAID 5 a second failure loses all data, because there is
no parity left to recover from.
:::

::::example{#ex-rebuild-time level="medium" title="How long is the degraded window?" depth="standard"}
A 4 TB disk in a RAID 5 array fails and is replaced. The controller rebuilds at a sustained 200 MB/s.
How long is the array degraded?

:::step{why="Rebuild time = capacity / rate."}
$t = 4 \times 10^{12} \,B / (200 \times 10^6 \,B/s) = 20{,}000$ s.
:::

:::step{why="Convert to hours."}
$20{,}000 / 3600 \approx 5.56$ hours.
:::

:::answer
20,000 s ≈ 5.6 hours of degraded operation. If the array's disks have MTTF 100,000 h each, with 7
surviving disks the chance of another failure during those 5.6 h is roughly
$7 \times 5.6 / 100{,}000 \approx 0.04\%$ per rebuild — small, but it grows with array size and with
slower rebuilds, which is why RAID 6 exists.
:::
::::

:::trap{#trap-rebuild-risk title="The rebuild is the dangerous time" depth="standard"}
Most RAID 5 data losses happen not when the first disk fails (the array survives that) but during
the rebuild, when a second disk fails. Big disks and slow rebuilds make the window long. This is the
standard argument for RAID 6 on large arrays.
:::

## RAID 6: two parity blocks

RAID 6 keeps, per stripe, the XOR parity $P$ (as in RAID 5) plus a second parity block $Q$ computed
with **Reed–Solomon codes over GF(2\^8)** — arithmetic on bytes where multiplication is carry-less
modulo the polynomial $x^8+x^4+x^3+x^2+1$. With data bytes $D_0, \dots, D_{k-1}$,
$Q = \bigoplus_i g^i \cdot D_i$ in GF(2\^8), where $g = 2$ and $g^i$ is the $i$-th power of 2 in the
field. Any **two** lost blocks can then be solved for, so the array survives two simultaneous
failures at $(n-2)d$ capacity.

::::example{#ex-raid6-q level="medium" title="One Q-parity byte in GF(2^8)" depth="standard"}
A stripe has data bytes $D_0 = 1$, $D_1 = 2$, $D_2 = 4$ (as integers). Compute the Q byte with
coefficients $g^0, g^1, g^2 = 1, 2, 4$.

:::step{why="GF(2^8) multiply: 1·1 = 1, 2·2 = 4, 4·4 = 16 (no carries)."}
$Q = 1 \oplus 4 \oplus 16$.
:::

:::step{why="XOR is addition in GF(2)."}
$Q = 1 \oplus 4 \oplus 16 = 21 = 0x15$.
:::

:::answer
$Q = 0x15$. In the field, $x^8 = 0x1D$ (the polynomial's low byte), so e.g. $0x80 \cdot 2 = 0x1D$ —
ordinary integer arithmetic would say 256, which overflows a byte.
:::
::::

## RAID 10 (and 01)

:::viz{#raid10-viz spec="os-raid-and-journaling-raid10" mode="animate" depth="standard"}
:::

RAID 10 is "1 + 0": first mirror pairs (RAID 1), then stripe across the pairs (RAID 0). It gives
parallel reads AND writes across pairs, survives one failure per pair, and costs half the capacity.
It is the standard choice for databases that need both speed and safety on small-to-medium data.
RAID 01 (mirror of stripes) is the reverse composition: stripe first, then mirror the whole stripe —
it survives one failure but a second failure in the same stripe copy can kill it, so RAID 10 is
usually preferred.

:::note{#raid10-gate title="Why this matters in GATE" depth="quick"}
If a question pairs "fast AND fault-tolerant", the answer is RAID 10, not RAID 5. **Common mistake:**
quoting RAID 5's $(n-1)d$ for RAID 10 — mirroring halves capacity, so it is $(n/2)d$.
:::

## Choosing a level in practice

Think of buying insurance: you pay capacity (money) to survive failures (accidents), and you choose
the cheapest policy that covers the accidents you actually fear. The same arithmetic picks a RAID
level.

:::definition{#choose-def term="A decision rule for picking a level" depth="standard"}
1. Need speed only, data is disposable (scratch, caches): **RAID 0**.
2. Small, critical data; can afford 2× writes and ½ capacity: **RAID 1**.
3. General server storage; want the best capacity per surviving disk: **RAID 5** — as long as the
   rebuild window is acceptable.
4. Large arrays where a second failure during rebuild is a real risk: **RAID 6**.
5. Databases needing many fast small writes AND fault tolerance: **RAID 10**.

Where the array is managed — a hardware RAID controller with its own cache, or software RAID inside
the OS (Linux md) — does not change the levels or the arithmetic; it changes performance and who
does the rebuilding.
:::

::::example{#ex-choose-level level="gate" title="Pick the level" depth="standard"}
A server has six 1 TB disks. The data must survive **two** simultaneous disk failures. Which level,
and what usable capacity?

:::step{why="Only RAID 6 survives two failures."}
RAID 6 it is.
:::

:::step{why="Capacity = (n−2) × smallest disk."}
$(6-2) \times 1 = 4$ TB.
:::

:::answer
RAID 6, 4 TB usable. (RAID 5 would give 5 TB but survives only one failure; RAID 10 would give 3 TB
and survives one per pair — two failures in the same pair would kill it.)
:::
::::

:::note{#choose-gate title="Why this matters in GATE" depth="quick"}
"Which level survives $k$ disk failures" is a one-line lookup: 0→0, 1/4/5→1, 6→2, 10→1 per pair.
**Common mistake:** saying RAID 5 survives two failures — the second one usually arrives during the
rebuild, which is exactly when there is no redundancy left.
:::

## Crash consistency: when the power dies mid-write

Picture a ledger clerk who must record a sale in three places: the day book, the stock card, and the
cash box. If the power dies after the day book but before the cash box, the ledger says one thing and
the cash says another — and nobody knows which write was lost. A file system has the same problem.

:::definition{#crash-def term="Crash consistency" depth="standard"}
A file-system update usually touches **several on-disk structures** (e.g. appending a block touches the
directory entry if the file is new, the inode bitmap, the inode, the data bitmap and the data block).
If the machine crashes after only some of those writes reach the disk, the structures can contradict
each other — the file system is **inconsistent**. **Crash consistency** is the property that after any
crash and reboot, the on-disk structures are consistent again.
:::

:::viz{#crash-viz spec="os-raid-and-journaling-crash" mode="animate" depth="standard"}
:::

::::example{#ex-crash-state level="medium" title="What exactly is torn?" depth="standard"}
Appending block 5 to a new file `hello` writes, in order: directory entry, inode bitmap, inode
("size 1, block 5"), data bitmap (block 5 used), data block. The power dies after the third write.
Describe the on-disk state and the two dangers.

:::step{why="Writes 1-3 landed: dir has hello -> inode 0, inode 0 is allocated, inode 0 claims block 5."}
Writes 4-5 never happened: the data bitmap still says block 5 is FREE and the data block holds
whatever was there before.
:::

:::step{why="Danger 1: the file reads garbage for block 5 (old contents of a free block)."}
The inode points at a block whose contents were never written.
:::

:::step{why="Danger 2: the allocator may hand block 5 to another file — two files now share one block."}
The bitmap says free, so a later allocation can reuse it; writes then corrupt the first file.
:::

:::answer
The inode and the data bitmap contradict each other (used vs free). The file reads garbage, and the
block can be double-allocated. A crash at a different point tears a different pair of structures —
the fundamental problem is that the update was not atomic.
:::
::::

## fsck: detect and repair at boot

:::intuition{#fsck-analogy title="The auditor who re-reads everything" depth="standard"}
After a suspected error in the ledgers, an auditor cannot know which entry is wrong, so she re-reads
ALL of them and fixes every mismatch she finds. That is **fsck**: at boot, after a crash, it scans
every on-disk structure, finds contradictions, and repairs them using fixed rules about which
structure is authoritative.
:::

:::definition{#fsck-def term="fsck" depth="standard"}
**fsck** (file system check) scans the superblock, the inode bitmaps, the data bitmaps, all inodes and
all directory entries, and repairs inconsistencies, typically: an allocated inode whose bitmap bit
is clear → set the bit; an inode referencing a block the bitmap calls free → set the block's bit
(trusting the inode); a block marked used but referenced by no inode → free it; a directory entry
pointing at an unallocated inode → remove the entry; an allocated but empty inode → free it.
:::

:::viz{#fsck-viz spec="os-raid-and-journaling-fsck" mode="animate" depth="standard"}
:::

::::example{#ex-fsck-repair level="easy" title="fsck fixes the torn append" depth="quick"}
After the crash of the previous example (inode 0 claims block 5, data bitmap says free), what does
fsck do, and what is the state afterwards?

:::step{why="fsck trusts the inode table as authoritative and scans all structures."}
It finds inode 0 referencing block 5 while the data bitmap's bit 5 is 0.
:::

:::step{why="Repair rule: set the data bitmap bit."}
Data bitmap bit 5 becomes 1; the structures now agree.
:::

:::answer
fsck sets data bitmap[5] = 1 (one repair). The file system is consistent; block 5's contents are
still garbage, but it is no longer double-allocated. The mirror case — bitmap says used, no inode
references the block — is repaired by freeing the block.
:::
::::

::::example{#ex-fsck-dangling level="medium" title="A dangling directory entry" depth="standard"}
A crash leaves the directory containing `ghost -> inode 3`, but inode 3 was never allocated (its
bitmap bit is 0 and the inode is empty). What does fsck do?

:::step{why="The entry points at an unallocated inode — following it would read a garbage inode."}
fsck removes the directory entry.
:::

:::answer
The entry `ghost` is deleted. Additionally, if the inode bitmap had said "allocated" while the
inode was empty, fsck would free the inode. Both repairs are in the check's MiniFS model.
:::
::::

:::trap{#trap-fsck-cost title="fsck is correct but slow" depth="standard"}
fsck must read the **entire** disk to find every inconsistency, so booting after an unclean shutdown
can take minutes to hours on a large disk. It also cannot fix everything (a torn data block's contents
are unrecoverable). The fix is not a faster fsck but not needing it — journaling, next section.
:::

## Journaling: write-ahead logging

:::intuition{#wal-analogy title="The lab notebook" depth="standard"}
A chemist never writes results only in the final report: she first writes them in a lab notebook, and
only later copies them into the report. If the power dies, the notebook still says exactly what was
meant to happen. A **journal** (write-ahead log, WAL) is the file system's lab notebook: updates are
written to the log and committed there BEFORE they are applied to the real structures.
:::

:::definition{#journal-def term="Journaling (write-ahead log)" depth="standard"}
The file system reserves a small **journal** region on disk. To perform an update, it: (1) writes a
**transaction-begin** record (TxB) to the journal; (2) writes all the new versions of the blocks the
update touches into the journal; (3) writes a **commit** record (TxE) — at this instant the
transaction is committed; (4) later **checkpoints** the blocks from the journal to their final
locations and frees the journal space. On recovery after a crash: transactions without a commit
record are **ignored**; committed transactions are **replayed** from the journal. The real
structures are therefore never left half-updated.
:::

:::viz{#journal-viz spec="os-raid-and-journaling-journal" mode="animate" depth="standard"}
:::

There are two common strengths:

:::definition{#journal-modes term="Ordered vs data journaling" depth="standard"}
- **Ordered (metadata) journaling** (e.g. ext3/ext4 default, NTFS): data blocks are written to their
  final place FIRST, then only the **metadata** (inode, bitmap, directory) goes through the journal.
  Guarantees metadata consistency; a data block may be stale after a crash but is never half-written
  into a wrong file.
- **Data journaling** (e.g. ext3 "data=journal", ext4 "data=journal"): data blocks ALSO go through
  the journal, so after recovery even the data is exactly as intended. Costs more writes.
:::

:::viz{#journal2-viz spec="os-raid-and-journaling-journal2" mode="animate" depth="standard"}
:::

::::example{#ex-journal-count level="easy" title="Count the writes" depth="quick"}
Appending one block to a file touches the inode, the data bitmap and the data block. How many disk
writes does the append need (a) without journaling, (b) with ordered journaling, (c) with data
journaling?

:::step{why="Without journaling: 3 direct writes, in any order — a crash between them tears the disk."}
(a) 3.
:::

:::step{why="Ordered: write data (1), then journal TxB + inode + bitmap + TxE (4), then checkpoint inode + bitmap (2)."}
(b) $1 + 4 + 2 = 7$.
:::

:::step{why="Data journaling: journal TxB + inode + bitmap + data + TxE (5), then checkpoint inode + bitmap + data (3)."}
(c) $5 + 3 = 8$.
:::

:::answer
3, 7 and 8 writes respectively. Crash safety costs extra writes; batching many updates under one
commit record (group commit) amortises that cost in real systems.
:::
::::

::::example{#ex-journal-crash level="gate" title="Crash before or after the commit?" depth="standard"}
An ordered-journaling file system is appending a block. The writes so far: data block written to its
final place; TxB, inode and bitmap written to the journal; NO TxE yet. The power dies. What does
recovery do, and is the file system consistent?

:::step{why="No commit record: the transaction is not committed, so recovery ignores the journal entries."}
The journal's TxB/I/B are discarded; the data block write is also not acknowledged (ordered mode
requires the data to be on disk BEFORE TxE, and recovery treats the uncommitted update as absent).
:::

:::step{why="The final structures were never touched — they still describe the pre-append state."}
Inode, bitmap and directory are mutually consistent.
:::

:::answer
Recovery ignores the whole transaction; the file system comes up consistent, simply without the new
block. If instead TxE had landed, recovery would replay inode+bitmap from the journal and the append
would be complete. Either way: consistent.
:::
::::

:::trick{#trick-journal title="Shortcut: commit record = atomicity point" depth="standard"}
Whenever you analyse a crash scenario, find the **commit record**: writes before it in the log are
replayed, writes after it (in the log) are ignored. Everything before the commit that never reached
the final structures is redone from the log. *Worked use:* in the example above the crash is before
TxE, so nothing is replayed — the answer in one line.
:::

## Log-structured file systems, briefly

:::intuition{#lfs-analogy title="The append-only diary" depth="standard"}
Instead of correcting a diary in place, you keep appending new entries at the back and treat the newest
entry as the truth; a cleaner later copies the live entries into a fresh diary and burns the old one.
A **log-structured file system (LFS)** does exactly that with disk blocks.
:::

:::definition{#lfs-def term="Log-structured file system" depth="standard"}
In an LFS, ALL writes — data and metadata — are appended sequentially to an append-only **log** on
disk; nothing is ever overwritten in place. An **inode map** in memory (checkpointed to the log)
points each file to the newest version of its inode, and each inode points to the newest version of
its blocks. Old versions become garbage, collected later by **segment cleaning**. Because every write
is one sequential append, write performance is excellent and crash recovery is simply "replay the
log" — the same idea as journaling, taken to the whole disk.
:::

:::viz{#lfs-viz spec="os-raid-and-journaling-lfs" mode="animate" depth="standard"}
:::

::::example{#ex-lfs-write level="easy" title="What does one write append?" depth="quick"}
In an LFS, a process writes one new data block for a file. How many log blocks are appended, and
which?

:::step{why="Every structure the write touches is appended fresh: inode map entry, new inode, new data bitmap, and the data block."}
4 log blocks: imap, inode, bitmap, data.
:::

:::answer
4 blocks appended at the log's tail; the inode map is updated to point at the new inode. The old
versions stay behind as garbage for the cleaner.
:::
::::

:::note{#lfs-gate title="Why this matters in GATE" depth="quick"}
LFS is beyond the GATE syllabus; it appears here because it is the cleanest demonstration of
"append everything, never overwrite" — the same principle as journaling. **Common mistake:** thinking
LFS overwrites blocks in place like a normal file system; it never does.
:::

## GATE questions on this lesson

**What RAID is for** — tests the purpose of RAID configurations (fault tolerance and speed, never
density); revise the RAID definition and the level map. The walkthrough reasons through each option:

:::viz{#pyq-1999-viz spec="os-raid-and-journaling-pyq1999" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-a-43" tests="raid-def,levels-def,raid-gate" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-07-05-q01" depth="standard"}
:::

:::practice{id="nx-os-07-05-q02" depth="standard"}
:::

:::practice{id="nx-os-07-05-q03" depth="standard"}
:::

:::practice{id="nx-os-07-05-q04" depth="standard"}
:::

:::practice{id="nx-os-07-05-q05" depth="standard"}
:::

:::practice{id="nx-os-07-05-q06" depth="standard"}
:::

:::practice{id="nx-os-07-05-q07" depth="standard"}
:::

:::practice{id="nx-os-07-05-q08" depth="standard"}
:::

:::practice{id="nx-os-07-05-q09" depth="standard"}
:::

:::practice{id="nx-os-07-05-q10" depth="standard"}
:::

:::practice{id="nx-os-07-05-q11" depth="standard"}
:::

:::practice{id="nx-os-07-05-q12" depth="standard"}
:::

:::practice{id="nx-os-07-05-q13" depth="standard"}
:::

:::practice{id="nx-os-07-05-q14" depth="standard"}
:::

:::summary{#summary title="Summary" depth="quick"}
- **RAID** combines $n$ disks into one logical disk. Primitives: **striping** (chunk $i$ → disk
  $i \bmod n$), **mirroring** (every block on two disks), **parity** (one XOR block per stripe).
- Levels: 0 stripes only ($n d$, 0 failures); 1 mirrors ($d$/pair, 1 per pair); 4 stripes + fixed
  parity disk ($(n-1)d$, 1); 5 stripes + rotating parity ($(n-1)d$, 1); 6 two parity blocks P and Q
  ($(n-2)d$, 2); 10 stripe of mirror pairs ($(n/2)d$, 1 per pair). Capacity is always
  "data disks × smallest disk".
- **Parity**: $P = D_0 \oplus \dots \oplus D_{k-1}$ per bit column; any ONE lost block =
  XOR of the rest ($x\oplus x = 0$). A **small write** costs 2 reads + 2 writes; a full-stripe write
  costs $n$ writes. RAID 4's fixed parity disk is the write bottleneck; RAID 5 rotates parity.
- **Rebuild**: after a failure the array runs degraded and the replacement disk is rebuilt by XOR-ing
  every stripe; rebuild time = disk size / rebuild rate (4 TB at 200 MB/s = 20,000 s ≈ 5.6 h). A
  second failure in that window is fatal for RAID 5.
- **Crash consistency**: a multi-structure update torn by a crash leaves contradictions (inode says
  used, bitmap says free). **fsck** scans everything at boot and repairs by trusting the inode table
  — correct but slow (whole-disk scan).
- **Journaling (WAL)**: write TxB + new blocks to the log, then TxE (commit), then checkpoint.
  Recovery ignores uncommitted transactions and replays committed ones. Ordered mode journals
  metadata only (append = 7 writes vs 3 without); data journaling journals everything (8 writes).
- **LFS**: never overwrite; append every write (imap + inode + bitmap + data) to the log, keep the
  inode map pointing at the newest versions, clean garbage in segments. Crash-safe by construction.
:::

## Common mistakes

- Quoting $(n-1)d$ for RAID 10 or $nd$ for RAID 5 — count the disks that hold data (RAID 10: $n/2$).
- Forgetting the smallest-disk rule when disks differ in size.
- Saying RAID gives "high data density" or "more capacity" — redundancy always costs capacity, and
  RAID is not a backup.
- Counting a small parity write as 1 write — it is 2 reads + 2 writes (read-modify-write).
- Forgetting the degraded rebuild window: RAID 5's real risk is the second failure during rebuild.
- XOR-ing from memory wrongly: parity update needs the OLD data block, not just the new one.
- Thinking fsck can repair everything: it fixes structure contradictions, not lost file contents —
  and it must scan the whole disk.
- In journaling, treating the commit record as optional: before TxE the transaction does not exist.
