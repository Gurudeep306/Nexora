---
id: paging
subject: os
chapter: memory-management
title: "Paging and address translation"
order: 3
prerequisites: []
pyq_topics: [os/memory-mgmt, os/virtual-memory]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every number is computed by content/gate-notes/_checks/os/memlib_03.py and re-checked in ch5_l03_paging.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 9 (9.3 contiguous allocation; 9.4.1 basic paging: frames, pages, page table, PTBR, MMU translation, PTE bits; 9.4.2 hardware; 9.4.3 shared pages)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Sections 3.2 and 3.3.1-3.3.3 (address spaces; paging, page table, MMU, PTE contents incl. dirty/reference bits)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 8 (8.2 paging: page table, address translation, page size)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapters 18-20 (address translation, page tables, paging: no external fragmentation, half-page internal waste)."
  - "PYQs: src/gate/questions.json (os/memory-mgmt, os/virtual-memory paging topics); all 15 keys re-derived in ch5_l03_paging.py."
updated: "2026-12-03"
---

Memory is the one resource every process shares and fights over. In the earlier lessons of this
chapter we saw the first two answers the operating system gives: hand out **contiguous** blocks
(variable partitions with first-fit/best-fit, which suffers external fragmentation) and **segments**
(named, variable-size pieces). Both share one weakness: a piece of memory must sit in **one
unbroken block** of physical memory. Paging removes that requirement entirely, and it is the scheme
every real computer uses today.

This lesson builds paging from the ground up. Think of it as learning the wiring of a postal system:
every letter (a memory access) carries an address in the sender's own numbering (the **virtual
address**), and a sorting office (the **MMU**) rewrites it into the real street address (the
**physical address**) using a lookup table (the **page table**) before the letter reaches the
right house (the frame in memory). We define **pages** and **frames**, learn to split a virtual
address into a **page number** and an **offset**, meet everything a **page-table entry** can hold,
and walk the hardware translation step by step. Along the way we compute **page-table sizes** (a
favourite GATE topic), look at **shared pages** and **internal fragmentation**, and name the
hardware — the **MMU** and the **PTBR** — that makes it all happen in nanoseconds.

## Where this fits

This lesson assumes only that you know what a process and physical memory are; it needs nothing
from the other lessons of this chapter, so it has no prerequisites. The previous lessons showed
**contiguous allocation** (external fragmentation, compaction) and **segmentation** (segments,
linking and loading); paging is the third answer and the one real systems use. Later lessons build
on it: the **TLB** caches translations to cut the extra memory access, **multi-level page tables**
shrink the page table itself, and Chapter 6 adds **demand paging** (pages brought in only when
faulted) and **page replacement** on top of the page table defined here.

