---
id: contiguous-allocation
subject: os
chapter: memory-management
title: "Contiguous allocation and fragmentation"
order: 1
prerequisites: []
pyq_topics: [os/memory-mgmt, os/virtual-memory]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every address, allocation table, fragmentation figure and swap time is computed by content/gate-notes/_checks/os/memlib_01.py and re-checked in content/gate-notes/_checks/os/ch5_l01_contiguous-allocation.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 9 (background: logical vs physical addresses, MMU, base/limit; swapping; contiguous allocation, fits, fragmentation, compaction)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 3.2 (memory abstraction, virtual memory preview) and 3.3 (caching/swapping discussion of the memory manager, fixed and dynamic partitions)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 10 (memory management: partitioning, relocation, base/limit protection)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 7 (the address space abstraction: base/limit, logical vs physical addresses) and Chapter 13 (the free-space list and allocation strategies)."
  - "PYQs: src/gate/questions.json, topics os/memory-mgmt and os/virtual-memory; the 12 assigned ids are embedded below with the verified solutions in src/gate/solutions."
  - "Every PYQ key and practice answer is re-derived in content/gate-notes/_checks/os/ch5_l01_contiguous-allocation.py."
updated: "2026-12-03"
---

Four friends get on a full bus and want to sit together. There are four free seats. But two of them are at the front and two at the back. The seats are there, and still the friends cannot sit as they wish.

Main memory has the same trouble. Many programs share it, they come and go, and each one wants its place. The simplest plan is: everyone gets **one block, all in one piece**. We begin with this plan, see how far it goes, and find out where it breaks.

