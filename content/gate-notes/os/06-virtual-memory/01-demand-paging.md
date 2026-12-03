---
id: demand-paging
subject: os
chapter: virtual-memory
title: "Demand paging and page faults"
order: 1
prerequisites: []
pyq_topics: [os/virtual-memory]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every fault count, EMAT, allocation share, reference count and address-space size is computed by content/gate-notes/_checks/os/oslib_c6_01.py and re-checked in content/gate-notes/_checks/os/ch6_l01_demand-paging.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 9 (9.1 background: virtual memory larger than physical; 9.2 demand paging, valid-invalid bit, page-fault steps, 9.3.1 basic scheme; copy-on-write 9.3.3; 9.4 page replacement intro; frame allocation)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 3.4 (virtual memory: demand paging, page tables with present/absent bit, page-fault handling, 3.4.1; copy-on-write on fork, 3.4.4)."
  - "Stallings, Operating Systems — Internals and Design Principles, 9th ed., Chapter 8 (8.2 virtual memory: paging with valid bit, page fault, effective access time; 8.4 frame allocation, global vs local)."
  - "Arpaci-Dusseau, Operating Systems — Three Easy Pieces, Chapters 21–23 (demand paging, the page-fault handler, what happens on a fault; copy-on-write; the vast 64-bit address space and why page tables must be sparse)."
  - "POSIX/Linux man pages and xv6 (fork semantics: copy-on-write)."
  - "PYQs from src/gate/questions.json — 14 questions, 1991 to 2008 IT, ids in the GATE radar below; verified solutions in src/gate/solutions; every numeric key re-derived in ch6_l01_demand-paging.py."
updated: "2026-12-03"
---

Imagine a small neighbourhood shop with a tiny front counter but a huge warehouse across the street.
You only keep on the counter the goods customers actually ask for. When someone asks for something that
is in the warehouse, the shopkeeper walks across the street, brings it back, puts it on the counter, and
hands it over. The walk is slow, but it happens rarely — and the shop can sell far more different goods
than its counter could ever hold. **Virtual memory** works exactly like that: main memory is the counter,
the disk (the **swap space**) is the warehouse, and **demand paging** is the rule "bring a page in only
when it is touched". A **page fault** is the moment the shopkeeper has to walk across the street — and
this lesson is about that walk, step by step, because GATE loves to test exactly what happens and what
it costs.

## Where this fits

This lesson assumes the paging model from the memory-management chapter: a virtual address is a
**VPN + offset**, and a **page table** maps each VPN to a frame. It is the first lesson of the
virtual-memory chapter. The next lessons add page replacement (what to evict when no frame is free) and
thrashing (what happens when a process does not get enough frames). Everything numeric here — every
fault count, every effective access time, every allocation share — is computed by
`content/gate-notes/_checks/os/oslib_c6_01.py` and re-derived in
`content/gate-notes/_checks/os/ch6_l01_demand-paging.py`.

