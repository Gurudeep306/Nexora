---
id: segmentation
subject: os
chapter: memory-management
title: "Segmentation, linking and loading"
order: 2
prerequisites: []
pyq_topics: [os/memory-mgmt, os/virtual-memory]
est_minutes: 80
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every translation, bound, page-table size, relocation constant, overlay partition, overhead and effective access time is computed by content/gate-notes/_checks/os/memlib_02.py and re-checked in content/gate-notes/_checks/os/ch5_l02_segmentation.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 8 (base/limit hardware, logical vs physical addresses, dynamic loading and linking, overlays, segmentation, segmentation with paging, shared memory)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Sections 3.2 (multiprogramming with fixed and variable partitions), 3.3 (virtual memory overview), 3.7 (segmentation, MULTICS; paging of the segment table) and 3.2.2 (swapping)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 8 (memory management: partitioning, paging, segmentation) and Chapter 3 (the linker/loader view of program loading)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapters 15 (base/bounds), 16 (segmentation and the segment table), 18 (address space, malloc) and 20 (dynamic linking and loading, shared libraries)."
  - "PYQs: src/gate/questions.json (cse-1994-a-21, cse-1995-a-7, cse-1998-a-28, cse-1998-a-51, cse-1999-b-67-a/b/c, cse-2002-a-45, cse-2003-cs-76, it-2006-cs-56), verified solutions in src/gate/solutions; keys re-derived in ch5_l02_segmentation.py."
updated: "2026-12-03"
---

A group of seven gets on the bus, and there are not seven free seats side by side. But look at the group: it is made of three families, and only the families really need to sit together. There is a gap for three, a gap for two and another gap for two. Suddenly everybody has a seat.

A program is like this group. It consists of parts: the code, the global data, the stack, the heap, the libraries. Each part must stay together. The whole does not have to.

