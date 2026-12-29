---
id: multilevel-paging
subject: os
chapter: memory-management
title: "Multilevel, hashed and inverted page tables"
order: 5
prerequisites: []
pyq_topics: [os/memory-mgmt, os/virtual-memory]
est_minutes: 95
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every page-table size, address split, walk, table count, EMAT and PYQ key is computed by content/gate-notes/_checks/os/memlib_05.py and re-checked in content/gate-notes/_checks/os/ch5_l05_multilevel-paging.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 8 (Main Memory: paging and the structure of the page table — hierarchical, hashed and inverted page tables) and Chapter 9 (Virtual Memory)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 3.3 (virtual memory: multilevel page tables, page-table entries, hashed page tables)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapters 7-8 (memory management and virtual memory: paging and page-table structure)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapters 18-20 (paging, the TLB, and smaller tables: multilevel, hashed and inverted page tables)."
  - "PYQs: src/gate/questions.json (18 questions of os/memory-mgmt and os/virtual-memory about page-table size, entries and multilevel/hashed/inverted tables); all keys re-derived in ch5_l05_multilevel-paging.py."
updated: "2026-12-03"
---

The bus company now runs a train with room for a million people. The list has a line for each of them, a thick book. But today only thirty people are on board. Page after page of the book is empty, and still it has to be carried around, and *each* group has a book like this.

What would you do? Tear out the empty pages, and put one sheet in front that says which pages are left. That is the main idea of this lesson.