:::table{#radar title="GATE radar: paging and address translation" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 15 (1995, 1997, 1999 x2, 2001, 2003, 2004, 2009, 2015 x2, 2016, 2021, 2024 x2, 2025) |
| Marks | 7 one-mark (1995, 1997, 2003, 2009, 2021, 2024-2, 2025), 8 two-mark (1999 x2, 2001, 2004, 2015 x2, 2016, 2024-1) |
| Pattern 1 | Split an address / translate VA to PA with a given page->frame map: 2024 |
| Pattern 2 | Page-table size from VA bits, page size, PTE size: 2001, 2003, 2015-1, 2016, 2025 |
| Pattern 3 | PTE bit budget: frame number vs valid/dirty/protection/spare bits: 1999, 2004, 2015-2 |
| Pattern 4 | True/false or MSQ on what paging does (fragmentation, overhead, MMU duties): 1995, 1997, 2009, 2021, 2024-2 |
| What examiners test | offset bits = log2(page size); entries = 2^(VA bits - offset bits); table = entries x PTE size; PA = frame x page size + offset; the page number is the index, the frame number is stored |
| Animated walkthroughs | os-mem-split, os-mem-translate, os-mem-mmu-flow, os-mem-traps, os-mem-pte, os-mem-pt-size, os-mem-frames-frag, os-mem-shared, os-mem-ptbr, os-mem-paging-emat, plus one os-mem-pyq-* scene per numeric PYQ |
:::

## Logical and physical address spaces

:::intuition{#two-numberings title="Two numbering systems for the same street" depth="standard"}
Imagine a big apartment complex where every flat has TWO numbers: the number the residents use
among themselves (flat 5B in "Block C"), and the number the postal department uses on the actual
street. A letter from a resident carries the resident numbering; the post office rewrites it into
the street number before delivery. Processes live in the first world: their instructions speak
**logical (virtual) addresses**. The memory hardware lives in the second: it only understands
**physical addresses**. The MMU is the post office that rewrites one into the other.
:::

:::definition{#logical-address term="Logical (virtual) address and physical address" depth="standard"}
The address a process's instructions use is the **logical address** (also called **virtual
address**); GATE often says "logical address space of $2^{32}$ bytes". The address the memory
hardware actually sees after translation is the **physical address**. The CPU and the compiler only
ever produce logical addresses; the MMU converts each one to a physical address on the fly. The
**logical address space** can be much larger than the **physical** one — that gap is exactly what
virtual memory (Chapter 6) exploits: pages that are not in memory simply have valid = 0.
:::

**Why it matters in GATE:** nearly every paging numeric starts by asking which space sizes what. The
logical space sizes the page table (one entry per logical page); the physical space sizes the
frame-number field inside each entry.

**Common mistake:** treating the logical and physical spaces as the same size. When a question says
"32-bit logical, 20-bit physical", the two numbers play completely different roles.

::::example{#ex-addr-spaces level="easy" title="Reading an address-space spec" depth="quick"}
A system has a 32-bit logical address space, a 20-bit physical address space, byte addressable.
How many logical and physical addresses exist, and what are the page and frame counts with 2 KB
pages?

:::step{why="Logical addresses: 2^32. Physical: 2^20. Page size 2 KB = 2^11, so offset = 11 bits."}
Pages $= 2^{32-11} = 2^{21}$; frames $= 2^{20-11} = 2^9 = 512$.
:::

:::answer
$2^{32}$ logical addresses, $2^{20}$ physical; $2^{21}$ pages and 512 frames. Note the page table
needs $2^{21}$ entries even though only 512 can be valid at any moment — the virtual space sizes
the table, the physical space sizes the frame-number field.
:::
::::

:::note{#recap-addrspaces title="Recap" depth="quick"}
Processes speak logical addresses; memory speaks physical ones; the MMU translates. The logical
space sizes the page table, the physical space sizes the frame number inside each entry.
:::

## Why we need paging: no block big enough

:::intuition{#parking-intuition title="A parking lot with fixed-size slots" depth="standard"}
Imagine a parking lot where every car must park in one piece, but cars have different lengths, and
the lot is divided into irregular stretches by the cars already parked. A small car may find no
single gap long enough, even though the total empty space is plenty: that leftover space is
**external fragmentation**, and the only fixes are moving all cars (**compaction**) or refusing
them. Now paint the lot with fixed-size slots, each fitting one motorcycle or one car with room to
spare. Any free slot works for any car; the space wasted inside the last slot of a car is small and
predictable. Paging paints physical memory with fixed-size slots called **frames**.
:::

In the contiguous-allocation lesson, a process of size $B$ needed one free hole of at least $B$
bytes. If memory is chopped into used blocks and holes, the total free memory can be large while
every single hole is too small — external fragmentation. Segmentation has the same problem per
segment, plus the segment must also be contiguous. Paging's insight is to make the unit of
allocation **fixed and small**, so that any free unit can serve any request.

**Why it matters in GATE:** "paging removes external fragmentation" is one of the most-tested true/
false statements in the paper (it appears in 2021 and 2024). Internal fragmentation is the price —
that trade comes later in this lesson.

**Common mistake:** claiming paging has no fragmentation at all. It has no *external* fragmentation;
the last page of each process can still be partly empty.

::::example{#ex-contig-fail level="medium" title="When contiguous allocation refuses a process" depth="standard"}
A 100 KB memory holds three used blocks of 20 KB, 30 KB and 25 KB, leaving holes of 10 KB, 5 KB and
10 KB (in that order). A new process needs 12 KB. Can contiguous allocation place it? Can paging with
4 KB frames place it?

:::step{why="Contiguous allocation needs one hole of at least 12 KB; the holes are 10, 5 and 10 KB."}
No single hole fits, even though the total free memory is 25 KB — external fragmentation.
:::

:::step{why="Paging needs ceil(12 KB / 4 KB) = 3 whole frames, and any free frames work."}
The three 4 KB-sized free slots (or any three free frames) hold the process's 3 pages: yes.
:::

:::answer
Contiguous: refused despite 25 KB free. Paging: placed in 3 frames, wasting 0 bytes here
(12 KB is a multiple of 4 KB).
:::
::::

:::definition{#pages-frames term="Pages and frames" depth="standard"}
Physical memory is divided into fixed-size blocks called **frames** (also **page frames**).
Virtual (logical) memory is divided into blocks of the **same size** called **pages**. The
**page size** is a power of two, typically between 512 B and 8 KB (4 KB and 8 KB are the common
defaults; huge pages of 2 MB or 1 GB exist too). If the virtual address space has $2^L$ bytes and
the page size is $2^p$ bytes, there are $2^{L-p}$ pages and, with $2^P$ bytes of physical memory,
$2^{P-p}$ frames.
:::

**Why it matters in GATE:** the counts $2^{L-p}$ and $2^{P-p}$ are the raw material of every
page-table-size question — learn to write them down immediately from the given numbers.

**Common mistake:** computing frames from the virtual space or pages from the physical space. Pages
belong to the virtual world, frames to the physical world.

:::trick{#page-size-power2 title="Why the page size is a power of two" depth="standard"}
Making the page size a power of two turns address arithmetic into **bit slicing**: the low $p$ bits
of any address are always the offset, the remaining high bits are always the page or frame number.
No division, no multiplication in the hardware — just wiring. That is why every real system uses
power-of-two page sizes, and why GATE always gives page sizes like 1 KB, 2 KB, 4 KB, 8 KB.

Worked use: a question gives "page size 8 KB". Write $8\,\text{KB} = 2^{13}$ immediately, so the
offset is 13 bits — before doing anything else. Every later number (entries, frame bits, table
size) falls out of that one fact.
:::

::::example{#ex-split-easy level="easy" title="Splitting a small address" depth="quick"}
A system has 12-bit virtual addresses and 256-byte pages. Split the virtual address 3000 into page
number and offset.

:::step{why="Page size 256 = 2^8, so the low 8 bits are the offset and the high 4 bits are the page number."}
$3000 = 11 \times 256 + 184$ (since $11 \times 256 = 2816$), so page number $= 11$, offset $= 184$.
:::

:::step{why="Check in binary: $3000 = 101110111000_2$; the low 8 bits are $10111000_2 = 184$ and the high 4 bits are $1011_2 = 11$."}
The bit cut and the division agree.
:::

:::answer
Page number 11, offset 184.
:::
::::

:::note{#recap-split-intro title="Recap" depth="quick"}
Pages and frames have one fixed size (a power of two). The low $\log_2(\text{page size})$ bits of an
address are the offset; the rest are the page number (virtual) or frame number (physical).
:::

## Splitting the address: page number and offset

:::intuition{#book-pages title="Page numbers in a book" depth="standard"}
A book's text is cut into fixed-size pages. To find a quote you do not search the whole book: the
page number tells you which page, and the line offset tells you where on the page. An address is
the same idea: the page number selects the table entry, the offset selects the byte inside the
frame. Nobody stores the page number inside the page — it is implicit in the position.
:::

:::definition{#split-address term="Splitting a virtual address" depth="standard"}
For a byte-addressable machine with page size $2^p$ and an $L$-bit virtual address:

$$\text{page number} = \left\lfloor \frac{\text{VA}}{2^p} \right\rfloor = \text{VA} \gg p, \qquad \text{offset} = \text{VA} \bmod 2^p.$$

In binary the split is a clean cut: the low $p$ bits are the offset, the high $L - p$ bits are the
page number. The number of pages (and hence page-table entries) is $2^{L-p}$.
:::

:::derivation{#split-derivation of="split-address" depth="standard"}
Any integer VA can be written uniquely as $\text{VA} = q \cdot 2^p + r$ with $0 \le r < 2^p$ (division
by $2^p$). The remainder $r$ is exactly the position of the byte inside its page — the offset — and
the quotient $q$ counts how many whole pages come before it — the page number. In binary, dividing
by $2^p$ is shifting right by $p$ bits, and the remainder is the low $p$ bits, which is why the
hardware needs no divider at all.
:::

**Why it matters in GATE:** the split is the first move of almost every paging numeric. Get the
offset bits right and the rest is arithmetic; get them wrong and every later number is wrong too.

**Common mistake:** cutting at the wrong bit. The offset width comes from the page size alone
($\log_2$ of it), never from the address width.

The running example of this lesson: **16-bit virtual addresses, 1 KB pages, a page table of 8
entries based at physical address 0x4000**, with pages 0–7 stored in frames 5, 2, 7, 0, 3, 1, 6, 4
respectively.

:::viz{#split-viz spec="os-mem-split" mode="animate" depth="standard"}
:::

::::example{#ex-split-medium level="medium" title="A 32-bit address, hexadecimal" depth="standard"}
A system has 32-bit virtual addresses and 4 KB pages. Split VA = 0x12345678.

:::step{why="4 KB = 2^12: the low 12 bits (3 hex digits) are the offset, the high 20 bits the page number."}
Offset $= 0x678 = 6 \cdot 256 + 7 \cdot 16 + 8 = 1656$. Page number $= 0x12345 = 74565$.
:::

:::step{why="Sanity check: 74565 x 4096 + 1656 = 305418240 + 1656 = 305419896 = 0x12345678."}
The split reassembles exactly.
:::

:::answer
Page number 0x12345 = 74565, offset 0x678 = 1656.
:::
::::

::::example{#ex-split-gate level="gate" title="The lesson's running example: VA 5900" depth="standard"}
With 16-bit virtual addresses and 1 KB pages, split VA = 5900.

:::step{why="1 KB = 2^10, so the low 10 bits are the offset."}
Page $= \lfloor 5900 / 1024 \rfloor = 5$ (since $5 \times 1024 = 5120 \le 5900 < 6144 = 6 \times 1024$), offset $= 5900 - 5120 = 780$.
:::

:::step{why="In binary: 5900 = 1011100001100_2 (13 bits); padded to 16 bits the low 10 bits are 1100001100_2 = 780."}
The page bits are the top 6 bits: 000101_2 = 5.
:::

:::answer
Page number 5, offset 780. Page 5 is in frame 1 (see the mapping above), so this address will
translate to physical address $1 \times 1024 + 780 = 1804$.
:::
::::

::::example{#ex-split-edge level="medium" title="Edge cases: page boundaries and the last address" depth="standard"}
With 16-bit virtual addresses and 1 KB pages, split (a) VA = 4096 and (b) VA = 65535.

:::step{why="4096 = 4 x 1024 exactly: it is the first byte of page 4, with offset 0."}
(a) page 4, offset 0.
:::

:::step{why="65535 is the largest 16-bit value: 65535 = 63 x 1024 + 1023."}
(b) page 63, offset 1023 — the last byte of the last page.
:::

:::answer
(a) page 4, offset 0. (b) page 63, offset 1023. An address that is an exact multiple of the page
size starts a new page with offset 0, never ends the previous one with offset "page size".
:::
::::

::::check{#check-split title="Your turn" depth="standard"}
A system has 20-bit virtual addresses and 2 KB pages. What are the page number and offset of VA
777777, and how many entries does the page table have?

:::answer
Page size 2 KB = 2^11. Page = floor(777777 / 2048) = 379 (379 x 2048 = 776192), offset = 777777 -
776192 = 1585. Entries = 2^(20-11) = 2^9 = 512.
:::
::::

:::note{#recap-split title="Recap" depth="quick"}
Page number = VA div page size (the high bits), offset = VA mod page size (the low
$\log_2(\text{page size})$ bits). The offset is never stored anywhere — it is copied unchanged
during translation.
:::

## The page table

:::intuition{#phonebook-intuition title="A phone book per process" depth="standard"}
A page table is like a phone book: to reach "page 5", you do not search the whole book — you go
straight to entry 5. The entry tells you the frame (the "phone number") where that page lives.
Because the page number is the index, the table has exactly one entry per page, and the entry does
**not** need to store the page number again.
:::

:::definition{#page-table term="Page table" depth="standard"}
The **page table** of a process is an array with one **page-table entry (PTE)** per virtual page,
indexed by the page number. The MMU computes the entry's address as
$\text{PTBR} + \text{page number} \times \text{PTE size}$, where the **PTBR** (page-table base
register) holds the physical start address of the current process's table. The PTE's frame number,
concatenated with the unchanged offset, gives the physical address.
:::

**Why it matters in GATE:** the formula PTE address = PTBR + page x entry size is asked directly in
translation questions, and "the page number is the index, not stored in the entry" is the answer to
2009's MCQ and to several practice traps.

**Common mistake:** storing the page number in the entry and searching the table linearly. The
hardware indexes; it never searches.

:::definition{#pte-contents term="What a page-table entry holds" depth="standard"}
The essential content of a PTE is the **frame number** (that is what translation needs). Around it
sit control bits:

- **valid bit** (present bit): 1 if the page is in memory and the mapping is legal, 0 otherwise. A
  reference to a page with valid = 0 raises a **page fault**.
- **protection bits**: typically read / write / execute, checked by the MMU on every access; a
  violation raises a **protection fault**.
- **dirty bit** (modified bit): set by hardware when the page is written. On eviction, a clean
  page (dirty = 0) is simply discarded — its disk copy is already identical — so the bit avoids
  unnecessary writes to the paging device.
- **reference bit** (accessed/use bit): set by hardware on every access; the OS reads and clears
  it to gather LRU-style information for page replacement.
- plus whatever fits: cache-disable, aging counters, global/shared flags, etc.
:::

**Why it matters in GATE:** bit-budget questions (1999, 2004, 2015-2) count exactly these fields.
Know the list and the arithmetic is mechanical.

**Common mistake:** mixing up dirty and reference. Dirty = written (matters for write-back on
eviction); reference = accessed (matters for LRU). 1997's MCQ tests exactly this.

:::viz{#pte-viz spec="os-mem-pte" mode="animate" depth="standard"}
:::

The frame number inside a PTE has exactly as many bits as a physical address minus the offset:
$\text{PA bits} - \log_2(\text{page size})$. Everything else in the entry is spare.

::::example{#ex-pte-easy level="easy" title="Spare bits in a small PTE" depth="quick"}
A system has 16-bit physical addresses, 1 KB pages and 16-bit PTEs. How many bits of an entry are
left for control information after the frame number?

:::step{why="Offset is 10 bits (1 KB = 2^10), so the frame number needs 16 - 10 = 6 bits."}
Spare $= 16 - 6 = 10$ bits.
:::

:::answer
10 bits (6 for the frame number, 10 spare — room for valid, protection, dirty, reference and more).
:::
::::

::::example{#ex-pte-medium level="medium" title="Spare bits with a 30-bit physical address" depth="standard"}
A system has 30-bit physical addresses, 4 KB pages and 32-bit PTEs. How many bits can store
protection and other information?

:::step{why="Offset 12 bits, so the frame number is 30 - 12 = 18 bits."}
Spare $= 32 - 18 = 14$ bits.
:::

:::answer
14 bits. (The page number is not stored — it is the index into the table.)
:::
::::

::::example{#ex-pte-gate level="gate" title="Spare bits with 8 KB pages" depth="standard"}
A system has 32-bit physical addresses, 8 KB pages and 32-bit PTEs, memory byte addressable. How
many bits of an entry are available for protection and other information?

:::step{why="8 KB = 2^13, so the frame number needs 32 - 13 = 19 bits."}
Spare $= 32 - 19 = 13$.
:::

:::answer
13 bits. Watch the trap: the offset width comes from the page size, not from the PTE or the
physical address alone.
:::
::::

:::trap{#trap-pte-spare title="Do not subtract the whole physical address from the PTE" depth="standard"}
The frame number is $\text{PA bits} - \text{offset bits}$, **not** the full physical address width.
For a 32-bit PTE with a 30-bit PA and 4 KB pages the answer is $32 - 18 = 14$, not $32 - 30 = 2$.
The offset bits belong to the address too; they are just copied, not stored in the PTE.
:::

## Address translation in hardware: the MMU walk

:::intuition{#sorting-office title="The sorting office at the post office" depth="standard"}
Every letter carries the sender's local number. At the sorting office a clerk splits that number
into "district" and "house within district", looks the district up in a directory, and rewrites the
address as "real street number + same house number". The house-within-district part is copied
unchanged — only the district is replaced. The MMU is that clerk, working in nanoseconds on every
single memory access.
:::

:::definition{#mmu term="The MMU and the PTBR" depth="standard"}
The **memory management unit (MMU)** is the hardware that translates every virtual address a process
issues into a physical address. Per access it: (1) splits the VA into page number and offset;
(2) reads the PTE at $\text{PTBR} + \text{page number} \times \text{PTE size}$; (3) checks the valid
bit and the permission bits; (4) forms $\text{PA} = \text{frame number} \times \text{page size} +\
\text{offset}$ and accesses memory. On an invalid entry or a permission violation it **traps** to
the OS instead of accessing memory. The **PTBR** is the register holding the current page table's
base; a context switch reloads it, which is how each process gets its own address space.
:::

**Why it matters in GATE:** 2024-2's MSQ asks exactly which of these duties belong to the MMU.
The answer: translate, trap on invalid, trap on protection violation — building tables is OS work.

**Common mistake:** saying the OS or the scheduler translates addresses per access. It does not —
that is MMU hardware; the OS only builds tables and handles traps.

:::theorem{#translation name="Translation: PA = frame x page size + offset" depth="standard"}
If virtual address VA has page number $p$ and offset $d$ (page size $s$), and the PTE for $p$ is
valid and holds frame number $f$, then the physical address is

$$\text{PA} = f \cdot s + d.$$

The offset $d$ is copied unchanged; only the page number is replaced by the frame number.
:::

:::proof{#translation-proof of="translation" depth="standard"}
Virtual address space and physical memory are both cut into equal blocks of $s$ bytes. Byte $d$ of
page $p$ is the $(p \cdot s + d)$-th byte of the virtual space by the division identity
$\text{VA} = p s + d$. Page $p$ is stored in frame $f$, meaning its first byte sits at physical
address $f s$; the block is contiguous, so its $d$-th byte sits at $f s + d$. Hence
$\text{PA} = f s + d$.
:::

:::viz{#translate-viz spec="os-mem-translate" mode="animate" depth="standard"}
:::

:::viz{#mmu-flow-viz spec="os-mem-mmu-flow" mode="animate" depth="standard"}
:::

:::trick{#translate-walk title="How to translate any address in an exam" depth="standard"}
1. Write the page size as $2^p$; note the offset bits $p$.
2. Page number $= \lfloor \text{VA} / 2^p \rfloor$ (or the high bits in binary); offset $= \text{VA}
   \bmod 2^p$ (the low $p$ bits).
3. Look up the page number in the given page->frame map.
4. $\text{PA} = \text{frame} \times 2^p + \text{offset}$.

Work in decimal unless the question gives binary/hex; both give the same answer.

Worked use: GATE 2024 gave 2 KB pages and VA 2500. Page size $2^{11}$, so page $= \lfloor 2500/2048
\rfloor = 1$, offset $= 452$; page 1 is in frame 3, so PA $= 3 \times 2048 + 452 = 6596$. Four lines,
one answer — see scene os-mem-pyq-2024.
:::

::::example{#ex-tr-easy level="easy" title="Translating a small address" depth="quick"}
In the running example (1 KB pages, pages 0–7 in frames 5, 2, 7, 0, 3, 1, 6, 4), translate VA 200.

:::step{why="Page = floor(200/1024) = 0, offset = 200."}
Page 0 is in frame 5.
:::

:::step{why="PA = 5 x 1024 + 200."}
$\text{PA} = 5320$.
:::

:::answer
5320.
:::
::::

::::example{#ex-tr-medium level="medium" title="The running example: VA 5900" depth="standard"}
Translate VA 5900 in the running example, and give the address of the PTE the MMU reads.

:::step{why="From the earlier example: page 5, offset 780. PTE address = PTBR + 5 x 8 = 0x4000 + 40 = 16424 (0x4028)."}
The MMU reads the 8-byte entry at physical address 16424.
:::

:::step{why="Entry 5 holds frame 1; PA = 1 x 1024 + 780."}
$\text{PA} = 1804$.
:::

:::answer
PA = 1804; the PTE read is at physical address 0x4028 = 16424.
:::
::::

::::example{#ex-tr-gate level="gate" title="Translation with 2 KB pages" depth="standard"}
A system uses 2 KB pages. Pages 0, 1, 2, 3 are in frames 1, 3, 2, 0. Translate VA 5000.

:::step{why="2 KB = 2048. Page = floor(5000/2048) = 2, offset = 5000 - 4096 = 904."}
Page 2 is in frame 2.
:::

:::step{why="PA = 2 x 2048 + 904 = 4096 + 904 = 5000."}
Here the physical address happens to equal the virtual address — a coincidence of this mapping, not a rule.
:::

:::answer
PA = 5000 (page 2, offset 904, frame 2).
:::
::::

::::example{#ex-tr-fault level="gate" title="When translation fails: two traps" depth="standard"}
In the running example, page 7's PTE has valid = 0, and page 0 is marked r-x (read/execute only).
What happens on (a) a read of VA 7268, and (b) a write to VA 200?

:::step{why="7268 = 7 x 1024 + 100: page 7, offset 100. The PTE is invalid, so the MMU cannot form a PA."}
(a) The MMU raises a page-fault trap to the OS; no memory access happens.
:::

:::step{why="200 = page 0, offset 200. Entry 0 is valid but r-x; the MMU checks permissions before translating."}
(b) The MMU raises a protection trap; again memory is not touched.
:::

:::answer
(a) page-fault trap, (b) protection trap. Both are handled by the OS (loading the page, or killing
the process).
:::
::::

:::viz{#traps-viz spec="os-mem-traps" mode="animate" depth="standard"}
:::

:::definition{#page-fault-trap term="Page-fault trap" depth="quick"}
A **page fault** is the trap the MMU raises when the valid bit of the addressed PTE is 0. The OS
handles it (in demand paging, by loading the page from disk — Chapter 6) and then restarts the
instruction.
:::

:::definition{#protection-trap term="Protection trap" depth="quick"}
A **protection fault** is the trap the MMU raises when the access (read/write/execute) is not
allowed by the PTE's permission bits — for example a write to a read-only page.
:::

:::note{#recap-translate title="Recap" depth="quick"}
The MMU splits every VA, reads one PTE (PTBR + page x entry size), checks valid and permission
bits, and forms PA = frame x page size + offset. Bad entries trap to the OS. The PTBR selects the
current process's table.
:::

## Page-table size: the arithmetic GATE loves

:::intuition{#warehouse-ledger title="One ledger line per shelf" depth="standard"}
A warehouse with fixed-size shelves keeps a ledger with one line per shelf: which shelf holds
which pallet. The number of lines is the number of shelves — not the number of pallets stored, and
not the size of the warehouse's street address. Likewise a page table has one entry per virtual
page: the entry count is $2^{\text{VA bits} - p}$, full stop. The PTE size is a separate given (or
derived from the physical address width), and the table size is just entries times entry size.
:::

:::derivation{#pt-size of="page-table" depth="standard"}
One entry per virtual page:

$$\text{entries} = \frac{2^{\text{VA bits}}}{\text{page size}} = 2^{\text{VA bits} - p}, \qquad \text{table size} = \text{entries} \times \text{PTE size}.$$

The number of entries depends only on the **virtual** address space and the page size — not on how
much physical memory exists. The PTE size depends on the **physical** address space (frame-number
bits) plus control bits, rounded to a whole number of bytes. The table is **per process** and lives
in main memory.
:::

**Why it matters in GATE:** patterns 2 and 3 of the radar (2001, 2003, 2015 x2, 2016, 2025, 1999) are
all this one formula plus the PTE bit budget. Master these two and most of the marks are mechanical.

**Common mistake:** sizing the table from physical memory. "64 MB of RAM" never changes the entry
count — it only limits how many entries can be valid at once.

:::viz{#ptsize-viz spec="os-mem-pt-size" mode="animate" depth="standard"}
:::

::::example{#ex-ptsize-easy level="easy" title="A small table" depth="quick"}
20-bit virtual addresses, 1 KB pages, 4-byte PTEs. Size of the page table?

:::step{why="Entries = 2^(20-10) = 2^10 = 1024."}
Table $= 1024 \times 4 = 4096$ bytes $= 4$ KB.
:::

:::answer
4096 bytes = 4 KB.
:::
::::

::::example{#ex-ptsize-medium level="medium" title="A big virtual space" depth="standard"}
36-bit virtual addresses, 4 KB pages, 8-byte PTEs. Size of the per-process page table?

:::step{why="Entries = 2^(36-12) = 2^24 = 16777216."}
Table $= 2^{24} \times 8 = 2^{27}$ bytes $= 128$ MB.
:::

:::answer
128 MB per process — which is exactly why multi-level page tables exist (next lesson).
:::
::::

::::example{#ex-ptsize-gate level="gate" title="Minimum page size so a segment's table fits one page" depth="standard"}
A segmented-paging system has $2^{16}$-byte virtual and physical spaces, divided into 4 equal
segments. Each segment's page table uses 2-byte entries and must fit in one page. What is the
minimum page size (a power of two)?

:::step{why="Each segment is 2^16 / 4 = 2^14 bytes. With page size 2^p, the segment has 2^(14-p) pages, so its page table is 2^(14-p) x 2 = 2^(15-p) bytes."}
Require $2^{15-p} \le 2^p$, i.e. $15 \le 2p$, so $p \ge 7.5$; the smallest power of two is $p = 8$.
:::

:::step{why="Check: p = 8 gives 2^6 = 64 entries x 2 B = 128 B, which fits in a 256 B page. p = 7 would need 2^7 x 2 = 256 B > 128 B page."}
So the minimum page size is 256 bytes.
:::

:::answer
256 bytes. Trap: using the whole $2^{16}$ space instead of one segment overshoots the answer.
:::
::::

::::example{#ex-ptsize-valength level="gate" title="Finding the virtual address width from the table cap" depth="standard"}
A system has 8 KB pages and a 32-bit physical address space. Each PTE holds the translation plus a
valid bit, a dirty bit and three permission bits, and the maximum page-table size of a process is
12 MB. What virtual address length does the system support?

:::step{why="Offset = 13 bits; frame number = 32 - 13 = 19 bits; PTE = 19 + 1 + 1 + 3 = 24 bits = 3 bytes (count exact bits, do not round up to 4)."}
Entries $= 12 \times 2^{20} / 3 = 4 \times 2^{20} = 2^{22}$.
:::

:::step{why="VA bits = page-number bits + offset bits = 22 + 13."}
$35$ bits.
:::

:::answer
35 bits.
:::
::::

::::example{#ex-ptsize-why level="medium" title="Why one-level tables fail for small pages" depth="standard"}
A system has 32-bit virtual addresses and 1 KB pages with 4-byte entries. How big is one process's
one-level page table, and why is that impractical?

:::step{why="Entries = 2^(32-10) = 2^22; table = 2^22 x 4 B = 2^24 B = 16 MB per process."}
The overhead is memory for the table itself, paid even by a process that uses a few KB.
:::

:::answer
16 MB per process — the memory overhead of maintaining the page tables is the problem (not
fragmentation, not translation time).
:::
::::

:::trap{#trap-pt-size-phys title="Physical memory does not size the page table" depth="standard"}
The entry count comes from the **virtual** address space. "64 MB of physical memory" does not make
the table smaller — it only limits how many entries can be valid at once. If a question gives both,
use the virtual bits for the count and the physical bits for the frame-number width inside each
entry.
:::

::::check{#check-ptsize title="Your turn" depth="standard"}
32-bit virtual addresses, 4 KB pages, 4-byte entries: how big is the page table, and how many bits
of a 20-bit physical address are needed for the frame number in each entry?

:::answer
Entries = 2^20, table = 2^20 x 4 B = 4 MB. Frame number = 20 - 12 = 8 bits.
:::
::::

:::note{#recap-ptsize title="Recap" depth="quick"}
Entries $= 2^{\text{VA bits} - \log_2(\text{page size})}$; table size $=$ entries x PTE size; PTE
frame bits $=$ PA bits $-$ offset bits; spare PTE bits $=$ PTE bits $-$ frame bits. The table is per
process and lives in memory.
:::

## Sharing pages between processes

:::intuition{#library-intuition title="One book, many readers" depth="standard"}
A library keeps one copy of a popular book; every reader gets a catalogue card pointing at it.
Processes are the readers, pages are the book's chapters, and the page table is the catalogue. If
ten processes run the same editor, one copy of the editor's code pages serves all ten.
:::

:::definition{#shared-pages term="Shared (reentrant) pages" depth="standard"}
**Shared pages** are pages mapped into the page tables of several processes, all pointing to the
**same frame**. The classic case is **reentrant (pure) code**: the text of a program or a shared
library, which is read-only, so one physical copy can serve every process running it. Sharing is
safe only for pages no process may write (or execute-only pages); writable pages are shared through
**copy-on-write**, where a write makes a private copy first. Sharing saves $(n-1) \times$ page size
of memory when $n$ processes share one page.
:::

**Why it matters in GATE:** sharing questions are usually conceptual: one frame, many page tables,
read-only protection (2021's MSQ and our practice q12 test this).

**Common mistake:** thinking a shared page can be writable in both processes. It cannot — one
process's write would change what the other executes.

:::viz{#shared-viz spec="os-mem-shared" mode="animate" depth="standard"}
:::

::::example{#ex-shared level="medium" title="How much memory does sharing save?" depth="standard"}
Four processes run the same program whose code occupies 3 pages of 8 KB, shared read-only. Each
process has 10 private data pages of 8 KB. How much physical memory do the code pages use in
total, and how much would they use without sharing?

:::step{why="With sharing, the 3 code pages exist once: 3 x 8 KB = 24 KB."}
Without sharing, each process would have its own copy: $4 \times 3 \times 8 = 96$ KB.
:::

:::answer
24 KB with sharing against 96 KB without: sharing saves 72 KB = $(4-1) \times 24$ KB.
:::
::::

:::trap{#trap-shared-writable title="Shared does not mean writable" depth="standard"}
If a shared page were writable in both processes' PTEs, one process's write would change what the
other executes. Examiners test this: shared code pages must be marked read-only/execute-only in
every mapping (or protected by copy-on-write).
:::

:::note{#recap-shared title="Recap" depth="quick"}
Several page tables can point to the same frame — one physical copy, many virtual addresses. Safe
for read-only/reentrant code; writable sharing needs copy-on-write.
:::

## Internal fragmentation in paging

:::intuition{#cereal-box title="The last cereal box is half empty" depth="standard"}
You need 10 liters of rice and the shop sells it in fixed 4-liter boxes. You buy 3 boxes and the
last one is only half full — but nobody else can buy that half box, because boxes are not split.
That wasted half box is **internal fragmentation**: waste inside an allocated unit. Paging's frames
are the boxes; a process's last frame is usually partly empty.
:::

:::definition{#internal-frag term="Internal fragmentation in paging" depth="standard"}
A process of $B$ bytes occupies $\lceil B / s \rceil$ frames ($s$ = page size). The last frame holds
only $B - (\lceil B/s \rceil - 1) s$ bytes, so

$$\text{waste} = \lceil B/s \rceil s - B$$

bytes of that frame stay unused — **internal fragmentation**, because the waste is inside an
allocated frame and no other process can use it. There is **no external fragmentation** in paging:
free frames are always whole frames, and any page fits any free frame.
:::

**Why it matters in GATE:** 2021's MSQ asks whether paging eliminates external fragmentation (yes) and
whether average internal waste is half a page (yes). Both halves of that statement are true.

**Common mistake:** answering a specific process's waste with the half-page average. The average is
over all possible process sizes; a given size has its own exact waste (see the examples).

:::theorem{#avg-frag name="Average internal fragmentation is half a page" depth="standard"}
If a process's size $B$ is uniformly random in $[0, S]$ with $S$ a multiple of the page size $s$,
the expected waste is $s/2$.
:::

:::proof{#avg-frag-proof of="avg-frag" depth="standard"}
The waste is $((-B) \bmod s) = (s - (B \bmod s)) \bmod s$, i.e. the distance from $B$ up to the next
multiple of $s$ (0 if $B$ is a multiple). As $B$ ranges over any full block of $s$ consecutive sizes,
the waste takes each value $0, 1, \dots, s-1$ exactly once, averaging $(s-1)/2 \approx s/2$ over a
large range. (Exactly: with $S$ a multiple of $s$, the average is $(s-1)/2$, quoted as "half a page".)
:::

:::viz{#frag-viz spec="os-mem-frames-frag" mode="animate" depth="standard"}
:::

::::example{#ex-frag-easy level="easy" title="A 10 KB process in 4 KB frames" depth="quick"}
How many frames does a 10 KB process need with 4 KB pages, and how much is wasted inside its last
frame?

:::step{why="ceil(10240 / 4096) = 3 frames."}
Used in the last frame: $10240 - 2 \times 4096 = 2048$ B, so waste $= 4096 - 2048 = 2048$ B.
:::

:::answer
3 frames, 2 KB wasted (half the last page — the average case).
:::
::::

::::example{#ex-frag-medium level="medium" title="A 5000-byte process in 1 KB pages" depth="standard"}
Pages needed, frames used, bytes wasted?

:::step{why="ceil(5000 / 1024) = 5 pages = 5120 bytes of frames."}
Waste $= 5120 - 5000 = 120$ bytes.
:::

:::answer
5 frames, 120 bytes wasted. Much less than half a page, because 5000 is close to a multiple of
1024.
:::
::::

::::example{#ex-frag-gate level="gate" title="Exact multiple: zero waste" depth="standard"}
A process of exactly 8192 bytes with 4 KB pages: waste?

:::step{why="ceil(8192/4096) = 2 frames, fully used."}
Waste $= 2 \times 4096 - 8192 = 0$.
:::

:::answer
0 bytes. Internal fragmentation is at most one page minus one byte, and zero when the size is an
exact multiple of the page size.
:::
::::

:::trick{#trick-frag-bigger-pages title="Bigger pages: less table, more waste" depth="standard"}
Doubling the page size halves the page-table entries but doubles the average internal waste
($s/2$). This trade-off — table memory against internal waste — is the reason real systems pick
4–8 KB and offer huge pages only for big database-style workloads. It fails if you claim paging
has "no fragmentation at all": it removes external fragmentation only.

Worked use: if a question doubles the page size from 4 KB to 8 KB, the table entries halve
(entries $= 2^{\text{VA bits} - p}$) and the average waste doubles (2 KB to 4 KB). Both effects are
one-line consequences of $p$ growing by one.
:::

:::note{#recap-frag title="Recap" depth="quick"}
Paging has no external fragmentation; internal waste is at most one page per process and averages
half a page. Frames of a process need not be contiguous — the page table ties them together.
:::

## The hardware: PTBR, per-process tables, and the cost of a translation

:::intuition{#reception-desk title="The reception desk switches directories" depth="standard"}
A big office building has a reception desk with a directory of the company currently visiting. Two
companies can both have a "Room 0" — the desk simply uses whichever directory is on the counter. The
**PTBR** is that counter: it holds the base address of the page table of whoever is running right
now. A context switch swaps the directory; nothing else moves.
:::

:::viz{#ptbr-viz spec="os-mem-ptbr" mode="animate" depth="standard"}
:::

:::definition{#ptbr term="PTBR and context switches" depth="standard"}
The **page-table base register (PTBR)** holds the physical address of the running process's page
table. Every translation starts from it. On a **context switch** the kernel saves the old
process's PTBR (with its registers and PC) and loads the new process's, so the very same virtual
address resolves differently in each process — this is what isolates processes from each other.
:::

:::definition{#emat term="Effective memory access time without a TLB" depth="standard"}
The page table lives in main memory, so each translation needs **one extra memory access** to fetch
the PTE before the real access:

$$\text{EMAT} = 2 \times \text{memory access time}.$$

A **TLB** (translation lookaside buffer, next lesson) is a small hardware cache of recent PTEs
that removes the extra access on a hit.
:::

:::viz{#emat-viz spec="os-mem-paging-emat" mode="animate" depth="standard"}
:::

::::example{#ex-emat level="medium" title="EMAT with the page table in memory" depth="standard"}
Each memory access takes 100 ns and the page table is in memory. What is the effective access
time of one instruction's data read?

:::step{why="One access fetches the PTE, the second fetches the data."}
$\text{EMAT} = 2 \times 100 = 200$ ns.
:::

:::answer
200 ns — every access pays double until a TLB hit avoids the PTE read.
:::
::::

::::example{#ex-ptbr-switch level="medium" title="Same VA, two processes" depth="standard"}
P1's page table (at 0x4000) maps page 0 to frame 5; P2's (at 0x9000) maps page 0 to frame 7; page
size 1 KB. What does VA 0 translate to under each process?

:::step{why="Under P1 (PTBR = 0x4000): PA = 5 x 1024 + 0 = 5120. Under P2 (PTBR = 0x9000): PA = 7 x 1024 = 7168."}
The context switch only changes the PTBR.
:::

:::answer
P1: 5120. P2: 7168. Same virtual address, different physical addresses — per-process isolation.
:::
::::

:::note{#recap-hw title="Recap" depth="quick"}
MMU per access: split, read PTE at PTBR + page x size, check bits, form PA. PTBR is reloaded on
every context switch. Without a TLB every access costs two memory reads.
:::

## GATE questions on this lesson

Each question below says what it tests and where to revise; every numeric PYQ also has its own
animated walkthrough.

**GATE 2024 (2 marks, NAT).** Tests Pattern 1: split a VA and translate it with a given
page->frame map. Revise "Splitting the address" and "The MMU walk"; watch the walkthrough first.

:::viz{#pyq-2024-viz spec="os-mem-pyq-2024" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-52" tests="translate-walk,split-address,page-table" depth="standard"}
:::

**GATE 2025 (1 mark, MCQ).** Tests Pattern 2: the maximum number of page-table entries comes from
the logical address space, not the physical one. Revise "Page-table size"; watch the walkthrough.

:::viz{#pyq-2025-viz spec="os-mem-pyq-2025" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-1-cs-4" tests="split-address,pt-size" depth="standard"}
:::

**GATE 2015-1 (1 mark, NAT).** Tests Pattern 2: table size in MB = entries x PTE size. Revise
"Page-table size"; watch the walkthrough.

:::viz{#pyq-2015-viz spec="os-mem-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-12" tests="pt-size" depth="standard"}
:::

**GATE 2016 (2 marks, NAT).** Tests Pattern 2 with a 40-bit VA and 48-bit PTEs: subtract the offset
bits first, then multiply. Revise "Page-table size"; watch the walkthrough.

:::viz{#pyq-2016-viz spec="os-mem-pyq-2016" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2016-1-cs-47" tests="pt-size" depth="standard"}
:::

**GATE 2001 (2 marks, MCQ).** Tests Pattern 2 plus the frame-number width from physical memory:
entries from the VA, ~2-byte entries from 64 MB of RAM. Revise the trap "Physical memory does not
size the page table"; watch the walkthrough.

:::viz{#pyq-2001-viz spec="os-mem-pyq-2001" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-a-46" tests="pt-size,trap-pt-size-phys" depth="standard"}
:::

**GATE 2003 (1 mark, MCQ).** Tests Pattern 2's consequence: 1 KB pages make a one-level table cost
16 MB per process — the problem is the memory overhead of the tables. Revise "Page-table size";
watch the walkthrough.

:::viz{#pyq-2003-viz spec="os-mem-pyq-2003" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2003-cs-26" tests="pt-size,internal-frag" depth="standard"}
:::

**GATE 2015-2 (2 marks, NAT).** Tests Pattern 3 read backwards: PTE bit budget (count exact bits,
do not round up), then the VA width from a table-size cap. Revise "What a page-table entry holds"
and "Page-table size"; watch the walkthrough.

:::viz{#pyq-2015b-viz spec="os-mem-pyq-2015b" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-47" tests="pt-size,pte-contents" depth="standard"}
:::

**GATE 1999-67(a) (2 marks, DESC).** Tests the segmented-paging variant of Pattern 2: size ONE
segment's table, not the whole space, and find the minimum page size that fits one page. Revise
"Page-table size"; watch the walkthrough.

:::viz{#pyq-1999a-viz spec="os-mem-paging-pyq-1999a" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-b-67-a" tests="pt-size" depth="standard"}
:::

**GATE 1999-67(c) (2 marks, DESC).** Tests Pattern 3: frame bits minus the five flag bits leaves the
spare bits in a 16-bit PTE. Revise "What a page-table entry holds"; watch the walkthrough.

:::viz{#pyq-1999c-viz spec="os-mem-paging-pyq-1999c" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-b-67-c" tests="pte-contents" depth="standard"}
:::

**GATE 2004 (2 marks, MCQ).** Tests Pattern 3 directly: spare bits = PTE bits - (PA bits - offset
bits), not PTE bits - PA bits. Revise the trap "Do not subtract the whole physical address";
watch the walkthrough.

:::viz{#pyq-2004-viz spec="os-mem-pyq-2004" mode="animate" depth="standard"}
:::

:::pyq{id="it-2004-it-66" tests="pte-contents,trap-pte-spare" depth="standard"}
:::

**GATE 2009 (1 mark, MCQ).** Tests that the essential content of a PTE is the frame number; the page
number is only the index. Revise "The page table".

:::pyq{id="cse-2009-cs-10" tests="pte-contents,page-table" depth="standard"}
:::

**GATE 1997 (1 mark, MCQ).** Tests what the dirty bit is for (skip write-back of clean pages).
Revise "What a page-table entry holds".

:::pyq{id="cse-1997-a-25" tests="pte-contents" depth="standard"}
:::

**GATE 2021 (1 mark, MSQ).** Tests the facts of paging: no external fragmentation, half-page average
internal waste, per-process page tables, frames need not be contiguous. Revise "Why we need
paging" and "Internal fragmentation".

:::pyq{id="cse-2021-1-cs-11" tests="internal-frag,pages-frames,pt-size" depth="standard"}
:::

**GATE 1995 (1 mark, MCQ).** Tests that in paged segmentation the segment table itself needs a page
table. Revise "The page table" and "Where this fits".

:::pyq{id="cse-1995-a-7" tests="page-table,pt-size" depth="standard"}
:::

**GATE 2024-2 (1 mark, MSQ).** Tests which duties belong to the MMU hardware: translate, trap on
invalid entry, trap on protection violation. Revise "The MMU walk"; scene os-mem-mmu-flow and
os-mem-traps show the same flow.

:::pyq{id="cse-2024-2-cs-14" tests="mmu,page-fault-trap,protection-trap" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-05-03-q01" depth="standard"}
:::

:::practice{id="nx-os-05-03-q02" depth="standard"}
:::

:::practice{id="nx-os-05-03-q03" depth="standard"}
:::

:::practice{id="nx-os-05-03-q04" depth="standard"}
:::

:::practice{id="nx-os-05-03-q05" depth="standard"}
:::

:::practice{id="nx-os-05-03-q06" depth="standard"}
:::

:::practice{id="nx-os-05-03-q07" depth="standard"}
:::

:::practice{id="nx-os-05-03-q08" depth="standard"}
:::

:::practice{id="nx-os-05-03-q09" depth="standard"}
:::

:::practice{id="nx-os-05-03-q10" depth="standard"}
:::

:::practice{id="nx-os-05-03-q11" depth="standard"}
:::

:::practice{id="nx-os-05-03-q12" depth="standard"}
:::

:::practice{id="nx-os-05-03-q13" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- Paging cuts physical memory into **frames** and virtual memory into **pages** of one fixed,
  power-of-two size. Any free frame can hold any page: **no external fragmentation**.
- A virtual address splits at bit $p = \log_2(\text{page size})$: high bits = **page number**
  (index), low $p$ bits = **offset** (copied unchanged).
- The **page table** has one **PTE** per page; the essential content is the **frame number**. The
  page number is the index and is not stored. Control bits: **valid**, **protection** (r/w/x),
  **dirty** (avoid write-back of clean pages), **reference** (LRU information).
- The **MMU** translates each access: PTE at $\text{PTBR} + \text{page} \times \text{PTE size}$,
  then $\text{PA} = \text{frame} \times \text{page size} + \text{offset}$. Invalid entries and
  permission violations **trap** to the OS. The **PTBR** is reloaded at every context switch.
- Page-table size $=$ entries $\times$ PTE size, with entries $= 2^{\text{VA bits} - p}$ — per
  process, in main memory. PTE spare bits $=$ PTE bits $- (\text{PA bits} - p)$.
- **Shared pages**: several page tables point to one frame (reentrant read-only code), saving
  $(n-1) \times$ page size per shared page across $n$ processes.
- **Internal fragmentation**: at most one page per process, on average half a page. Bigger pages
  shrink the table but double the average waste.
- Without a TLB, every access costs two memory reads: $\text{EMAT} = 2 \times$ memory access.
:::

## Common mistakes

- Confusing page number with frame number: the page number indexes the table; the frame number is
  what the entry stores. PA = frame x page size + offset, never page x page size + offset.
- Forgetting that the offset is copied unchanged — recomputing it is the classic way to get a
  translation wrong.
- Sizing the page table from physical memory instead of the virtual address space.
- Subtracting the full physical address width from the PTE instead of the frame-number width
  (PA bits minus offset bits).
- Claiming paging has no fragmentation at all — it removes external fragmentation; internal waste
  averages half a page.
- Saying the scheduler or the OS performs the per-access translation — that is the MMU hardware;
  the OS only builds the tables and handles traps.
- Mixing up the dirty bit (written; write-back decision) with the reference bit (accessed; LRU).
- Rounding a PTE's bit count up to a byte/word boundary when the question asks for exact bits —
  2015-2's 24-bit = 3-byte PTE is the classic case.