:::why{#why-segmentation}
- **The problem:** a whole process needs one big gap, and big gaps are rare.
- **The obvious way:** wait for one, or push all blocks together. Both cost time.
- **What we overlooked:** a program is not one thing. Its parts are of different kinds. Code should never be written to, a stack grows, a library could be shared.
- **The idea:** give every part its own block, its own start, its own length and its own rights. An address then says *which part* and *how far into it*.
:::

:::viz{#story-families-viz spec="os-story-families" mode="animate"}
:::

:::terms{#terms-segmentation}
- **Segment:** one part of a program that belongs together, such as the code or the stack.
- **Base:** the physical address where a segment begins.
- **Limit:** the length of the segment.
- **Offset:** how far into the segment, counted from 0.
- **Segment table:** the list with base and limit for each segment of a process.
- **Module:** the machine code made from one source file.
- **To relocate:** to correct addresses when the place changes.
:::

:::world{#world-segmentation}
- **"Segmentation fault":** the message you get when a C program uses a wrong pointer. The name comes from this lesson, although today it is usually paging that finds the mistake.
- **Program files:** a Linux program file is still divided into parts such as `.text` for code and `.data` for variables.
- **Shared libraries:** the `.so` files on Linux and the `.dll` files on Windows are linked when the program starts or runs.
- **Old PCs:** Intel's 8086 formed each address from a segment and an offset.
:::

**The path.** First the parts, the table and the check. Then sharing and protection, and segments that are themselves cut into pages. In the second half we follow a program from source file to running process: **linking**, **loading**, **relocation**, and **overlays**.

## Where this fits

- **You can already:** place a whole process in one block, with one base and one limit ([contiguous allocation](lesson:contiguous-allocation)).
- **What is still missing:** the process must fit into one gap, and all of its memory has the same rights.
- **What you get here:** a base, a limit and rights for *each part*. And the answer to another question: how does a file on the disk become a process at all?
- **What comes next:** a big segment still needs a big gap. Paging removes that problem for good.

## The user's view of memory: segments

:::intuition{#seg-intuition title="A program is a collection of named parts, each addressed from zero" depth="standard"}
Open any C program and look at its parts:

- `main` and the other functions: **code**;
- the global variables: **data**;
- the local variables, which come and go with each call: **stack**;
- memory from `malloc`: **heap**;
- `printf` and its friends: a **library**.

You already think of them separately: "the third global", "the top of the stack". So let the machine do it too. Each part gets a number, and inside each part we count from zero.
:::

:::definition{#logical-address term="Logical (virtual) address and address space" depth="standard"}
The **address space** of a process is the set of addresses it can use. With segmentation, each **logical address** is a pair $\langle s, d \rangle$: a **segment number** $s$ and an **offset** $d$ inside this segment.

- All segments with their limits form the **logical address space**.
- The real memory is the **physical address space**.
- The MMU translates one into the other.
:::

:::definition{#segment term="Segment" depth="standard"}
A **segment** is a logically distinct part of a process's address space — code, data, stack, heap, a library — with its own name (number) and its own length. A segment is a *contiguous* block of physical memory, but different segments of the same process need not be contiguous with each other.
:::

What have we gained compared with one block for everything?

- **The parts can grow on their own.** The stack and the heap do not get in each other's way so easily.
- **Rights and sharing come naturally.** Code: read and execute only. Stack: read and write. A library: one copy for many processes.

Both come from a small table, which is next.

:::note{#recap-segments title="Recap" depth="quick"}
Segmentation matches the programmer's view: a logical address is $\langle s, d\rangle$, and each segment is a named, contiguous, independently sized block of physical memory.
:::

## The segment table: base and limit

:::intuition{#seg-table-intuition title="Two numbers per segment are enough to place and police it" depth="standard"}
What must the machine know about each part? Only two numbers, the same two as before: where it **begins** and how **long** it is. One process had one pair. Now it has one pair *per part*, and the pairs are written under each other in a table. The segment number tells which line to read.
:::

:::definition{#segment-table term="Segment table, base and limit" depth="standard"}
The **segment table** has one entry per segment of the process. Each entry holds

- the **base**, the physical address where the segment begins;
- the **limit**, its length in bytes. Legal offsets are $0 \le d < \text{limit}$;
- **protection bits** and a valid bit (next section).

A small table can sit in fast registers. A large one is in memory, and a **segment-table base register (STBR)** points to it. Translation of $\langle s, d\rangle$:

1. if $s$ is outside the table or the entry is invalid → trap;
2. if $d \ge \text{limit}[s]$ → trap (segmentation fault);
3. else physical address $= \text{base}[s] + d$.
:::

:::viz{#seg-translate-viz spec="os-mem-seg-translate" mode="animate" depth="standard"}
:::

The lesson's running example is one process with five segments:

:::table{#running-st title="Running example: one process's segment table" depth="standard"}
| s | name | base | limit | prot |
|:--|:--|--:|--:|:--|
| 0 | code | 2048 | 512 | r-x |
| 1 | data | 8192 | 256 | rw- |
| 2 | stack | 15360 | 1024 | rw- |
| 3 | heap | 4096 | 2048 | rw- |
| 4 | lib | 12288 | 768 | r-x |
:::

**Try it: one access.** Tap a part of the program. Then choose the offset, and what the program does there.

:::machine{#fig-segments spec="os-05-segments" depth="quick"}
:::

- **Read ⟨1, 100⟩:** 100 is below 256, reading is allowed, and the byte lies at 8292.
- **Raise the offset to 300:** the data has only 256 bytes. The access stops at the first check, and no sum is made.
- **Write into the code:** the offset is fine, but the rights say r-x. The access stops at the second check.

Note the bases are scattered (2048, 8192, 15360, 4096, 12288): segments need not be adjacent, and segment 3 (heap) even sits *below* segment 0. That is the freedom segmentation buys.

:::theorem{#seg-translation name="Segmentation translation is correct and bounded" depth="standard"}
For a valid entry with base $b$ and limit $L$, the map $d \mapsto b + d$ for $0 \le d < L$ sends the segment's logical offsets bijectively onto the physical interval $[b, b+L)$, and the limit check guarantees no access ever leaves that interval.
:::

:::proof{#seg-translation-proof of="seg-translation" depth="standard"}
The map is $f(d) = b + d$. It is injective (if $b + d_1 = b + d_2$ then $d_1 = d_2$) and its image for $0 \le d < L$ is exactly $\{b, b+1, \dots, b+L-1\} = [b, b+L)$. The hardware applies the check $d < L$ before computing $b + d$, so an offset that fails the check never produces a physical address; the process cannot touch memory outside its own segment through this segment.
:::

:::trick{#seg-read-order title="Always check the limit before adding the base" depth="standard"}
In every GATE translation question the order is: segment number valid? offset < limit? only then base + offset. Students who add first and check later accept illegal offsets. The check is a comparison against the limit, not against the base, and not against "base + limit" as the bound on $d$ — the bound on $d$ is the limit alone.
:::

**Why it matters in GATE:** nearly every translation question is exactly this order — valid segment, then $d < \text{limit}$, then base + offset (see our practice q01–q04). **Common mistake:** comparing $d$ against base + limit, or treating the limit as the last legal offset instead of the length.

### Worked examples: translation

::::example{#ex-seg-1 level="easy" title="Two translations from the running table" depth="quick"}
Using the running segment table, translate $\langle 0, 100\rangle$ and $\langle 1, 255\rangle$.

:::step{why="Segment 0 (code) has base 2048 and limit 512; 100 < 512, so the offset is legal."}
Physical $= 2048 + 100 = 2148$.
:::

:::step{why="Segment 1 (data) has base 8192 and limit 256; 255 < 256, legal (255 is the last byte of the segment)."}
Physical $= 8192 + 255 = 8447$.
:::

:::answer
2148 and 8447. Offset 255 is the largest legal offset of segment 1; 256 would trap.
:::
::::

::::example{#ex-seg-2 level="easy" title="The last byte of the stack" depth="standard"}
Translate $\langle 2, 1023\rangle$ and $\langle 2, 1000\rangle$; then say what happens for $\langle 2, 1024\rangle$.

:::step{why="Segment 2 (stack) has base 15360, limit 1024, so legal offsets are 0..1023."}
$\langle 2, 1023\rangle \to 15360 + 1023 = 16383$; $\langle 2, 1000\rangle \to 16360$.
:::

:::step{why="1024 is not < 1024, so the limit check fails before any addition."}
$\langle 2, 1024\rangle$ traps with a segmentation fault; no physical address is produced.
:::

:::answer
16383, 16360, and a trap for $\langle 2, 1024\rangle$. The limit is the *length*, so the last valid offset is limit − 1.
:::
::::

::::example{#ex-seg-3 level="medium" title="Heap and library land in different places" depth="standard"}
Translate $\langle 3, 2047\rangle$ and $\langle 4, 767\rangle$. Where does the heap's last byte sit relative to the code segment's start?

:::step{why="Segment 3 (heap): base 4096, limit 2048, offsets 0..2047."}
$\langle 3, 2047\rangle \to 4096 + 2047 = 6143$.
:::

:::step{why="Segment 4 (lib): base 12288, limit 768, offsets 0..767."}
$\langle 4, 767\rangle \to 12288 + 767 = 13055$.
:::

:::answer
6143 and 13055. The heap's last byte (6143) lies below the code segment's base (2048)? No: 6143 > 2048, and the heap's *range* [4096, 6144) overlaps the code range [2048, 2560) not at all — they are disjoint physical intervals even though segment numbers are ordered differently. Physical placement is by base, not by segment number.
:::
::::

::::example{#ex-seg-4 level="medium" title="A flat logical address split into segment and offset" depth="standard"}
A machine has 3-bit segment numbers, so a 16-bit logical address is split as the low 13 bits = offset, high 3 bits = segment. Split the address 0x5064 (20580 decimal) and translate it with the running table (offsets must be < 8192 to fit 13 bits).

:::step{why="High 3 bits give the segment: 20580 = 5*4096 + 116, so s = 5 and d = 116."}
Wait — segment 5 does not exist in the running table (segments 0..4), so this traps. Use 0x4064 instead: 0x4064 = 16484 = 4*4096 + 100, so s = 4, d = 100.
:::

:::step{why="Segment 4 (lib): base 12288, limit 768; 100 < 768."}
Physical $= 12288 + 100 = 12388$.
:::

:::answer
0x4064 splits to $\langle 4, 100\rangle$ → 12388. The split rule is a convention of the machine: here the high bits are the segment and the low bits the offset; other machines do it differently, and GATE questions always state the split.
:::
::::

::::example{#ex-seg-5 level="gate" title="Designing a segment table from a memory map" depth="standard"}
Physical memory holds, at these addresses: code at 32000 (length 900), stack at 1000 (length 500), data at 48000 (length 300). Build the segment table (s: 0 code, 1 data, 2 stack) and translate $\langle 2, 499\rangle$ and $\langle 1, 299\rangle$.

:::step{why="Fill base and limit from the map."}
s0: base 32000, limit 900. s1: base 48000, limit 300. s2: base 1000, limit 500.
:::

:::step{why="Translate with the limit check."}
$\langle 2, 499\rangle$: 499 < 500 → 1000 + 499 = 1499. $\langle 1, 299\rangle$: 299 < 300 → 48000 + 299 = 48299.
:::

:::answer
s0 (32000, 900), s1 (48000, 300), s2 (1000, 500); translations 1499 and 48299. Note the stack sits at the *bottom* of memory while code sits high — segmentation does not care about order.
:::
::::

## Protection and sharing

:::intuition{#protect-intuition title="A hotel key card that opens only your floor, and only your door" depth="standard"}
Now each part has its own line in the table, so each part can have its own rights. Think of a hotel key card: it opens your room and the gym, but not the kitchen. In the same way a line says "read, but do not write".

And sharing? Two guests can have a key to the same room. Two processes can each have a line that points to the **same** segment.
:::

**Why it matters in GATE:** protection questions ask which access traps (write to code, execute data) and sharing questions ask who sees a write — both are just "which bits does this entry allow". **Common mistake:** thinking a shared segment is writable by everyone; each process is policed by its own entry's bits.

:::definition{#seg-protect term="Protection bits and the valid bit" depth="standard"}
- **Protection bits** say what is allowed: read, write, execute. An access of another kind traps to the OS.
- A **valid bit** says whether this segment exists in the process at all. If not, the access traps.

Together with the limit this means: a process cannot read, write or jump anywhere its own table does not allow.
:::

:::viz{#seg-protect-viz spec="os-mem-seg-protect" mode="animate" depth="standard"}
:::

The classic use of protection bits is making **code read-execute only**: a bug that writes over its own instructions traps instead of corrupting the program. Data and stack are read-write, not executable, so data cannot be run as code by accident or on purpose.

:::definition{#seg-sharing term="Sharing segments" depth="standard"}
**Sharing** means that the segment tables of two processes each have an entry with the *same* base and limit. Both reach the same bytes. This is how a library can be shared.

- Private segments simply have different bases.
- The rights are kept per process: one may write to the shared segment while the other may only read it.
:::

:::viz{#seg-sharing-viz spec="os-mem-seg-sharing" mode="animate" depth="standard"}
:::

::::example{#ex-seg-6 level="medium" title="Who can write the shared library?" depth="standard"}
Processes P and Q share segment 4 (lib, base 12288, limit 768). P's entry has prot r-x; Q's entry for the same segment also has r-x. P tries to write $\langle 4, 10\rangle$. What happens? What if Q's entry had prot rw- instead?

:::step{why="The offset 10 < 768 is legal; the write bit is what fails. P's prot r-x has no w."}
P's write traps — even though the segment is shared, each process is policed by its own entry's bits.
:::

:::step{why="If Q's entry said rw-, Q could write 12288+10 = 12298, and P (reading the same physical bytes) would see the change."}
Q's write succeeds; sharing means both see the same memory, so a writer is visible to every sharer.
:::

:::answer
P traps. With Q rw-, Q writes to physical 12298 and P observes it on its next read of <4, 10> → 12298. Sharing + write permission = shared mutable memory (use with semaphores, Chapter 3).
:::
::::

::::example{#ex-seg-7 level="gate" title="Counting legal accesses" depth="standard"}
A segment has base 5000 and limit 64. How many distinct physical bytes can the process touch through this segment, and what is the address of the byte at offset 63? If the process also has segment 1 with base 5000 and limit 64, are the two segments the same memory?

:::step{why="Legal offsets are 0..63, one physical byte each: 64 bytes, the interval [5000, 5064)."}
Count = 64; offset 63 → 5000 + 63 = 5063.
:::

:::step{why="Same base and same limit means the same physical interval — the entries are aliases."}
Yes: segments 0 and 1 with equal base and limit are the same memory seen through two names.
:::

:::answer
64 bytes; 5063; yes, identical memory (an alias). The limit bounds the count, not the base.
:::
::::

:::trap{#trap-seg-limit title="limit is a length, not an address" depth="standard"}
The most common wrong answer in segmentation questions is treating the limit as the last legal *address* or comparing $d$ against base + limit. The rule is $d < \text{limit}$, full stop; the largest legal offset is limit − 1 and the largest physical address touched is base + limit − 1.
:::

:::note{#recap-protection title="Recap" depth="quick"}
Limit check: $d < \text{limit}[s]$ else trap. Protection bits police the *kind* of access per segment per process. Sharing = two tables pointing at the same base/limit for one segment.
:::

## Segmentation with paging

:::intuition{#segpaging-intuition title="A library with shelves and a catalogue per shelf" depth="standard"}
One problem has come back. The stack or the heap can be huge, and each segment still has to lie in *one piece*. The families are together, but what about a family of fifty?

So take one more step: cut each segment into small pieces of equal size (**pages**) that can lie anywhere, and keep a small list per segment of where they are. The segment keeps its meaning and its rights, and it no longer needs a big gap.
:::

Pure segmentation has one awkward leftover: each segment must be one **contiguous** physical block, so a big stack or heap can fragment memory even though the pieces exist. The fix used by real systems: **page each segment**. The segment table entry then points to a **page table** for that segment, and the segment itself is scattered across frames.

:::definition{#segpaging term="Segmentation with paging (paged segmentation)" depth="standard"}
In segmented paging the logical address is a triple $\langle s, p, d\rangle$: segment $s$, page $p$ within the segment, and offset $d$ within the page (page size $P$, so $0 \le d < P$). The segment-table entry for $s$ holds the **physical base of s's page table** (and a length in pages). Translation:

1. look up segment table entry $s$ (hardware) → page-table base $T_s$, and check $p$ against the segment's page count;
2. read page-table entry $T_s[p]$ in memory → frame $f$;
3. physical address $= f \cdot P + d$.

The page tables live in main memory; the segment table may live in hardware registers.
:::

:::viz{#segpaging-viz spec="os-mem-segpaging" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** the $\langle s, p, d\rangle$ walk, the two trap conditions, and the cost in memory accesses are all asked (1999, IT-2006, our q14). **Common mistake:** forgetting that the offset is bounded by the page size, not by anything in the segment table.

:::definition{#seg-table-paged term="Why the segment table itself gets paged" depth="standard"}
A process can have thousands of segments. Then the segment table itself is larger than one page, and it would need a big piece of memory in one block. That is exactly what we wanted to get rid of.

So **the segment table is cut into pages too**, and it gets a page table of its own, which is read first. This is the answer to GATE's question "why must the segment table have a page table?": because it is often too large for one page.
:::

::::example{#ex-segpaging-1 level="medium" title="A three-part translation" depth="standard"}
Page size is 512 B. Segment 0 (code) has 4 pages with page-table entries mapping pages 0..3 to frames 10, 11, 12, 13. Segment 1 (data) has 2 pages mapping to frames 40, 41. Translate $\langle 0, 2, 100\rangle$ and $\langle 1, 1, 511\rangle$.

:::step{why="Segment table (hardware) gives segment 0's page-table base; page 2 of it holds frame 12; 100 < 512."}
$\langle 0, 2, 100\rangle \to 12 \cdot 512 + 100 = 6144 + 100 = 6244$.
:::

:::step{why="Segment 1, page 1 → frame 41; offset 511 is the last byte of a 512-byte page."}
$\langle 1, 1, 511\rangle \to 41 \cdot 512 + 511 = 20992 + 511 = 21503$.
:::

:::answer
6244 and 21503. The offset is checked against the page size, the page number against the segment's page count.
:::
::::

::::example{#ex-segpaging-2 level="medium" title="Out-of-range page traps too" depth="standard"}
Same machine: what happens for $\langle 0, 4, 0\rangle$ and $\langle 0, 1, 512\rangle$?

:::step{why="Segment 0 has 4 pages, legal page numbers 0..3; page 4 is outside the segment."}
$\langle 0, 4, 0\rangle$ traps (page number beyond the segment length).
:::

:::step{why="Offsets are 0..511; 512 is a full page."}
$\langle 0, 1, 512\rangle$ traps (offset beyond the page size).
:::

:::answer
Both trap. In segmented paging there are two bounds: the page count in the segment table, and the page size in the address format.
:::
::::

### Sizing the page table: how small must a page be?

A segment's page table must itself fit nicely in memory; GATE 1999 asks for the smallest page size that keeps one segment's page table within a single page.

:::derivation{#segpage-fit depth="standard"}
Let the segment be $S$ bytes and each PTE be $B$ bytes. With page size $P$, the segment has $S/P$ pages, so its page table needs $(S/P) \cdot B$ bytes. Requiring the table to fit in one page means

$$\frac{S}{P}\cdot B \le P \quad\Longleftrightarrow\quad P^2 \ge S\cdot B \quad\Longleftrightarrow\quad P \ge \sqrt{S\,B}.$$

The minimum power-of-two page size is the smallest $P = 2^k$ with $P^2 \ge S B$.
:::

:::viz{#segpage-fit-viz spec="os-mem-segpage-fit" mode="animate" depth="standard"}
:::

:::viz{#pyq-1999a-viz spec="os-mem-pyq-1999a" mode="animate" depth="standard"}
:::

Watch the 1999(a) walkthrough: the same fit test as a short derivation with the two candidate page sizes checked. **Why it matters in GATE:** 1999(a) is exactly this computation. **Common mistake:** answering 64, whose table (256 B) spills past one 64 B page.

::::example{#ex-fit-1 level="gate" title="GATE 1999's sizing, re-derived" depth="standard"}
A byte-addressable system has $2^{16}$-byte virtual and physical spaces split into 8 equal segments; PTEs are 2 bytes. What is the minimum page size (a power of 2) so that one segment's page table fits in at most one page?

:::step{why="Each segment is $2^{16}/8 = 2^{13} = 8192$ bytes."}
$S = 8192$, $B = 2$.
:::

:::step{why="Need $P^2 \ge 8192 \cdot 2 = 16384 = 2^{14}$, so $P \ge 2^7 = 128$ bytes."}
$P = 128$: the segment has $8192/128 = 64$ pages, the table needs $64 \cdot 2 = 128$ bytes = exactly one page. $P = 64$ would need $128 \cdot 2 = 256 > 64$ bytes: two pages.
:::

:::answer
128 bytes. Check: at 128 the table is exactly one page; at 64 it spills. Any power of two ≥ 128 also works; the minimum is 128.
:::
::::

### TLB tag bits and spare PTE bits in segmented paging

With a TLB, the page-to-frame translation is cached. GATE 1999's parts (b) and (c) are direct bit-counting exercises.

:::viz{#pyq-1999b-viz spec="os-mem-pyq-1999b" mode="animate" depth="standard"}
:::

:::definition{#tlb-bits term="TLB tag bits in a direct-mapped TLB" depth="standard"}
A virtual address splits into page number (VPN) and offset: with a $V$-bit address and page size $P = 2^k$, the VPN has $V - k$ bits. A direct-mapped TLB with $E$ entries has $E$ sets, so the VPN splits into $\log_2 E$ index bits and the remaining $\text{VPN bits} - \log_2 E$ bits are the **tag** stored with each entry.
:::

:::viz{#pyq-1999c-viz spec="os-mem-pyq-1999c" mode="animate" depth="standard"}
:::

:::definition{#pte-bits term="Bits available in a page-table entry" depth="standard"}
A PTE of $B$ bytes holds $8B$ bits. Of these, $\log_2(\text{physical space}/P)$ bits store the frame number, and the fixed flag bits (valid, protection, dirty, …) take their share; the rest are spare (e.g. for aging/reference counters).
:::

::::example{#ex-tlb-bits level="gate" title="Tag bits of a 16-entry direct-mapped TLB" depth="standard"}
16-bit virtual addresses, 512-byte pages, TLB with 16 entries, direct-mapped. How many tag bits per entry?

:::step{why="Page size $512 = 2^9$, so the VPN has $16 - 9 = 7$ bits: 128 virtual pages."}
VPN bits = 7.
:::

:::step{why="16 TLB entries direct-mapped → 16 sets → $\log_2 16 = 4$ index bits; tag = 7 − 4 = 3."}
Tag bits = 3.
:::

:::answer
3 tag bits. (The tag plus the 4 index bits identify the page: 3 + 4 = 7 = all VPN bits.)
:::
::::

::::example{#ex-pte-bits level="gate" title="Spare bits for aging in a 2-byte PTE" depth="standard"}
Physical space is $2^{16}$ bytes, page size 512 B, PTEs are 2 bytes, and each PTE already uses 1 valid bit, 3 protection bits and 1 dirty bit. How many bits remain for aging information?

:::step{why="Frame number: $2^{16}/2^9 = 2^7 = 128$ frames → 7 bits."}
Frame bits = 7.
:::

:::step{why="PTE has 16 bits total; used = 7 (frame) + 1 + 3 + 1 (flags) = 12; spare = 16 − 12 = 4."}
Spare = 4 bits.
:::

:::answer
4 bits. The flags and the frame number are the fixed cost; everything else in the entry is spare.
:::
::::

:::trick{#trick-bit-count title="Bit counting in one line each" depth="standard"}
Write each width as a subtraction: VPN bits $= \text{address bits} - \log_2(\text{page size})$; TLB tag $= \text{VPN bits} - \log_2(\text{TLB entries})$; frame bits $= \text{physical bits} - \log_2(\text{page size})$; spare PTE bits $= 8B - \text{frame bits} - \text{used flags}$. Worked use — 1999(b): $16 - 9 - 4 = 3$ tag bits. 1999(c): $16 - 7 - 5 = 4$ spare bits. The frame number always comes from the **physical** width, never the virtual one.
:::

**Why it matters in GATE:** 1999(b) and 1999(c) are these two subtractions. **Common mistake:** computing frame bits from the virtual address width.

### Effective access time in segmented paging

:::definition{#segpage-emat term="Effective memory access time (EMAT) with a TLB" depth="standard"}
Let one memory access take $t_m$ and a TLB access take $t_{tlb}$, with TLB hit ratio $h$. In segmented paging with the segment table in hardware registers, a TLB hit needs one memory access (the data itself); a miss needs two (page table, then data), plus the TLB lookup in both cases:

$$\text{EMAT} = h\,(t_{tlb} + t_m) + (1-h)\,(t_{tlb} + 2\,t_m).$$

Without a TLB, every access is $2 t_m$ (or $3 t_m$ if the segment table is also in memory). Pure segmentation with the table in registers needs just $t_m$ — segmentation's translation is free at run time, which is why the TLB exists for paging.
:::

:::viz{#emat-viz spec="os-mem-emat" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** EMAT questions ask for the weighted sum, and our practice q15 uses a 90% hit ratio. **Common mistake:** charging two memory accesses on a TLB hit, or forgetting the TLB lookup time itself.

::::example{#ex-emat-1 level="medium" title="EMAT with an 80% TLB" depth="standard"}
$t_m = 100$ ns, $t_{tlb} = 10$ ns, hit ratio 0.8, segmented paging with a hardware segment table. Compute the EMAT, and compare with no TLB and with pure segmentation.

:::step{why="Hit path: TLB 10 + one memory access 100 = 110 ns, with probability 0.8."}
$0.8 \cdot 110 = 88$ ns.
:::

:::step{why="Miss path: TLB 10 + page table 100 + data 100 = 210 ns, with probability 0.2."}
$0.2 \cdot 210 = 42$ ns.
:::

:::step{why="Sum; compare."}
EMAT $= 88 + 42 = 130$ ns. No TLB: $2 t_m = 200$ ns. Pure segmentation (table in registers): $t_m = 100$ ns.
:::

:::answer
130 ns with the TLB, 200 ns without, 100 ns for pure segmentation. The TLB saves 70 ns per access here; segmentation alone is cheapest per access but pays in fragmentation and table size.
:::
::::

### Storage overhead: segmentation vs paging vs both

GATE IT-2006 asks for the *order* of the memory-management overheads. The rule: paging pays one PTE **per page**; segmentation pays one entry **per segment**; segmentation with paging pays both. Since a process usually has far more pages than segments, $S < P$, and the combination is the most expensive, $T > P$.

:::derivation{#segpage-overhead depth="standard"}
Take processes of sizes $s_i$ KB, with pages of 1 KB and 4-byte entries, so 256 entries fit into one page of a page table.

- **Two-level paging** needs $\sum s_i$ inner entries and $\sum_i \lceil s_i / 256 \rceil$ outer ones. Call the total in bytes $P$.
- **Segmentation** needs one entry per segment. Call this total $S$.
- **Segmentation with paging** needs the page-table entries for all pages *and* the segment tables, $T$.

There are far fewer segments than pages, so $S < P$. The combination pays both, so $T > P$. Hence $S < P < T$, as long as the entries are of similar size.
:::

:::viz{#pyq-it2006-viz spec="os-mem-pyq-it2006" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** IT-2006 asks for the order $S < P < T$ and is re-derived step by step in the walkthrough above. **Common mistake:** counting tables instead of entries.

::::example{#ex-overhead-1 level="gate" title="IT-2006's comparison, re-derived" depth="standard"}
Four processes: sizes 195, 254, 45, 364 KB with 4, 5, 3, 8 segments. Page size 1 KB, PTE 4 bytes, segment-table entry S bytes. Order the overheads P (two-level paging), S (segmentation), T (segmentation + paging).

:::step{why="Paging, entry-counted: total pages = 195+254+45+364 = 858 → 858 inner PTEs; outer entries = ceil(195/256)+ceil(254/256)+ceil(45/256)+ceil(364/256) = 1+1+1+2 = 5. P = (858+5)*4 = 3452 bytes."}
P = 3452 B.
:::

:::step{why="Segmentation: 20 entries → S_ovh = 20S bytes; with S = 4, that is 80 bytes."}
S_ovh = 80 B.
:::

:::step{why="Segmentation + paging: the page tables (858 PTEs = 3432 B) plus the segment table (80 B)."}
T = 3432 + 80 = 3512 B.
:::

:::answer
80 < 3452 < 3512, so S < P < T (option B in the original). Counting whole table *pages* instead (9 KB for P, 20S bytes for S, ≥ 9 KB + segment tables for T) gives the same order.
:::
::::

:::trap{#trap-overhead title="Count entries, not tables" depth="standard"}
The trap in overhead questions is comparing "number of tables". Paging has many more *entries* (one per page) than segmentation (one per segment); the combination has both. With page size 1 KB and 4-byte PTEs, a 195 KB process alone has 195 page entries against 4 segment entries.
:::

:::note{#recap-segpaging title="Recap" depth="quick"}
Segmented paging: $\langle s,p,d\rangle$ → segment table (hardware) gives page-table base → page table (memory) gives frame → $f\cdot P + d$. Page table of a segment of $S$ bytes with $B$-byte PTEs fits one page iff $P^2 \ge SB$. TLB tag = VPN bits − log2(entries). Overheads: per-segment entry < per-page PTEs < both.
:::

## From source to running program: linking and loading

:::intuition{#link-intuition title="A program on disk is pieces; a running program is one placed image" depth="standard"}
You write `main.c`, a friend writes `list.c`, and `printf` was written by somebody else long ago. Each file is translated on its own. When `main.c` calls a function in `list.c`, the compiler does not know its address. It leaves a blank.

- **Linking** joins the pieces and fills in the blanks.
- **Loading** puts the result into memory.
- **Relocation** corrects the addresses for the place it got.
:::

:::definition{#link-pipeline term="Compile → object module → link → load module → process" depth="standard"}
The pipeline is: **source file** → (compiler/assembler) → **object module** (relocatable machine code, addresses relative to the module's start) → (linker) → **load module** (a single executable image with resolved, still relocatable addresses) → (loader) → **process in memory** (absolute addresses). Linking can happen at compile time, at load time, or at run time; loading can be absolute, relocatable or dynamic (below).
:::

:::definition{#static-linking term="Static linking" depth="standard"}
In **static linking** the linker runs before the program ever runs: it copies the needed library modules into the load module and resolves all cross-module references, producing one self-contained executable. Every address in it is final up to one relocation constant (the base where the whole image is loaded). The program starts with everything it needs already inside it.
:::

:::definition{#dynamic-linking term="Dynamic linking (shared libraries)" depth="standard"}
In **dynamic linking** the executable does not contain the library routines, only a small reference to each.

1. When the program starts, or at the first call, the **dynamic linker** looks for the library.
2. It maps the **one shared copy** into the address space of the process.
3. It fills in the addresses of the calls.

Many processes use one physical copy of the library.
:::

:::viz{#dynlink-viz spec="os-mem-dynlink" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2002 and 2003 pick the two facts students mix up — the run-time search path is the security concern, and "faster startup" is NOT an advantage. **Common mistake:** choosing "faster startup" as an advantage of dynamic linking.

What does it bring, and what does it cost?

- **Smaller program files**, because the library is not inside them.
- **Fewer page faults in total**, because all processes share one copy of the library's pages.
- **No re-linking** when the library is updated.
- **But not a faster start.** The linking is done at load or run time, so the start is *slower* than with static linking.
- **And a risk.** Where the library is found is **not known until run time**. Somebody may put a harmful file on the search path (DLL hijacking).

:::trap{#trap-dynlink-startup title="Dynamic linking is slower to start, not faster" depth="standard"}
"Faster program startup" is the classic wrong option (it is the NOT-advantage in GATE 2003). The startup cost of dynamic linking includes resolving the library path and patching calls; static linking paid all of that once, at link time.
:::

:::trap{#trap-dynlink-path title="The run-time search path is the security hole" depth="standard"}
Because the dynamic linker searches directories (e.g. `LD_LIBRARY_PATH`) at run time, anything writable on that path can be substituted for a system library. That — not "linking is insecure" or "no cryptography" — is the accepted answer for GATE 2002.
:::

::::example{#ex-link-1 level="easy" title="Static: two programs, two copies" depth="quick"}
Programs P1 and P2 are each 10 KB and both use a 4 KB library. Compare memory used when both run, statically vs dynamically linked.

:::step{why="Static: each exe embeds the library: 14 KB each."}
Total = 14 + 14 = 28 KB.
:::

:::step{why="Dynamic: each exe is 10 KB and both map one shared 4 KB copy."}
Total = 10 + 10 + 4 = 24 KB.
:::

:::answer
28 KB static vs 24 KB dynamic; the library exists once in memory when shared. This is also why the shared system has fewer page faults: the 4 KB of library pages is read and shared, not duplicated per process.
:::
::::

::::example{#ex-link-2 level="medium" title="When must a program be re-linked?" depth="standard"}
A statically linked program uses version 1 of a library. The library is fixed (a security patch) and version 2 is installed. A dynamically linked program also uses version 1. Which one must be re-compiled or re-linked to pick up version 2?

:::step{why="Static: the old library code is inside the executable; only re-linking (or re-compiling) embeds the new one."}
The static program must be re-linked.
:::

:::step{why="Dynamic: the executable only names the library; at the next run the loader maps the new shared copy."}
The dynamic program picks up version 2 with no re-link.
:::

:::answer
Only the statically linked one. "Existing programs need not be re-linked to take advantage of newer library versions" is an advantage of dynamic linking.
:::
::::

## Loading and relocation

:::intuition{#loading-intuition title="Moving into a hostel: your things are labelled relative to your own box" depth="standard"}
You pack for a hostel and do not know your room yet. So you do not write "room 42, shelf 3" on the box. You write "my room, shelf 3". On arrival you hear "42", and every label makes sense.

A relocatable program is packed in this way: all addresses are counted from its own start, and one number is added when the place is known.
:::

:::definition{#loading term="Absolute, relocatable and dynamic loading" depth="standard"}
**Loading** means putting a load module into physical memory.

- **Absolute loading:** the module contains final physical addresses. It must go exactly there.
- **Relocatable loading:** the addresses are counted from the start of the module. The loader chooses a free place and adds its address everywhere. This is **relocation**, and the number added is the **relocation constant**.
- **Dynamic loading:** a part is not loaded until it is needed (see below).
:::

:::definition{#relocation term="Relocation constants" depth="standard"}
If modules of lengths $L_1, L_2, \dots, L_n$ are loaded contiguously starting at physical address 0 in that order, module $i$ starts at the sum of the lengths before it: the **relocation constants** are the prefix sums $0, L_1, L_1+L_2, \dots$ Every address inside module $i$ is shifted by its constant when the module is placed.
:::

:::viz{#relocation-viz spec="os-mem-relocation" mode="animate" depth="standard"}
:::

:::viz{#pyq-1998a28-viz spec="os-mem-pyq-1998a28" mode="animate" depth="standard"}
:::

:::trick{#trick-prefix-sum title="Relocation constants are prefix sums" depth="standard"}
If modules of lengths $L_1, L_2, \dots$ are loaded in order from 0, the constants are $0$, $L_1$, $L_1+L_2$, … — never the individual lengths. Worked use (GATE 1998): lengths 200, 800, 600, 500 give $0, 200, 1000, 1600$ (option B), and the sanity check $1600 + 500 = 2100$ equals the total. **Common mistake:** listing $0, 200, 500, 600$, which adds each module's own length instead of the running total.
:::

There is a second kind: **run-time relocation**. Here nothing in the code is changed. The hardware adds a **relocation (base) register** to every address while the program runs. So the program can be moved again and again, for swapping or compaction. This is the base and limit scheme you know, and segmentation has one such base per segment.

::::example{#ex-reloc-1 level="gate" title="GATE 1998's relocation constants, re-derived" depth="standard"}
A linker reads four modules of lengths 200, 800, 600 and 500 words and loads them in that order starting at 0. What are the relocation constants?

:::step{why="Prefix sums of the lengths: the first module starts at 0."}
Constants: 0, then 0+200 = 200, then 200+800 = 1000, then 1000+600 = 1600.
:::

:::step{why="Sanity check: the last module ends at 1600+500 = 2100, the total of all lengths."}
$200+800+600+500 = 2100 = 1600 + 500$. Consistent.
:::

:::answer
0, 200, 1000, 1600 (option B in the original). A common wrong answer, 0, 200, 500, 600, adds the wrong prefixes.
:::
::::

::::example{#ex-reloc-2 level="medium" title="Relocating one address inside a module" depth="standard"}
A module of length 800 words is loaded at base 1000 (its relocation constant). The module's code contains the instruction "jump to offset 120 of this module". What physical address does it jump to?

:::step{why="Every address inside the module is shifted by the relocation constant."}
Physical target $= 1000 + 120 = 1120$.
:::

:::step{why="The module's own start is at 1000; offset 120 is 120 bytes into it."}
The jump lands 120 words into the loaded module, at 1120 — no code editing needed, just the constant.
:::

:::answer
1120. Relocation = adding one constant to every address the module contains.
:::
::::

::::example{#ex-reloc-3 level="medium" title="Run-time relocation moves a process for free" depth="standard"}
A process's image was loaded at physical 40000. The OS now compacts memory and moves it to 90000 by rewriting only the base/relocation register. A pointer stored inside the process says "my buffer is at (my base) + 5000". What is the pointer's value before and after the move?

:::step{why="With run-time relocation, addresses inside the program stay relative; the hardware adds the current base."}
Before: hardware computes 40000 + 5000 = 45000. After: 90000 + 5000 = 95000.
:::

:::step{why="Nothing inside the program changed — only the register did."}
The stored value 5000 (relative) is still correct; the physical target moved because the base did.
:::

:::answer
Physical 45000 before, 95000 after; the stored relative value 5000 never changes. This is why relocatable loading + a base register allows moving (and swapping out) a process without editing it.
:::
::::

::::example{#ex-load-1 level="easy" title="Which loader for which situation?" depth="quick"}
Match: (a) an OS that always runs one fixed program at a fixed address; (b) a multiprogramming OS that loads many programs wherever there is room; (c) a huge program that does not need all its routines at once.

:::step{why="(a) the addresses in the module are already final: absolute loading."}
(a) → absolute loading.
:::

:::step{why="(b) the loader must place the module at any free base and shift addresses: relocatable loading with a relocation constant."}
(b) → relocatable loading.
:::

:::step{why="(c) load parts on demand: dynamic loading (with overlays, next)."}
(c) → dynamic loading / overlays.
:::

:::answer
(a) absolute, (b) relocatable, (c) dynamic. Absolute loading is simplest but rigid; relocatable is the general multiprogramming answer.
:::
::::

## Overlays and dynamic loading

:::intuition{#overlay-intuition title="If only one branch of the program runs at a time, keep only that branch in memory" depth="standard"}
Long before virtual memory, programmers had this problem: the program is larger than the memory. But are all parts needed at the same time? A compiler reads the text first and writes the code later. While it does the second, the first is not needed.

So let the two parts use the **same place**, one after the other. This is an **overlay**.
:::

:::definition{#overlays term="Overlays and the overlay tree" depth="standard"}
An **overlay** is a module that is loaded into the place where another module was before. The calls are drawn as an **overlay tree**: the root is always in memory, and below each module are those it may call.

At any moment, only one path from the root downwards is in memory. So the program needs a partition as large as the **longest path**: the maximum, over all paths from root to leaf, of the sum of the sizes on the path. It does not need the sum of all modules.
:::

:::viz{#overlays-viz spec="os-mem-overlays" mode="animate" depth="standard"}
:::

:::viz{#pyq-1998a51-viz spec="os-mem-pyq-1998a51" mode="animate" depth="standard"}
:::

:::trick{#trick-overlay-path title="Overlay size = max root-to-leaf path, in three moves" depth="standard"}
Draw the tree, list every root-to-leaf path, sum each path, take the max. Worked use (GATE 1998): paths give 12, 14, 10, 14 KB, so the partition is $\max(12, 14, 10, 14) = 14$ KB (option B) — not the total 40 KB, not the largest module 8 KB.
:::

::::example{#ex-overlay-1 level="gate" title="GATE 1998's overlay tree, re-derived" depth="standard"}
Overlay tree: root 2 KB; children A 4 KB, B 6 KB, C 8 KB; A's children D 6 KB and E 8 KB; B's child F 2 KB; C's child G 4 KB. What partition size is required to load and run the program?

:::step{why="List every root-to-leaf path and sum its sizes."}
root→A→D: 2+4+6 = 12. root→A→E: 2+4+8 = 14. root→B→F: 2+6+2 = 10. root→C→G: 2+8+4 = 14.
:::

:::step{why="The partition must hold the worst path."}
max(12, 14, 10, 14) = 14 KB.
:::

:::answer
14 KB (option B in the original). The whole tree sums to 2+4+6+8+6+8+2+4 = 40 KB, but no run ever needs more than one path: 14 KB suffices. The trap is answering with the total (40) or the largest single module (8).
:::
::::

::::example{#ex-overlay-2 level="medium" title="A chain needs only its total" depth="standard"}
A program is a chain: root 5 KB calls A 3 KB, which calls B 7 KB; no other calls. What partition is needed, and what is resident when B runs?

:::step{why="One path: root→A→B = 5+3+7 = 15 KB."}
Partition = 15 KB.
:::

:::step{why="When B runs, A has finished and could be overlaid, but in a chain A stays resident (B is called from A); resident = root + A + B."}
Resident when B runs: 15 KB total (root 5, A 3, B 7).
:::

:::answer
15 KB, all three modules. Overlays save memory only across *sibling* branches; a pure chain needs its full length.
:::
::::

::::example{#ex-overlay-3 level="medium" title="Overlays vs virtual memory" depth="standard"}
Which statement is true: (i) overlaying runs a program longer than the computer's address space; (ii) virtual memory accommodates a program longer than main memory but not longer than its own virtual address space.

:::step{why="Overlays let different parts share the same addresses at different times, so the whole program can exceed the (logical) address space — the hallmark of 16-bit-era overlays."}
(i) is the true statement as printed.
:::

:::step{why="Virtual memory extends *physical* memory, never the virtual address space: a process's addresses are still bounded by the address width (e.g. 2^32), but its resident set need not fit in RAM."}
(ii) is true about physical memory; read with "address space" it is false.
:::

:::answer
(i) — overlaying is used to run a program longer than the address space of the computer (GATE 1994 option B; option C, sometimes given as the answer, is missing a word in the source and is false when read with "address space").
:::
::::

:::definition{#dynamic-loading term="Dynamic loading and run-time relocation of routines" depth="standard"}
In **dynamic loading**, a routine is loaded when it is called for the first time:

1. The call finds that the routine is not in memory, and the loader takes over.
2. It reads the routine from the disk, finds a place for it and **relocates it**.
3. It corrects the call and lets the routine run.

Later calls go straight there. No special hardware is needed. A routine that is never called never takes up memory.
:::

:::viz{#dynload-viz spec="os-mem-dynload" mode="animate" depth="standard"}
:::

::::example{#ex-dynload-1 level="medium" title="Memory before and after the first call" depth="standard"}
A program's main is 10 KB and is loaded at start. Its routine foo (6 KB) is dynamically loaded. How much memory is used at start, and after the first call to foo? What happens on the second call?

:::step{why="At start only main is resident."}
Start: 10 KB.
:::

:::step{why="The first call traps; the loader places foo in the next free 6 KB (say at offset 10 KB) and patches the call."}
After first call: 10 + 6 = 16 KB.
:::

:::step{why="foo is now resident and relocated; the call jumps straight in."}
Second call: no trap, no load; still 16 KB.
:::

:::answer
10 KB → 16 KB after the first call; the second call is direct. A routine that is never called never occupies memory — that is the point of dynamic loading.
:::
::::

:::trap{#trap-overlay title="Max path, not total" depth="standard"}
For overlay questions the answer is the maximum root-to-leaf path sum. Adding all module sizes (the total) or taking the largest module alone are the two wrong answers examiners expect. Draw the tree, list the paths, take the max.
:::

:::note{#recap-loading title="Recap" depth="quick"}
Relocation constants are prefix sums of module lengths. Overlays: partition = max root-to-leaf path sum. Dynamic loading: load on first call, relocate at run time. Dynamic linking: one shared library copy; smaller exes, fewer faults, no re-link — but slower startup and a run-time search path (security).
:::

## GATE questions on this lesson

:::table{#radar title="GATE radar: segmentation, linking and loading" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 10 (1994, 1995, 1998 ×2, 1999 ×3, 2002, 2003, IT-2006) |
| Marks | 2 one-mark MCQ (1995, 1998-a-28), 2 two-mark MCQ (1998-a-51, 2002, 2003, IT-2006 — five 2-mark), 1 two-mark DESC ×3 (1999), 1 MCQ (1994) |
| Pattern 1 | Segment-table / paged-segmentation facts: why the segment table is paged (1995), segmented-paging sizing (1999 a/b/c) |
| Pattern 2 | Relocation constants of modules loaded in order (1998) |
| Pattern 3 | Overlay tree → required partition size (1998), overlay vs virtual memory statement (1994) |
| Pattern 4 | Dynamic linking: security concern (2002), NOT an advantage (2003) |
| Pattern 5 | Storage-overhead ordering: segmentation vs paging vs segmentation+paging (IT-2006) |
| What examiners test | limit check before base+d; protection bits; <s,p,d> walk; page table fitting one page; TLB tag bits; PTE spare bits; prefix-sum relocation constants; max root-to-leaf overlay path; S < P < T overheads |
:::

Tests why the segment table itself must be paged when it is too large for one page. Revise `seg-table-paged` and the scene `os-mem-segpaging`.

:::pyq{id="cse-1995-a-7" tests="segpaging,seg-table-paged" depth="standard"}
:::

Tests prefix-sum relocation constants of modules loaded in order. Revise `relocation`, `ex-reloc-1` and the walkthrough scene `pyq-1998a28-viz`.

:::pyq{id="cse-1998-a-28" tests="relocation,ex-reloc-1,pyq-1998a28-viz" depth="standard"}
:::

Tests the max root-to-leaf overlay path. Revise `overlays`, `ex-overlay-1`, `trap-overlay` and the walkthrough scene `pyq-1998a51-viz`.

:::pyq{id="cse-1998-a-51" tests="overlays,ex-overlay-1,trap-overlay,pyq-1998a51-viz" depth="standard"}
:::

Tests overlays vs virtual memory (what each can exceed). Revise `overlays`, `ex-overlay-3`, `dynamic-loading`.

:::pyq{id="cse-1994-a-21" tests="overlays,ex-overlay-3,dynamic-loading" depth="standard"}
:::

Tests the smallest page size that keeps one segment's page table within one page. Revise `segpage-fit`, `ex-fit-1` and the walkthrough scene `pyq-1999a-viz`.

:::pyq{id="cse-1999-b-67-a" tests="segpage-fit,ex-fit-1,pyq-1999a-viz" depth="standard"}
:::

Tests TLB tag bits as VPN bits minus index bits. Revise `tlb-bits`, `ex-tlb-bits` and the walkthrough scene `pyq-1999b-viz`.

:::pyq{id="cse-1999-b-67-b" tests="tlb-bits,ex-tlb-bits,pyq-1999b-viz" depth="standard"}
:::

Tests spare PTE bits after the frame number and flags. Revise `pte-bits`, `ex-pte-bits` and the walkthrough scene `pyq-1999c-viz`.

:::pyq{id="cse-1999-b-67-c" tests="pte-bits,ex-pte-bits,pyq-1999c-viz" depth="standard"}
:::

Tests the security concern of dynamic linking. Revise `dynamic-linking`, `trap-dynlink-path`.

:::pyq{id="cse-2002-a-45" tests="dynamic-linking,trap-dynlink-path" depth="standard"}
:::

Tests which claimed advantage of dynamic linking is NOT one. Revise `dynamic-linking`, `trap-dynlink-startup`.

:::pyq{id="cse-2003-cs-76" tests="dynamic-linking,trap-dynlink-startup" depth="standard"}
:::

Tests the storage-overhead order S < P < T. Revise `segpage-overhead`, `ex-overhead-1`, `trap-overhead` and the walkthrough scene `pyq-it2006-viz`.

:::pyq{id="it-2006-cs-56" tests="segpage-overhead,ex-overhead-1,trap-overhead,pyq-it2006-viz" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-05-02-q01" depth="standard"}
:::

:::practice{id="nx-os-05-02-q02" depth="standard"}
:::

:::practice{id="nx-os-05-02-q03" depth="standard"}
:::

:::practice{id="nx-os-05-02-q04" depth="standard"}
:::

:::practice{id="nx-os-05-02-q05" depth="standard"}
:::

:::practice{id="nx-os-05-02-q06" depth="standard"}
:::

:::practice{id="nx-os-05-02-q07" depth="standard"}
:::

:::practice{id="nx-os-05-02-q08" depth="standard"}
:::

:::practice{id="nx-os-05-02-q09" depth="standard"}
:::

:::practice{id="nx-os-05-02-q10" depth="standard"}
:::

:::practice{id="nx-os-05-02-q11" depth="standard"}
:::

:::practice{id="nx-os-05-02-q12" depth="standard"}
:::

:::practice{id="nx-os-05-02-q13" depth="standard"}
:::

:::practice{id="nx-os-05-02-q14" depth="standard"}
:::

:::practice{id="nx-os-05-02-q15" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- Segmentation gives the process a **logical address** $\langle s, d\rangle$: segment number + offset. The **segment table** entry holds **base** and **limit** (+ protection bits, valid bit).
- Translation: valid segment? $d < \text{limit}$? then physical $= \text{base} + d$; otherwise **trap**. The limit is a length: legal offsets are $0..\text{limit}-1$. Protection bits police read/write/execute per segment; **sharing** = two tables pointing at the same base/limit.
- **Segmentation with paging**: address $\langle s, p, d\rangle$ → segment table (hardware) gives the page-table base → page table (memory) gives frame $f$ → physical $= f\cdot P + d$. The segment table itself is paged when it is too large for one page.
- A segment of $S$ bytes with $B$-byte PTEs has a one-page page table iff $P^2 \ge SB$. TLB tag bits $= \text{VPN bits} - \log_2(\text{entries})$. EMAT $= h(t_{tlb}+t_m) + (1-h)(t_{tlb}+2t_m)$.
- Overheads: one entry per segment (segmentation) < one PTE per page (paging) < both (segmented paging): $S < P < T$.
- **Linking**: static copies libraries into each exe (bigger exes, more faults, re-link on update); dynamic shares one copy (smaller exes, fewer faults, no re-link, but **slower startup** and a **run-time search path** — the security concern).
- **Loading/relocation**: relocation constants are prefix sums of module lengths; relocatable loading adds one base; run-time relocation moves a process by rewriting only the base register. **Overlays**: partition = max root-to-leaf path sum. **Dynamic loading**: a routine loads on first call and is relocated at run time.
:::
