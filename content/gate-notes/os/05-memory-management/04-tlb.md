---
id: tlb
subject: os
chapter: memory-management
title: "The TLB and effective memory access time"
order: 4
prerequisites: []
pyq_topics: [os/memory-mgmt, os/virtual-memory]
est_minutes: 75
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every address split, tag size, TLB reach, EMAT and page-fault rate is computed by content/gate-notes/_checks/os/memlib_04.py and re-checked in content/gate-notes/_checks/os/ch5_l04_tlb.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 8 (8.4.1 TLB — associative memory, hit ratio, effective access time; 8.6.3 multilevel page tables; 8.4.2 TLB entries with ASIDs and flushes on context switch)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 3.3 (TLB / translation lookaside buffer, associative memory, page-table walk on miss; 3.3.3 inverted page tables) and Section 3.2.3 (multilevel page tables)."
  - "Stallings, Operating Systems — Internals and Design Principles, 9th ed., Chapter 8 (8.2 virtual memory address translation, TLB; effective access time with page faults)."
  - "Arpaci-Dusseau, Operating Systems — Three Easy Pieces, Chapter 20 (smaller tables, multi-level page tables) and Chapter 19 (faster translations — the TLB, hit/miss, EMAT, context switches and ASIDs)."
  - "PYQs from src/gate/questions.json — 16 questions, 1999 to 2026, ids in the GATE radar below; verified solutions in src/gate/solutions; every numeric key re-derived in ch5_l04_tlb.py."
updated: "2026-12-03"
---

The guide of our bus group has a good list of who sits where. There is only one drawback: the list hangs in the office at the station. Whenever the guide wants to speak to somebody, there are two walks: one to the list, one to the seat. Every time.

After a day of this, the guide has a simple idea: write the last few names on a **note** and keep it in a pocket. That note is the **TLB**, and without it paging would be too slow to use.