:::why{#why-contiguous}
- **The problem:** many processes must be in memory at the same time. None may read or overwrite the memory of another.
- **The obvious way:** give each process one block in one piece, and note where it starts and how long it is. Two numbers, and every access can be checked.
- **Where it hurts:** processes end at different times and leave gaps. After a while there is a lot of free memory, but in small pieces that nobody can use.
- **The idea:** choose the gaps with care, push the blocks together now and then, or give up "in one piece". That last thought leads to the rest of this chapter.
:::

:::viz{#story-seats-viz spec="os-story-seats" mode="animate"}
:::

:::terms{#terms-contiguous}
- **Address:** the number of a byte in memory, counted from 0.
- **Logical address:** the number a program uses, counted from its own beginning.
- **Physical address:** the real place in the memory chip.
- **MMU:** the part of the hardware that turns the first into the second, at every access.
- **Hole:** a free piece of memory between used ones.
- **Contiguous:** all in one piece, without a gap.
- **Fragmentation:** free memory that is there but cannot be used.
:::

:::world{#world-contiguous}
- **Small devices:** in the chip of a washing machine, each part of the program has a fixed place, decided before it was built.
- **`malloc` in your C program:** it looks for a gap in the heap with the same first-fit and best-fit ideas you will meet here.
- **Files on a disk:** Chapter 7 meets the same question again. One piece is fast to read, and leaves gaps.
- **Laptops and phones** no longer give a whole process one physical block. This lesson shows why.
:::

**The path:**

1. How can a program run without knowing where it will live?
2. The two registers that guard every access.
3. **Swapping**, when there are too many processes.
4. Cutting memory into parts, fixed or flexible, and choosing a gap.
5. **Fragmentation**: how free memory becomes useless, and what helps.

## Where this fits

- **You can already:** say what a process is (Chapter 1). Nothing else is needed.
- **What is still missing:** where a process *lives* while it runs.
- **What comes next:** segmentation cuts a process into a few meaningful parts. Paging cuts it into many small equal ones, and the gaps disappear. The TLB makes that fast, and Chapter 6 builds virtual memory on it.

## Logical and physical addresses, and address binding

:::intuition{#address-intuition title="A program cannot know where it will live" depth="standard"}
You send your program to a friend. On your machine it happens to land at address 14336, on your friend's at 2097152. The same file runs on both. How can that be?

- The program never uses real addresses. It counts from **0**, in its own private numbering.
- At every access, the hardware adds the place where the program really begins.

The program's own numbers are **logical addresses** (or virtual addresses). The real places are **physical addresses**.
:::

:::definition{#logical-physical term="Logical and physical address spaces" depth="standard"}
- **Logical address space:** all addresses that the process itself can use, from 0 up to a maximum.
- **Physical address space:** all real places in memory, from 0 up to the memory size minus one.
- **Memory-management unit (MMU):** the hardware that turns one into the other at every memory access.

With one block per process, the MMU only has to add: physical = base + logical.
:::

When does the translation happen? There are three classic moments, and which one is used decides how
flexible the system is.

:::definition{#binding-times term="Address binding at compile, load and run time" depth="standard"}
- **Compile-time binding**: the compiler decides the final physical addresses and bakes them into the
  code. The program can only ever run at those addresses.
- **Load-time binding**: the compiler emits addresses relative to 0 (or symbols); the **loader** adds a
  fixed relocation constant when the program is loaded. The addresses are fixed from then on, but the
  whole program can be placed anywhere at load time — it just cannot move afterwards without being
  reloaded.
- **Run-time binding**: the code keeps logical addresses and the mapping is done by hardware (the MMU)
  on **every access**. The process can be moved in physical memory even while it runs; only its base
  register changes.
:::

:::viz{#binding-viz spec="os-mem-binding" mode="animate" depth="standard"}
:::

Why do today's systems wait until **run time**? Because only then can a process be **moved**. If its addresses were fixed when it was loaded, it could never change its place, and neither swapping to another place nor pushing blocks together would work.

Some small embedded systems know the program and the memory in advance. They bind at compile time and need no MMU.

:::trick{#relocation-trick title="One addition per access" depth="quick"}
With base/limit hardware, translating an address costs one comparison and one addition, done by the MMU
in parallel with the access — the CPU does not wait for software. That is why run-time binding is cheap:
the "relocation" is not a pass over the program, it is a register read on every access.
:::

### Worked examples: binding

::::example{#ex-bind-1 level="easy" title="Compile-time binding pins the program" depth="quick"}
A compiler binds the variable `x` to physical address 100. The OS wants to load the program at address
2000 instead. Can it?

:::step{why="With compile-time binding the address 100 is written into the machine code itself."}
The instruction `load [100], R1` really means physical 100. Loading the program elsewhere does not
change the instruction.
:::

:::answer
No. The program would read physical address 100, which now belongs to something else. Compile-time
binding requires the program to be loaded exactly where the compiler decided.
:::
::::

::::example{#ex-bind-2 level="easy" title="Load-time binding relocates once" depth="standard"}
A program is compiled with `x` at offset 100. The loader places it at base 5000, so the instruction
becomes `load [5100], R1`. Later the OS reloads the same program at base 9000. What address does the
instruction use now, and why?

:::step{why="Load-time binding adds one relocation constant to every address when the program is loaded."}
At base 5000 the constant is 5000, giving 5100. At base 9000 it is 9000, giving 9100.
:::

:::answer
9100. The loader recomputes every address once at load time; after that the program cannot move
without being reloaded.
:::
::::

::::example{#ex-bind-3 level="medium" title="Run-time binding moves a running process" depth="standard"}
A process runs with base register 5000 and its code says `load [100], R1`. The OS swaps it to a new
region and sets the base register to 40000. What does the instruction access now, and did the code
change?

:::step{why="With run-time binding the MMU computes physical = base + logical on every access."}
physical = 40000 + 100 = 40100. The code still says 100.
:::

:::answer
40100, and the code is untouched — only the base register changed. This is why run-time binding enables
swapping and compaction.
:::
::::

## The MMU: base and limit registers

:::intuition{#mmu-intuition title="A toll booth that checks and redirects every car" depth="standard"}
Counting from 0 is only half of the job. What stops a program from asking for address 5,000,000, which belongs to somebody else? A guard who checks **every** access, with two numbers in hand:

- the **limit**: how long is this block? If the address is not below it, stop.
- the **base**: where does the block begin? Add this, and go on.

First check, then add. The guard is the MMU, a piece of hardware, so this costs almost no time.
:::

:::definition{#base-limit-mmu term="Base and limit registers, and the MMU's two jobs" depth="standard"}
For contiguous allocation the MMU needs only two registers per process:

- the **base register** holds the starting physical address of the process;
- the **limit register** holds the **size** of the process's logical address space.

On every memory access the MMU does two things in hardware: (1) it checks `logical < limit`, and if not,
it raises a **trap** (an interrupt) to the OS — the access never reaches memory; (2) if the check passes,
it computes `physical = base + logical` and performs the access. Together these give **memory
protection**: a process can touch only its own block.
:::

:::viz{#mmu-viz spec="os-mem-mmu" mode="animate" depth="standard"}
:::

**A size, not an end.** With limit 500, the legal logical addresses are 0…499. Address 500 is already outside.

**One pair per process.** The OS keeps base and limit in the PCB and loads them into the MMU at every context switch. So the protection always fits the process that is running now.

:::theorem{#mmu-tasks name="What the MMU does in hardware" depth="standard"}
The **MMU**, in hardware, does two things at each access:

- it translates the logical address into a physical one;
- it raises a trap if the access is illegal: outside the limit, or with paging, a page that is not present or a write to a read-only page.

The **OS**, in software, does the rest: it hands out memory, builds the tables and chooses who must leave.
:::

:::proof{#mmu-tasks-proof of="mmu-tasks" depth="standard"}
Translation and legality checks must happen on every access, millions of times per second; only hardware
can do that without slowing the CPU. Anything the OS does happens on traps and system calls, which are
rare by comparison. Hence the split: MMU = per-access mechanism, OS = policy.
:::

:::note{#mmu-why title="Why it matters in GATE" depth="quick"}
GATE 2024 (below) asks exactly which of these jobs belong to the MMU and which to the OS. The common
mistake is saying "the OS translates addresses" — it does not; it only loads the registers. Another
mistake is treating the limit as an end address (see the trap below): it is a **size**.
:::

:::trap{#trap-limit-size title="The limit register is a size, not an end address" depth="quick"}
If a process occupies physical bytes 1000…1499, then base = 1000 and limit = 500, not 1499. Logical
address 500 traps even though "1000 + 500 = 1500" looks like the first byte after the process. Always
check `logical < limit` with the limit as a count.
:::

### Worked examples: the MMU

::::example{#ex-mmu-1 level="easy" title="One translation" depth="quick"}
Base = 1000, limit = 500. The process reads logical address 346. What physical address is accessed?

:::step{why="Check legality first: 346 < 500, so the access is allowed."}
Then physical = base + logical = 1000 + 346.
:::

:::answer
Physical address 1346.
:::
::::

::::example{#ex-mmu-2 level="easy" title="An access past the end" depth="quick"}
Same process (base 1000, limit 500) now accesses logical address 612. What happens?

:::step{why="612 < 500 is false, so the MMU does not even perform the access."}
It raises a trap to the OS, which typically terminates the process (a segmentation fault).
:::

:::answer
A trap; no memory is touched. The process is faulting.
:::
::::

::::example{#ex-mmu-3 level="medium" title="The boundary address" depth="standard"}
A process of size 500 bytes is loaded at physical 1000. Which logical addresses are legal, and what is
the physical range? Does logical 500 work?

:::step{why="The limit register holds the size 500, so legal logical addresses satisfy 0 ≤ logical < 500."}
Legal logical addresses: 0…499. Physical range: 1000…1499.
:::

:::step{why="Logical 500 fails the check 500 < 500."}
Logical 500 traps: it would be physical 1500, the first byte after the process.
:::

:::answer
Logical 0…499 map to physical 1000…1499; logical 500 traps.
:::
::::

::::example{#ex-mmu-4 level="gate" title="Two processes are isolated by hardware" depth="standard"}
P1 has base 0, limit 400; P2 has base 400, limit 600. P1 executes `load [450], R1` and P2 executes
`load [100], R1`. What happens in each case?

:::step{why="P1's limit check: 450 < 400 is false, so P1's access traps before any memory is touched."}
P1 faults — it cannot reach P2's memory at physical 450.
:::

:::step{why="P2's access is legal: 100 < 600, and physical = 400 + 100 = 500, inside P2's own block (400…999)."}
P2 reads physical 500.
:::

:::answer
P1 traps (protection violation); P2 reads physical 500. Each process can only address its own
contiguous block, enforced by the MMU on every access.
:::
::::

::::example{#ex-mmu-5 level="medium" title="Context switch reloads base and limit" depth="standard"}
P1 (base 0, limit 400) is running; the timer fires and the OS switches to P2 (base 400, limit 600).
What must the OS do for protection to hold after the switch, and what would go wrong if it forgot?

:::step{why="Base and limit are per-process registers; the dispatcher saves P1's pair into P1's PCB and loads P2's pair into the MMU registers as part of the context switch."}
After the switch, every access by P2 is checked against base 400, limit 600.
:::

:::step{why="If the registers still held P1's values (0, 400), P2 would run with P1's address space: it could read and overwrite P1's memory, and its own accesses above 400 would trap."}
:::

:::answer
The dispatcher must load P2's base/limit into the MMU on every context switch. Forgetting it destroys
isolation — this is why the register save/restore is part of the context switch, not optional.
:::
::::

## Swapping

:::intuition{#swap-intuition title="When memory fills up, someone must leave" depth="standard"}
Three processes fill the memory, and a fourth wants to run. One of the three is only waiting for the keyboard. Why should it keep its place?

Write it to the disk, and give the place to the newcomer. Later, bring it back. More processes can take part than fit in at once. The price is disk time, and there is a lot of it.
:::

:::definition{#swap-space term="Swapping, roll out / roll in, and swap space" depth="standard"}
**Swapping** means moving a whole process between main memory and a reserved area of the disk, the **swap space**.

- While it is out, it cannot run. It must first be brought back (**roll out / roll in**).
- The swap space is on the **disk**, not in RAM: there is much more room there, and it is cheap.
- For a process of size $S$ and a disk that moves $r$ bytes per second, one way takes $S / r$. Out and back in takes $2S/r$.
:::

:::viz{#swapping-viz spec="os-mem-swapping" mode="animate" depth="standard"}
:::

The OS keeps a map of the free places in the swap space, and a queue of the processes that are ready but out on the disk. When memory gets tight, the swapper

1. picks a victim, usually one that is blocked or has low priority, and rolls it out;
2. rolls in a process from the queue.

A whole process is a lot to move, and the CPU may have nothing to do meanwhile. That is why modern systems move single pages instead (Chapter 6).

:::note{#recap-swapping title="Recap" depth="quick"}
Swapping moves whole processes between memory and the swap space on disk. Swap time = size / rate,
counted twice if the process comes back. Run-time binding is what makes it possible: only the base
register changes when a process moves.
:::

:::note{#swap-why title="Why it matters in GATE" depth="quick"}
GATE 2001 and 2005 (below) test where the swap space lives and what it holds — on the **disk**, holding
process data. The common mistake in numeric questions is counting the swap time **once** instead of
twice (out and back in).
:::

:::trick{#swap-trick title="Swap time in one line" depth="quick"}
Swap time = process size ÷ disk transfer rate. If the process later comes back, multiply by 2.
Worked use: a 400 KB process on a disk that sustains 100 KB/ms takes 400/100 = 4 ms one way and
8 ms for a full out-and-back — see example ex-swap-1.
:::

### Worked examples: swapping

::::example{#ex-swap-1 level="easy" title="Swap time one way" depth="quick"}
A process of 400 KB is swapped out to a disk that transfers 100 KB per ms. How long does the swap take?

:::step{why="Swap time is size divided by the transfer rate."}
$400 / 100 = 4$ ms.
:::

:::answer
4 ms one way; 8 ms if it is later swapped back in as well.
:::
::::

::::example{#ex-swap-2 level="medium" title="Making room for a newcomer (the scene's numbers)" depth="standard"}
Memory is 1000 KB with A (300 KB) and B (500 KB) resident and one hole of 200 KB. C (250 KB) arrives.
The disk rate is 100 KB/ms. Which process is swapped out, and what is the total swap overhead to get C
in?

:::step{why="The largest hole (200 KB) is smaller than C (250 KB), so a victim must leave."}
A (300 KB) is rolled out; its block merges with the hole into one 500 KB hole.
:::

:::step{why="Swap-out time for A is 300/100 = 3 ms; swap-in for C is 250/100 = 2.5 ms."}
Total overhead = 5.5 ms, during which B keeps the CPU.
:::

:::answer
A is swapped out; total swap overhead 5.5 ms, then C occupies 0…250 and a 250 KB hole remains.
:::
::::

::::example{#ex-swap-3 level="gate" title="Whole-process swapping gets expensive fast" depth="standard"}
A process of 8 MB (8192 KB) is swapped out and later back in, on a disk that sustains 2 MB/s
(2048 KB/s). Compare the swap overhead with paging the same process in 4 KB pages on demand.

:::step{why="Whole-process swap: 2 × 8192 / 2048 = 8 s of disk time, and the process cannot run at all meanwhile."}
Total = 8 s.
:::

:::step{why="Demand paging loads only the pages the process actually touches; if it touches 100 of its 2048 pages, only 400 KB ever cross the disk."}
400 KB at 2048 KB/s ≈ 0.2 s, and the rest is fetched lazily, only if ever needed.
:::

:::answer
Whole-process swapping costs 8 s up front; paging costs about 0.2 s for the pages actually used. This
is why modern systems page, not swap.
:::
::::

::::example{#ex-swap-4 level="medium" title="How big must the swap space be?" depth="standard"}
A system has 1 GB of RAM and wants to be able to swap out up to 512 MB of processes at any time. What
is the minimum swap space, and where does it live?

:::step{why="The swap space must hold every swapped-out process at once: 512 MB, on the disk."}
It is a reserved disk region managed by the OS's swap-space map; RAM cannot hold it (swapped-out
processes are by definition not in RAM).
:::

:::answer
At least 512 MB of disk reserved as swap space. (GATE 2001/2005 test exactly this: the swap space is
on the disk and holds process data.)
:::
::::

## Contiguous allocation

:::intuition{#contig-intuition title="One locker per student, all in a row" depth="standard"}
Back to the bus. The rule is now: a group sits together, all in one piece, or it does not get on. For memory this means that the OS must find one gap that is big enough for the *whole* process. Two gaps of half the size are of no use.
:::

With contiguous allocation, each process occupies **one single block** of memory: no holes inside, no
pieces elsewhere. The OS keeps a table of which byte ranges are free and which are allocated —
classically two lists (allocated partitions and holes) or one list of all blocks in address order.

:::definition{#contiguous term="Contiguous allocation" depth="standard"}
In **contiguous allocation** every process is loaded into one consecutive run of memory addresses
$[base, base + size)$. The OS must find a **hole** (a free block) of at least the process's size; if the
hole is bigger, it is split: the process takes the front (or any part) and the remainder stays free.
:::

There are two ways to divide memory into partitions in the first place.

### Fixed partitions

:::definition{#fixed-partitions-def term="Fixed partitions (MFT)" depth="standard"}
The OS divides memory **once**, when it starts, into a fixed number of partitions. They may have different sizes.

- Each partition holds exactly one process. So the number of partitions is the greatest number of processes in memory (the **degree of multiprogramming**).
- A process gets a free partition that is big enough.
- The partition is never cut. What is left over inside is wasted.
:::

:::viz{#fixed-viz spec="os-mem-fixed-partitions" mode="animate" depth="standard"}
:::

:::definition{#internal-fragmentation term="Internal fragmentation" depth="standard"}
**Internal fragmentation** is memory that was handed out but is not used: the rest of a partition after a smaller process has moved in. It is "internal" because it lies *inside* a block that belongs to somebody. Nobody else can have it.

With partitions of sizes $p_i$ and jobs of sizes $s_i$ in them, it adds up to $\sum (p_i - s_i)$.
:::

:::note{#internal-why title="Why it matters in GATE" depth="quick"}
GATE 1998, 2007-IT and 2015 (below) all run jobs on fixed partitions with best fit and ask which
partition stays empty or when a job completes. The common mistake: treating a fixed partition as
splittable — it never is, so its leftover is internal fragmentation, not a hole.
:::

### Variable partitions

:::definition{#variable-partitions-def term="Variable partitions (MVT) and holes" depth="standard"}
In **variable partition** allocation, memory is not divided in advance. Allocations and deallocations
carve it up over time: a freed block becomes a **hole**, adjacent holes merge, and a new process is
placed into any hole big enough. The OS tracks the free blocks in a **free-space list** (kept sorted by
address, which makes merging easy).
:::

:::viz{#first-fit-viz spec="os-mem-first-fit" mode="animate" depth="standard"}
:::

:::viz{#best-fit-viz spec="os-mem-best-fit" mode="animate" depth="standard"}
:::

:::viz{#worst-fit-viz spec="os-mem-worst-fit" mode="animate" depth="standard"}
:::

:::viz{#next-fit-viz spec="os-mem-next-fit" mode="animate" depth="standard"}
:::

### The four fit strategies

:::intuition{#fit-intuition title="Choosing a gap on a crowded shelf" depth="standard"}
Somebody left the bus, and now there are several gaps. A pair gets on. Where should they sit?

- In the **first** gap that is big enough. Quick to decide.
- In the **smallest** gap that is big enough. It keeps the big gaps for big groups, but leaves tiny ones behind.
- In the **largest** gap. What is left over is still useful, but the big gaps are soon gone.
- In the next gap **after the last place** you used.

These are the four fit strategies.
:::

Given a request of size $r$ and a list of holes, the strategies differ only in **which** hole they pick:

:::definition{#first-fit term="First fit" depth="standard"}
Scan the holes in address order and take the **first** one with size ≥ $r$. Fast: it usually finds a
hole early. The leftover is the back of that hole.
:::

:::definition{#best-fit term="Best fit" depth="standard"}
Take the **smallest** hole that is still ≥ $r$. The leftover is as small as possible — but the scan must
look at **all** holes, and the tiny leftovers it creates are often unusable.
:::

:::definition{#worst-fit term="Worst fit" depth="standard"}
Take the **largest** hole. The leftover is as large as possible, so it can serve future requests; but it
consumes the big holes, and the scan is over all holes.
:::

:::definition{#next-fit term="Next fit" depth="standard"}
Like first fit, but the scan starts from a **rotating pointer** at the last allocation, wrapping around.
It spreads allocations over memory instead of always using the low holes.
:::

:::definition{#holes term="Holes and splitting" depth="standard"}
A **hole** is a free block in a variable-partition memory. All four strategies **split** the chosen hole:
the process takes $r$ bytes at its front and the remainder stays free as a new, smaller hole. A request
fails only when no hole is big enough.
:::

### Keeping track of free memory: the free-space list

:::intuition{#freelist-intuition title="The library's gap ledger" depth="standard"}
To choose a gap, you must know the gaps. The OS keeps a list of them, sorted by address: where each begins and how long it is. Why sorted? When a block is given back, one look at its two neighbours shows whether they are free too. Then they are joined into one bigger hole.

The other way is a bitmap: one bit for every small unit of memory.
:::

The OS must remember where the holes are. Two classic structures do this.

:::definition{#free-space-list term="Free-space list: linked list vs bitmap" depth="standard"}
- A **linked list** of free blocks, each node holding (start, size), kept **sorted by address** so that
  when a process is deallocated, merging with adjacent free neighbours is a local operation. A bitmap
  alternative marks every fixed-size unit of memory free/used.
- A **bitmap** uses one bit per allocation unit (say 1 bit per 4 KB): allocation scans for a run of
  enough consecutive 0 bits, deallocation just sets bits. Bitmaps make it easy to find large contiguous
  runs; linked lists are cheaper when memory is one big hole.
:::

Deallocation always **merges** the freed block with any free neighbour — otherwise holes would multiply
and fragmentation would be far worse than it already is.

:::viz{#bitmap-viz spec="os-mem-bitmap" mode="animate" depth="standard"}
:::

:::trick{#merge-trick title="Always merge on free" depth="quick"}
When a process terminates or is swapped out, its block is returned to the free list and immediately
merged with adjacent holes. Without merging, a long-running system would end up with thousands of tiny
unmergeable slivers; with merging, the number of holes stays small and the fit strategies have real
choices to make.
:::

### Which strategy should the OS use?

:::table{#strategy-compare title="The four fit strategies compared" depth="standard"}
| Property | First fit | Best fit | Worst fit | Next fit |
|:--|:--|:--|:--|:--|
| Hole chosen | first ≥ r | smallest ≥ r | largest ≥ r | first ≥ r after the pointer |
| Scan cost | usually short | full list | full list | short from pointer |
| Leftover left | medium | **smallest possible** | largest possible | medium |
| Tends to leave | big holes at the back | many tiny slivers | big holes consumed | allocations spread out |
| Classic verdict | fast, decent in practice | good locality, bad slivers | rarely better | spreads wear, avoids one hot region |
:::

Which one is best over a long time? Simulations, such as Knuth's well-known study, give a surprising answer:

- **First fit** and **next fit** do about equally well, and usually no worse than best fit. They are also faster.
- **Best fit** leaves the smallest rest *each time*. Exactly these slivers are too small for anybody later.
- **Worst fit** must look at every hole and uses up the big ones. It is rarely used.

A relative is the **buddy system**, which cuts holes only into halves, so joining them again is easy.

:::note{#fit-why title="Why it matters in GATE" depth="quick"}
GATE 1994, 1995, 2020 and 2026 (below) are all fit-strategy simulations on a given heap. The common
mistake is answering from the strategy's **name** instead of simulating: best fit gives the smallest
leftover but can fail a later request that first fit would place.
:::

:::trick{#queue-trick title="Simulate fixed-partition queues event by event" depth="quick"}
When jobs queue for fixed partitions, go from event to event:

1. At t = 0, place every job that fits, best fit among the free partitions.
2. Whenever a job finishes, its partition is free. Start the first waiting job that fits.

*Worked use:* in ex-fixed-3 this gives J4 completing at t = 3. GATE 1998 and 2007-IT below work in the same way, and their scenes walk through every event.
:::

:::trap{#trap-fit-choice title="Best fit is not always best" depth="standard"}
If a question asks which strategy leaves the smallest hole, the answer is best fit. If it asks which
places a given **sequence** of requests, simulate — best fit can fail where first fit succeeds (GATE
1994, 1995). Never answer from the name of the strategy alone.
:::

::::example{#ex-fit-9 level="medium" title="Deallocation merges neighbours" depth="standard"}
Memory strip (total 460 KB): A 100 used at 0–100, hole 80 at 100–180, B 120 used at 180–300, hole 60 at
300–360, C 100 used at 360–460. B terminates. What does the free list look like afterwards?

:::step{why="B's 120 bytes free and merge with the holes on both sides: 80 + 120 + 60 = 260."}
Free list: one hole of 260 KB at 100–360, and no other holes (C runs to the top of memory).
:::

:::answer
A single hole of 260 KB at address 100. Merging kept the hole count at 1 instead of 3.
:::
::::

::::example{#ex-fit-10 level="medium" title="Bitmap of a small memory" depth="standard"}
Memory of 16 units, units 0–7 used by A, 8–11 free, 12–15 used by B. Write the bitmap, free A, and
find the largest free run.

:::step{why="Bitmap (1 = used): 11111111 0000 1111 → '1111111100001111'."}
After freeing A: '0000000000001111'.
:::

:::step{why="The longest run of 0s is 8 bits (units 0–7); a request of 9 units cannot be placed even though 12 are free."}
:::

:::answer
Bitmap '0000000000001111' after the free; largest free run 8 units — external fragmentation visible
in the bitmap itself.
:::
::::


:::theorem{#leftover-rule name="Best fit leaves the smallest possible leftover" depth="standard"}
If any hole fits a request of size $r$, best fit succeeds, and the hole it leaves behind is never larger
than the leftover first fit (or any other strategy that picks a fitting hole) would leave.
:::

:::proof{#leftover-proof of="leftover-rule" depth="standard"}
Let $h_b$ be the smallest hole with $h_b \ge r$ and $h_f$ any other fitting hole chosen by first fit.
Then $h_b \le h_f$, so the leftovers satisfy $h_b - r \le h_f - r$. Best fit minimises the leftover by
definition; it does **not** minimise the number of failures later — that is the trap below.
:::

:::trap{#trap-best-fit title="Best fit minimises the leftover, not future failures" depth="standard"}
GATE 2020's statement is about **leftover size**: the hole best fit creates is never larger than the one
first fit creates. But best fit can still fail on a later request where first fit would have succeeded
(GATE 1994, below), because best fit chatters big holes into tiny slivers. "Best" refers to the
leftover, not to overall performance.
:::

### Worked examples: fixed partitions and internal fragmentation

::::example{#ex-fixed-1 level="easy" title="Internal fragmentation of three jobs" depth="quick"}
Fixed partitions of 100, 200, 300 and 400 KB. Jobs of 90, 150 and 250 KB arrive in that order and are
placed first fit. How much internal fragmentation is there in total?

:::step{why="First fit: 90 → the 100 KB partition (waste 10); 150 → the 200 KB one (waste 50); 250 → the 300 KB one (waste 50)."}
Internal fragmentation = 10 + 50 + 50.
:::

:::answer
110 KB of 1000 KB, about 11 %.
:::
::::

::::example{#ex-fixed-2 level="medium" title="A job bigger than every partition" depth="standard"}
Same partitions (100, 200, 300, 400 KB). A job of 450 KB arrives while everything else is as above. Can
it be loaded?

:::step{why="No partition is ≥ 450 KB, and partitions never split or merge with neighbours' free space."}
The largest partition is 400 KB < 450 KB.
:::

:::answer
No. The job is denied even though the 400 KB partition is completely free — with fixed partitions,
free space inside a partition is unusable by others, and the degree of multiprogramming is capped at 4.
:::
::::

::::example{#ex-fixed-3 level="gate" title="Best-fit queue with running times (our own numbers)" depth="standard"}
Fixed partitions of 10K, 20K and 50K. Requests arrive as a queue at time 0: J1 8K for 2 s, J2 15K for
3 s, J3 40K for 1 s, J4 12K for 2 s. A request is placed in the smallest free partition that fits (best
fit) as soon as one is free; otherwise it waits in queue order. When does J4 complete?

:::step{why="t = 0: J1 8K → 10K partition; J2 15K → 20K; J3 40K → 50K. J4 12K fits nowhere free and waits."}
Queue: [J4].
:::

:::step{why="t = 1: J3 finishes, freeing the 50K partition. J4 (12K) takes it (the only free partition ≥ 12K) and runs for 2 s."}
J4 runs 1–3.
:::

:::answer
J4 completes at t = 3. (This is the pattern of GATE 1998 and GATE 2007-IT below.)
:::
::::

### Worked examples: the fit strategies on variable partitions

::::example{#ex-fit-1 level="easy" title="One request, three strategies" depth="standard"}
Holes of 150 and 350 KB, in address order. A request of 300 KB arrives. Which hole does each strategy
pick, and what leftover remains?

:::step{why="First fit takes the first hole ≥ 300: the 350 one, leftover 50. Best and worst fit both see only one fitting hole (350), leftover 50."}
Next fit (pointer at 0) also takes the 350 hole here.
:::

:::answer
All four pick the 350 KB hole; leftover 50 KB. With a single fitting hole the strategies agree.
:::
::::

::::example{#ex-fit-2 level="medium" title="First fit on the 1994 heap" depth="standard"}
A heap has used blocks 50, 300, 600 and free holes 150 and 350 (in address order). Requests 300, 25,
125, 50 arrive in that order. Show that first fit places all four.

:::step{why="300 → first hole ≥ 300 is 350; leftover 50. 25 → first hole ≥ 25 is 150; leftover 125. 125 → first hole ≥ 125 is that 125; exact fit. 50 → the leftover 50; exact fit."}
Every request found a hole; nothing fails.
:::

:::answer
First fit places 300, 25, 125, 50 (at addresses 500, 50, 75 and 800 in the 1450 KB strip) — 4/4 placed.
:::
::::

::::example{#ex-fit-3 level="medium" title="Best fit on the same heap fails" depth="standard"}
Same heap and requests, but best fit. What happens to the request of 50?

:::step{why="300 → smallest fitting hole is 350, leftover 50. 25 → smallest fitting hole is that 50, leftover 25. 125 → smallest fitting hole is 150, leftover 25. 50 → remaining holes are 25 and 25: none fits."}
The request of 50 is denied.
:::

:::answer
Best fit places 300, 25, 125 but **fails on 50**. First fit places all four — the exact situation of
GATE 1994 below.
:::
::::

::::example{#ex-fit-4 level="gate" title="First fit vs best fit on a job sequence (our own numbers)" depth="standard"}
Memory 900 KB. Jobs J1 200, J2 300, J3 250 arrive; J1 finishes; then J4 120, J5 150, J6 80 arrive in
that order. Compare first fit and best fit: which requests fail under each?

:::step{why="After J1–J3: used 0–750, hole 750–900 (150). J1 freed: hole 0–200. Holes: 200 (at 0), 150 (at 750)."}
First fit: J4 120 → hole at 0, leftover 80. J5 150 → first hole ≥ 150 is the one at 750 (exact). J6 80 → the leftover 80 at 120 (exact). All fit.
:::

:::step{why="Best fit: J4 120 → smallest fitting hole is 150 (at 750), leftover 30. J5 150 → smallest fitting hole is 200 (at 0), leftover 50. J6 80 → holes are 30 and 50: none fits."}
Best fit denies J6.
:::

:::answer
First fit: 6/6 placed. Best fit: J6 (80 KB) fails. Same pattern as GATE 1995 below: first fit can beat
best fit on a sequence, because best fit shatters holes into slivers.
:::
::::

::::example{#ex-fit-5 level="medium" title="Best fit across fixed partitions: what stays empty" depth="standard"}
Partitions of 100, 250, 400, 350 and 200 KB. Processes of 150, 220, 310 and 240 KB arrive in that
order and take the smallest partition that fits. Which partition is never allotted, and what is the
total internal fragmentation?

:::step{why="150 → 200; 220 → 250; 310 → 350; 240 → 400. The 100 KB partition never fits any process."}
Unallotted: 100 KB.
:::

:::step{why="Internal fragmentation = (200−150) + (250−220) + (350−310) + (400−240)."}
= 50 + 30 + 40 + 160 = 280 KB.
:::

:::answer
The 100 KB partition stays empty; internal fragmentation 280 KB.
:::
::::

::::example{#ex-fit-6 level="medium" title="Worst fit keeps the big holes big" depth="standard"}
Holes of 400 and 350 KB (in address order). A request of 300 KB arrives. What leftover does each of first,
best and worst fit leave?

:::step{why="First fit picks 400 → leftover 100. Best fit picks 350 → leftover 50. Worst fit picks the largest, 400 → leftover 100."}
:::

:::answer
First fit 100, best fit 50, worst fit 100. Worst fit's point is the leftover stays large (100) so
future requests can use it; best fit's leftover (50) is smallest.
:::
::::

::::example{#ex-fit-7 level="medium" title="Next fit rotates the pointer" depth="standard"}
Memory strip: used 100, hole 200, used 300, hole 150, used 50 (total 800 KB). The next-fit pointer
starts at 0. Requests of 180 and then 100 arrive. Where does each go, and what is the leftover of the
second hole afterwards?

:::step{why="First request 180: scan from 0, first hole ≥ 180 is the 200 one at 100 → allocate 100–280, leftover 20; pointer moves to 280."}
Second request 100: scan from 280 → next hole ≥ 100 is the 150 one at 600 → allocate 600–700, leftover 50.
:::

:::answer
180 goes at address 100 (leftover 20), 100 goes at address 600 (leftover 50). Next fit used the second
hole because the pointer had moved past the first.
:::
::::

::::example{#ex-fit-8 level="gate" title="Why best fit's leftover is never larger (GATE 2020's statement)" depth="standard"}
Holes of 400 and 300 KB (in address order), request 250 KB. Compute the leftovers of first fit and best
fit, then explain why best fit's leftover can never exceed first fit's.

:::step{why="First fit takes 400 → leftover 150. Best fit takes the smallest fitting hole, 300 → leftover 50."}
150 vs 50.
:::

:::step{why="Best fit chooses the minimum over all fitting holes; first fit chooses one particular fitting hole, whose size is ≥ that minimum."}
leftover_best = h_min − r ≤ h_first − r = leftover_first.
:::

:::answer
First fit leaves 150, best fit leaves 50. Since the best-fit hole is the smallest of all fitting holes,
its leftover is ≤ any other strategy's leftover. (This is statement C of GATE 2020.)
:::
::::

## Fragmentation

:::intuition{#frag-intuition title="Free space that cannot be used" depth="standard"}
You have now seen both ways in which free memory is lost. Give them their names:

- **Internal:** a couple sits on a bench for four. The other two seats are free, but the bench is taken.
- **External:** there are four free seats in the bus, but in four different corners.

To tell them apart, ask one question: does the unused memory lie *inside* somebody's block, or *between* the blocks?
:::

### Internal fragmentation

Internal fragmentation (defined above with fixed partitions) is the waste **inside** an allocated
partition. It cannot be recovered by compaction; the only cure is smaller partitions (more of them,
hence more bookkeeping) or variable partitions.

### External fragmentation

:::definition{#external-fragmentation-def term="External fragmentation" depth="standard"}
**External fragmentation** exists when the **total** free memory is enough for a request, but no single
**hole** is big enough, because free space is scattered in small blocks between allocated ones. If
total free is $F$ and the largest hole is $L < r$, a request of size $r \le F$ is denied.
:::

:::viz{#ext-frag-viz spec="os-mem-external-frag" mode="animate" depth="standard"}
:::

:::theorem{#fifty-percent-rule name="The 50-percent rule" depth="standard"}
In the worst case, external fragmentation can waste **half** of memory: if $n$ allocated blocks of size
$s$ alternate with $n$ holes of size $s$, then $ns$ of the $2ns$ bytes are holes — 50 %.
:::

:::proof{#fifty-proof of="fifty-percent-rule" depth="standard"}
With $n$ used blocks and $n$ holes of equal size $s$, used bytes $= ns$ and free bytes $= ns$; the
fraction of holes is $ns / (2ns) = 1/2$. Measured first-fit behaviour wastes less (roughly a third on
average in classic simulations), but the worst case is exactly one half.
:::

:::note{#ext-why title="Why it matters in GATE" depth="quick"}
GATE 1996 and 2026 (below) are external-fragmentation counts. The common mistakes: forgetting that the
worst-case split is into **equal** holes (largest hole = ceil(F/k)), and forgetting the **+1** — a
request of exactly ceil(F/k) still fits; the denial starts one KB above it.
:::

:::trick{#denied-trick title="Smallest request that can be denied" depth="quick"}
If free memory is $F$ and the used blocks can split it into at most $k$ holes, the largest hole is at
least $\lceil F/k \rceil$, so the smallest request that could be denied is $\lceil F/k \rceil + 1$.
Worked use (GATE 1996): $F = 540$ KB, $k = 3$ holes, so the answer is $\lceil 540/3 \rceil + 1 = 181$ KB —
see the walkthrough scene os-mem-pyq-1996.
:::

### Compaction

:::intuition{#compact-intuition title="Sliding the books to one end of the shelf" depth="standard"}
What would you do in the bus? Ask everybody to move up. The small gaps come together at the end, and the four friends can sit side by side.

In memory this is called **compaction**. It works only if a process may be moved while it is alive. With a base register it may: copy the block, change one number, done. But everybody has to get up, and that takes time.
:::

:::definition{#compaction-def term="Compaction" depth="standard"}
**Compaction** removes external fragmentation: all used blocks are moved to one end of memory, and all the free space becomes one hole at the other end.

- It needs **run-time binding**. The base register of each moved process gets its new value, and the process notices nothing.
- It costs the copying time, which grows with the amount of memory in use, and nobody runs while the OS copies.
:::

:::viz{#compaction-viz spec="os-mem-compaction" mode="animate" depth="standard"}
:::

**Try it: which hole?** Tap a rule and watch it fill memory. Then tap "You" and choose the holes yourself.

:::machine{#fig-fit spec="os-05-fit" depth="quick"}
:::

- **The first row:** best fit gets 6 of the 7 in, the other rules all 7. It left rests of 60 KB and 100 KB, and G needs 140 KB.
- **The second row:** now first fit fails and best fit wins. No rule is best for every row, so an exam question has to be worked through.
- **The third row:** every rule fails at E. It needs 340 KB, and 360 KB are free, but in two holes. Choose "push all together", and E gets in.
- **Your own row:** type the numbers of a question, up to 1000 KB in all.

Compaction is worth doing only when fragmentation is severe; otherwise the copying costs more than the
recovered space. The alternative — never compact — is to allow non-contiguous allocation, which is
what paging (the next lessons) does.

:::note{#compact-why title="Why it matters in GATE" depth="quick"}
Compaction questions test two facts: it needs **run-time binding** (only base registers change), and it
removes **external** fragmentation only — internal fragmentation inside fixed partitions is untouched.
The common mistake is claiming compaction also fixes internal fragmentation.
:::

:::trick{#leftover-trick title="Best fit's leftover is never larger" depth="quick"}
For the same request $r$, best fit's leftover is $\le$ any other strategy's leftover, because best fit
picks the smallest fitting hole $h_{min}$ and every other strategy picks some fitting hole $h \ge h_{min}$:
$h_{min} - r \le h - r$. Worked use (GATE 2020): holes 400 and 300 KB, request 250 KB — first fit leaves
150, best fit leaves 50 (scene os-mem-contig-pyq-2020).
:::

:::note{#recap-frag title="Recap" depth="quick"}
Internal fragmentation is waste inside a fixed partition; external fragmentation is free space
scattered in holes too small to use (worst case 50 % — the 50-percent rule). Compaction merges the
holes into one by moving used blocks down and updating base registers; it needs run-time binding.
:::

### Worked examples: fragmentation and compaction

::::example{#ex-ext-1 level="easy" title="Denied despite 550 KB free" depth="quick"}
Holes of 100, 250 and 200 KB. A request of 300 KB arrives. Total free is 550 KB. What happens?

:::step{why="The request needs one hole ≥ 300; the largest hole is 250."}
No hole fits, so the request is denied.
:::

:::answer
Denied — external fragmentation: 550 KB free in total, largest hole 250 KB.
:::
::::

::::example{#ex-ext-2 level="medium" title="Smallest request that could be denied (1996 pattern, our numbers)" depth="standard"}
A 1000 KB memory uses variable partitions, no compaction. Two partitions of 300 KB and 200 KB are in
use, the rest is free. What is the smallest request that **could** be denied?

:::step{why="Free memory = 1000 − 300 − 200 = 500 KB, split by the two used partitions into at most 3 holes."}
Worst case for a request is when the 500 KB is spread as evenly as possible over 3 holes: each 500/3, so the largest hole is at least ⌈500/3⌉ = 167 KB.
:::

:::step{why="A request of 168 KB can then exceed every hole; a request of 167 KB or less always fits somewhere."}
Smallest possibly-denied request = 167 + 1.
:::

:::answer
168 KB. (GATE 1996's version with partitions 200 and 260 gives 181 KB by the same reasoning.)
:::
::::

::::example{#ex-ext-3 level="easy" title="The 50-percent rule in one picture" depth="quick"}
Memory of 800 KB holds 8 used blocks of 50 KB alternating with 8 holes of 50 KB. What fraction of
memory is holes?

:::step{why="Used = 8 × 50 = 400 KB; holes = 8 × 50 = 400 KB."}
Fraction of holes = 400 / 800.
:::

:::answer
1/2 = 50 % — the worst case of the 50-percent rule.
:::
::::

::::example{#ex-ext-4 level="medium" title="Compaction merges the holes" depth="standard"}
Memory: A 200, hole 100, B 150, hole 250, C 100, hole 200 (total 1000 KB). Compact it. Where do A, B,
C end up, and what hole remains?

:::step{why="Used blocks move to low addresses in order: A at 0–200, B at 200–350, C at 350–450."}
New bases: A 0 (unchanged), B 200, C 350.
:::

:::step{why="All free space (100 + 250 + 200 = 550) merges into one hole at 450–1000."}
Largest hole after compaction = 550 KB.
:::

:::answer
A base 0, B base 200, C base 350; one hole of 550 KB at 450. The 300 KB request from the scene now fits.
:::
::::

::::example{#ex-ext-5 level="gate" title="Holes left after best fit (2026 pattern, our numbers)" depth="standard"}
Eight holes of sizes 30, 10, 40, 25 and 6 KB (no two adjacent). Processes P1 (20 KB) and P2 (12 KB)
arrive in that order and use best fit. After both are placed, how many holes are smaller than 10 KB?

:::step{why="P1 20 → smallest hole ≥ 20 is 25, leftover 5. P2 12 → smallest hole ≥ 12 is 30, leftover 18."}
Holes now: 5, 10, 40, 18, 6.
:::

:::step{why="Holes < 10 KB: 5 and 6."}
Count = 2.
:::

:::answer
2 holes (the 5 KB and 6 KB ones). Note a hole of exactly 10 KB does not count: the question says
"less than 8 KB" in GATE 2026, strictly smaller.
:::
::::

## GATE questions on this lesson

:::table{#radar title="GATE radar: contiguous allocation and fragmentation" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 12 (1994, 1995 ×2, 1996, 1998, 2001, 2005, 2015, 2020, 2007-IT, 2024, 2026) |
| Marks | 8 one/two-mark MCQ/MSQ, 2 two-mark NAT, 2 descriptive |
| Pattern 1 | First fit vs best fit on a given heap: which requests fit (1994, 1995, 2020) |
| Pattern 2 | Fixed partitions + best fit queue: when does a job complete (1998, 2007-IT, 2015) |
| Pattern 3 | Fragmentation: smallest request denied without compaction (1996), holes left after best fit (2026) |
| Pattern 4 | Conceptual: swap space location and purpose (2001, 2005), MMU responsibilities (2024) |
| What examiners test | Hole splitting and leftovers; best fit = smallest fitting hole; internal vs external fragmentation; compaction; the 50-percent rule; base + logical = physical, trap when logical ≥ limit; swap time = size / rate |
:::

Each question below is preceded by one line on what it tests and what to revise, plus an animated
walkthrough of the exact computation.

This one tests first fit vs best fit on a fixed heap — revise the fit strategies and watch
scene os-mem-pyq-1994.

:::viz{#pyq-1994-viz spec="os-mem-pyq-1994" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1994-a-24" tests="first-fit,best-fit,leftover-rule" depth="standard"}
:::

These two test a job sequence on variable partitions: first fit places all later jobs, best fit fails one — revise the fit strategies and scene os-mem-pyq-1995.

:::viz{#pyq-1995-viz spec="os-mem-pyq-1995" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1995-a-53-a" tests="first-fit,best-fit,variable-partitions" depth="standard"}
:::

:::pyq{id="cse-1995-a-53-b" tests="first-fit,best-fit" depth="standard"}
:::

This one tests the smallest request that can be denied without compaction — revise external fragmentation, the trick above and scene os-mem-pyq-1996.

:::viz{#pyq-1996-viz spec="os-mem-pyq-1996" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-a-43" tests="external-fragmentation,variable-partitions,compaction" depth="standard"}
:::

This one tests the fixed-partition best-fit queue and when the last job completes — revise fixed partitions, the queue trick and scene os-mem-pyq-1998.

:::viz{#pyq-1998-viz spec="os-mem-pyq-1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-a-59-b" tests="fixed-partitions,best-fit,internal-fragmentation" depth="standard"}
:::

These two are conceptual: where the swap space lives and what it holds — revise the swapping section and its recap note.

:::pyq{id="cse-2001-a-20" tests="swapping,swap-space" depth="standard"}
:::

:::pyq{id="cse-2005-cs-21" tests="swap-space,swapping" depth="standard"}
:::

This one tests best fit over six fixed partitions and which partitions stay empty — revise fixed partitions and scene os-mem-contig-pyq-2015.

:::viz{#pyq-2015-viz spec="os-mem-contig-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-30" tests="best-fit,fixed-partitions" depth="standard"}
:::

This one tests that best fit's leftover is never larger than first fit's — revise the leftover theorem and scene os-mem-contig-pyq-2020.

:::viz{#pyq-2020-viz spec="os-mem-contig-pyq-2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-11" tests="leftover-rule,best-fit,first-fit" depth="standard"}
:::

This one is the same queue pattern as 1998 with different numbers — revise scene os-mem-pyq-2007.

:::viz{#pyq-2007-viz spec="os-mem-pyq-2007" mode="animate" depth="standard"}
:::

:::pyq{id="it-2007-cs-11" tests="best-fit,fixed-partitions,internal-fragmentation" depth="standard"}
:::

This one tests which jobs the MMU traps on and which it translates — revise the MMU section and its two-jobs theorem.

:::pyq{id="cse-2024-2-cs-14" tests="base-limit-mmu,mmu-tasks" depth="standard"}
:::

This one tests how many small holes best fit leaves behind — revise holes and splitting and scene os-mem-pyq-2026.

:::viz{#pyq-2026-viz spec="os-mem-pyq-2026" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-2-cs-45" tests="best-fit,holes,external-fragmentation" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-05-01-q01" depth="standard"}
:::

:::practice{id="nx-os-05-01-q02" depth="standard"}
:::

:::practice{id="nx-os-05-01-q03" depth="standard"}
:::

:::practice{id="nx-os-05-01-q04" depth="standard"}
:::

:::practice{id="nx-os-05-01-q05" depth="standard"}
:::

:::practice{id="nx-os-05-01-q06" depth="standard"}
:::

:::practice{id="nx-os-05-01-q07" depth="standard"}
:::

:::practice{id="nx-os-05-01-q08" depth="standard"}
:::

:::practice{id="nx-os-05-01-q09" depth="standard"}
:::

:::practice{id="nx-os-05-01-q10" depth="standard"}
:::

:::practice{id="nx-os-05-01-q11" depth="standard"}
:::

:::practice{id="nx-os-05-01-q12" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A program uses **logical addresses**; the **MMU** maps them to **physical addresses**. Binding can
  happen at **compile time** (fixed forever), **load time** (relocated once) or **run time** (base
  register added on every access — enables swapping and compaction).
- With contiguous allocation the MMU has a **base register** (start) and a **limit register** (size).
  Every access checks `logical < limit` (else **trap**) and computes `physical = base + logical`.
  This gives hardware memory protection.
- **Swapping** moves whole processes between memory and the **swap space on disk**; swap time =
  size / rate, twice if the process returns.
- **Fixed partitions** divide memory once; waste inside a partition is **internal fragmentation**.
  **Variable partitions** carve memory into holes; the fit strategies pick the hole: **first fit**
  (first big enough), **best fit** (smallest big enough — smallest leftover), **worst fit** (largest),
  **next fit** (first big enough after a rotating pointer). A request fails only if no hole fits.
- **External fragmentation**: total free is enough but no single hole is. Worst case 50 % of memory is
  holes — the **50-percent rule**. **Compaction** merges holes by moving used blocks (needs run-time
  binding) at the cost of copying time.
- Best fit minimises the **leftover**, not future failures — it can deny a request that first fit would
  place.
:::

## Common mistakes

- Treating the limit register as an **end address** instead of a **size**: logical = limit already traps.
- Forgetting that fixed partitions **never split**, so their leftover is internal fragmentation, while
  variable-partition leftovers are external (holes).
- Thinking best fit is always better: it minimises the leftover of the current request, but shatters
  holes and can fail later requests that first fit would place (GATE 1994, 1995).
- Counting swap time once instead of twice (out and back in).
- Forgetting that compaction requires run-time binding and costs copying time proportional to used
  memory.