:::why{#why-multilevel}
- **The problem:** a page table has a line for every page a process *could* have. For 32-bit addresses this is already 4 MB for each process, and for 64-bit addresses it is hopeless.
- **The obvious way:** make the table shorter. But the position in the list *is* the page number, so nothing can be left out in the middle.
- **What helps us:** almost all lines are empty, and the used ones lie close together.
- **The idea:** cut the table itself into pages, keep only those with something in them, and add a small table on top. Or turn it all around, and keep one line per *frame*.
:::

:::viz{#story-book-viz spec="os-story-book" mode="animate"}
:::

:::terms{#terms-multilevel}
- **Outer table:** the small table on top. Its entries point to other tables.
- **Inner table:** a piece of the page table, exactly one page long.
- **Level:** one layer of tables. Each level costs one more memory access.
- **Hash:** a quick calculation that turns a page number into a place in a table.
- **Hashed page table:** the place is calculated, and a short chain is searched there.
- **Inverted page table:** one line for each *frame*, saying who is in it.
:::

:::world{#world-multilevel}
- **Your laptop:** 64-bit PCs use a page table with four levels, newer ones can use five.
- **IBM's POWER** computers long used hashed, inverted tables.
- **Folders in folders:** you do not keep 10,000 photos in one list, but by year, then by month. An empty month needs no folder.
- **A long address:** country, city, street, house. The postman never needs a list of all houses in the world.
:::

**The path.** How large is one table? Then two levels: the split, the walk, and how many tables are really needed. Then three and more. After that the two other ways, **hashed** and **inverted**. At the end, the bits inside an entry and the average time. It is all arithmetic with powers of two.

## Where this fits

- **You can already:** split an address into page number and offset, look up a page table ([paging](lesson:paging)), and work out an average time with a [TLB](lesson:tlb).
- **What is still missing:** the page table is far too big to be kept in one piece.
- **What comes next:** Chapter 6 uses these tables to bring in pages only when they are needed.

## Why one big page table is too large

:::intuition{#big-index-intuition title="A library with one giant index vs many small indexes" depth="standard"}
Let us see how thick the book really is. With 32-bit addresses and 4 KB pages, a process can have $2^{20}$, about a million, pages. At 4 bytes per line this makes **4 MB**, for each process. With 100 processes it is 400 MB, only for lists.

And what is in them? A small program uses perhaps a few hundred pages: some at the bottom for its code, some at the top for its stack. In between there are hundreds of thousands of lines that say "nothing here".
:::

Let us make the problem precise.

:::definition{#page-table-size term="Page table size (single level)" depth="standard"}
With a virtual address of $v$ bits, a page size of $2^o$ bytes, and page-table entries of $e$ bytes, a
**single-level page table** has one entry per virtual page:

$$\text{number of entries} = \frac{2^v}{2^o} = 2^{\,v-o}, \qquad \text{table size} = 2^{\,v-o} \cdot e \text{ bytes}.$$

The table must be **contiguous** in memory (the MMU indexes it with one base register), and every
process needs its own.
:::

:::derivation{#size-derivation of="page-table size formula" depth="standard"}
There are $2^v$ bytes of virtual address space, and each page has $2^o$ bytes. So there are $2^v / 2^o = 2^{v-o}$ pages, and as many entries. With $e$ bytes per entry the table takes $2^{v-o} \cdot e$ bytes.

What is **not** in the formula? The size of the physical memory. Any virtual page might be used, so each needs a line.

Check: 32-bit addresses, 4 KB pages ($o = 12$) and 4-byte entries give $2^{20} \cdot 4 = 4$ MB.
:::

:::theorem{#table-size-theorem name="A single-level table is sized by the virtual space, and is per-process" depth="standard"}
For a $v$-bit virtual address space with page size $2^o$ and entry size $e$, each process's single-level
page table occupies $2^{v-o} \cdot e$ contiguous bytes, independent of how much memory the process
actually uses and independent of the physical memory size.
:::

:::proof{of="table-size-theorem" depth="quick"}
There is one entry per virtual page (definition of the mapping), the number of virtual pages is
$2^{v-o}$, and entries are contiguous because the MMU computes `entry address = PTBR + page_number * e`.
Each process has its own virtual space, hence its own table. ∎
:::

::::aside{#aside-size-gate title="Why it matters in GATE" depth="quick"}
GATE 2001, 2015 and 2016 are exactly this formula with different numbers; the trap answer sizes the
table by physical memory instead of the virtual space.
::::

The animation shows what this means for three realistic machines.

:::viz{#viz-ptsize spec="os-mem-pt-size-problem" mode="animate" depth="standard"}
:::

::::example{#ex-ptsize-easy level="easy" title="One million entries" depth="quick"}
A system has 32-bit virtual addresses, 4 KB pages and 4-byte page-table entries. How many entries does
one process's page table have, and how large is it?

:::step{why="The offset is fixed by the page size: 4 KB = 2^12, so o = 12."}
Page number bits = $32 - 12 = 20$, so the table has $2^{20} = 1{,}048{,}576$ entries.
:::

:::step{why="Table size = entries x entry size."}
$2^{20} \times 4\ \text{B} = 4\ \text{MB}$, contiguous, per process.
:::

:::answer
$2^{20}$ entries, 4 MB per process.
:::
::::

::::example{#ex-ptsize-phys level="medium" title="Size the entries to the physical memory, not the virtual space" depth="standard"}
A machine has 64 MB of physical memory and a 32-bit virtual address space, with 4 KB pages. What is the
approximate size of each process's page table? (This is GATE 2001; the point is that the entry only has
to hold a frame number.)

:::step{why="How many frames are there? 64 MB / 4 KB = 2^26 / 2^12 = 2^14 frames, so a frame number needs 14 bits."}
An entry can be as small as 2 bytes (14 bits rounds up to 2 bytes).
:::

:::step{why="The number of entries is still set by the virtual space: 2^20."}
Table size $\approx 2^{20} \times 2\ \text{B} = 2\ \text{MB}$.
:::

:::answer
About 2 MB (2^20 entries of 2 bytes each). The table is still huge compared with the 64 MB of memory,
which is the whole point.
:::
::::

::::example{#ex-ptsize-medium level="medium" title="A 40-bit address space" depth="standard"}
A system has 40-bit virtual addresses, 16 KB pages and 48-bit (6-byte) entries. Find the per-process
page-table size.

:::step{why="Offset = log2(16 KB) = 14; page-number bits = 40 - 14 = 26."}
Entries = $2^{26}$.
:::

:::step{why="Size = entries x 6 bytes."}
$2^{26} \times 6\ \text{B} = 384\ \text{MB}$.
:::

:::answer
384 MB per process — a single table larger than many entire memories.
:::
::::

::::example{#ex-ptsize-gate level="gate" title="Why not just use one flat table? (GATE 2003)" depth="standard"}
In a system with 32-bit virtual addresses and 1 KB pages, the use of one-level page tables for
virtual-to-physical translation is not practical because of:
(A) large internal fragmentation, (B) large external fragmentation, (C) large memory overhead in
maintaining the page tables, (D) large computation overhead in the translation process.

:::step{why="Compute the table size: 1 KB pages give o = 10, so 2^22 entries; even at 4 bytes that is 16 MB per process."}
The cost is memory, not time: one lookup is still O(1).
:::

:::step{why="Fragmentation (internal or external) is about free memory between allocations — the page table is one allocated block, and its size does not fragment."}
So A and B are wrong; D is wrong because the translation is a single indexed read.
:::

:::answer
(C) the large memory overhead in maintaining page tables.
:::
::::

:::trap{#trap-count-frames title="Count virtual pages, not physical frames" depth="standard"}
The most common wrong answer is "frames × entry size". But the table has one line per **virtual** page: $2^{v-o}$ lines.

The physical memory only tells how many **bits** a frame number needs, and so how wide an entry must at least be. In the 2001 question, 64 MB of RAM made 2-byte entries enough.
:::

::::check{#check-ptsize title="Your turn" depth="standard"}
A system has 36-bit virtual addresses, 8 KB pages and 4-byte entries. What is the size of one process's
single-level page table, in MB?

:::answer
Offset = 13 bits, so entries = 2^(36-13) = 2^23; size = 2^23 x 4 B = 32 MB.
:::
::::

:::note{#recap-why-not-flat title="Recap" depth="quick"}
A single-level page table has $2^{v-o}$ entries of $e$ bytes each — $2^{v-o} \cdot e$ bytes, contiguous,
per process, sized by the virtual space. For 32-bit/4 KB/4 B that is already 4 MB; for larger spaces it
becomes absurd. The fix is to split the table into a tree and allocate only the parts that are used.
:::

## Two-level paging

:::intuition{#parts-and-chapters title="A book with parts and chapters" depth="standard"}
Cut the thick book into parts of equal size, say 1024 lines each. Throw away all parts that are empty. In front, put one sheet with 1024 lines: "part 0: here, part 1: empty, part 2: empty, …".

To find a line you now look twice: first on the front sheet, then in the part. In the address, the top bits choose the line on the front sheet (the **outer table**), and the next bits choose the line in the part (the **inner table**).
:::

:::definition{#multilevel-paging term="Multilevel (hierarchical) page table" depth="standard"}
In a **k-level page table**, the page number is split into $k$ fields $p_1, p_2, \dots, p_k$, the most significant first.

1. The PTBR points to the **outer page table**. $p_1$ chooses an entry in it.
2. This entry points to a level-2 table. $p_2$ chooses an entry there. And so on.
3. The entry at level $k$ gives the **frame number**. The offset is appended.

Usually each table fills exactly one page, so it holds $\text{page size} / \text{entry size}$ entries.
:::

:::definition{#two-level-split term="The two-level address split" depth="standard"}
For a 32-bit virtual address, 4 KB pages and 4-byte entries, each table holds $4096/4 = 1024 = 2^{10}$
entries, so each level indexes 10 bits. The split is therefore

$$\underbrace{p_1}_{10\text{ bits}} \mid \underbrace{p_2}_{10\text{ bits}} \mid \underbrace{d}_{12\text{ bits}}$$

and $p_1, p_2$ are extracted by shifting: $p_1 = \text{VA} \gg 22$, $p_2 = (\text{VA} \gg 12) \bmod 2^{10}$,
$d = \text{VA} \bmod 2^{12}$.
:::

:::viz{#viz-va-split spec="os-mem-va-split" mode="animate" depth="standard"}
:::

:::theorem{#entries-per-table name="Every table in a multilevel scheme fits in one page" depth="standard"}
If each page-table entry is $e$ bytes and the page size is $2^o$, every table (at every level) holds
exactly $2^o / e$ entries and therefore indexes $\log_2(2^o/e) = o - \log_2 e$ bits. The outer table
itself occupies exactly one page.
:::

:::proof{of="entries-per-table" depth="quick"}
A table is stored in one page frame (this is a design rule: one table = one page, so its base is just a
frame number). The page holds $2^o$ bytes, each entry takes $e$ bytes, so the table has $2^o/e$ slots.
∎
:::

::::aside{#aside-entries-gate title="Why it matters in GATE" depth="quick"}
GATE 2002 and GATE 2025 both hinge on entries per table = page size / entry size; every multilevel
split in the paper comes from this one division.
::::

:::trick{#trick-entries-per-table title="The 10-second trick: entries per table = page size / entry size" depth="quick"}
Whenever a question gives page size and PTE size, divide: $4096/4 = 1024 = 2^{10}$ entries, so each
level takes 10 bits; $4096/8 = 512 = 2^9$ entries, so each level takes 9 bits. Then check the split:
if the page-number bits do not divide evenly, the levels are unequal (as in GATE 2008) and you must use
the given bit ranges, not equal ones.
:::

### The walk, step by step

:::definition{#walk term="The multilevel walk" depth="standard"}
After a TLB miss with $k$ levels, the MMU

- reads one entry per level: $k$ memory accesses. The entry read at level $i-1$ gives the base of the table at level $i$, and $p_i$ is the index in it;
- then reads the data: one more.

So there are **$k+1$ memory accesses in total**. The offset is never translated. If an entry on the way is invalid, the walk ends with a page fault.
:::

:::viz{#viz-2level-walk spec="os-mem-2level-walk" mode="animate" depth="standard"}
:::

:::theorem{#access-count-theorem name="Memory accesses on a TLB miss = levels + 1" depth="standard"}
A translation through a $k$-level page table reads one entry per level from memory and then reads the
data word: exactly $k+1$ memory accesses. A single-level table needs 2. This is why the TLB (next
lesson) matters so much: a TLB hit collapses the walk to a single memory access.
:::

:::proof{of="access-count-theorem" depth="quick"}
Induction on the levels: level 1 reads the outer entry (1 access); each deeper level reads one more
entry; the last level's entry supplies the frame for the data access (1 more). Total $k + 1$. ∎
:::

::::aside{#aside-access-gate title="Why it matters in GATE" depth="quick"}
Forgetting the data read (answering k instead of k+1) is the single most common wrong answer on
multilevel-walk questions; the EMAT questions below build directly on k+1.
::::

::::example{#ex-split-easy level="easy" title="Split an address" depth="quick"}
A 32-bit system uses 4 KB pages, 4-byte entries and two equal levels. Split the virtual address
0x00401ABC.

:::step{why="10 | 10 | 12 split: p1 = VA >> 22, p2 = (VA >> 12) & 0x3FF, d = VA & 0xFFF."}
0x00401ABC = 0000 0000 0100 0000 0001 1010 1011 1100 in binary. p1 = 1, p2 = 1, d = 0xABC.
:::

:::answer
$p_1 = 1$, $p_2 = 1$, offset $= 0xABC$.
:::
::::

::::example{#ex-split-medium level="medium" title="Entries per page in a two-level table (GATE 2002)" depth="standard"}
A system uses 32-bit virtual and physical addresses, 4 KB pages, two-level page tables with equal bits
per level, and 4-byte entries. How many entries fit in each page table?

:::step{why="Each table occupies one page: 4096 bytes."}
Entries = $4096 / 4 = 1024$.
:::

:::step{why="Check the split is consistent: 1024 = 2^10 entries per level, so 10 + 10 + 12 = 32 bits."}
Consistent.
:::

:::answer
1024 entries per table.
:::
::::

:::viz{#viz-pyq-2025 spec="os-mem-ml-pyq-2025" mode="animate" depth="standard"}
:::

::::example{#ex-split-gate level="gate" title="Find the outer index width b (GATE 2025)" depth="standard"}
A system has a $2^{32}$-byte logical address space, 4096-byte pages and two-level hierarchical paging. The
inner page-table entries are 8 bytes. All pages of the system (including the page tables themselves) are
4096 bytes. Find $b$, the number of bits indexing the outer table.

:::step{why="The inner table is one page: 4096 bytes, so it holds 4096/8 = 512 = 2^9 entries — the inner index is 9 bits."}
Inner index bits = 9.
:::

:::step{why="Total bits = b + inner index + offset: b + 9 + 12 = 32."}
$b = 32 - 12 - 9 = 11$.
:::

:::answer
$b = 11$.
:::
::::

:::trap{#trap-split-unequal title="Do not assume the levels are equal" depth="standard"}
GATE 2002 says "equal number of bits" and GATE 2025's answer falls out of the page size — but GATE 2008
gives an explicit **unequal** split (2 | 9 | 9 | 12 for a 32-bit VA). Always read the given bit ranges
first; only assume equal splits when the question says so or when the arithmetic forces it.
:::

### How many tables does a process use?

How much is left of the thick book? The front sheet is always there. A part exists only if at least one of its lines is used. So the memory needed depends on **how the used pages are spread**, not on the size of the address space. A small program often needs just a few tables.

:::theorem{#tables-used-theorem name="Tables used by a k-level scheme" depth="standard"}
For a process whose set of used virtual pages touches $u_i$ distinct indices at level $i$, the number of
tables is $1$ (outer) $+\ u_2 + u_3 + \dots + u_k$, and each table is one page, so the page-table memory
is $(\text{number of tables}) \times \text{page size}$ bytes.
:::

:::proof{of="tables-used-theorem" depth="quick"}
A level-$i$ table is needed exactly when some used page has that level-$(i-1)$ index; distinct indices
at level $i-1$ correspond one-to-one to level-$i$ tables. The outer table is unconditional. ∎
:::

::::aside{#aside-tables-gate title="Why it matters in GATE" depth="quick"}
GATE 2003, 2021 and 2024 are all "count the distinct indices" questions; the wrong answer assumes
every inner table exists.
::::

:::viz{#viz-2level-tables spec="os-mem-2level-tables" mode="animate" depth="standard"}
:::

**Try it: which tables have to exist?** Tap pages to use them or to drop them. The figure keeps up to 8 pages.

:::machine{#fig-levels spec="os-05-levels" depth="quick"}
:::

- **Pages 0, 1, 2, 62 and 63:** a program with its code at the bottom and its stack at the top. Two levels need 24 lines, three levels 20, and one large table 64.
- **Only pages 0 to 7:** one inner table is enough, 16 lines in all.
- **Pages 0, 8, 16, 24, 32, 40, 48 and 56:** each needs an inner table of its own. That makes 72 lines, more than the 64 of one large table. Levels help only when the used pages lie close together.

::::example{#ex-tables-easy level="easy" title="Two pages, one table" depth="quick"}
A 32-bit system, 4 KB pages, 4-byte entries, two-level 10|10|12 paging. A process uses only pages 5 and
6 (VPNs 5 and 6). How many tables does it use, and how much memory is that?

:::step{why="Both VPNs have the same outer index: 5 >> 10 = 0 and 6 >> 10 = 0."}
So one inner table serves both pages.
:::

:::step{why="Tables = 1 outer + 1 inner = 2, each 4 KB."}
Memory = $2 \times 4\ \text{KB} = 8\ \text{KB}$.
:::

:::answer
2 tables, 8 KB (against 4 MB for a single-level table).
:::
::::

:::viz{#viz-pyq-2024 spec="os-mem-ml-pyq-2024" mode="animate" depth="standard"}
:::

::::example{#ex-tables-medium level="medium" title="Scattered pages, more tables (GATE 2024 style)" depth="standard"}
Same system as above. A process accesses 2000 unique pages. The outer directory is one page and each
inner table is allocated only if it has at least one valid entry. Find the minimum X and maximum Y of
pages used across the two levels.

:::step{why="Each inner table covers 1024 pages. Minimum inner tables: pack the 2000 pages as tightly as possible: ceil(2000/1024) = 2."}
X = 1 (outer) + 2 = 3.
:::

:::step{why="Maximum: spread the pages so each inner table has just one valid entry. The outer table has only 1024 entries, so at most 1024 inner tables can exist: min(2000, 1024) = 1024."}
Y = 1 + 1024 = 1025.
:::

:::answer
X = 3, Y = 1025 (X + Y = 1028).
:::
::::

::::example{#ex-tables-gate level="gate" title="The classic: code, data and stack (GATE 2003)" depth="standard"}
A processor uses two-level page tables; both levels live in memory; VA and PA are 32 bits; page size
4 KB; entries 4 bytes; the split is 10 (L1) | 10 (L2) | 12 (offset). A process has exactly: two
contiguous code pages at 0x00000000, two contiguous data pages at 0x00400000, and one stack page at
0xFFFFF000. How much memory do this process's page tables occupy?

:::step{why="Compute the L1 index of each page: VA >> 22. Code pages: 0x0 and 0x1000 both give 0. Data pages: 0x00400000 >> 22 = 1 (and 0x00401000 >> 22 = 1). Stack: 0xFFFFF000 >> 22 = 1023."}
Distinct L1 indices: {0, 1, 1023} — three of them.
:::

:::step{why="Tables = 1 outer + 3 inner = 4 tables, each one page (1024 x 4 B = 4 KB)."}
Memory = $4 \times 4\ \text{KB} = 16\ \text{KB}$.
:::

:::answer
16 KB (options were 8, 12, 16, 20 KB).
:::
::::

:::trap{#trap-all-inner-tables title="Do not allocate all inner tables" depth="standard"}
The wrong answer 1024 inner tables (4 MB + outer) assumes every outer entry gets a table. Only **valid**
outer entries do — that is the entire economy of the scheme. Count distinct outer indices among the
pages the process actually uses.
:::

::::check{#check-tables title="Your turn" depth="standard"}
In the 10 | 10 | 12 two-level scheme, a process uses exactly the VPNs 2048 and 2049. How many tables does
it use, and how much page-table memory is that?

:::answer
Both VPNs have outer index 2048 >> 10 = 2, so one inner table serves both: 1 outer + 1 inner = 2 tables
x 4 KB = 8 KB.
:::
::::

:::note{#recap-two-level title="Recap" depth="quick"}
Two-level paging splits the page number into fields that each fit in one page-sized table
(entries = page size / entry size). The walk reads one entry per level plus the data: $k+1$ accesses.
A process pays for 1 outer table plus one inner table per distinct outer index it uses.
:::

## Three levels, and the 64-bit case

:::intuition{#three-levels-intuition title="A skyscraper's directory system" depth="standard"}
What if even the front sheet becomes too long for one page? Then do the same thing again: cut the front sheet into parts, and put another sheet in front of *it*. This gives three levels, or four.

The rule is always the same: every table must fit into one page, and if the top one does not, add a level.
:::

Two levels are enough for 32-bit addresses when the entries are small, but not always. The rule is
simple: **each level's index must fit in one table**. If the page-number bits don't fit into two
fields of $o - \log_2 e$ bits each, you need a third level (or bigger pages).

:::theorem{#levels-needed name="Minimum number of levels" depth="standard"}
With page size $2^o$, entry size $e$ and a $v$-bit virtual address, the minimum number of levels is

$$L = \left\lceil \frac{v - o}{\,o - \log_2 e\,} \right\rceil,$$

because each level consumes $o - \log_2 e$ page-number bits.
:::

:::proof{of="levels-needed" depth="quick"}
The page number has $v - o$ bits. Each table holds $2^o/e = 2^{o - \log_2 e}$ entries, so one level
consumes that many bits of index. $L$ levels consume $L \cdot (o - \log_2 e) \ge v - o$, and the
smallest such $L$ is the ceiling. ∎
:::

::::aside{#aside-levels-gate title="Why it matters in GATE" depth="quick"}
GATE 2023 asks for L directly; the same ceiling appears whenever a question asks how many levels a
given address space needs.
::::

:::trick{#trick-levels-needed title="Shortcut for 'how many levels'" depth="quick"}
Compute bits-per-level $= \log_2(\text{page size} / \text{entry size})$, then divide the page-number bits
by it and round **up**. 57-bit VA, 4 KB pages, 8-byte entries: bits per level $= \log_2 512 = 9$,
page-number bits $= 45$, $L = \lceil 45/9 \rceil = 5$.
:::

:::viz{#viz-3level-walk spec="os-mem-3level-walk" mode="animate" depth="standard"}
:::

:::viz{#viz-pyq-2023 spec="os-mem-pyq-2023" mode="animate" depth="standard"}
:::

::::example{#ex-levels-gate level="gate" title="Levels for a 57-bit address space (GATE 2023)" depth="standard"}
A system uses 57-bit virtual addresses, 4 KB pages and 8-byte entries at every level of a tree-structured
(multilevel) page table. Find $L$.

:::step{why="Page-number bits = 57 - 12 = 45. Entries per table = 4096/8 = 512 = 2^9, so each level takes 9 bits."}
$L = \lceil 45/9 \rceil = 5$.
:::

:::answer
$L = 5$.
:::
::::

:::viz{#viz-pyq-2008 spec="os-mem-pyq-2008" mode="animate" depth="standard"}
:::

::::example{#ex-3level-medium level="medium" title="Bits inside the entries of a three-level table (GATE 2008)" depth="standard"}
A processor has 36-bit physical addresses and 32-bit virtual addresses, 4 KB frames, 4-byte entries, and
a three-level page table with the VA split 2 | 9 | 9 | 12 (bits 30-31, 21-29, 12-20, 0-11). How many bits
are needed in a level-1, level-2 and level-3 entry to address the next-level table (or the frame)?

:::step{why="Level-2 and level-3 tables have 2^9 = 512 entries of 4 B = 2 KB each. A 2 KB table's base address is 2 KB-aligned, so in a 36-bit physical space it needs 36 - 11 = 25 bits."}
L1 and L2 entries point at 2 KB tables: 25 bits each.
:::

:::step{why="A level-3 entry points at a page frame: 4 KB-aligned, so it needs 36 - 12 = 24 bits (the frame number)."}
L3 entries: 24 bits.
:::

:::answer
25, 25 and 24 (option D).
:::
::::

The subtlety in that example is the **alignment** of a next-level table. A table of $s$ bytes has a
base address that is a multiple of $s$ (it occupies whole pages, or in this case a 2 KB block aligned
to 2 KB), so its address needs only $\text{pa bits} - \log_2 s$ bits.

:::definition{#alignment-bits term="Address bits for a next-level table" depth="standard"}
How many bits does an entry need for an address? It can leave out the bits that are always 0.

- **It points to a frame** of $2^o$ bytes: $p - o$ bits, the frame number.
- **It points to a table** of $s$ bytes that begins at a multiple of $s$: $p - \log_2 s$ bits.

A table may be smaller than a page. In the 2008 question the tables of levels 2 and 3 have 2 KB.
:::

::::example{#ex-3level-gate level="gate" title="Page-table memory of a 2 GB process (GATE 2021)" depth="standard"}
A three-level page table translates a 39-bit virtual address with split 9 | 9 | 9 | 12, 4 KB pages and
8-byte entries at every level. A process uses 2 GB of virtual memory, mapped to 2 GB of physical memory.
What is the minimum memory required for its page tables across all levels, in KB?

:::step{why="2 GB = 2^31 bytes = 2^19 pages of 4 KB. Each level-3 table holds 4096/8 = 512 = 2^9 entries, so level-3 tables needed = 2^19 / 2^9 = 2^10 = 1024."}
L3 tables = 1024.
:::

:::step{why="Each level-2 table holds 512 pointers to L3 tables: ceil(1024/512) = 2. The outer table is always exactly 1."}
L2 = 2, L1 = 1.
:::

:::step{why="Every table is one page: (1 + 2 + 1024) x 4 KB = 1027 x 4 KB = 4108 KB."}
Total = 4108 KB.
:::

:::answer
4108 KB.
:::
::::

:::viz{#viz-3level-memory spec="os-mem-3level-memory" mode="animate" depth="standard"}
:::

### The 64-bit case

How many levels would full 64-bit addresses need? With 4 KB pages, 52 bits are left for the page number. With 8-byte entries, a table holds 512 entries, which covers 9 bits. So $L = \lceil 52/9 \rceil = 6$ levels, six memory reads for one translation.

Real processors do not go so far. They use only part of the 64 bits, on most PCs 48. That gives $\lceil 36/9 \rceil = 4$ levels, the well-known walk through PML4, PDPT, PD and PT.

Some systems leave the tree altogether and use **hashed** or **inverted** tables. The aim is the same: the table should grow with the memory **in use**, not with the address space.

::::example{#ex-64bit level="medium" title="Why 48 bits and not 64 (x86-64 style)" depth="standard"}
A 64-bit processor uses 4 KB pages, 8-byte entries and a multilevel page table. If it used the full 64-bit
address space, how many levels would it need, and how many memory accesses would one translation take on
a TLB miss? It instead sign-extends 48 bits: recompute both.

:::step{why="Full 64 bits: page-number bits = 52, bits per level = 9, so L = ceil(52/9) = 6; accesses = L + 1 = 7."}
:::

:::step{why="48 bits: page-number bits = 36, L = ceil(36/9) = 4; accesses = 5."}
:::

:::answer
Full 64 bits: 6 levels, 7 accesses. At 48 bits: 4 levels (PML4, PDPT, PD, PT), 5 accesses — which is
why real 64-bit chips cap the effective width.
:::
::::

:::note{#recap-three-level title="Recap" depth="quick"}
Levels needed $= \lceil (v-o)/(o - \log_2 e) \rceil$. Each level's table is one page; a next-level table
of $s$ bytes needs $p - \log_2 s$ address bits in its parent entry; a frame needs $p - o$ bits. 64-bit
machines use 48-bit (or smaller) effective addresses or switch to hashed/inverted tables.
:::

## Hashed page tables

:::intuition{#hash-index-intuition title="Hash the page number instead of sorting it" depth="standard"}
There is a quite different way to skip the empty lines: do not sort by page number at all.

Think of a wall with 100 letter boxes for thousands of people. You put a letter into the box given by the **last two digits** of the person's number. To find it, work out the box and look through the few letters in it.

The number of boxes can match the pages really in use. The size of the address space no longer matters.
:::

:::definition{#hashed-page-table term="Hashed page table" depth="standard"}
A **hashed page table** has $B$ buckets. The page number $p$ is turned into a bucket $h(p)$, for example $h(p) = p \bmod B$. Each bucket has a chain of entries $(p, \text{pid}, \text{frame})$.

To translate:

1. work out the bucket $h(p)$;
2. go along the chain and compare $p$ and the pid;
3. take the frame of the entry that matches.

The page number must be stored now, since several pages can share a bucket. Each step along the chain is one read.
:::

:::viz{#viz-hashed spec="os-mem-hashed-walk" mode="animate" depth="standard"}
:::

::::example{#ex-hashed-easy level="easy" title="A tiny hashed table" depth="quick"}
A hashed page table has 4 buckets and $h(p) = p \bmod 4$. It contains (pid 1, vpn 5, frame 100),
(pid 1, vpn 9, frame 101) and (pid 2, vpn 2, frame 50). How many table reads does translating
(pid 1, vpn 9) take?

:::step{why="h(9) = 9 mod 4 = 1. Bucket 1 contains vpn 5 then vpn 9."}
Read entry 1: vpn 5, no match. Read entry 2: vpn 9, match.
:::

:::answer
2 table reads (then 1 data read).
:::
::::

::::example{#ex-hashed-medium level="medium" title="Why access time varies in a hashed table" depth="standard"}
In the same table, which statement is true: (A) every lookup takes the same number of reads; (B) two
different virtual addresses that hash to the same bucket can take different numbers of reads?

:::step{why="vpn 5 is first in bucket 1 (1 read); vpn 9 is second (2 reads). Both hash to bucket 1."}
The chain is walked in order, so the position of the match decides the cost.
:::

:::answer
(B). Chain length — hence access time — depends on how many entries collide and where the match sits.
:::
::::

::::example{#ex-hashed-gate level="gate" title="Combined hashed + inverted lookup cost" depth="standard"}
An inverted page table has $2^{30}$ frames, and (pid, vpn) is hashed into $2^{20}$ buckets. On average a chain has $2^{30}/2^{20} = 2^{10}$ entries.

How many entries may have to be looked at in a chain of this length before the match is found? And what does the hash bring, compared with a plain search through all $2^{30}$ entries?

:::step{why="The hash cuts the scan from all 2^30 entries to the one bucket's chain: at most 2^10 entries are examined."}
Worst case: $2^{10} = 1024$ reads instead of $2^{30}$.
:::

:::step{why="Each read still compares (pid, vpn); the saving is the bucket size, not a constant time."}
The cost is still variable — shorter chains (fewer frames per bucket) make it faster.
:::

:::answer
At most 1024 reads per lookup, versus up to 2^30 for a linear scan — a factor of about a million, but
still not constant.
:::
::::

Remember three things:

- The table grows with the **pages in use**, not with the virtual address space. Choose $B$ near the number of frames.
- The page number is not split into fields. Any good hash will do.
- Pages can fall into the same bucket, so the access time **varies**. GATE 2022 asked exactly this.

In *clustered* tables one entry covers several neighbouring pages. The idea is the same.

:::note{#recap-hashed title="Recap" depth="quick"}
Hashed page tables map vpn -> bucket -> chain of (pid, vpn, frame). Size tracks pages used; cost is the
chain length, so it varies with collisions.
:::

## Inverted page tables

:::intuition{#one-card-per-frame title="One index card per shelf, not per book in the city" depth="standard"}
Now turn the question around. So far every group had a list "friend → seat". Instead, put a **card on each seat**: "here sits friend 2 of group B". There are only as many cards as seats, no matter how many groups there are or how large they could be.

The price: to find friend 2 of group B, you must go along the seats and read the cards. The number of the seat where you find the card is the answer.
:::

:::definition{#inverted-page-table term="Inverted page table" depth="standard"}
An **inverted page table** has exactly one entry per physical frame. With $p$-bit physical addresses and frames of $2^o$ bytes these are $2^{p - o}$ entries, in *one* table for all processes.

- Entry $f$ holds $(\text{pid}, \text{vpn})$ of the page that is in frame $f$, and some flags.
- To translate (pid, vpn), search for the entry that matches, directly or with a hash.
- The index $f$ where it is found **is** the frame number. The physical address is $f \cdot 2^o + \text{offset}$.
:::

:::viz{#viz-inverted spec="os-mem-inverted-walk" mode="animate" depth="standard"}
:::

**Try it: search it.** Eight frames hold pages of the programs A, B and C. Tap the page you want to find.

:::machine{#fig-reverse spec="os-05-reverse" depth="quick"}
:::

- **B5, line by line:** 5 reads. A5 has the same page number, but it belongs to another program, so the line must name both.
- **B8, line by line:** 8 reads, the whole table. With the hash it is 1.
- **B5 with the hash:** still 4 reads, because pages 1, 5 and 9 all fall into the same bucket. A hash is fast only while the chains are short.

::::example{#ex-inverted-easy level="easy" title="Size of an inverted table" depth="quick"}
A machine has 16 GB of physical memory and 4 KB frames. How many entries does its inverted page table
have?

:::step{why="Frames = 16 GB / 4 KB = 2^34 / 2^12 = 2^22."}
The inverted table has one entry per frame.
:::

:::answer
$2^{22} = 4{,}194{,}304$ entries — regardless of the virtual address space size or the number of processes.
:::
::::

::::example{#ex-inverted-medium level="medium" title="The search cost is not constant" depth="standard"}
An inverted table over 8 frames has (pid 7, vpn 42) in frame 3 and (pid 7, vpn 43) in frame 6. How many
reads do translating (7, 42) and (7, 43) take?

:::step{why="A linear scan reads entries in frame order until the match."}
(7, 42): match at frame 3, so 4 reads. (7, 43): match at frame 6, so 7 reads.
:::

:::answer
4 reads vs 7 reads — the access time depends on where the entry sits, so it is **not** the same for all
addresses (this is why the statement "always the same" is false in GATE 2022, unless the hardware does a
fully associative parallel search, which makes it constant but expensive).
:::
::::

- **Its strength is the size.** The table depends only on the physical memory, and there is one for all processes.
- **Its weakness is the search.** Without help, each translation would go through the whole table. So real systems (PowerPC, for example) add a **hash of (pid, vpn)**, which leads to a short chain.

GATE 2022 asked for the false statement:

- "With an inverted page table the access time is always the same for all virtual addresses." **False.** The match can be anywhere.
- "In a hashed page table, two addresses with the same hash value can take different times." **True.** They are at different places in the chain.

:::trap{#trap-inverted-constant title="Inverted ≠ constant time; hashed ≠ constant time either" depth="standard"}
Both structures have variable access cost: the inverted table's scan length depends on the entry's
position, the hashed table's on the chain length. Only a fully associative (parallel) search makes the
time constant. If a statement claims "always the same access time" for either, it is false.
:::

::::aside{#aside-structures-gate title="Why it matters in GATE" depth="quick"}
GATE 2022 is a true/false question on exactly these cost properties; know both structures' size
rule and both structures' variable-cost rule and the statement questions solve themselves.
::::

:::viz{#viz-pyq-2022 spec="os-mem-pyq-2022" mode="animate" depth="standard"}
:::

::::check{#check-inverted title="Your turn" depth="standard"}
A machine has 32-bit physical addresses and 4 KB frames and uses an inverted page table. How many entries
does the table have, and what does each entry store?

:::answer
2^(32-12) = 2^20 entries — one per frame. Each entry stores the (pid, vpn) of the page currently in that
frame, plus flags.
:::
::::

:::note{#recap-inverted title="Recap" depth="quick"}
An inverted page table has one entry per frame, stores (pid, vpn), and is shared by all processes; the
frame number is found by searching. Its size is tiny; its search cost varies with position.
:::

## What is inside a page-table entry (bit budgets)

:::intuition{#pte-intuition title="A luggage tag has a fixed number of characters" depth="standard"}
A luggage tag has room for a fixed number of letters. The most important thing, the airport code, goes on first. What is left can be used for remarks. A page-table entry is such a tag. It has, say, 32 bits. The **frame number** goes on first, and then valid, dirty, read and write. What remains is free.
:::

Whether the table is flat, multilevel, hashed or inverted, each entry must at least hold the **frame
number** (for the last level) or the **base of the next table**, plus flag bits (valid, dirty,
protection, reference/aging…). GATE asks the arithmetic both ways: given the entry size and the frame
number width, how many bits are left for flags?

:::derivation{#pte-bits of="page-table entry bit budget" depth="standard"}
A last-level entry holds the frame number: with $p$-bit physical addresses and $2^o$ pages, that is
$p - o$ bits. A next-level entry holds a table base: $p - \log_2 s$ bits for a table of $s$ bytes. If the
entry is $w$ bits wide and $f$ flag bits are mandatory (valid, dirty, protection…), the bits available
for anything else (aging counters, etc.) are

$$w - (\text{address bits}) - f.$$
:::

::::aside{#aside-pte-gate title="Why it matters in GATE" depth="quick"}
GATE 1999, 2002, 2004 IT and 2015 are all this subtraction; the trap is using the virtual width
instead of the physical width for the frame number.
::::

:::viz{#viz-pte-layout spec="os-mem-pte-layout" mode="animate" depth="standard"}
:::

::::example{#ex-pte-easy level="easy" title="Bits left for protection (GATE 2002)" depth="standard"}
32-bit virtual and physical addresses, 4 KB pages, 4-byte (32-bit) entries, two levels. How many bits of
each entry are available for protection and other information?

:::step{why="Every entry must hold a 20-bit frame number (32 - 12) — even outer entries, which in practice point at a table base that is also frame-aligned."}
$32 - 20 = 12$ bits left.
:::

:::answer
12 bits.
:::
::::

::::example{#ex-pte-medium level="medium" title="Aging bits in a segmented-paging entry (GATE 1999)" depth="standard"}
A byte-addressable system has $2^{16}$-byte virtual and physical spaces, split into 8 equal segments
(segmented paging). Each segment's page table has 2-byte entries and the page size is 512 bytes. Each
entry has 1 valid bit, 3 protection bits and 1 dirty bit besides the address. How many bits remain for
aging information?

:::step{why="Frame number = 16 - log2(512) = 16 - 9 = 7 bits. Mandatory flags = 1 + 3 + 1 = 5 bits."}
Used = 12 bits. Entry = 16 bits.
:::

:::step{why="Left = 16 - 12 = 4."}
:::

:::answer
4 bits.
:::
::::

::::example{#ex-pte-gate level="gate" title="From a page-table size cap to the virtual address width (GATE 2015)" depth="standard"}
A system has 8 KB pages and a 32-bit physical address space. Each entry has a valid bit, a dirty bit,
three permission bits and the translation. The maximum page-table size of a process is 24 MB. What is
the length of the virtual address supported?

:::step{why="Frame number = 32 - 13 = 19 bits; plus 5 flag bits = 24 bits = 3 bytes per entry."}
Entries = $24\ \text{MB} / 3\ \text{B} = 2^{23}$.
:::

:::step{why="Virtual space = entries x page size = 2^23 x 2^13 = 2^36 bytes."}
:::

:::answer
36 bits.
:::
::::

:::viz{#viz-pyq-2015 spec="os-mem-ml-pyq-2015" mode="animate" depth="standard"}
:::

::::example{#ex-pte-phys level="medium" title="Maximum protection bits (GATE 2004 IT)" depth="standard"}
Virtual address 32 bits, physical address 30 bits, page 4 KB, entry 32 bits. What is the maximum number
of bits usable for protection and other information in each entry?

:::step{why="Frame number = 30 - 12 = 18 bits; 32 - 18 = 14 bits remain."}
:::

:::answer
14 bits.
:::
::::

:::trap{#trap-pte-physical title="The frame number comes from the physical space" depth="standard"}
In PTE bit-budget questions, the address bits in an entry are set by the **physical** address width
($p - o$), not the virtual width. Using the virtual width is the classic wrong answer.
:::

## Effective access time with multilevel tables

:::intuition{#emat-intuition title="A cashier with a loyalty-card scanner" depth="standard"}
The guide's note in the pocket (the TLB) helps here as well, and now even more. If the name is on the note, the levels do not matter at all. If it is not, *every* level costs a walk. The average is the same weighted sum as in the TLB lesson, with a more expensive slow way.
:::

Each extra level adds one memory read on a TLB miss. With a TLB hit ratio $h$, TLB access time
$t_{tlb}$ and memory access time $t_m$:

:::derivation{#emat-derivation of="EMAT with a k-level page table and a TLB" depth="standard"}
On a hit (probability $h$) the TLB gives the frame directly: one memory access for the data.
On a miss ($1-h$) the MMU walks all $k$ levels ($k$ memory reads) and then reads the data ($1$ more).

$$\text{EMAT} = h\,(t_{tlb} + t_m) + (1-h)\,(t_{tlb} + (k+1)\,t_m).$$

Sanity check: $k = 1$, $h = 0$: $\text{EMAT} = 2 t_m$, the classic two-access single-level case.
:::

::::aside{#aside-emat-gate title="Why it matters in GATE" depth="quick"}
NAT questions on effective access time give h, k, t_tlb and t_m; compute the hit path and the miss
path separately, then mix. Mixing before computing the miss path (forgetting the k table reads) is
the usual error.
::::

::::example{#ex-emat-easy level="easy" title="Two levels, 90% TLB hit" depth="quick"}
Two-level paging, TLB hit ratio 0.9, TLB access 10 ns, memory access 100 ns. Find the EMAT.

:::step{why="Hit: 10 + 100 = 110 ns. Miss: 10 + 3 x 100 = 310 ns."}
EMAT $= 0.9 \times 110 + 0.1 \times 310 = 99 + 31 = 130$ ns.
:::

:::answer
130 ns.
:::
::::

::::example{#ex-emat-gate level="gate" title="Three levels change the miss cost a lot" depth="standard"}
Same machine but three levels. Find the EMAT and compare with two levels.

:::step{why="Miss with 3 levels: 10 + 4 x 100 = 410 ns. EMAT = 0.9 x 110 + 0.1 x 410 = 99 + 41 = 140 ns."}
:::

:::step{why="The extra level added 10 ns of EMAT here because the TLB absorbs 90% of translations."}
Without the TLB (h = 0) the difference would be a full 100 ns per access.
:::

:::answer
140 ns (vs 130 ns at two levels; 210 ns vs 110 ns with no TLB).
:::
::::

:::viz{#viz-emat spec="os-mem-ml-emat" mode="animate" depth="standard"}
:::

:::note{#recap-emat title="Recap" depth="quick"}
EMAT $= h(t_{tlb}+t_m) + (1-h)(t_{tlb} + (k+1)t_m)$. Every level costs one memory read on a miss; the
TLB is what keeps multilevel tables fast in practice.
:::

:::trick{#trick-solve-order title="How to attack any page-table question in 30 seconds" depth="standard"}
Take the given numbers in a fixed order:

1. Offset bits $= \log_2(\text{page size})$.
2. Entries per table $= \text{page size} / \text{entry size}$. Its $\log_2$ is the number of bits per level.
3. Split the page number into the fields that are given.
4. Count the tables from the pages in use: one outer table, and below it one for each different index above.
5. Bits in an entry: take away the frame number ($p - o$) or the table base ($p - \log_2 s$).
6. Memory accesses: one per level, plus one for the data.

Every past question in this lesson is one of these six moves.
:::

## The four structures side by side

You now have four ways to keep the same information. Which one you choose depends on what is scarce: memory for the tables, or time for the search.

:::table{#compare-structures title="Single-level vs multilevel vs hashed vs inverted" depth="standard"}
| Structure | Entries | Sized by | Translation cost (no TLB) | Best when |
|:--|:--|:--|:--|:--|
| Single-level | $2^{v-o}$ | the whole virtual space, per process | 2 memory accesses | tiny address spaces only |
| Multilevel (k levels) | 1 outer page + one page per used index at each deeper level | the pages actually used | $k+1$ memory accesses | large address spaces, sparse use (the common case) |
| Hashed | about one bucket per mapped page (chained) | the pages actually mapped | chain length + 1 accesses (varies) | very large (64-bit) spaces, clustered hashing helps |
| Inverted | exactly $2^{p-o}$ (one per frame), shared by all processes | physical memory | scan length + 1 accesses (varies; constant only with associative search) | many processes, 64-bit systems |
:::

All four store the same essential information — where each virtual page lives — and all must keep the
offset untranslated. They differ only in how that information is indexed, and therefore in how much
memory the index costs and how many reads a translation takes.

## GATE questions on this lesson

:::table{#radar title="GATE radar: multilevel, hashed and inverted page tables" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 18 (1999, 2001, 2002 x3, 2003 x2, 2004 IT, 2008, 2009, 2015 x2, 2016, 2021, 2022, 2023, 2024, 2025) |
| Marks | 2 one-mark (2003, 2015), 13 two-mark, 3 descriptive (1999, 2002 x2) |
| Pattern 1 | Size of a single-level page table (entries x entry size): 2001, 2015, 2016 |
| Pattern 2 | Two-/three-level split of the address, entries per table, bits left in a PTE: 2002 x3, 2004 IT, 2008, 2015, 2025 |
| Pattern 3 | How many tables a process actually uses / their total memory: 2003, 2021, 2024 |
| Pattern 4 | How many levels a given address space needs: 2023 |
| Pattern 5 | Hashed vs inverted page tables, which statement is true/false: 2022 |
| What examiners test | Entries come from the VIRTUAL space, not physical memory; each table fits in one page; inner tables exist only for valid outer entries; on a TLB miss a k-level walk costs k+1 memory accesses; a next-level table of s bytes needs pa_bits - log2(s) address bits |
:::

Tests why a one-level table is impractical (memory overhead, not speed or fragmentation). Revise section "Why one big page table is too large" and scene os-mem-pt-size-problem.
:::pyq{id="cse-2003-cs-26" tests="page-table-size,ex-ptsize-gate,trap-count-frames" depth="standard"}
:::

Tests sizing entries to the physical memory (2-byte entries) while the entry count still comes from the virtual space. Revise ex-ptsize-phys and scene os-mem-pt-size-problem.
:::pyq{id="cse-2001-a-46" tests="page-table-size,ex-ptsize-phys,table-size-theorem" depth="standard"}
:::

Tests the single-level size formula: 2^20 entries x 4 B = 4 MB. Revise page-table-size and scene os-mem-pt-size-problem.
:::pyq{id="cse-2015-1-cs-12" tests="page-table-size,table-size-theorem,ex-ptsize-easy" depth="standard"}
:::

Tests the size formula with a 40-bit space: 2^26 x 6 B = 384 MB. Revise ex-ptsize-medium and scene os-mem-pt-size-problem.
:::pyq{id="cse-2016-1-cs-47" tests="table-size-theorem,ex-ptsize-medium" depth="standard"}
:::

Tests the 10 | 10 | 12 split and the walk PTBR + p1 -> L2 base + p2 -> frame. Revise two-level-split and scenes os-mem-va-split, os-mem-2level-walk.
:::pyq{id="cse-2002-b-67-a" tests="two-level-split,multilevel-paging,ex-split-easy" depth="standard"}
:::

Tests entries per table = page size / entry size = 1024. Revise entries-per-table and trick-entries-per-table.
:::pyq{id="cse-2002-b-67-b" tests="entries-per-table,trick-entries-per-table,ex-split-medium" depth="standard"}
:::

Tests the PTE bit budget: 32 - 20 = 12 free bits. Revise ex-pte-easy and scene os-mem-pte-layout.
:::pyq{id="cse-2002-b-67-c" tests="pte-bits,ex-pte-easy,viz-pte-layout" depth="standard"}
:::

Tests the 16-bit entry budget: 7 frame bits + 5 flags leave 4 aging bits. Revise ex-pte-medium and scene os-mem-pte-layout.
:::pyq{id="cse-1999-b-67-c" tests="pte-bits,ex-pte-medium,viz-pte-layout" depth="standard"}
:::

Tests the bit budget with a 30-bit physical space: 32 - 18 = 14 bits. Revise ex-pte-phys and trap-pte-physical.
:::pyq{id="it-2004-it-66" tests="pte-bits,ex-pte-phys,trap-pte-physical" depth="standard"}
:::

Tests the reverse budget: 24 MB cap -> 3-byte entries -> 2^23 entries -> 36-bit VA. Revise ex-pte-gate and scene os-mem-ml-pyq-2015.
:::pyq{id="cse-2015-2-cs-47" tests="pte-bits,ex-pte-gate,viz-pyq-2015" depth="standard"}
:::

Tests counting tables actually used (1 outer + 3 inner = 16 KB). Revise tables-used-theorem and scene os-mem-2level-tables.
:::pyq{id="cse-2003-cs-79" tests="tables-used-theorem,ex-tables-gate,viz-2level-tables" depth="standard"}
:::

Tests min/max inner tables for 2000 pages: X + Y = 1028. Revise ex-tables-medium and scene os-mem-ml-pyq-2024.
:::pyq{id="cse-2024-2-cs-54" tests="tables-used-theorem,ex-tables-medium,trap-all-inner-tables,viz-pyq-2024" depth="standard"}
:::

Tests which cost a multilevel walk adds (one memory read per level). Revise the walk definition and scene os-mem-2level-walk.
:::pyq{id="cse-2009-cs-34" tests="multilevel-paging,trap-all-inner-tables" depth="standard"}
:::

Tests the outer index width with 8-byte inner entries: b = 11. Revise ex-split-gate and scene os-mem-ml-pyq-2025.
:::pyq{id="cse-2025-2-cs-48" tests="two-level-split,trick-entries-per-table,ex-split-gate,viz-pyq-2025" depth="standard"}
:::

Tests alignment bit budgets: 25, 25, 24. Revise alignment-bits, ex-3level-medium and scene os-mem-pyq-2008.
:::pyq{id="cse-2008-cs-67" tests="levels-needed,alignment-bits,ex-3level-medium,viz-pyq-2008" depth="standard"}
:::

Tests levels needed for a 57-bit VA: L = 5. Revise levels-needed and scene os-mem-pyq-2023.
:::pyq{id="cse-2023-cs-48" tests="levels-needed,trick-levels-needed,ex-levels-gate,viz-pyq-2023" depth="standard"}
:::

Tests three-level table memory for a 2 GB process: 4108 KB. Revise ex-3level-gate and scene os-mem-3level-memory.
:::pyq{id="cse-2021-2-cs-48" tests="tables-used-theorem,ex-3level-gate,viz-3level-memory" depth="standard"}
:::

Tests the true/false cost properties of hashed vs inverted tables. Revise trap-inverted-constant and scene os-mem-pyq-2022.
:::pyq{id="cse-2022-cs-28" tests="hashed-page-table,inverted-page-table,trap-inverted-constant,ex-hashed-medium,viz-pyq-2022" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-05-05-q01" depth="standard"}
:::

:::practice{id="nx-os-05-05-q02" depth="standard"}
:::

:::practice{id="nx-os-05-05-q03" depth="standard"}
:::

:::practice{id="nx-os-05-05-q04" depth="standard"}
:::

:::practice{id="nx-os-05-05-q05" depth="standard"}
:::

:::practice{id="nx-os-05-05-q06" depth="standard"}
:::

:::practice{id="nx-os-05-05-q07" depth="standard"}
:::

:::practice{id="nx-os-05-05-q08" depth="standard"}
:::

:::practice{id="nx-os-05-05-q09" depth="standard"}
:::

:::practice{id="nx-os-05-05-q10" depth="standard"}
:::

:::practice{id="nx-os-05-05-q11" depth="standard"}
:::

:::practice{id="nx-os-05-05-q12" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A single-level page table has $2^{v-o}$ entries of $e$ bytes: $2^{v-o}\cdot e$ bytes, contiguous, per
  process, sized by the **virtual** space (32-bit/4 KB/4 B already means 4 MB).
- A **k-level page table** splits the page number into $k$ fields; each table is one page and holds
  $\text{page size}/e$ entries, so each level takes $o - \log_2 e$ bits. Levels needed:
  $\lceil (v-o)/(o-\log_2 e) \rceil$.
- The walk reads one entry per level plus the data: **$k+1$ memory accesses** on a TLB miss;
  EMAT $= h(t_{tlb}+t_m) + (1-h)(t_{tlb}+(k+1)t_m)$.
- A process uses **1 outer table plus one table per distinct index used at each level above** — invalid
  entries cost nothing.
- A next-level table of $s$ bytes needs $p - \log_2 s$ address bits; a frame needs $p - o$ bits.
- A **hashed page table** hashes the vpn to a bucket and walks a chain of (pid, vpn, frame); size tracks
  pages used, cost varies with chain length.
- An **inverted page table** has one entry per frame, stores (pid, vpn), is shared by all processes;
  the frame number is found by searching, so the access time is not constant.
- 64-bit machines use a reduced effective width (48 bits, 4 levels on x86-64) or hashed/inverted
  tables.
:::

## Common mistakes

- Sizing the page table by **physical** memory instead of the virtual address space.
- Forgetting each process needs its **own** table, and that a single-level table must be contiguous.
- Assuming equal level splits without checking; assuming every inner table is allocated.
- Counting $k$ memory accesses for a $k$-level walk instead of $k+1$ (the data read counts too).
- Using the virtual address width instead of the physical width for the frame number in PTE bit
  budgets.
- Saying inverted or hashed page tables have constant access time — they do not (without associative
  hardware).