:::why{#why-tlb}
- **The problem:** the page table is in memory. So each access needs *two* memory accesses: one for the list, one for the data.
- **The obvious way:** keep the whole page table inside the CPU. It is far too large for that.
- **What helps us:** programs do not jump around wildly. They use the same few pages again and again.
- **The idea:** keep only the last few translations in a tiny, very fast memory. Almost always the one you need is there.
:::

:::viz{#story-note-viz spec="os-story-note" mode="animate"}
:::

:::terms{#terms-tlb}
- **TLB** (translation look-aside buffer): the small, fast memory for recent translations.
- **VPN:** virtual page number, the front part of the address.
- **Hit / miss:** the translation is in the TLB / it is not.
- **Hit ratio:** the share of accesses that are hits.
- **Page-table walk:** reading the page table in memory after a miss.
- **EMAT:** effective memory access time, the average time per access.
- **ASID:** a small number that says which process an entry belongs to.
:::

:::world{#world-tlb}
- **Every modern CPU** has TLBs, usually with some dozens of entries at the first level and one or two thousand at the second.
- **Huge pages:** large databases use pages of 2 MB, so that the few TLB entries cover much more memory.
- **Fast and slow loops:** walking through a big table row by row can be many times faster than column by column. The TLB is one of the reasons.
- **Your contacts:** the numbers you call often are under "favourites". The others are in the long list.
:::

**The path.** What the TLB is and how it is searched. What one entry contains. What happens when another process takes over. Then the average time (**EMAT**), which GATE asks for again and again: with misses, with page faults, with several levels, and with a cache.

## Where this fits

- **You can already:** split a virtual address into page number and offset, and look up a page table ([paging](lesson:paging)).
- **What is still missing:** speed. The lookup itself costs a memory access.
- **What you will need again:** the weighted average "often fast, seldom slow". It comes back with caches, page faults and disks.
- **What comes next:** page tables with several levels, where a miss costs even more.

## Why translation is slow: the page table lives in memory

:::intuition{#why-translation-slow title="One lookup per access, paid in full" depth="standard"}
Count the walks of the guide. To speak to friend 2: go to the office, read "seat 9", walk to seat 9. **Two** walks to do *one* thing.

For the computer it is the same. The program wants one number from memory. First the MMU must read the page table, which is also in memory. So a memory that needs 100 ns for each access feels like one that needs 200 ns. The whole machine becomes half as fast.
:::

With paging, the MMU splits every virtual address into a **virtual page number (VPN)** and an
**offset**, looks the VPN up in the page table, gets a **frame number**, and appends the unchanged
offset to form the physical address. Watch the split happen on real addresses:

:::viz{#address-split-viz spec="os-mem-address-split" mode="animate" depth="standard"}
:::

:::definition{#page-table-in-memory term="Page-table walk" depth="standard"}
A **page-table walk** is the reading of the page table that the MMU does when no cached translation is at hand.

- With one level: one memory access, for the page-table entry (PTE).
- With $k$ levels: $k$ accesses, one per level.

After the walk comes one more access, for the word itself.
:::

So without any caching, **one logical memory access costs `levels + 1` physical memory accesses**:
$k$ for the walk plus 1 for the word. A 100 ns memory then makes every access cost 200 ns (one level)
or 300 ns (two levels) — the CPU and the memory bus are doing twice or three times the work for the
same program.

**Why it matters in GATE:** almost every EMAT question starts from exactly this — "page table in
memory" means one extra memory access on every miss path. *Common mistake:* forgetting that the walk
cost is paid **per level**, not once.

::::example{#ex-no-tlb level="easy" title="Access cost without a TLB" depth="quick"}
Main memory access takes 80 ns. A process uses a single-level page table stored in memory. How long
does one virtual memory access take? And with a two-level table?

:::step{why="Without a TLB the page table must be read first: one access for the PTE, one for the word."}
Single level: $2 \times 80 = 160$ ns.
:::

:::step{why="Two levels means two PTE accesses (level 1, then level 2) plus the word itself."}
Two levels: $3 \times 80 = 240$ ns.
:::

:::answer
160 ns with one level, 240 ns with two levels — the translation overhead is as large as the access
itself. This is the problem the TLB solves.
:::
::::

::::example{#ex-split-easy level="easy" title="Splitting a 16-bit address" depth="quick"}
A machine has 16-bit virtual addresses and 1 KB pages. For virtual address 0x3A2F, find the VPN and
the offset.

:::step{why="1 KB = 2^10, so the low 10 bits are the offset and the high 6 bits are the VPN."}
Offset $= 0x3A2F \bmod 2^{10} = 0x22F = 559$. VPN $= \lfloor 0x3A2F / 2^{10} \rfloor = 0x0E = 14$.
:::

:::answer
VPN 14, offset 559 (0x22F). Check: $14 \times 1024 + 559 = 14336 + 559 = 14895 = 0x3A2F$.
:::
::::

::::example{#ex-split-twolevel level="medium" title="Splitting for a two-level table" depth="standard"}
A 32-bit virtual address space, 4 KB pages, two-level page table with the 20 VPN bits split evenly.
Split 0x00403ABC into its three fields.

:::step{why="4 KB = 2^12: offset is the low 12 bits; the 20 VPN bits split 10 + 10."}
Offset $= 0x00403ABC \bmod 2^{12} = 0xABC$. Level-2 index $= \lfloor VPN / 2^{10} \rfloor \bmod 2^{10} = 0x03$. Level-1 index $= VPN \gg 10 = 0x1$. (VPN $= 0x00403ABC \gg 12 = 0x403$.)
:::

:::answer
Level-1 index 0x001, level-2 index 0x003, offset 0xABC. Check: $1 \cdot 2^{22} + 3 \cdot 2^{12} + 0xABC = 0x400000 + 0x3000 + 0xABC = 0x403ABC$. The walk reads entry 1 of the level-1 table, then entry 3 of that level-2 table.
:::
::::

:::trick{#trick-split title="Shortcut: split the address from the page size up" depth="standard"}
Do not learn bit positions by heart. Work them out:

1. offset bits = $\log_2(\text{page size})$;
2. VPN bits = address bits − offset bits;
3. with $k$ levels, split the VPN bits into the given parts, the most significant first.

*Worked use:* GATE 2003 has 32-bit addresses and 4 KB pages. $\log_2 4096 = 12$ offset bits, $32-12 = 20$ VPN bits, split $10|10|12$.
:::

:::note{#recap-slow title="Recap" depth="quick"}
A virtual address = VPN + offset. With the page table in memory, every access needs a page-table walk
($k$ accesses for $k$ levels) plus the access itself. Caching translations is therefore the single
biggest speedup available in paging.
:::

## The TLB: a cache of translations

:::intuition{#tlb-analogy title="The shopkeeper's counter tray" depth="standard"}
What is on the note in the pocket? Not the whole list. Only a few lines, such as "friend 2: seat 9". Notice one difference from the big list: here the name **must** be written down, because the lines are in no special order.

And it takes just one look. The hardware does it even better: it compares *all* lines at the same moment.
:::

:::definition{#tlb term="Translation look-aside buffer (TLB)" depth="standard"}
The **TLB** is a small hardware cache in the MMU. It holds recently used translations **(VPN → frame number)**. Each access looks here first.

- **Hit:** the frame number is there at once. Only the data access is left.
- **Miss:** the page table in memory is read, and the new translation is put into the TLB for next time.

The TLB is **associative memory**: it is searched by content. The VPN is compared with many entries **in parallel**, so more entries do not mean a longer search.
:::

:::definition{#associative-search term="Associative (content-addressable) search" depth="standard"}
In an **associative search**, a key is compared against every stored entry simultaneously by dedicated
hardware, and the matching entry (if any) is returned in one operation. This is what makes the TLB fast
regardless of size: 32 entries or 1024 entries are searched in the same single cycle. A normal RAM
lookup, by contrast, reads one location addressed by an index.
:::

:::definition{#tlb-hit-miss term="TLB hit and TLB miss" depth="standard"}
- **TLB hit:** the VPN is found among the valid entries. The translation costs only the TLB time, and the page table is not needed.
- **TLB miss:** the VPN is not there. The MMU reads the page table, one access per level, then the data, and normally puts the translation into the TLB.
- **Hit ratio** $h$: the fraction of references that hit.
:::

Watch a run of references that all hit — one memory access each, page table untouched:

:::viz{#tlb-hit-viz spec="os-mem-tlb-hit" mode="animate" depth="standard"}
:::

And the miss path — the expensive detour through the page table, and the fill that makes the next
reference cheap:

:::viz{#tlb-miss-viz spec="os-mem-tlb-miss" mode="animate" depth="standard"}
:::

:::definition{#hit-ratio term="Hit ratio" depth="standard"}
The **hit ratio** $h$ of the TLB is $\text{hits} / \text{total references}$. Because of locality of
reference (a process reuses the same few pages over and over), even a small TLB has a high hit ratio
in practice — typical values are above 90 %, and GATE questions use values from 0.6 to 0.9999.
:::

**Why it matters in GATE:** the hit ratio is the single number that weights the two EMAT branches —
get $h$ wrong (or confuse it with the page-fault rate) and every EMAT answer is wrong. *Common
mistake:* treating "TLB hit" and "page present" as independent — a TLB hit always implies the page
is in memory.

::::example{#ex-hit-cost level="easy" title="Cost of a hit" depth="quick"}
TLB search takes 10 ns, a memory access takes 50 ns. If every reference hits, what is the access time?

:::step{why="On a hit the page table is not touched: TLB lookup plus one data access."}
$10 + 50 = 60$ ns.
:::

:::answer
60 ns, against 100 ns with no TLB at all.
:::
::::

::::example{#ex-emat-8008 level="medium" title="EMAT with a 90 % hit ratio (IT 2008 style)" depth="standard"}
TLB access 10 ns, main memory access 50 ns, TLB hit ratio 0.9, no page faults. Find the effective
memory access time.

:::step{why="Hit path: TLB 10 ns + one memory access 50 ns = 60 ns, with probability 0.9."}
$0.9 \times 60 = 54$ ns.
:::

:::step{why="Miss path: TLB 10 ns + page-table access 50 ns + data access 50 ns = 110 ns, with probability 0.1."}
$0.1 \times 110 = 11$ ns.
:::

:::step{why="EMAT is the weighted average of the two paths."}
$54 + 11 = 65$ ns.
:::

:::answer
65 ns. Formula: $\text{EMAT} = h(t_{tlb} + t_m) + (1-h)(t_{tlb} + 2 t_m)$ with one-level paging.
:::
::::

::::example{#ex-emat-2014 level="gate" title="EMAT in milliseconds (GATE 2014 style)" depth="standard"}
TLB search 10 ms, physical memory access 80 ms, TLB hit ratio 0.6, page table entirely in memory. Find
the EMAT.

:::step{why="Hit: 10 + 80 = 90 ms with probability 0.6."}
$0.6 \times 90 = 54$.
:::

:::step{why="Miss: 10 + 80 (PTE) + 80 (word) = 170 ms with probability 0.4."}
$0.4 \times 170 = 68$.
:::

:::answer
$54 + 68 = 122$ ms. Watch the units: TLB in ms, memory in ms — never mix ms with ns in one sum.
:::
::::

:::trick{#trick-emat title="Shortcut: the one-line EMAT" depth="standard"}
With a one-level page table in memory:
$\text{EMAT} = t_{tlb} + t_m + (1-h)\,t_m$ — the TLB search, the one data access, plus the miss
share of the extra page-table access. *Worked use (IT 2008):* $10 + 50 + 0.1 \times 50 = 65$ ns in
one line, instead of computing both branches. With $k$ levels, replace the last term by
$(1-h)\,k\,t_m$.
:::

:::note{#recap-tlb title="Recap" depth="quick"}
The TLB caches VPN→frame pairs and is searched in parallel (associative memory) in one cycle. Hit: TLB
time + one memory access. Miss: TLB time + one page-table access per level + the data access, then the
TLB is filled. EMAT is the hit-ratio-weighted average of the two paths.
:::

### Who handles a miss: hardware or software

Who reads the page table after a miss? There are two designs:

- **Hardware-managed** (x86, ARM): the MMU does the walk by itself, fills the entry and repeats the access. The OS notices nothing.
- **Software-managed** (for example MIPS): the miss raises an exception, and a routine of the OS does it. This is more flexible, since the OS can organise its tables as it likes, but each miss is slower.

GATE counts only the walk, unless the question says something else.

:::theorem{#tlb-miss-cost name="A TLB miss costs one memory access per page-table level plus the data access" depth="standard"}
In a system with a $k$-level page table stored in memory, a TLB miss on a single reference costs
$t_{tlb} + (k+1)\, t_m$: one TLB search, $k$ accesses to walk the levels, one access for the word.
:::

:::proof{#tlb-miss-cost-proof of="tlb-miss-cost" depth="standard"}
Each level of the page table is itself stored in a page of memory, so resolving level $i$ requires
reading one PTE from memory; there are $k$ levels, hence $k$ accesses. The translated physical address
is then used for the actual reference, one more access. The TLB search happens first regardless of
outcome. Adding gives $t_{tlb} + k t_m + t_m$.
:::

::::example{#ex-hw-sw-miss level="medium" title="Hardware-managed vs software-managed miss" depth="standard"}
A machine with a two-level page table, memory access 100 ns, TLB search 5 ns. (a) Hardware-managed TLB:
cost of one miss? (b) Software-managed: the miss handler is an exception that adds 400 ns of kernel
overhead on top of the walk. Cost of one miss then?

:::step{why="Hardware: TLB 5 ns + 2 walk accesses × 100 ns + 1 data access × 100 ns."}
(a) $5 + 300 = 305$ ns.
:::

:::step{why="Software: same walk plus the exception overhead."}
(b) $305 + 400 = 705$ ns.
:::

:::answer
305 ns hardware-managed, 705 ns software-managed. The walk dominates; the exception overhead is small
next to it but still visible in the EMAT.
:::
::::

::::check{#check-tlb-basics title="Quick self-test" depth="quick"}
1) A 32-bit machine with 4 KB pages and a fully associative TLB of 64 entries: how many tag bits per
entry? 2) TLB 10 ns, memory 40 ns, hit ratio 0.75, one-level page table in memory: EMAT? 3) Does a
context switch have to save the TLB?

:::answer
1) 20 − 6 = **14 bits**. 2) 0.75·50 + 0.25·90 = 37.5 + 22.5 = **60 ns**. 3) **No** — at worst it is
flushed.
:::
::::

## Inside a TLB entry: valid, dirty, tag, ASID

:::intuition{#entry-analogy title="The cloakroom stub" depth="standard"}
What must be written in one line of the note, so that it can be trusted?

- **Whom** is it about? The page number, to compare with.
- **Where** is it? The frame number, the answer.
- **Is it still true?** A bit that says valid or not.

Everything else in a TLB entry is extra.
:::

:::definition{#tlb-entry term="TLB entry fields" depth="standard"}
Each TLB entry holds

- the **VPN**, or the part of it that must be compared, the **tag**;
- the **frame number**;
- a **valid bit**: may this entry be used?
- usually a **dirty bit**: has the page been written to?
- on many processors an **ASID** (see below).
:::

:::definition{#tlb-organization term="TLB organisation and tag bits" depth="standard"}
A TLB with $E$ entries and $w$ ways has $E/w$ **sets**.

- The low $\log_2(E/w)$ bits of the VPN choose the set. This is the **index**.
- The other VPN bits are the **tag**, which is stored in the entry.
- So tag bits $= (\text{VA bits} - \text{offset bits}) - \log_2(E/w)$.

**Fully associative** means $w = E$: one set, no index bits, and the whole VPN is the tag.
:::

See one lookup happen — the incoming VPN splits into set index and tag, and all ways of the set are
compared in parallel:

:::viz{#tlb-structure-viz spec="os-mem-tlb-structure" mode="animate" depth="standard"}
:::

:::derivation{#tlb-tag-bits of="tlb-organization" depth="standard"}
Count the bits of a $V$-bit virtual address from the right:

- pages of $2^p$ bytes: $p$ bits for the offset, so the VPN has $V - p$ bits;
- $E$ entries in $w$ ways: $E/w$ sets, so $\log_2(E/w)$ bits for the index;
- all the rest must be stored to tell the pages of one set apart: $\text{tag} = V - p - \log_2(E/w)$.

Check: with $w = E$ there are $\log_2 1 = 0$ index bits, and the tag is the whole VPN. It must be, since every page can be in every entry.
:::

**Why it matters in GATE:** tag-bit questions (1999, 2006, 2015) are pure arithmetic once you know the
order: offset first, then index from the **set count**, then tag = the rest. *Common mistake:* counting
the ways as index bits — 4-way means 32 sets, not 4 index bits.

::::example{#ex-tag-2006 level="medium" title="Tag bits for a 4-way TLB (GATE 2006 style)" depth="standard"}
32-bit virtual addresses, 4 KB pages, TLB with 128 entries, 4-way set associative. Minimum tag size?

:::step{why="4 KB = 2^12 → offset 12 bits, VPN = 32 − 12 = 20 bits."}
VPN bits $= 20$.
:::

:::step{why="128 entries / 4 ways = 32 sets = 2^5 → index is 5 bits."}
Index bits $= 5$.
:::

:::step{why="Tag = VPN bits − index bits."}
Tag $= 20 - 5 = 15$ bits.
:::

:::answer
15 bits. (If the TLB were fully associative, all 20 VPN bits would be the tag.)
:::
::::

::::example{#ex-tag-2015 level="medium" title="Tag bits with a 40-bit address (GATE 2015 style)" depth="standard"}
40-bit virtual address, 8 KB pages, TLB of 128 entries organised as 32 sets × 4 ways, and the tag does
NOT store any process id. Minimum tag length?

:::step{why="8 KB = 2^13 → offset 13 bits, VPN = 40 − 13 = 27 bits."}
VPN bits $= 27$.
:::

:::step{why="32 sets = 2^5 → 5 index bits (the 4 ways are already accounted for by the set count)."}
Index bits $= 5$.
:::

:::answer
Tag $= 27 - 5 = 22$ bits. The "does not store any process id" clause means no ASID bits are added to
the tag; if ASIDs were stored they would be extra bits per entry, not part of the VPN tag.
:::
::::

::::example{#ex-tag-1999 level="gate" title="Tag bits in a direct-mapped TLB cache (GATE 1999 style)" depth="standard"}
16-bit virtual and physical addresses, byte addressable, page size 512 bytes. A TLB holds page-table
entries for 16 recently referenced virtual pages in a **direct-mapped** fast cache. How many tag bits
per cache entry?

:::step{why="512 B = 2^9 → offset 9 bits, VPN = 16 − 9 = 7 bits."}
VPN bits $= 7$.
:::

:::step{why="Direct-mapped with 16 entries → 16 sets = 2^4 → index 4 bits."}
Index bits $= 4$.
:::

:::answer
Tag $= 7 - 4 = 3$ bits.
:::
::::

:::trick{#trick-tag title="Shortcut: tag = VPN bits − log2(sets)" depth="standard"}
Three moves, always in this order: (1) offset = $\log_2$ page size; (2) VPN = VA bits − offset;
(3) index = $\log_2(E/w)$ where $E/w$ is the **number of sets**; tag = VPN − index. *Worked use
(GATE 2006):* $4\,$KB → 12 offset bits, VPN = 20, sets = $128/4 = 32$ → index 5, tag $= 20-5 = 15$
bits. The two wrong answers in the options come from skipping step 1 (17) or using $\log_2 4 = 2$
instead of $\log_2 32$ (18).
:::

:::trap{#trap-tag title="Tag-bit traps" depth="standard"}
Two classic slips. (1) Forgetting to subtract the offset: the tag is computed from the **VPN bits**,
not the full address bits. (2) Counting ways as index bits: 4-way means the 128 entries form **32
sets**, so the index is 5 bits, not 7. Also: a fully associative TLB has index 0; a direct-mapped one
has index $\log_2 E$.
:::

## ASIDs and the context switch

:::intuition{#asid-analogy title="Two shops with the same shelf number" depth="standard"}
Now the guide of *another* group takes over and finds the note in the pocket: "friend 2: seat 9". But that is friend 2 of the first group! Using it would lead to the wrong person.

Two cures: throw the note away at each change, or write on every line which group it belongs to. In a TLB this group number is the **ASID**.
:::

Two processes can use the **same VPN for different frames** — process 1's page 5 might be frame 105
while process 2's page 5 is frame 205. If the TLB held only VPN→frame pairs, a context switch would
hand process 2 process 1's translations — wrong data, or worse, a protection hole. Two solutions exist.

:::definition{#asid term="ASID (address-space identifier)" depth="standard"}
An **ASID** is a small process number stored in each TLB entry. A lookup matches only if the ASID is that of the running process.

- **With ASIDs:** translations of several processes can be in the TLB together. **No flush** is needed at a context switch.
- **Without them:** the OS must **flush** the TLB, that is, set all valid bits to 0. The next process starts with an empty TLB, and with many misses.
:::

Watch both designs side by side — ASID-tagged entries coexisting, versus the flush:

:::viz{#tlb-asid-viz spec="os-mem-tlb-asid" mode="animate" depth="standard"}
:::

**Try it: fill the TLB.** A1 means that process A touches its page 1. The line that was not used for longest leaves.

:::machine{#fig-tlb spec="os-05-tlb" depth="quick"}
:::

- **The first run:** if the TLB is emptied at each change, 4 of 12 touches are hits. With names on the lines there are 6, because A finds its old lines again.
- **The second run** needs 4 pages in a circle. With 4 lines half of the touches hit. With 3 lines not one does.
- **The third run** changes the process again and again: 2 hits against 5. The more often processes change, the more an ASID is worth.

:::definition{#tlb-context-switch term="TLB on a context switch" depth="standard"}
Must the TLB be **saved** at a context switch? No. It is only a copy of lines that are in the page table anyway. Throw it away, and it fills up again. With ASIDs you do not even have to do that.

What must be saved are the registers, the program counter and the stack pointer. They exist only once. GATE 2000 asked exactly this: the TLB "need not necessarily be saved".
:::

**Why it matters in GATE:** "the TLB must be saved on a context switch" is a false statement that comes back in many forms.

*Common mistake:* mixing up *flush* and *save*. A flush throws the contents away. A save would copy them into the PCB, and nobody does that.

::::example{#ex-asid-flush level="easy" title="To flush or not to flush" depth="quick"}
Process A's VPN 5 → frame 100 is in the TLB. A context switch to process B happens, where VPN 5 →
frame 300. For each design, what must happen so B reads its own page?

:::step{why="Without ASIDs the entry A-5→100 would match B's VPN 5 lookup and give the wrong frame."}
Without ASIDs: flush the TLB (valid bits → 0); B's first reference to VPN 5 misses, walks the page
table, and fills the TLB with 5→300.
:::

:::step{why="With ASIDs the entries are tagged, so B's lookup ignores A's entry automatically."}
With ASIDs: nothing — if 5→300 (ASID B) is already cached it hits immediately; otherwise it misses and
is filled. No flush.
:::

:::answer
Flush only in the no-ASID design; ASIDs make the flush unnecessary. Either way the TLB itself is never
"saved" — it is refilled on demand.
:::
::::

:::note{#recap-asid title="Recap" depth="quick"}
TLB entries carry valid/dirty bits and often an ASID. Same VPN in two processes maps to different
frames; ASIDs (or a flush on context switch) keep them apart. The TLB is never saved on a context
switch — at worst it is flushed.
:::

## Effective memory access time: the formulas

:::intuition{#emat-analogy title="Two lanes at the counter" depth="standard"}
How long does the guide need *on average*? Say nine times out of ten the name is on the note: 100 seconds to walk to the seat. One time out of ten the office comes first: 200 seconds.

Average: 0.9 × 100 + 0.1 × 200 = **110** seconds. Not 100, and also not 150, because the slow way is rare. That is the whole of EMAT. All formulas below are this sentence with more cases.
:::

:::definition{#emat term="Effective memory access time (EMAT)" depth="standard"}
The **EMAT** is the average time one memory reference takes, counting translation and (if the system
demands pages) page faults. It is always a weighted average over the possible paths:
$\text{EMAT} = \sum_i p_i \, t_i$, where $p_i$ is the probability of path $i$ and $t_i$ its total time
from issuing the virtual address to the word being read.
:::

:::derivation{#emat-tlb of="emat" depth="standard"}
With a one-level page table in memory, TLB time $t_{tlb}$ and memory time $t_m$, a reference takes one
of two paths. Hit (probability $h$): search TLB, then access memory once:
$t_{hit} = t_{tlb} + t_m$. Miss (probability $1-h$): search TLB, read the PTE from memory, access the
word: $t_{miss} = t_{tlb} + 2 t_m$. Hence

$$\text{EMAT} = h\,(t_{tlb} + t_m) + (1-h)\,(t_{tlb} + 2 t_m) = t_{tlb} + t_m + (1-h)\,t_m.$$

With a $k$-level table, replace $2 t_m$ by $(k+1) t_m$ in the miss path. Sanity checks: $h = 1$ gives
$t_{tlb} + t_m$ (every access hits); $h = 0$ gives $t_{tlb} + (k+1) t_m$ (always walk, plus the wasted
TLB search — real hardware sometimes skips the TLB search when it knows it will miss, but GATE
questions always charge it).
:::

See both branches and the weighted average built up step by step:

:::viz{#emat-branches-viz spec="os-mem-emat-branches" mode="animate" depth="standard"}
:::

**Try it: pull the hit ratio.** Each line stands for a page table with so many levels.

:::machine{#fig-average spec="os-05-average" depth="quick"}
:::

- **80 % hits, one level:** 130 ns on average. With four levels it is 190 ns.
- **98 % hits:** 112 ns with one level and 118 ns with four. Real TLBs hit about that often, so deep tables hardly hurt.
- **Below 10 % hits** the TLB makes things slower than no TLB at all: the search costs more than it saves.

:::trap{#trap-hit-ratio title="Hit ratio vs fault rate: do not confuse them" depth="standard"}
Two different questions with similar numbers:

- **TLB hit ratio:** is the *translation* at hand?
- **Page-fault rate:** is the *page* in memory at all?

A TLB hit means the page is in memory. After a TLB miss it may be or not.

GATE 2000's "99.99 % hit ratio" is really about page faults: $0.9999 \times 1\,\mu s + 0.0001 \times 10\,ms = 1.9999\,\mu s$, not $1\,\mu s$. The chance is tiny, the cost is huge, and together they double the time.
:::

### EMAT with page faults

:::intuition{#fault-analogy title="The missing book" depth="standard"}
Now something rarer and worse: the person is not on the bus at all and must be fetched from home. That takes a whole day. Once in a million times, does it matter? You cannot say from the feeling. **Multiply first**: how seldom × how expensive. Then compare it with the normal time.
:::

:::derivation{#emat-page-fault of="emat" depth="standard"}
In a demand-paging system a fraction $p$ of references fault (the page is not in memory). The usual
GATE model: a non-faulting access costs the normal access time $t_m$; a faulting access costs the page
fault service time $t_f$ (which includes bringing the page in and re-doing the access). So

$$\text{EMAT} = (1-p)\, t_m + p\, t_f.$$

**Read the wording.** If the fault service time comes *on top of* the access ("after the service the access is repeated"), the formula is $(1-p) t_m + p (t_f + t_m)$.

**With a TLB**, a fault can only show up after a TLB miss, because a hit already proves that the page is there. If $p$ is the fault rate among the misses: $\text{EMAT} = \text{EMAT}_{tlb} + (1-h)\, p\, t_f$.
:::

:::viz{#emat-fault-viz spec="os-mem-emat-fault" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2000, 2011, 2018 and IT-2007 all test the same reflex — convert units, then
multiply the rare path's cost by its probability **before** deciding it is negligible. *Common mistake:*
rounding $p$ to 0 because "10^-6 is basically zero" — here it adds 50 % to the average.

::::example{#ex-emat-2011 level="gate" title="One fault in a million (GATE 2011 style)" depth="standard"}
Page fault service 10 ms, average memory access 20 ns, one fault per $10^6$ accesses. EMAT?

:::step{why="Convert to one unit: 10 ms = 10^7 ns. p = 10^-6."}
$p \, t_f = 10^{-6} \times 10^7 = 10$ ns.
:::

:::step{why="Non-faulting part: (1 − 10^-6) × 20 ≈ 20 ns."}
$(1-p) t_m \approx 19.99998$ ns.
:::

:::answer
EMAT $\approx 20 + 10 = 30$ ns. The fault path is a million times rarer but a million times more
expensive — it adds a full 50 % on top of the raw access time.
:::
::::

::::example{#ex-emat-2000 level="gate" title="99.99 % is not 100 % (GATE 2000 style)" depth="standard"}
Memory access 1 µs, page fault service 10 ms on average, hit ratio 99.99 %. Average memory access time?

:::step{why="10 ms = 10^4 µs. p = 10^-4."}
$\text{EMAT} = 0.9999 \times 1\,\mu s + 0.0001 \times 10^4\,\mu s$.
:::

:::answer
$0.9999 + 1 = 1.9999\,\mu s$ — nearly **double** the 1 µs you would guess. Option "1 millisecond" and
"9.999 µs" are wrong because they mishandle the fault term; "1.9999 ms" is the right value in the wrong
units.
:::
::::

:::trick{#trick-rare title="Shortcut: rare × huge — multiply first" depth="standard"}
For any near-1 hit ratio or tiny fault rate, compute $p \times t_{fault}$ first and compare it with
$t_m$. If they are comparable, the rare path matters; if $p\,t_f \ll t_m$, ignore it. *Worked use
(GATE 2011):* $p\,t_f = 10^{-6} \times 10^7\,\text{ns} = 10$ ns vs $t_m = 20$ ns — comparable, so
EMAT $\approx 20 + 10 = 30$ ns. (GATE 2000: $10^{-4} \times 10^4\,\mu s = 1\,\mu s$ vs $1\,\mu s$ —
exactly equal, average doubles.)
:::

:::derivation{#fault-rate of="emat-page-fault" depth="standard"}
Sometimes the fault rate is the unknown. If an access costs $M$ when the page is present and $D$ when it
faults, and the measured average is $X$, then $X = (1-p) M + p D$, so

$$p = \frac{X - M}{D - M}.$$

Sanity check: $X = M$ gives $p = 0$; $X = D$ gives $p = 1$; $X$ between them gives $p$ between 0 and 1.
:::

::::example{#ex-fault-rate-2018 level="medium" title="Finding the fault rate from measurements (GATE 2018 style)" depth="standard"}
A demand-paging process: access costs $M$ if the page is available, $D$ if it faults, measured average
$X$. Which expression gives the fault rate?

:::step{why="Solve X = (1−p)M + pD for p: X − M = p(D − M)."}
$p = (X - M)/(D - M)$.
:::

:::answer
$(X-M)/(D-M)$. The distractors $(D-M)/(X-M)$, $(D-X)/(D-M)$ and $(X-M)/(D-X)$ invert or misplace the
terms — the numerator must vanish when $X = M$ (no faults).
:::
::::

::::example{#ex-it2007 level="gate" title="Solving for p when the dirty probability is also p (IT 2007 style)" depth="standard"}
A demand-paging system: fault service 100 time units, dirty-page replacement 300 extra units, memory
access 1 unit. Fault probability is $p$; given a fault, the page is dirty with probability $p$ too. The
measured average access time is 3 units. Find $p$.

:::step{why="EMAT = (1−p)·1 + p·(100 + p·300): the fault path costs 100, plus 300 more with probability p."}
$3 = 1 - p + 100p + 300p^2 = 1 + 99p + 300p^2$.
:::

:::step{why="Solve 300p² + 99p − 2 = 0: p = (−99 + √(99² + 4·300·2)) / 600."}
$p = (-99 + \sqrt{12201})/600 \approx (-99 + 110.458)/600 \approx 0.0191$.
:::

:::answer
$p \approx 0.019$ — about one fault in 52 accesses. Note: the option printed as 0.194 in the paper is a
decimal misprint of 0.0194; the derived root is ≈ 0.019, and 0.194 is the closest option (recorded in
`content/gate-notes/_errata/os.md`).
:::
::::

### Dirty pages on the fault path

:::derivation{#emat-dirty of="emat-page-fault" depth="standard"}
Sometimes the page that has to leave was changed. Such a **dirty** page must first be written to the disk ($t_w$), and only then can the new one be read ($t_r$). So this fault costs $t_r + t_w$.

If a fraction $q$ of the faults has a dirty victim, the average fault costs $t_r + q\, t_w$. Together with a TLB of hit ratio $h$, where faults show up only after a miss:

$$\text{EMAT} = \underbrace{h(t_{tlb}+t_m) + (1-h)(t_{tlb}+2t_m)}_{\text{no fault}} + (1-h)\, p\, (t_r + q\, t_w).$$
:::

**Why it matters in GATE:** 2020 chains TLB hit/miss × fault/no-fault × dirty/clean into three paths —
draw the tree first, then weight. *Common mistake:* adding the write-back to **every** fault instead of
the dirty fraction $q$ of them.

::::example{#ex-emat-2020 level="gate" title="TLB + faults + dirty write-backs (GATE 2020 style)" depth="standard"}
One-level page table in memory, TLB for translation. Memory access 100 ns, TLB lookup 20 ns, page
transfer to/from disk 5000 ns. TLB hit ratio 95 %, page fault rate 10 %, and 20 % of faults need a
dirty write-back first. TLB update is free. Find the average memory access time.

:::step{why="Hit (95 %): 20 + 100 = 120 ns."}
$0.95 \times 120 = 114$.
:::

:::step{why="Miss (5 %), no fault (90 % of misses): 20 + 100 (PTE) + 100 (word) = 220 ns."}
$0.05 \times 0.9 \times 220 = 9.9$.
:::

:::step{why="Miss + fault (10 % of misses): 220 ns plus the transfer 5000 ns, plus a write-back 5000 ns for 20 % of faults: 220 + 5000 + 0.2·5000 = 6220 ns."}
$0.05 \times 0.1 \times 6220 = 31.1$.
:::

:::answer
$114 + 9.9 + 31.1 = 155.0$ ns. The fault term is 20 % of the total even though faults are only 0.5 %
of all references (10 % of the 5 % misses) — again, rare × huge.
:::
::::

### Multilevel tables, caches and per-instruction time

:::intuition{#multilevel-analogy title="The index at the front of a big book" depth="standard"}
In the next lesson the list itself is split into levels: a list of lists. Then a miss needs more than one walk: first to the main list, then to the part list, and then to the seat. Each level adds one memory access. A hit costs the same as before, so the TLB becomes even more important.
:::

:::derivation{#emat-multilevel of="emat" depth="standard"}
With a $k$-level page table the miss path pays $k$ memory accesses for the walk. If a **physically
addressed cache** sits between the MMU and memory, the data access after a successful translation costs
$t_c$ on a cache hit (probability $c$) and $t_m$ on a miss. Translation and data are sequential, so
their expected times add:

$$\text{EMAT} = \underbrace{t_{tlb} + (1-h)\, k\, t_m}_{\text{translation}} + \underbrace{c\, t_c + (1-c)\, t_m}_{\text{data}}.$$
:::

Count every access on one reference through a two-level table, a TLB and a cache:

:::viz{#multilevel-walk-viz spec="os-mem-multilevel-walk" mode="animate" depth="standard"}
:::

::::example{#ex-multilevel-2003 level="gate" title="TLB + two-level tables + cache (GATE 2003 style)" depth="standard"}
32-bit addresses split 10 | 10 | 12; both table levels in memory; PTEs 4 bytes. TLB hit 96 %, cache hit
90 %; TLB 1 ns, cache 1 ns, memory 10 ns; no page faults. Average time per virtual access?

:::step{why="Translation: 1 ns TLB always; on a 4 % miss, two memory accesses for the two levels: 1 + 0.04·2·10 = 1.8 ns."}
Expected translation $= 1.8$ ns.
:::

:::step{why="Data: 0.9·1 + 0.1·10 = 1.9 ns expected."}
Expected data $= 1.9$ ns.
:::

:::answer
EMAT $= 1.8 + 1.9 = 3.7$ ns ≈ 4 ns (nearest option). The two-level walk is why the 4 % miss share
costs 0.8 ns of the total.
:::
::::

::::example{#ex-instr-2004 level="gate" title="Effective instruction time (GATE 2004 style)" depth="standard"}
Two-level paging, regular memory access 150 ns, page fault service 8 ms. An average instruction takes
100 ns of CPU time and two memory accesses. TLB hit ratio 90 %, page fault rate one in 10 000
instructions. Effective average instruction execution time?

:::step{why="Per access: hit 0.9 → 150 ns; miss 0.1 → 150 (PTE) + 150 (word) = 300 ns. EMAT_access = 0.9·150 + 0.1·300 = 165 ns."}
EMAT per access $= 165$ ns.
:::

:::step{why="Per instruction: 100 ns CPU + 2 accesses × 165 ns + expected fault cost (1/10^4)·8 ms = 800 ns."}
$100 + 2 \times 165 + 800 = 1230$ ns.
:::

:::answer
1230 ns. Trap: a strict two-level walk would read TWO PTEs on a miss (3 accesses = 450 ns), giving
1260 ns; GATE's key treats the walk as one extra memory access here — follow the question's model, and
note the convention in the solution.
:::
::::

:::derivation{#emat-instruction of="emat-page-fault" depth="standard"}
When the question asks per **instruction** rather than per access: an instruction with $a$ memory
accesses and CPU time $t_{cpu}$ costs $t_{cpu} + a \cdot \text{EMAT}_{access}$, plus the expected fault
cost $p_{instr} \cdot t_f$ where $p_{instr}$ is the fault rate **per instruction** (an instruction can
fault on any of its accesses; questions that say "one fault per $N$ instructions" hand you
$p_{instr} = 1/N$ directly).
:::

:::trick{#trick-instr title="Shortcut: per-instruction EMAT" depth="standard"}
$\text{time} = t_{cpu} + a \cdot \text{EMAT}_{access} + p_{instr} \cdot t_f$ — compute the per-ACCESS
EMAT first, multiply by the number of accesses, then add the fault term **once per instruction**, not
per access. *Worked use (GATE 2004):* $100 + 2 \times 165 + 10^{-4} \times 8\,$ms $= 100 + 330 + 800 =
1230$ ns.
:::

### TLB reach and TLB size

:::intuition{#reach-analogy title="How many trays fit on the counter" depth="standard"}
The note has room for 128 lines, and each line stands for one page. So the note "knows" 128 pages. As long as the program stays within them, all is fast. If it uses 129 pages in turn, there are misses again and again. The amount of memory that the TLB can cover is its **reach**.
:::

:::definition{#tlb-reach term="TLB reach" depth="standard"}
The **TLB reach** is the amount of memory whose translations fit into the TLB at once:

$\text{reach} = (\text{number of entries}) \times (\text{page size})$.

If a process uses many more pages than that, new entries push out old ones that are still needed, and the hit ratio drops. If memory is counted in **words**, divide by the word size.
:::

**Why it matters in GATE:** reach questions (2019, 2026) are one multiplication — but check whether the
question counts **bytes or words** before you answer. *Common mistake:* answering the byte reach when
the memory is word-addressable (2019's trap).

::::example{#ex-reach-2019 level="medium" title="How many distinct virtual addresses? (GATE 2019 style)" depth="standard"}
64-bit virtual addresses, 48-bit physical, **word**-addressable memory, 8 kB pages, 4-byte words, TLB
with 128 valid entries. At most how many distinct virtual addresses can be translated without a TLB
miss?

:::step{why="Each entry covers one page = 8192 bytes = 8192/4 = 2048 words."}
Words per page $= 2048 = 2^{11}$.
:::

:::step{why="Reach in words = 128 entries × 2048 words = 262 144 = 256 × 2^10."}
$128 \times 2048 = 2^{18} = 256 \times 2^{10}$.
:::

:::answer
$256 \times 2^{10}$ distinct virtual (word) addresses — one per word in the reach, since any word in a
cached page translates without a miss.
:::
::::

::::example{#ex-reach-words level="medium" title="Reach in words when memory is word-addressable" depth="quick"}
A TLB has 64 entries, pages are 16 KB, memory is word-addressable with 8-byte words. What is the TLB
reach in words, and in bytes?

:::step{why="Byte reach = 64 × 16 KB = 1024 KB = 1 MB = 2^20 bytes."}
Byte reach $= 2^{20}$ B.
:::

:::step{why="Each word is 8 bytes, so words covered = 2^20 / 2^3 = 2^17 = 131 072."}
Word reach $= 2^{17} = 131072$ words.
:::

:::answer
1 MB in bytes, 131 072 words. GATE 2019 hid this by making the memory word-addressable: always check
whether the question counts bytes or words.
:::
::::

:::trick{#trick-reach title="Shortcut: reach in one line" depth="standard"}
$\text{reach} = E \times \text{page size}$ (bytes); if the memory is word-addressable with word size
$s$, divide by $s$ (or equivalently multiply entries by words-per-page). *Worked use (GATE 2019):*
$128 \times 8192 / 4 = 2^{18} = 256 \times 2^{10}$ word addresses.
:::

::::example{#ex-tlb-size-2026 level="gate" title="TLB storage with ASIDs (GATE 2026 style)" depth="standard"}
TLB reach 1 MB, pages 4 KB, virtual space 64 GB, physical space 1 GB. Each entry stores a 4-bit
process id, the page number, the frame number and a 2-bit control field. Size of the TLB in bytes?

:::step{why="Entries = reach / page size = 2^20 / 2^12 = 2^8 = 256."}
256 entries.
:::

:::step{why="Page number = VPN bits = log2(64 GB) − 12 = 36 − 12 = 24 bits. Frame number = log2(1 GB) − 12 = 30 − 12 = 18 bits."}
VPN 24 b, frame 18 b.
:::

:::step{why="Entry = 4 (ASID) + 24 (VPN) + 18 (frame) + 2 (control) = 48 bits = 6 bytes."}
$256 \times 6 = 1536$ bytes.
:::

:::answer
1536 bytes.
:::
::::

## Caches vs the TLB: order matters

:::intuition{#cache-analogy title="Translation before the till" depth="standard"}
There are now two fast memories: the TLB remembers **where** a page is, the cache remembers the **data** itself. In which order are they asked? If the cache is sorted by *physical* addresses, you need the physical address first, and that comes from the translation. So: first the TLB, then the cache.
:::

:::definition{#cache-vs-tlb term="Physically vs virtually addressed caches" depth="standard"}
- **Physically addressed cache:** it can only be searched with a physical address. So the order is **translation first, then cache**.
- **Virtually addressed cache:** it can be searched with the virtual address at the same time as the TLB. The rights must still be checked.

What can happen together, if the cache is physically addressed and a page's cache blocks are thrown out when the page leaves memory?

- **TLB hit, cache miss:** normal. The word is in memory but not in the cache.
- **TLB miss, page-table hit, cache hit:** also possible. Only the *translation* was missing.
- **Page-table miss, cache hit:** impossible. The page is not in memory, and its cache blocks left with it.
- **TLB hit, page-table miss:** impossible. The TLB holds only translations of pages that are in memory.
:::

Walk the paths and see which combinations are impossible:

:::viz{#cache-order-viz spec="os-mem-cache-order" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2022 and 2026-1 ask exactly which TLB/page-table/cache sequences can never
happen. *Common mistake:* thinking a TLB hit bypasses the cache — the cache is still searched for the
data.

::::example{#ex-cache-combos level="medium" title="Which TLB/page-table/cache sequences can never happen?" depth="standard"}
A system has a cache and an MMU with a TLB; the cache is physically addressed; when a page is evicted
from memory its cache blocks are marked invalid. For one memory reference, which sequences can NEVER happen?

- (A) TLB miss, page-table hit, cache hit
- (B) TLB hit, page-table miss, cache hit
- (C) TLB miss, page-table miss, cache hit
- (D) TLB miss, page-table miss, cache miss

:::step{why="Page-table miss = the page is not in memory. Then its cache blocks were invalidated on eviction, so a cache hit is impossible. That rules out B and C."}
B and C are impossible.
:::

:::step{why="A: TLB miss but the page table says present → the word is in memory → it may well be cached. Possible. D: nothing cached anywhere — the plain cold miss. Possible."}
A and D are possible.
:::

:::answer
B and C can never happen. The reasoning: cache hit requires the page in memory (physically addressed
cache + invalidation on eviction), and page-table miss means not in memory.
:::
::::

:::trap{#trap-cache-order title="TLB before cache" depth="quick"}
- "On a TLB hit the cache is bypassed" is wrong. The TLB gives only the address. The data is still looked for in the cache.
- "TLB hit, but page-table miss" cannot be. When a page leaves memory, its TLB entry is made invalid too.
:::

:::note{#recap-emat title="Recap" depth="quick"}
- EMAT = Σ pᵢ tᵢ over all ways an access can go.
- Without a TLB: (k+1)·t_m. With one: h(t_tlb+t_m) + (1−h)(t_tlb+(k+1)t_m).
- Page faults: add p·t_f (or put it in the place of the access), usually only after a TLB miss. A dirty victim adds a write.
- Per instruction: t_cpu + a·EMAT + p_instr·t_f.
- TLB reach = entries × page size. Tag = VPN bits − index bits.
:::

## GATE questions on this lesson

:::table{#radar title="GATE radar: the TLB and effective access time" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 16 (1999, 2000, 2003, 2004, 2006, 2011, 2014, 2015, 2018, 2019, 2020, 2022, IT-2007, IT-2008, 2026 ×2) |
| Marks | 5 one-mark (1999, 2011, 2015-2, 2018, IT-2008) and 11 two-mark |
| Pattern 1 | EMAT from a TLB hit ratio: TLB time + memory time, hit vs miss paths: 2014, IT-2008 |
| Pattern 2 | EMAT with page faults (hit ratio or fault rate near 1): 2000, 2011, 2018, IT-2007 |
| Pattern 3 | Dirty pages on the fault path: 2020, IT-2007 |
| Pattern 4 | TLB tag bits from page size, entries and associativity: 1999, 2006, 2015-2 |
| Pattern 5 | TLB reach and TLB storage size (with ASIDs): 2019, 2026-2 |
| Pattern 6 | TLB + cache + multilevel tables combined; what can never happen: 2003, 2004, 2022, 2026-1 |
| What examiners test | The two EMAT branch costs; that a page fault replaces (or adds to) the access; unit discipline (ns vs ms); tag = VPN bits − index bits; reach = entries × page size; physically addressed caches need the TLB first |
:::

Each question below is preceded by one line on what it tests and which scene walks it through; the
animated walkthrough solves it step by step before the verified solution.

GATE 2014 tests pattern 1 (EMAT from a hit ratio, in milliseconds) — revise §EMAT formulas and the scene:

:::viz{#pyq-2014-viz spec="os-mem-pyq-2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-33" tests="emat-tlb,tlb-hit-miss" depth="standard"}
:::

IT 2008 tests the same two-branch EMAT in nanoseconds — revise §EMAT formulas and the scene:

:::viz{#pyq-it2008-viz spec="os-mem-pyq-it2008" mode="animate" depth="standard"}
:::

:::pyq{id="it-2008-it-16" tests="emat-tlb" depth="standard"}
:::

GATE 2000 tests pattern 2: a 99.99 % "hit ratio" that is really a fault rate — revise §EMAT with page faults:

:::viz{#pyq-2000-viz spec="os-mem-pyq-2000" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2000-a-2-22" tests="emat-page-fault,hit-ratio" depth="standard"}
:::

GATE 2011 tests the same rare-×-huge arithmetic in ns — revise §EMAT with page faults and the trick:

:::viz{#pyq-2011-viz spec="os-mem-pyq-2011" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2011-cs-20" tests="emat-page-fault" depth="standard"}
:::

GATE 2018 tests solving for the fault rate from a measured average — revise §fault rate:

:::viz{#pyq-2018-viz spec="os-mem-pyq-2018" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2018-cs-10" tests="emat-page-fault,fault-rate" depth="standard"}
:::

IT 2007 tests a quadratic fault rate with a dirty-page term — revise §dirty pages:

:::viz{#pyq-it2007-viz spec="os-mem-pyq-it2007" mode="animate" depth="standard"}
:::

:::pyq{id="it-2007-cs-58" tests="emat-page-fault,emat-dirty" depth="standard"}
:::

GATE 2020 chains TLB hit/miss × fault × dirty into three paths — revise §dirty pages and the scene:

:::viz{#pyq-2020-viz spec="os-mem-pyq-2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-53" tests="emat-dirty,emat-page-fault,emat-tlb" depth="standard"}
:::

GATE 2006 tests pattern 4: tag bits, 128 entries 4-way — revise §TLB organisation and the scene:

:::viz{#pyq-2006-viz spec="os-mem-pyq-2006" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2006-cs-62" tests="tlb-organization,tlb-tag-bits" depth="standard"}
:::

GATE 2015-2 tests tag bits with a 40-bit address and no ASID in the tag — revise §TLB organisation:

:::viz{#pyq-2015-viz spec="os-mem-tlb-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-25" tests="tlb-organization,tlb-tag-bits,asid" depth="standard"}
:::

GATE 1999 tests tag bits in a direct-mapped TLB — revise §TLB organisation and the scene:

:::viz{#pyq-1999-viz spec="os-mem-pyq-1999" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-b-67-b" tests="tlb-organization,tlb-tag-bits" depth="standard"}
:::

GATE 2019 tests pattern 5: TLB reach in words — revise §TLB reach and the scene:

:::viz{#pyq-2019-viz spec="os-mem-pyq-2019" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2019-cs-33" tests="tlb-reach" depth="standard"}
:::

GATE 2026-2 tests TLB storage size with ASIDs — revise §TLB reach and the scene:

:::viz{#pyq-2026-2-viz spec="os-mem-pyq-2026-2" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-2-cs-44" tests="tlb-reach,asid,tlb-entry" depth="standard"}
:::

GATE 2003 combines TLB + two-level tables + cache — revise §multilevel tables and the scene:

:::viz{#pyq-2003-viz spec="os-mem-tlb-pyq-2003" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2003-cs-78" tests="emat-multilevel,cache-vs-tlb,emat-tlb" depth="standard"}
:::

GATE 2004 asks for per-instruction time — revise §per-instruction EMAT and the scene:

:::viz{#pyq-2004-viz spec="os-mem-tlb-pyq-2004" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2004-cs-47" tests="emat-instruction,emat-page-fault,emat-multilevel" depth="standard"}
:::

GATE 2022 tests which event sequences can never happen — revise §caches vs the TLB and the os-mem-cache-order scene above:

:::pyq{id="cse-2022-cs-28" tests="associative-search,cache-vs-tlb" depth="standard"}
:::

GATE 2026-1 tests the same ordering rules as true/false statements — revise §caches vs the TLB and the os-mem-cache-order scene above:

:::pyq{id="cse-2026-1-cs-44" tests="cache-vs-tlb,tlb-hit-miss" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-05-04-q01" depth="standard"}
:::

:::practice{id="nx-os-05-04-q02" depth="standard"}
:::

:::practice{id="nx-os-05-04-q03" depth="standard"}
:::

:::practice{id="nx-os-05-04-q04" depth="standard"}
:::

:::practice{id="nx-os-05-04-q05" depth="standard"}
:::

:::practice{id="nx-os-05-04-q06" depth="standard"}
:::

:::practice{id="nx-os-05-04-q07" depth="standard"}
:::

:::practice{id="nx-os-05-04-q08" depth="standard"}
:::

:::practice{id="nx-os-05-04-q09" depth="standard"}
:::

:::practice{id="nx-os-05-04-q10" depth="standard"}
:::

:::practice{id="nx-os-05-04-q11" depth="standard"}
:::

:::practice{id="nx-os-05-04-q12" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- With paging, every virtual address = **VPN + offset**; without caching, a reference costs a
  **page-table walk** ($k$ memory accesses for $k$ levels) plus the data access.
- The **TLB** is a small associative-memory cache of VPN→frame pairs, searched **in parallel in one
  cycle**. **Hit**: $t_{tlb} + t_m$. **Miss**: $t_{tlb} + (k+1) t_m$, then the TLB is filled.
- **EMAT** = hit-ratio-weighted average of the paths. With faults: $(1-p) t_m + p t_f$ (faults replace
  the access); dirty victims add a write-back; faults are discovered on the TLB-miss path. Per
  instruction: $t_{cpu} + a \cdot \text{EMAT}_{access} + p_{instr} t_f$.
- TLB entries hold **valid/dirty bits**, the **tag**, the frame and often an **ASID**; tag bits =
  VPN bits − $\log_2(\text{sets})$. **ASIDs** let processes share the TLB without a flush; otherwise
  the TLB is flushed on a context switch (it is never *saved*).
- **TLB reach** = entries × page size. Physically addressed **caches sit after the TLB**: a TLB hit +
  cache miss is normal; a page-table miss + cache hit is impossible when evicted pages' blocks are
  invalidated.
:::

## Common mistakes

- Mixing units (ns vs ms vs µs) inside one EMAT sum — convert everything first.
- Using the full address bits instead of the VPN bits for the tag, or counting ways as index bits.
- Treating a 99.99 % hit ratio as "basically free": the miss path's cost times its probability is often
  comparable to the whole normal path.
- Adding the fault service time on top of the memory access when the question means the fault
  *replaces* the access (and vice versa) — read the wording.
- Forgetting that multilevel tables make the TLB-miss path cost one memory access **per level**.
- Saying the TLB is saved on a context switch: it is a cache — flushed at worst, never saved.
- Forgetting to divide the TLB reach by the word size when the memory is word-addressable.
