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

You are studying at a small desk with room for three books. You own fifty. The others stand on a shelf in the next room.

Does the small desk stop you? Not really. You take the book you need, and when you need another one, you walk over and get it. The walk is slow, but most of the time you work with the books in front of you.

A computer does the same. Memory is the desk, the disk is the shelf, and a program may be far larger than the memory. That is **virtual memory**.

:::why{#why-demand-paging}
- **The problem:** programs are large, and many of them run at once. Together they do not fit into memory.
- **The obvious way:** load each program completely before it starts. Then few programs fit, the start is slow, and most of what was loaded is never used.
- **What helps us:** at any moment, a program works with only a few of its pages.
- **The idea:** load nothing in advance. Bring in a page at the moment it is touched. The page table has a bit that says "not here", and then the OS goes and gets it.
:::

:::viz{#story-desk-viz spec="os-story-desk" mode="animate"}
:::

:::terms{#terms-demand-paging}
- **Virtual memory:** each process may use a large address space of its own, although only part of it is in RAM.
- **Demand paging:** a page is loaded when it is first used, not before.
- **Page fault:** the page that was asked for is not in memory.
- **Valid bit:** the mark in the page table: here, or not here.
- **Swap space:** the part of the disk where pages wait.
- **Dirty bit:** the mark that a page was changed since it was loaded.
- **Victim:** the page that has to leave to make room.
:::

:::world{#world-demand-paging}
- **A big app opens fast:** only the pages for the first screen are loaded. The rest comes when you use it.
- **A computer with too little RAM:** when you go back to a program you left an hour ago, it needs a moment. Its pages are coming back from the disk.
- **`fork()` on Linux:** parent and child share their pages until one of them writes.
- **Video on the internet:** the player loads what you will see next, not the whole film. This is related, but it loads a little ahead.
:::

**The path.** What virtual memory promises. Then the main event, the **page fault**, step by step. Then its price, and why it must be so rare. After that: dirty pages, sharing after `fork()`, how many frames each process gets, and the swap space.

## Where this fits

- **You can already:** split an address into page number and offset, and find the frame in the page table ([paging](lesson:paging)).
- **What is still missing:** so far every page had to be in memory.
- **What comes next:** when memory is full, somebody has to leave. *Who?* is the next lesson. And if a process gets too few frames, there is trouble: that is the lesson after it.

## What virtual memory is

:::intuition{#vm-analogy title="The shop with the warehouse" depth="standard"}
What does the program notice of all this? Nothing, except now and then a short wait. It was written as if all its memory were there, one long row of addresses from 0 upwards.

- Pages in use are in **frames**, like the books on the desk.
- The others are on the **disk**, like the books on the shelf.
- The OS moves them, and the program does not know.

This illusion of a large private memory is **virtual memory**.
:::

:::definition{#vm-def term="Virtual memory" depth="standard"}
**Virtual memory** is the separation of the user's logical (virtual) address space from physical memory:
each process gets its own private, contiguous address space, which may be larger than physical memory.
The MMU translates every virtual address to a physical one; pages not currently in memory are kept on
disk (in the **swap space**) and brought in on demand.
:::

:::definition{#addr-space term="What limits the virtual address space" depth="standard"}
What limits the virtual address space?

- **The width of an address.** A 32-bit CPU can name $2^{32}$ bytes and no more (GATE speaks of the address lines, or the MAR).
- **The room on the disk**, since pages that are not in memory must be kept somewhere.

It is **not** limited by the size of the main memory. That is the whole point. So the expected order is: main memory < virtual memory ≤ what the disk can hold.
:::

**Why it matters in GATE:** 1991 and 1995 both test this ordering; the classic wrong answer is "limited
by main memory", which is exactly backwards. *Common mistake:* saying the address space is capped by RAM.

::::example{#ex-addr-order level="easy" title="Ordering the three sizes" depth="quick"}
A system has a 32-bit virtual address space, 16 MB of RAM and a 1 TB disk with a swap partition.
Order the virtual address space, the physical memory and the secondary storage by size.

:::step{why="32-bit VA = 2^32 B = 4 GB. RAM = 16 MB = 2^24 B. Disk = 1 TB."}
$2^{24} < 2^{32} \ll 2^{40}$.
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
When do you fetch a book? You could carry all fifty over in the morning, just in case. Or you could start with an **empty desk** and fetch a book when you need it for the first time.

The second way is **demand paging**. Its rule is simple: the *first* use of a page always costs a walk. After that the page is there, until it is sent away.
:::

:::definition{#demand-paging term="Demand paging" depth="standard"}
In **demand paging**, a page is brought into memory only when it is referenced, never in advance. Each page-table entry has a **valid/invalid bit** (V):

- **V = 1:** the page is in a frame, and the entry holds the frame number.
- **V = 0:** the page is not in memory. A reference to it causes a **page fault**.
:::

:::definition{#pure-demand term="Pure demand paging" depth="standard"}
A system is in **pure demand paging** if it starts each process with **no pages in memory** — every page
is loaded on its first reference. The very first memory reference of a process (even the instruction
fetch) therefore always faults.
:::

:::definition{#valid-bit term="Valid/invalid bit (V)" depth="standard"}
Each bit in the entry answers one question:

- **V:** is the page in memory? The OS sets it to 1 when it loads the page, and to 0 when it takes the page out.
- **D** (dirty): was the page changed?
- **R/W:** may I write to it?

A reference to a page with V = 0 traps. With V = 1, the translation goes on at once.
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
Offset $= 5000 \bmod 1024 = 904$; page $= \lfloor 5000/1024 \rfloor = 4$.
:::

:::answer
Page 4, offset 904. Check: $4 \times 1024 + 904 = 4096 + 904 = 5000$. Only page 4 is translated; the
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
You read "see page 12 of the atlas". The atlas is not on the desk. What do you do?

1. Put a finger on the line where you stopped.
2. Look whether you own an atlas at all.
3. Make room on the desk. If you wrote in the book that leaves, keep those notes.
4. Walk to the shelf and get the atlas. *This takes the time.*
5. Go back to your line and **read it again**. Now it works.

The OS does precisely this.
:::

:::definition{#fault-trap term="Page fault" depth="standard"}
A **page fault** occurs when a reference finds the valid bit = 0. The MMU raises a trap, the OS loads the page, and the instruction is tried again.

A page fault is **not an error**. It is how demand paging works. An *illegal* address is something else: one that does not belong to the process, or a write to a page that may only be read. That normally ends the process.
:::

:::definition{#fault-steps term="Steps of the page-fault handler" depth="standard"}
1. The trap switches to kernel mode, and the **state of the process is saved**.
2. Is the access **legal**? If not, the process is ended.
3. Find a **free frame**, or choose a **victim**. If the victim is **dirty**, write it to the disk first.
4. Start the **disk read** of the missing page into this frame.
5. The process is **blocked** until the disk is ready. The CPU runs others meanwhile.
6. **Update the page table:** frame number, V = 1.
7. When the process gets the CPU again, its state is restored and it **repeats the same instruction**.
:::

Follow the handler line by line as it services one fault:

:::viz{#viz-fault-steps spec="os-demand-paging-fault-steps" mode="animate" depth="standard"}
:::

**Try it: be the program.** Tap a page number in the table, and the program touches this page. Choose "writes" if it should change it.

:::machine{#fig-fault spec="os-06-fault" depth="quick"}
:::

- **Touch a page twice.** The first time costs a trip to the disk, the second time 100 ns.
- **Look at V and D.** V says whether the page is in memory. D says whether the copy on the disk is out of date.
- **Fill all frames, then touch another page.** The one that was not used for longest leaves. If its corner is red, it was changed: two trips instead of one.
- **Take away frames.** With one frame, nearly every change of page is a fault.

:::definition{#fault-service term="Page-fault service time" depth="standard"}
The **page-fault service time** is everything from the failed reference to the successful retry: the trap, writing back a dirty victim if there is one, reading the page, and updating the table.

The disk takes nearly all of it. On a hard disk that is some milliseconds, while a memory access takes about 100 ns. So one page fault costs as much as 10,000 to 100,000 normal accesses.
:::

**Why it matters in GATE:** who does what? The MMU only **raises a trap** when the page is not there (2024). Reading the disk is the work of the OS.

*Common mistake:* the instruction is not skipped, and the process does not start again from the beginning. The **same instruction** is repeated.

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
How rare must a page fault be? Suppose a normal access takes 1 second, on a human scale. Then a page fault with a hard disk takes about a **day**. If it happens once in a thousand accesses, the average is not "about a second". It is more than a minute.

So the average must be calculated, not guessed: how often × how expensive, for both cases.
:::

:::definition{#emat-fault term="Effective access time with page faults" depth="standard"}
If a fraction $p$ of memory references fault, a non-faulting access costs the memory time $t_m$, and a
faulting access costs the page-fault service time $t_f$ (which includes re-doing the access), then

$$\text{EMAT} = (1-p)\, t_m + p\, t_f.$$

If the question says the fault time is *additional* to the access (the access is repeated after the page
arrives), use the additive form $\text{EMAT} = (1-p)\,t_m + p\,(t_f + t_m)$. Read the wording.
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

**Try it: how rare is rare enough?** Each step to the right makes faults ten times rarer.

:::machine{#fig-cost spec="os-06-cost" depth="quick"}
:::

- **One fault in 1,000 touches** sounds rare, and still the program is 81 times slower.
- **One in 100,000:** still nearly twice as slow. Only at one in a million the loss is below 10 %.
- **An SSD** is 80 times faster than the hard disk here. One fault in 10,000 touches costs 10 %.

:::definition{#emat-instr term="Effective time per instruction" depth="standard"}
When the question is per **instruction** rather than per access: an instruction takes $i$ time units, a
page fault adds $j$ more, and on average one fault occurs every $k$ instructions. Then the fault rate per
instruction is $1/k$ and the effective instruction time is

$$i + \frac{j}{k}.$$

The fault cost is *shared* over the $k$ instructions — not charged in full to one of them, and not
multiplied by $k$.
:::

**Why it matters in GATE:** 1998 tests exactly $i + j/k$; 2000 (in the TLB lesson) and 2011 test the same
rare × huge arithmetic per access; 2005 tests that more RAM means fewer faults and hence faster
averages. *Common mistake:* answering $i + j\,k$ or $(i+j)/k$ — always divide the event cost by the
event's period.

::::example{#ex-emat-1e-5 level="medium" title="One fault in 100,000 accesses" depth="standard"}
Memory access 100 ns, page-fault service 8 ms, one fault per $10^5$ accesses. EMAT?

:::step{why="Convert units first: 8 ms = 8 x 10^6 ns. p = 10^-5."}
$p\, t_f = 10^{-5} \times 8 \times 10^6 = 80$ ns.
:::

:::step{why="Normal path: (1 - 10^-5) x 100 ≈ 100 ns."}
$\text{EMAT} \approx 100 + 80 = 180$ ns.
:::

:::answer
About 180 ns — 80% slower than the raw access, from faults that happen only once in 100,000 references.
:::
::::

::::example{#ex-emat-additive level="gate" title="The word 'additional' changes the formula" depth="standard"}
A memory access takes 1 µs. A page fault takes an **additional** 10 ms, after which the access happens
normally. The hit ratio is 99.99 %. Average access time?

:::step{why="10 ms = 10^4 µs; p = 10^-4. Because the fault is ADDITIONAL, the fault path costs t_f + t_m."}
$\text{EMAT} = 0.9999 \times 1 + 0.0001 \times (10^4 + 1)$ µs.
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
$\text{effective} = 5 + 8000/1000 = 5 + 8 = 13$ µs.
:::

:::answer
13 µs. GATE 1998's exact pattern: $i + j/k$.
:::
::::

:::trick{#trick-rare title="Shortcut: rare x huge, multiply first" depth="standard"}
For any tiny probability, compute $p \times t_{event}$ FIRST and compare with the normal cost. If they
are comparable (as here: 80 ns vs 100 ns), the rare event dominates the average. *Worked use:* GATE
2011's one-in-a-million fault: $10^{-6} \times 10$ ms $= 10$ ns vs a 20 ns access — comparable, so
EMAT ≈ 30 ns, not 20 ns.
:::

### Faults with a TLB: only the miss path can fault

:::definition{#tlb-fault term="TLB and page faults together" depth="standard"}
A **TLB hit** means that the page is in memory. So a hit can never fault. Only after a **miss** does the MMU look into the page table and see the valid bit. With TLB hit ratio $h$ and fault probability $p$ among the misses:

$$\text{EMAT} = h(t_{tlb}+t_m) + (1-h)(t_{tlb}+2t_m) + (1-h)\,p\,t_f.$$

The fault term is multiplied by $(1-h)$ — faults are discovered only on the miss path.
:::

:::viz{#viz-tlb spec="os-demand-paging-tlb" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2020 (TLB lesson) chains TLB hit/miss × fault × dirty; the rule "a TLB hit
cannot fault, so multiply the fault rate by the miss share" is the step students forget. *Common
mistake:* adding $p\,t_f$ for ALL references instead of only the TLB-miss references.

::::example{#ex-tlb-fault level="medium" title="EMAT with TLB and faults" depth="standard"}
TLB lookup 10 ns, memory access 50 ns, TLB hit ratio 0.9, and 1 % of the TLB-miss references fault.
Page-fault service 1 ms. EMAT?

:::step{why="Hit path: 0.9 x (10+50) = 54 ns. Miss path (PTE + word): 0.1 x (10+2x50) = 11 ns."}
Base $= 54 + 11 = 65$ ns.
:::

:::step{why="Fault term: only the miss share can fault: 0.1 x 0.01 x 10^6 ns = 1000 ns."}
$\text{EMAT} = 65 + 1000 = 1065$ ns.
:::

:::answer
1065 ns — the same numbers as the scene. The fault term is 94 % of the average even though faults are
only 0.1 % of all references.
:::
::::

### Dirty pages pay a write-back

:::intuition{#dirty-analogy title="The annotated vs the pristine book" depth="standard"}
A book has to leave the desk. If you have only read it, you may simply drop your copy, since the original is on the shelf. If you wrote notes in it, the notes would be lost, so you must carry it back first. That is a second walk.

The **dirty bit** remembers which case it is.
:::

:::definition{#dirty-bit term="Dirty bit and write-back" depth="standard"}
The hardware sets the **dirty bit** (D) at every **write** to the page. When the page has to leave:

- **clean:** the copy on the disk is still correct, so the frame is simply reused;
- **dirty:** it must first be **written back**, which costs an extra disk write.

If a fraction $q$ of the victims is dirty and a write takes $t_w$, the average fault costs $t_f + q\,t_w$, and $\text{EMAT} = (1-p)t_m + p\,(t_f + q\,t_w)$.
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
$p \times$ fault cost $= 10^{-6} \times 1.25 \times 10^7 = 12.5$ ns.
:::

:::answer
EMAT $\approx 20 + 12.5 = 32.5$ ns.
:::
::::

::::example{#ex-fault-rate level="easy" title="Finding the fault rate from a measurement" depth="quick"}
An access costs $M = 100$ units when the page is present and $D = 10^7$ units when it faults. The
measured average is $X = 200$ units. What is the fault rate?

:::step{why="Solve X = (1-p) M + p D for p: X - M = p (D - M)."}
$p = (200 - 100)/(10^7 - 100) = 100/9999900 \approx 1.0001 \times 10^{-5}$.
:::

:::answer
$p = (X-M)/(D-M) \approx 10^{-5}$ — one fault per ~100,000 accesses. The numerator must vanish when
$X = M$ (no faults); that check kills the wrong options.
:::
::::

## Copy-on-write: fork without copying

:::intuition{#cow-analogy title="Two students sharing lecture notes — until one writes in them" depth="standard"}
You and a friend share one set of lecture notes. As long as you both only *read*, one copy is enough. When your friend wants to write in it, a copy is made of **that one page**, and only then.

`fork()` makes a child with the same memory as its parent. Often the child calls `exec` right away and needs none of it. So why copy everything in advance? Share first, copy when somebody writes: **copy-on-write**.
:::

:::definition{#cow term="Copy-on-write (CoW)" depth="standard"}
At `fork()`, the child gets a **copy of the page table**, and its entries point to the **same frames**. All these pages are marked **read-only**, and each frame counts how many use it. When one of the two writes to such a page:

1. the write traps;
2. the OS takes a new frame and copies this one page;
3. the writer's entry now points to the copy, and the write is repeated.

A page that nobody writes to is never copied.
:::

:::note{#fork-cow title="fork() in one line" depth="quick"}
`fork()` duplicates the page table, not the pages: shared frames get refcount + 1 and read-only (CoW)
marking; the first write to a shared page traps and copies only that page.
:::

:::viz{#viz-cow spec="os-demand-paging-cow" mode="animate" depth="standard"}
:::

**Try it: write to a page.** Tap a letter in the parent's or in the child's table.

:::machine{#fig-fork spec="os-06-fork" depth="quick"}
:::

- **After fork** both tables name the same three frames, and all entries say "no" to writing.
- **The child writes to B:** one page is copied, B' appears, and only the child's entry changes.
- **Now the parent writes to B:** nothing is copied. It is the only user left, so its entry is set to "yes".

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
There are 100 frames and two processes: a small one with 10 pages and a large one with 30. Who gets how many? Half and half would be 50 each, and the small one could not even use them. In proportion to size it would be 25 and 75.

And when a process needs one more frame, may it take one from the other? This too has to be decided.
:::

:::definition{#frame-alloc term="Frame allocation" depth="standard"}
With $F$ frames and $n$ processes:

- **Equal allocation:** each gets $F/n$.
- **Proportional allocation:** each gets a share according to its size, rounded so that the sum is $F$.
- **Global replacement:** a process may take a frame from any other. The shares change over time.
- **Local replacement:** a process gives up only its own pages. Its share stays the same.

There is also a **minimum** for each process. It is set by the **instruction set**: all the pages that one instruction can touch must fit at the same time.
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
Where do pages wait that have no place in memory? In a part of the disk that is kept only for this: the **swap space**. It is not a folder with files. It is more like the shelf in the next room, where only your own books stand.
:::

:::definition{#swap-space term="Swap space" depth="standard"}
The **swap space** is a reserved area of the **disk** for the pages of processes. It is not in RAM or ROM.

- **Size:** to back $V$ bytes of virtual memory with $R$ bytes of RAM, at least $V - R$ bytes are needed in the worst case.
- **Out:** when a page is evicted. It is written only if it is dirty or has no copy on the disk yet.
- **In:** only when a fault asks for it. The basic model never loads in advance.
:::

:::viz{#viz-swap spec="os-demand-paging-swap" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2001 and 2005 ask the two halves — where swap space resides (disk) and what it
is for (saving process data). *Common mistake:* "RAM" or "saving temporary web pages".

::::example{#ex-swap-size level="easy" title="Sizing the swap area" depth="quick"}
A machine has a 32-bit virtual address space and 16 MB of RAM. What is the minimum swap space needed to
back the whole virtual space?

:::step{why="VA = 2^32 B = 4 GB; RAM = 2^24 B = 16 MB. Worst case: every page not in RAM must be on disk."}
Swap $\ge 2^{32} - 2^{24} = 4\,\text{GB} - 16\,\text{MB} = 4080$ MB.
:::

:::answer
At least 4080 MB (about 3.98 GB) of swap space. In practice the swap area is sized for the expected
working-set excess, not the whole VA space.
:::
::::

## The 64-bit case

:::intuition{#bits64-analogy title="A city with 2^52 possible house numbers" depth="standard"}
With 64 bits you can name $2^{64}$ bytes, about 18 billion gigabytes. No computer has so much memory, and no program needs it. The address space is like a country with an endless number of house numbers, where only a few streets have been built. So we must not spend memory on the empty land, not even for lists of it.
:::

:::definition{#vm-64bit term="The 64-bit address space" depth="standard"}
With 64-bit addresses and 4 KB pages there are $2^{52}$ pages. A flat page table with 8-byte entries would take $2^{52} \times 8 = 2^{55}$ bytes = 32 PB, for **one** process.

Real x86-64 machines mostly use 48 bits. A flat table would still take 512 GB. So the tables are **multilevel** and exist only where something is in use.

The virtual space is limited by the address width and the swap space, the physical space by the RAM that is installed.
:::

:::viz{#viz-64bit spec="os-demand-paging-64bit" mode="animate" depth="standard"}
:::

::::example{#ex-64bit-tables level="medium" title="Flat page-table sizes at 32, 48 and 64 bits" depth="quick"}
4 KB pages, 8-byte PTEs. Size of one flat page table for 32-bit, 48-bit and 64-bit virtual spaces?

:::step{why="Entries = 2^(VA bits - 12); size = entries x 8 B."}
32-bit: $2^{20} \times 8 = 8$ MB. 48-bit: $2^{36} \times 8 = 2^{39}$ B = 512 GB. 64-bit: $2^{52} \times 8 = 2^{55}$ B = 32 PB.
:::

:::answer
8 MB, 512 GB, 32 PB — only the 32-bit table is even conceivable, which is why multilevel/sparse tables
and demand paging are mandatory beyond 32 bits.
:::
::::

## Why virtual memory: advantages and limits

:::definition{#vm-advantages term="What virtual memory buys" depth="standard"}
What virtual memory brings:

- programs can be **larger than the physical memory**;
- each process has a **private, protected address space**;
- **more processes** fit, because only their active pages are in memory;
- a program can be placed anywhere, which makes linking and loading easier.

What it does **not** bring: a single memory access does not get faster. On average it gets slower, through translation and faults. And a context switch does not get cheaper.
:::

:::definition{#locality term="Locality of reference" depth="standard"}
Why does it work so well? Because of **locality of reference**: in any short time, a program touches only a few of its pages, those of the current loop, function and data. If they are in memory, almost nothing else is needed.

It is a tendency and not a law. The next reference is *likely* to go to a page used a moment ago, but it does not have to.
:::

**Why it matters in GATE:** 1999 (advantages: protected address spaces + programs larger than memory),
2001 (the false claim: reduces context-switch overhead), 2006 (removing VM breaks multi-user support),
1997 (locality: likely, not certain). *Common mistake:* calling virtual memory "faster average access" —
it is the opposite; its wins are capacity, protection and multiprogramming.

## GATE questions on this lesson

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
- **EMAT** $= (1-p)t_m + p\,t_f$ (or additive if the fault is "additional"); per instruction
  $i + j/k$. With a TLB, faults are discovered only on the **miss path**: add $(1-h)\,p\,t_f$. Rare ×
  huge — multiply first. Dirty fraction $q$ adds $q\,t_w$ per fault.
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
- Treating a one-in-a-million fault as negligible without multiplying: $10^{-6} \times 10$ ms = 10 ns
  is often comparable to the whole normal access.
- Using the additive fault form when the question means the fault replaces the access (and vice versa) —
  read "additional" carefully.
- Charging the page-fault rate on ALL references when a TLB is present — only the miss path can fault.
- Adding the write-back to every fault instead of the dirty fraction of them.
- Saying fork() copies the whole address space — with copy-on-write only written pages are copied.
- Saying the minimum frames per process depend on RAM size or page size — the instruction set decides.
- Counting raw addresses instead of page numbers (address / page size) when counting faults with one frame.