:::table{#radar title="GATE radar: demand paging and page faults" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 14 (1991, 1995 ×2, 1997, 1998, 1999, 2001 ×2, 2004, 2005 ×2, 2006, 2008 IT ×2) |
| Marks | 9 one-mark and 5 two-mark |
| Pattern 1 | Pure demand paging fault counts from an address trace (1 frame): 1995, IT-2007 |
| Pattern 2 | Effective access/instruction time with page faults: 1998, 2005 |
| Pattern 3 | The valid/invalid and dirty bits in the PTE: IT-2008 |
| Pattern 4 | What limits the address space; swap space: 1991, 1995, 2001, 2005 |
| Pattern 5 | Frame allocation and the minimum frames: 2004 |
| Pattern 6 | What virtual memory is good for / its false claims: 1999, 2001, 2006, 1997 |
| What examiners test | That a V=0 reference traps; that the first reference in pure demand paging always faults; rare × huge in EMAT; faults discovered only on the TLB-miss path; dirty victims pay a write-back; fork copies lazily (CoW); VA space > RAM < disk |
:::

## What virtual memory is

:::intuition{#vm-analogy title="The shop with the warehouse" depth="standard"}
A shop with a small counter but a big warehouse can stock thousands of items: only the popular ones sit
on the counter, the rest wait in the warehouse. Customers rarely notice the difference — until they ask
for a warehouse item, and then they wait. A program works the same way: its **virtual address space**
can be much larger than physical memory, because only the pages it is actively using need to be in
frames; the rest live on disk in the swap space. The program is written as if all of its memory were
present — that illusion is virtual memory.
:::

:::definition{#vm-def term="Virtual memory" depth="standard"}
**Virtual memory** is the separation of the user's logical (virtual) address space from physical memory:
each process gets its own private, contiguous address space, which may be larger than physical memory.
The MMU translates every virtual address to a physical one; pages not currently in memory are kept on
disk (in the **swap space**) and brought in on demand.
:::

:::definition{#addr-space term="What limits the virtual address space" depth="standard"}
The size of the virtual address space is limited by the **addressing scheme** of the CPU — the number of
address lines, i.e. the length of the MAR and the width of a virtual address (a 32-bit CPU gives
$2^{32}$ bytes) — and by the **available secondary storage** (swap space on disk). It is **not** limited
by the amount of main memory: that is the whole point of virtual memory. So the correct ordering is:
virtual address space **larger than** physical memory, and **smaller than** secondary storage.
:::

**Why it matters in GATE:** 1991 and 1995 both test this ordering; the classic wrong answer is "limited
by main memory", which is exactly backwards. *Common mistake:* saying the address space is capped by RAM.

::::example{#ex-addr-order level="easy" title="Ordering the three sizes" depth="quick"}
A system has a 32-bit virtual address space, 16 MB of RAM and a 1 TB disk with a swap partition.
Order the virtual address space, the physical memory and the secondary storage by size.

:::step{why="32-bit VA = 2^32 B = 4 GB. RAM = 16 MB = 2^24 B. Disk = 1 TB."}
$2^{24} < 2^{32} \\ll 2^{40}$.
:::

:::answer
Physical memory (16 MB) < virtual address space (4 GB) < secondary storage (1 TB). The virtual space is
larger than RAM and smaller than the disk — GATE 1995's "larger, smaller" (option C).
:::
::::

:::trick{#trick-addr-space title="Shortcut: the two limiters of VA space" depth="standard"}
Ask "what stops me naming more addresses?" — only the **address bus (MAR)** and the **swap space**.
RAM never does; a program can be bigger than RAM precisely because of virtual memory. *Worked use:*
GATE 1991 — the address space of a virtual-memory system is limited by the length of the MAR and the
available secondary storage, never by main memory.
:::

## Demand paging: load a page only when it is touched

:::intuition{#demand-analogy title="The exam hall that fills as students arrive" depth="standard"}
An exam hall has 50 desks but 200 students registered. Instead of preparing all 200 desks, the invigilator
hands out a desk only when a student actually sits down. The first student to arrive always gets a fresh
desk; a student returning to their desk finds it already there. **Demand paging** is the same rule for
pages: no page is loaded into a frame until the first reference to it. That first reference always
faults.
:::

:::definition{#demand-paging term="Demand paging" depth="standard"}
In **demand paging**, a page is brought into main memory only when a reference to it is made. Pages are
never loaded in advance. The page table carries a **valid/invalid bit** (V) per entry: **valid = 1**
means the page is in a frame (the entry holds the frame number); **valid = 0** means the page is not in
memory — a reference to it causes a **page fault**.
:::

:::definition{#pure-demand term="Pure demand paging" depth="standard"}
A system is in **pure demand paging** if it starts each process with **no pages in memory** — every page
is loaded on its first reference. The very first memory reference of a process (even the instruction
fetch) therefore always faults.
:::

:::definition{#valid-bit term="Valid/invalid bit (V)" depth="standard"}
Each page-table entry carries a **valid/invalid bit**: **V = 1** means the page is in a frame and the
entry's frame number is meaningful; **V = 0** means the page is not in memory. The OS sets V = 1 when it
loads a page (page-fault handler) and V = 0 when it evicts the page. A reference to a V = 0 page raises a
page-fault trap; a V = 1 page translates immediately. The V bit answers "is the page in memory?" — the
dirty bit answers "was it written?", the R/W bits answer "may I write?".
:::

Watch the whole path of one reference — valid entry, then an invalid one that traps:

:::viz{#viz-overview spec="os-demand-paging-overview" mode="animate" depth="standard"}
:::

And the valid/invalid bit deciding six references:

:::viz{#viz-validbit spec="os-demand-paging-validbit" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** the V bit is the entire mechanism — 2008 IT matched it to "page
initialization" (is the page in memory?). *Common mistake:* thinking the MMU reads the disk itself on
V=0. It cannot: the MMU only raises a trap; the OS does the disk I/O.

::::example{#ex-split level="easy" title="Which page is an address in?" depth="quick"}
Pages are 1 KB (1024 bytes). For byte address 5000, find the page number and the offset.

:::step{why="Page size 2^10: the offset is addr mod 1024, the page is floor(addr / 1024)."}
Offset $= 5000 \\bmod 1024 = 904$; page $= \\lfloor 5000/1024 \\rfloor = 4$.
:::

:::answer
Page 4, offset 904. Check: $4 \\times 1024 + 904 = 4096 + 904 = 5000$. Only page 4 is translated; the
offset 904 passes through unchanged.
:::
::::

::::example{#ex-vbit level="easy" title="Reading the valid bit" depth="quick"}
A page table has V=1 for pages 0, 1, 3, 5 and V=0 for pages 2, 4, 6, 7. References arrive for pages
1, 2, 3. Which reference faults?

:::step{why="A reference faults exactly when the page's V bit is 0 — the page is not in any frame."}
Page 1: V=1, hit. Page 2: V=0, PAGE FAULT. Page 3: V=1, hit.
:::

:::answer
Only the reference to page 2 faults. After the fault handler loads page 2, the OS sets its V bit to 1.
:::
::::

::::example{#ex-pure-1frame level="medium" title="Pure demand paging with a single frame (our own trace)" depth="standard"}
A pure demand paging system has 100-byte pages and room for exactly ONE page in memory. The address
trace is 500, 600, 500, 700, 600. How many page faults?

:::step{why="Page = floor(addr/100): 5, 6, 5, 7, 6. With one frame, every CHANGE of page faults; a repeat of the current page hits."}
500 -> page 5 FAULT; 600 -> page 6 FAULT; 500 -> page 5 FAULT; 700 -> page 7 FAULT; 600 -> page 6 FAULT.
:::

:::answer
5 faults out of 5 references here — every reference changed the page. (GATE 1995's trace repeats some
pages, giving 7 faults in 13 references; see the PYQ section.)
:::
::::

:::trick{#trick-pure title="Shortcut: count page changes, not addresses" depth="standard"}
With a single free frame, faults = the number of times the page number changes in the trace (including
the first reference). Compute page = floor(address / page size) for each address first — never compare
raw addresses. *Worked use:* 500, 600, 500, 700, 600 with 100-byte pages -> pages 5, 6, 5, 7, 6 ->
4 changes after the first -> 5 faults.
:::

:::viz{#viz-pure spec="os-demand-paging-pure" mode="animate" depth="standard"}
:::

:::note{#recap-demand title="Recap" depth="quick"}
Demand paging loads a page only on first reference (pure demand paging starts with zero pages loaded).
The PTE's valid bit is 1 for resident pages, 0 otherwise; a V=0 reference traps to the OS as a page
fault. With one frame, faults = page changes in the trace.
:::

## The page fault, step by step

:::intuition{#fault-analogy title="The missing textbook" depth="standard"}
You are reading chapter 4 of a book that is not on your desk. You raise your hand (the trap), the teacher
notes where you stopped (saves your state), checks that chapter 4 is really yours (legality check), finds
a free shelf spot or moves an old book to the store (frame allocation / victim), fetches the book from
the store (disk read — the slow part), shelves it and marks the catalogue (updates the PTE), then tells
you to continue (retry). You re-read the same sentence, and this time it is on your desk.
:::

:::definition{#fault-trap term="Page fault" depth="standard"}
A **page fault** occurs when a memory reference finds the page's valid bit = 0. The MMU raises a
**page-fault trap** (an interrupt) and control passes to the OS's page-fault handler, which loads the
page and makes the instruction retry. A page fault is NOT an error — it is the normal mechanism of
demand paging. (An *illegal* address — outside the process's address space, or a protection violation —
is a different trap and usually kills the process.)
:::

:::definition{#fault-steps term="Steps of the page-fault handler" depth="standard"}
On a page fault the OS: (1) traps to kernel mode and **saves the process state** (registers, PC);
(2) checks the page table that the access is **legal** (the VPN is within the process's space) — if not,
the process is killed; (3) finds a **free frame**, or picks a **victim** frame and, if the victim is
**dirty**, writes it back to disk first; (4) starts a **disk read** of the missing page into the frame;
(5) blocks the process until the I/O finishes (the CPU runs other processes meanwhile); (6) **updates
the PTE** (valid = 1, frame number, reference bit); (7) **restores** the process state and **retries the
faulting instruction** — which now finds V=1 and completes.
:::

Follow the handler line by line as it services one fault:

:::viz{#viz-fault-steps spec="os-demand-paging-fault-steps" mode="animate" depth="standard"}
:::

:::definition{#fault-service term="Page-fault service time" depth="standard"}
The **page-fault service time** is the total time from the faulting reference to the successful retry:
trap overhead + (write-back of a dirty victim, if any) + the disk read of the page + PTE update and
retry. It is dominated by the disk I/O — typically **1–10 ms**, while a normal memory access is
**~100 ns**. A page fault is therefore roughly 10,000–100,000 times more expensive than a normal access.
:::

**Why it matters in GATE:** 2024's MMU question (in the paging lesson) and many fault questions hinge on
"the MMU raises a trap when the page is not found" — the trap, not a hardware disk read, is what the MMU
does. *Common mistake:* saying the faulting instruction is skipped or that the OS restarts the whole
process — it retries the same instruction.

::::example{#ex-trace-3frames level="medium" title="A reference string through 3 frames" depth="standard"}
Reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2 with 3 initially empty frames. Count the faults
(the scene uses the simplest victim rule — evict the lowest-numbered occupied frame).

:::step{why="Each page not in a frame faults and takes a free frame; once all 3 are occupied, each new page evicts the chosen victim."}
Faults on 7, 0, 1 (frames fill), then 2, 3, 0, 4, 2, 3, 0 — see the scene's table.
:::

:::answer
9 faults out of 13 references with this victim rule. (With FIFO or LRU the count changes — that is the
next lesson; here the point is that every fault loads exactly one page and every hit is free of disk I/O.)
:::
::::

:::viz{#viz-trace spec="os-demand-paging-trace" mode="animate" depth="standard"}
:::

::::example{#ex-protection level="medium" title="Page fault vs protection fault" depth="quick"}
A process writes to a page whose PTE has V=1 but read-only permission. What happens?

:::step{why="The page IS in memory, so there is no page fault. The MMU checks protection bits on every access and raises a protection trap instead — usually the process is killed (segmentation fault)."}
V=1 + write to read-only -> protection trap, not a page fault.
:::

:::answer
A protection fault (trap), not a page fault. The valid bit and the permission bits are checked
independently: V=0 -> page fault; V=1 but write forbidden -> protection fault.
:::
::::

## Page-fault cost and effective access time

:::intuition{#emat-analogy title="One slow customer in a fast queue" depth="standard"}
A photocopy shop serves most customers in 20 seconds, but one in a million asks for a 10-minute print job
from the back room. The average service time is not 20 seconds — it is 20 seconds plus (1/1,000,000) x
10 minutes = 20 s + 0.6 ms. The rare event must be multiplied by its probability BEFORE you decide it is
negligible. Effective access time is exactly this average.
:::

:::definition{#emat-fault term="Effective access time with page faults" depth="standard"}
If a fraction $p$ of memory references fault, a non-faulting access costs the memory time $t_m$, and a
faulting access costs the page-fault service time $t_f$ (which includes re-doing the access), then

$$\\text{EMAT} = (1-p)\\, t_m + p\\, t_f.$$

If the question says the fault time is *additional* to the access (the access is repeated after the page
arrives), use the additive form $\\text{EMAT} = (1-p)\\,t_m + p\\,(t_f + t_m)$. Read the wording.
:::

:::derivation{#emat-deriv of="emat-fault" depth="standard"}
Every reference independently takes the fault path with probability $p$ and the normal path with
probability $1-p$. The expected (average) cost is the probability-weighted sum of the two path costs —
that is all an "effective" time ever is. Sanity checks: $p = 0$ gives $t_m$; $p = 1$ gives $t_f$; the
average always lies between them.
:::

Watch the two paths and the rare-but-huge fault term add up:

:::viz{#viz-emat spec="os-demand-paging-emat" mode="animate" depth="standard"}
:::

:::definition{#emat-instr term="Effective time per instruction" depth="standard"}
When the question is per **instruction** rather than per access: an instruction takes $i$ time units, a
page fault adds $j$ more, and on average one fault occurs every $k$ instructions. Then the fault rate per
instruction is $1/k$ and the effective instruction time is

$$i + \\frac{j}{k}.$$

The fault cost is *shared* over the $k$ instructions — not charged in full to one of them, and not
multiplied by $k$.
:::

**Why it matters in GATE:** 1998 tests exactly $i + j/k$; 2000 (in the TLB lesson) and 2011 test the same
rare × huge arithmetic per access; 2005 tests that more RAM means fewer faults and hence faster
averages. *Common mistake:* answering $i + j\\,k$ or $(i+j)/k$ — always divide the event cost by the
event's period.

::::example{#ex-emat-1e-5 level="medium" title="One fault in 100,000 accesses" depth="standard"}
Memory access 100 ns, page-fault service 8 ms, one fault per $10^5$ accesses. EMAT?

:::step{why="Convert units first: 8 ms = 8 x 10^6 ns. p = 10^-5."}
$p\\, t_f = 10^{-5} \\times 8 \\times 10^6 = 80$ ns.
:::

:::step{why="Normal path: (1 - 10^-5) x 100 ≈ 100 ns."}
$\\text{EMAT} \\approx 100 + 80 = 180$ ns.
:::

:::answer
About 180 ns — 80% slower than the raw access, from faults that happen only once in 100,000 references.
:::
::::

::::example{#ex-emat-additive level="gate" title="The word 'additional' changes the formula" depth="standard"}
A memory access takes 1 µs. A page fault takes an **additional** 10 ms, after which the access happens
normally. The hit ratio is 99.99 %. Average access time?

:::step{why="10 ms = 10^4 µs; p = 10^-4. Because the fault is ADDITIONAL, the fault path costs t_f + t_m."}
$\\text{EMAT} = 0.9999 \\times 1 + 0.0001 \\times (10^4 + 1)$ µs.
:::

:::answer
$0.9999 + 1.0001 = 2.0000$ µs — exactly double the raw access. (If the 10 ms *replaced* the access it
would be 1.9999 µs — nearly the same here, but the wording decides in general.)
:::
::::

::::example{#ex-instr-time level="gate" title="Effective instruction time (our own numbers)" depth="standard"}
An instruction takes 5 µs of CPU time; a page fault adds 8 ms; on average one fault occurs every 1000
instructions. Effective instruction time?

:::step{why="Fault rate per instruction = 1/1000. 8 ms = 8000 µs. j/k = 8000/1000 = 8 µs."}
$\\text{effective} = 5 + 8000/1000 = 5 + 8 = 13$ µs.
:::

:::answer
13 µs. GATE 1998's exact pattern: $i + j/k$.
:::
::::

:::trick{#trick-rare title="Shortcut: rare x huge, multiply first" depth="standard"}
For any tiny probability, compute $p \\times t_{event}$ FIRST and compare with the normal cost. If they
are comparable (as here: 80 ns vs 100 ns), the rare event dominates the average. *Worked use:* GATE
2011's one-in-a-million fault: $10^{-6} \\times 10$ ms $= 10$ ns vs a 20 ns access — comparable, so
EMAT ≈ 30 ns, not 20 ns.
:::

### Faults with a TLB: only the miss path can fault

:::definition{#tlb-fault term="TLB and page faults together" depth="standard"}
A TLB entry caches a translation that was valid when loaded, so a **TLB hit implies the page is in
memory** — it can never fault. The valid bit lives in the PTE, which is consulted only on a **TLB
miss**. Therefore, with TLB hit ratio $h$ and fault probability $p$ (of miss-path references):

$$\\text{EMAT} = h(t_{tlb}+t_m) + (1-h)(t_{tlb}+2t_m) + (1-h)\\,p\\,t_f.$$

The fault term is multiplied by $(1-h)$ — faults are discovered only on the miss path.
:::

:::viz{#viz-tlb spec="os-demand-paging-tlb" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2020 (TLB lesson) chains TLB hit/miss × fault × dirty; the rule "a TLB hit
cannot fault, so multiply the fault rate by the miss share" is the step students forget. *Common
mistake:* adding $p\\,t_f$ for ALL references instead of only the TLB-miss references.

::::example{#ex-tlb-fault level="medium" title="EMAT with TLB and faults" depth="standard"}
TLB lookup 10 ns, memory access 50 ns, TLB hit ratio 0.9, and 1 % of the TLB-miss references fault.
Page-fault service 1 ms. EMAT?

:::step{why="Hit path: 0.9 x (10+50) = 54 ns. Miss path (PTE + word): 0.1 x (10+2x50) = 11 ns."}
Base $= 54 + 11 = 65$ ns.
:::

:::step{why="Fault term: only the miss share can fault: 0.1 x 0.01 x 10^6 ns = 1000 ns."}
$\\text{EMAT} = 65 + 1000 = 1065$ ns.
:::

:::answer
1065 ns — the same numbers as the scene. The fault term is 94 % of the average even though faults are
only 0.1 % of all references.
:::
::::

### Dirty pages pay a write-back

:::intuition{#dirty-analogy title="The annotated vs the pristine book" depth="standard"}
When the librarian must clear a shelf, a pristine book is simply dropped (its content is still in the
store's master copy), but a book full of your annotations must first be copied back to the master —
extra work. The **dirty bit** records "this page was written since it was loaded", so only annotated
pages pay the write-back.
:::

:::definition{#dirty-bit term="Dirty bit and write-back" depth="standard"}
The **dirty bit** (D) in a PTE is set by the hardware on every **write** to the page. When the page must
be evicted, a dirty page is first **written back** to disk (swap space) — an extra disk write — while a
clean page is dropped for free. On the fault path, if a fraction $q$ of victims are dirty, the average
fault cost is $t_f + q\\,t_w$ where $t_w$ is the write-back time, giving
$\\text{EMAT} = (1-p)t_m + p\\,(t_f + q\\,t_w)$.
:::

:::definition{#write-back term="Write-back" depth="standard"}
A **write-back** is the disk write that saves a dirty page to swap space before its frame is reused. It
happens on eviction of a dirty victim (and on swap-out of a process). The handler checks the free-frame
list first — a fault with a free frame available never causes a write-back.
:::

:::viz{#viz-dirty spec="os-demand-paging-dirty" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** the dirty bit's purpose is "avoid unnecessary writes on a paging device" (the
2008 IT matching question pairs Dirty with write-back policy). *Common mistake:* charging the write-back
on every fault instead of only the dirty fraction $q$.

::::example{#ex-dirty-emat level="medium" title="EMAT with dirty victims" depth="standard"}
Memory access 20 ns; fault service 10 ms; fault rate $10^{-6}$; half of the faults evict a dirty page;
the write-back costs 5 ms. EMAT?

:::step{why="Average fault cost = t_f + q t_w = 10^7 + 0.5 x 5x10^6 = 10^7 + 2.5x10^6 = 1.25x10^7 ns."}
$p \\times$ fault cost $= 10^{-6} \\times 1.25 \\times 10^7 = 12.5$ ns.
:::

:::answer
EMAT $\\approx 20 + 12.5 = 32.5$ ns.
:::
::::

::::example{#ex-fault-rate level="easy" title="Finding the fault rate from a measurement" depth="quick"}
An access costs $M = 100$ units when the page is present and $D = 10^7$ units when it faults. The
measured average is $X = 200$ units. What is the fault rate?

:::step{why="Solve X = (1-p) M + p D for p: X - M = p (D - M)."}
$p = (200 - 100)/(10^7 - 100) = 100/9999900 \\approx 1.0001 \\times 10^{-5}$.
:::

:::answer
$p = (X-M)/(D-M) \\approx 10^{-5}$ — one fault per ~100,000 accesses. The numerator must vanish when
$X = M$ (no faults); that check kills the wrong options.
:::
::::

## Copy-on-write: fork without copying

:::intuition{#cow-analogy title="Two students sharing lecture notes — until one writes in them" depth="standard"}
Two students share one set of lecture notes. As long as both only READ, one physical copy serves both.
The moment one wants to annotate, the shop makes a photocopy for that student and the other keeps the
original. Sharing first, copying on first write, is **copy-on-write (CoW)** — and it is how `fork()`
works.
:::

:::definition{#cow term="Copy-on-write (CoW)" depth="standard"}
On `fork()`, the child gets a **copy of the parent's page table**, but the entries point to the **same
frames**; each shared frame's **reference count** is incremented and the pages are marked **read-only
(copy-on-write)**. The first **write** to a shared page traps (a CoW fault); the OS then allocates a fresh
frame, copies the page, updates the writer's PTE, and decrements the refcount. Pages nobody writes are
never copied.
:::

:::note{#fork-cow title="fork() in one line" depth="quick"}
`fork()` duplicates the page table, not the pages: shared frames get refcount + 1 and read-only (CoW)
marking; the first write to a shared page traps and copies only that page.
:::

:::viz{#viz-cow spec="os-demand-paging-cow" mode="animate" depth="standard"}
:::

Here is the actual mechanism in a small, complete C program. `fork()` returns 0 in the child and the
child's PID in the parent; the child's write to `x` does not affect the parent because the page is
copied on first write. The program is compiled and run by the lesson's check script:

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    int x = 10;
    pid_t pid = fork();          /* child gets a copy-on-write copy of x */
    if (pid == 0) {
        x = 99;                  /* CoW fault: this page is copied first */
        printf("child:  x = %d\n", x);
    } else {
        wait(NULL);              /* parent's x is untouched */
        printf("parent: x = %d\n", x);
    }
    return 0;
}
```

```text
child:  x = 99
parent: x = 10
```

**Why it matters in GATE:** CoW questions ask how many pages are copied after a fork with writes — count
only the pages actually written, never the whole address space. *Common mistake:* saying fork copies all
pages eagerly.

::::example{#ex-cow-count level="easy" title="How many pages does fork copy?" depth="quick"}
A parent has 3 pages in memory. It calls `fork()`; the child then writes to exactly one of the pages.
How many pages are physically copied, and how many CoW faults occur?

:::step{why="fork itself copies nothing — it duplicates the page table and bumps refcounts. Only the written page triggers a copy."}
One write -> one CoW fault -> one fresh frame with a copy of that page.
:::

:::answer
1 page copied, 1 CoW fault. The other 2 pages stay shared with refcount 2.
:::
::::

## Frame allocation: how many frames per process

:::intuition{#alloc-analogy title="Dividing 100 library carrels between two study groups" depth="standard"}
A library has 100 carrels and two study groups, one of 10 students and one of 30. Splitting 50/50 wastes
carrels on the small group while the big one queues; giving carrels in the ratio 10:30 (25 and 75) matches
demand. The third decision is the rule for taking a carrel back: anyone's (global) or only your own
group's (local).
:::

:::definition{#frame-alloc term="Frame allocation" depth="standard"}
With $F$ frames and $n$ processes, **equal allocation** gives each process $F/n$ frames; **proportional
allocation** gives each a share in proportion to its address-space size (largest-remainder rounding so
the shares sum to $F$). Replacement can be **global** (a faulting process may take any frame, so
allocations drift) or **local** (a process evicts only its own pages, so its allocation is fixed and its
fault rate predictable). Every process also has a **minimum** number of frames, determined by the
**instruction set architecture** — e.g. an instruction whose operand can straddle a page boundary needs
enough frames for both pages.
:::

:::note{#alloc-schemes title="The two allocation schemes" depth="quick"}
**Equal**: $F/n$ frames per process. **Proportional**: shares in the ratio of address-space sizes, with
largest-remainder rounding so the parts sum to $F$. Pair either with **global** or **local** replacement
scope.
:::

:::viz{#viz-alloc spec="os-demand-paging-alloc" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2004 asks what determines the minimum frames per process — the answer is the
instruction set architecture, not page size, RAM size or process count. *Common mistake:* picking "physical
memory size".

::::example{#ex-alloc level="medium" title="Equal vs proportional" depth="standard"}
100 frames, two processes with address spaces of 10 MB and 30 MB. Give the allocation under equal and
under proportional allocation.

:::step{why="Equal: 100/2 = 50 each, regardless of size."}
Equal: 50 and 50.
:::

:::step{why="Proportional: shares in ratio 10:30 = 1:3, so 100 x 1/4 = 25 and 100 x 3/4 = 75."}
Proportional: 25 and 75.
:::

:::answer
Equal 50/50; proportional 25/75. With sizes 10/30/60 the proportional split of 100 frames is exactly
10/30/60.
:::
::::

## Swap space: the warehouse across the street

:::intuition{#swap-analogy title="The store room behind the shop" depth="standard"}
The shop's counter holds only what is selling now; everything else lives in the store room across the
street, in a reserved area that belongs to the shop (not to the mall's shared storage). Pages that do not
fit in memory are kept in exactly such a reserved disk area — the **swap space**.
:::

:::definition{#swap-space term="Swap space" depth="standard"}
The **swap space** is a reserved region of the **disk** used to hold paged-out process pages — it stores
process data, not files, HTML or drivers. It resides on disk, never in RAM or ROM. To back a virtual
address space of $V$ bytes with $R$ bytes of RAM, the swap area must hold at least $V - R$ bytes of
pages in the worst case. Pages are swapped **out** on eviction (written back if dirty) and swapped
**in** only when a fault references them — the basic model never prefetches from swap.
:::

:::viz{#viz-swap spec="os-demand-paging-swap" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2001 and 2005 ask the two halves — where swap space resides (disk) and what it
is for (saving process data). *Common mistake:* "RAM" or "saving temporary web pages".

::::example{#ex-swap-size level="easy" title="Sizing the swap area" depth="quick"}
A machine has a 32-bit virtual address space and 16 MB of RAM. What is the minimum swap space needed to
back the whole virtual space?

:::step{why="VA = 2^32 B = 4 GB; RAM = 2^24 B = 16 MB. Worst case: every page not in RAM must be on disk."}
Swap $\\ge 2^{32} - 2^{24} = 4\\,\\text{GB} - 16\\,\\text{MB} = 4080$ MB.
:::

:::answer
At least 4080 MB (about 3.98 GB) of swap space. In practice the swap area is sized for the expected
working-set excess, not the whole VA space.
:::
::::

## The 64-bit case

:::intuition{#bits64-analogy title="A city with 2^52 possible house numbers" depth="standard"}
A 64-bit address can name $2^{64}$ bytes — more houses than there are atoms on Earth. Obviously no one
builds a directory listing every house: the directory itself is paged, and only the neighbourhoods in
use get directory pages. That is why 64-bit systems need demand paging and multilevel page tables — a
flat page table would not fit in the universe.
:::

:::definition{#vm-64bit term="The 64-bit address space" depth="standard"}
A 64-bit virtual address with 4 KB pages has $2^{52}$ pages. A flat page table with 8-byte entries would
need $2^{52} \\times 8 = 2^{55}$ bytes = 32 PB for **one** process — impossible. Real 64-bit systems use
fewer address bits in practice (48-bit VA on x86-64: still a 512 GB flat table — impossible), so page
tables are **sparse and multilevel**, and demand paging loads even page-table pages on demand. The
virtual space is limited by the address lines (MAR) and the swap space; the physical space is limited by
the installed RAM.
:::

:::viz{#viz-64bit spec="os-demand-paging-64bit" mode="animate" depth="standard"}
:::

::::example{#ex-64bit-tables level="medium" title="Flat page-table sizes at 32, 48 and 64 bits" depth="quick"}
4 KB pages, 8-byte PTEs. Size of one flat page table for 32-bit, 48-bit and 64-bit virtual spaces?

:::step{why="Entries = 2^(VA bits - 12); size = entries x 8 B."}
32-bit: $2^{20} \\times 8 = 8$ MB. 48-bit: $2^{36} \\times 8 = 2^{39}$ B = 512 GB. 64-bit: $2^{52} \\times 8 = 2^{55}$ B = 32 PB.
:::

:::answer
8 MB, 512 GB, 32 PB — only the 32-bit table is even conceivable, which is why multilevel/sparse tables
and demand paging are mandatory beyond 32 bits.
:::
::::

## Why virtual memory: advantages and limits

:::definition{#vm-advantages term="What virtual memory buys" depth="standard"}
Virtual memory gives: (1) **programs larger than physical memory** can run; (2) each process a
**protected, private address space** (isolation between users — removing VM makes efficient multi-user
support impossible); (3) **more multiprogramming** (more processes fit, since only their active pages
are resident); (4) loaders/linkers free from physical placement. It does **not** make memory access
faster on average — it is slower (extra translation, occasional faults) — and it does **not** reduce
context-switch overhead; if anything it adds to it.
:::

:::definition{#locality term="Locality of reference" depth="standard"}
**Locality of reference** is the empirical rule that a process's references cluster in a small set of
pages over any short window (the pages of the current loop, function and data). It is what makes demand
paging work: the resident working set serves almost all references, so faults stay rare. A reference is
*likely to be to one of the pages used in the last few references* — not guaranteed to be.
:::

**Why it matters in GATE:** 1999 (advantages: protected address spaces + programs larger than memory),
2001 (the false claim: reduces context-switch overhead), 2006 (removing VM breaks multi-user support),
1997 (locality: likely, not certain). *Common mistake:* calling virtual memory "faster average access" —
it is the opposite; its wins are capacity, protection and multiprogramming.

## GATE questions on this lesson

Each question below is preceded by one line on what it tests and which section/scene to revise; the
numeric and trace questions get their own animated walkthrough first.

GATE IT 2007 tests pattern 1: a pure-demand-paging fault count from an address trace with a single page
in memory — revise §Demand paging and the scene:

:::viz{#pyq-it07-viz spec="os-demand-paging-pyq-it07" mode="animate" depth="standard"}
:::

:::pyq{id="it-2007-cs-12" tests="pure-demand,demand-paging,fault-trap" depth="standard"}
:::

GATE 1995 tests the same pattern with a slightly different trace — revise §Demand paging and the scene:

:::viz{#pyq-1995-viz spec="os-demand-paging-pyq-1995" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1995-a-32" tests="pure-demand,fault-service" depth="standard"}
:::

GATE 1998 tests pattern 2: effective INSTRUCTION time i + j/k — revise §Effective access time and the scene:

:::viz{#pyq-1998-viz spec="os-demand-paging-pyq-1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-a-53" tests="emat-fault,emat-instr" depth="standard"}
:::

GATE 1991 tests pattern 4: what limits the virtual address space — revise §What virtual memory is:

:::pyq{id="cse-1991-a-3-iii" tests="addr-space,vm-def,vm-64bit" depth="standard"}
:::

GATE 1995 (second question) tests the ordering of VA space, RAM and disk — revise §What virtual memory is:

:::pyq{id="cse-1995-a-41" tests="addr-space" depth="standard"}
:::

GATE 1997 tests locality of reference, the reason demand paging works — revise §Why virtual memory:

:::pyq{id="cse-1997-a-20" tests="locality,demand-paging" depth="standard"}
:::

GATE 1999 tests the advantages of virtual memory (MSQ) — revise §Why virtual memory:

:::pyq{id="cse-1999-a-36" tests="vm-advantages,vm-def" depth="standard"}
:::

GATE 2001 tests which claim about virtual memory is FALSE — revise §Why virtual memory:

:::pyq{id="cse-2001-a-8" tests="vm-advantages" depth="standard"}
:::

GATE 2001 tests where swap space resides — revise §Swap space and the scene:

:::pyq{id="cse-2001-a-20" tests="swap-space" depth="standard"}
:::

GATE 2004 tests what sets the minimum frames per process — revise §Frame allocation and the scene:

:::pyq{id="cse-2004-cs-21" tests="frame-alloc,alloc-schemes" depth="standard"}
:::

GATE 2005 tests what swap space is used for — revise §Swap space:

:::pyq{id="cse-2005-cs-21" tests="swap-space" depth="standard"}
:::

GATE 2005 tests why more RAM speeds up a paging machine — revise §Page-fault service time:

:::pyq{id="cse-2005-cs-22" tests="fault-service,emat-fault" depth="standard"}
:::

GATE 2006 tests what breaks if virtual memory is removed entirely — revise §Why virtual memory:

:::pyq{id="cse-2006-cs-63" tests="vm-advantages,addr-space" depth="standard"}
:::

GATE IT 2008 matches the PTE flag bits to their purposes (valid, dirty, R/W, reference) — revise
§Demand paging and §Dirty pages:

:::pyq{id="it-2008-it-56" tests="valid-bit,dirty-bit" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-06-01-q01" depth="standard"}
:::

:::practice{id="nx-os-06-01-q02" depth="standard"}
:::

:::practice{id="nx-os-06-01-q03" depth="standard"}
:::

:::practice{id="nx-os-06-01-q04" depth="standard"}
:::

:::practice{id="nx-os-06-01-q05" depth="standard"}
:::

:::practice{id="nx-os-06-01-q06" depth="standard"}
:::

:::practice{id="nx-os-06-01-q07" depth="standard"}
:::

:::practice{id="nx-os-06-01-q08" depth="standard"}
:::

:::practice{id="nx-os-06-01-q09" depth="standard"}
:::

:::practice{id="nx-os-06-01-q10" depth="standard"}
:::

:::practice{id="nx-os-06-01-q11" depth="standard"}
:::

:::practice{id="nx-os-06-01-q12" depth="standard"}
:::

:::practice{id="nx-os-06-01-q13" depth="standard"}
:::

:::practice{id="nx-os-06-01-q14" depth="standard"}
:::

:::practice{id="nx-os-06-01-q15" depth="standard"}
:::

:::practice{id="nx-os-06-01-q16" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Virtual memory**: each process gets a private address space larger than RAM; pages not in memory
  live in the **swap space** on disk. VA space is limited by the **MAR/address lines and swap space**
  (larger than RAM, smaller than disk).
- **Demand paging**: a page is loaded only on first reference; **pure demand paging** starts with zero
  pages loaded, so the first reference always faults. The PTE's **valid bit** V=1 means resident, V=0
  means fault.
- **Page fault**: MMU traps; the OS saves state, checks legality, finds a free frame or evicts a victim
  (writing it back if **dirty**), reads the page from disk, sets V=1, restores and **retries** the
  instruction. Service time ~ms vs ~100 ns per access.
- **EMAT** $= (1-p)t_m + p\\,t_f$ (or additive if the fault is "additional"); per instruction
  $i + j/k$. With a TLB, faults are discovered only on the **miss path**: add $(1-h)\\,p\\,t_f$. Rare ×
  huge — multiply first. Dirty fraction $q$ adds $q\\,t_w$ per fault.
- **Copy-on-write**: `fork()` copies the page table, shares frames (refcount up, read-only); the first
  write traps and copies just that page.
- **Frame allocation**: equal ($F/n$) vs proportional (by size); replacement **global** vs **local**;
  the minimum frames per process are set by the **instruction set architecture**.
- **64-bit**: $2^{52}$ pages with 4 KB pages; a flat table would need $2^{55}$ B = 32 PB — hence sparse
  multilevel tables and demand-paged page tables.
:::

## Common mistakes

- Saying the virtual address space is limited by main memory — it is limited by the address lines (MAR)
  and the swap space on disk.
- Forgetting that in pure demand paging the FIRST reference to every page faults, including the very
  first instruction fetch.
- Mixing units (ns vs ms) inside one EMAT sum — convert everything to one unit first.
- Treating a one-in-a-million fault as negligible without multiplying: $10^{-6} \\times 10$ ms = 10 ns
  is often comparable to the whole normal access.
- Using the additive fault form when the question means the fault replaces the access (and vice versa) —
  read "additional" carefully.
- Charging the page-fault rate on ALL references when a TLB is present — only the miss path can fault.
- Adding the write-back to every fault instead of the dirty fraction of them.
- Saying fork() copies the whole address space — with copy-on-write only written pages are copied.
- Saying the minimum frames per process depend on RAM size or page size — the instruction set decides.
- Counting raw addresses instead of page numbers (address / page size) when counting faults with one frame.
