# Operating Systems (`os`): build plan

The complete operating-systems course, with the GATE course as a view of it
(`docs/kb/README.md`). Binding with the pipeline README (the Digital Logic
bar, §0–§5): read both before you start.

**What is different from the older subjects.** There are no handwritten
reference notes behind this subject. Lessons are built on the standard
textbooks below, explained in our own simple words, and cover the **whole**
university syllabus. Lessons beyond the GATE syllabus carry
`scope: beyond` in their frontmatter; everything else is GATE.

**State today:** nothing written. The concept graph is done
(`content/nexus/os.json`: 29 GATE concepts mapped to the 11 items of the GATE
2026 syllabus, 7 beyond). **PYQs: 346** (`os/virtual-memory` 80, `os/sync`
67, `os/files` 54, `os/scheduling` 45, `os/processes` 44, `os/deadlock` 37,
`os/memory-mgmt` 19; 21 flagged `needsReview`, 10 with figures; 1991–2026).

**Official GATE syllabus (2026):** system calls, processes, threads,
inter-process communication, concurrency and synchronization, deadlock, CPU
and I/O scheduling, memory management and virtual memory, file systems.

**Prerequisites from other subjects:** `coa` (interrupts, DMA, memory
hierarchy, caches), `dsa` (queues, trees, hashing), `c` (pointers, structs).
**Feeds into:** `cn` (sockets), `dbms` (concurrency control, buffer
management). Link both ways.

## Sources: the evidence base (owner's choice, 2026-12)

Every lesson is **evidence-based**: built on the standard textbooks, read and
understood, then explained in **our own simple words** with our own examples,
diagrams and animations. Each lesson's `sources` lists the books and chapters
it rests on, so every statement can be traced. Never copy sentences, figures,
tables or worked examples from any book; never invent facts that the books do
not support. Where the books disagree (terminology, conventions), say so and
follow the convention GATE uses.

| Book | Use |
|---|---|
| Silberschatz, Galvin, Gagne, *Operating System Concepts* (10th ed.) | the main reference: the GATE syllabus follows it closely |
| Tanenbaum, Bos, *Modern Operating Systems* (4th ed.) | second view, especially processes, memory, file systems |
| Stallings, *Operating Systems: Internals and Design Principles* (9th ed.) | concurrency, scheduling, I/O and disk scheduling |
| Arpaci-Dusseau, *Operating Systems: Three Easy Pieces* (free online) | intuition, virtualisation, concurrency, persistence, crash consistency |
| Hailperin, *Operating Systems and Middleware* (CC BY-SA) | synchronisation, transactions, security |
| POSIX / Linux man pages, *xv6* (MIT) | exact system-call behaviour; real kernel code in small excerpts with credit |
| GATE PYQs and official keys | every PYQ embedded with its full solution |

## Chapters (lessons in order; `beyond` marks the complete-course-only ones)

| # | Chapter | Lessons (Nexus concept) |
|---|---|---|
| 1 | The operating system and processes | kinds of OS (`os-types`, beyond); kernel, modes and system calls (`os-structure`); the process (`processes`); process states and the PCB (`process-states`); `fork`, `exec`, `wait` (`fork`); threads (`threads`); inter-process communication (`ipc`) |
| 2 | CPU scheduling | criteria and timelines (`cpu-scheduling`); FCFS, SJF, SRTF (`sjf-srtf`); round robin (`round-robin`); priority, aging, multilevel queues (`priority-scheduling`); multiprocessor scheduling (`multiprocessor-scheduling`, beyond); real-time scheduling (`real-time-scheduling`, beyond) |
| 3 | Synchronisation | race conditions and critical sections (`critical-section`); Peterson, hardware instructions, locks (`synchronization`); semaphores (`semaphores`); classic problems and monitors (`classic-sync-problems`); precedence graphs, `fork/join`, `parbegin/parend` (`precedence-graphs`) |
| 4 | Deadlock | conditions and resource-allocation graphs (`deadlock`); Banker's algorithm and detection (`bankers-algorithm`); prevention and avoidance (`deadlock-prevention`) |
| 5 | Memory management | contiguous allocation and fragmentation (`contiguous-allocation`); segmentation, linking, loading (`segmentation`); paging (`paging`); TLB and effective access time (`tlb`); multilevel and inverted page tables (`multilevel-paging`) |
| 6 | Virtual memory | demand paging and page faults (`virtual-memory`); page replacement: FIFO, OPT, LRU, clock, Belady (`page-replacement`); working sets and thrashing (`thrashing`); virtual machines and containers (`virtualization`, beyond) |
| 7 | Files, disks and I/O | the file-system interface and directories (`file-systems`); allocation: contiguous, linked, indexed, inodes (`file-allocation`); disk scheduling (`disk-scheduling`); I/O systems and drivers (`io-systems`, beyond); RAID and crash consistency (`raid-journaling`, beyond); protection and security (`protection-security`, beyond) |

## Code in the lessons

Operating systems are learnt by running them. Every lesson that has a system
interface shows it in **C with POSIX calls**, small and complete, with the
exact output (re-run in `_checks/os/` with `gcc`): `fork`/`exec`/`wait` trees
and the "how many times is this printed" family, `pipe` and `dup2`,
`pthread_create`/`join`, mutex and condition-variable producer–consumer,
POSIX semaphores, `mmap`. Pseudocode in the GATE notation (`P`/`V`, `wait`/
`signal`, `parbegin`) appears next to it for exam questions.

## Live Labs (register in `index.ts` and `LAB_TABS`)

| Lab id | Chapter | Tabs | What the reader does |
|---|---|---|---|
| `fork-lab` | 1 | `tree`, `output` | Type a program with `fork()` in loops and conditions; see the process tree grow call by call and every line printed |
| `scheduler-lab` | 2 | `gantt`, `compare` | Enter processes (arrival, burst, priority); pick FCFS / SJF / SRTF / RR (quantum) / priority; the Gantt chart, ready queue and waiting / turnaround times build step by step; compare algorithms side by side |
| `sync-lab` | 3 | `race`, `semaphore` | Interleave two or three threads instruction by instruction and watch a shared counter go wrong; then add a semaphore or lock and see the bad interleavings disappear |
| `banker-lab` | 4 | `safety`, `request` | Fill Allocation / Max / Available; run the safety algorithm row by row; try a request and see it granted or refused |
| `paging-lab` | 5 | `translate`, `tlb` | Split a virtual address into page number and offset, walk one or two page-table levels, hit or miss the TLB, compute the effective access time |
| `replacement-lab` | 6 | `run`, `belady` | Type a reference string; frames fill and evict under FIFO / OPT / LRU / clock with hits and faults counted; show Belady's anomaly with FIFO |
| `disk-lab` | 7 | `schedule`, `allocate` | Request queue and head position; FCFS / SSTF / SCAN / C-SCAN / LOOK / C-LOOK with the arm's path drawn and the total movement; then a file laid out contiguous, linked and indexed |

## Animations every lesson set must include (≥ 6 per lesson; this list is the floor)

- A system call crossing from user to kernel mode and back (trap, mode bit, return).
- The process state diagram with a process moving through its states as events happen.
- `fork()` duplicating a process: the tree growing, each copy's variables diverging.
- A context switch saving one PCB and loading another.
- Every scheduling algorithm as a Gantt chart building over time, the ready queue beside it.
- Two threads interleaving on a shared variable and losing an update.
- Peterson's algorithm and a semaphore's value and queue as processes call `P` and `V`.
- Producer–consumer, readers–writers and dining philosophers running.
- A resource-allocation graph forming a cycle; the Banker's safety check row by row.
- Address translation: virtual address → page table (and TLB) → physical frame.
- A two-level page table walk.
- Page replacement under FIFO, OPT, LRU and clock, frame by frame.
- Thrashing: page-fault rate rising as the degree of multiprogramming grows.
- An inode with direct, single, double and triple indirect blocks being followed.
- The disk arm moving under each disk-scheduling algorithm.

## PYQs, solutions and similar questions

- Every one of the 346 PYQs is embedded (`:::pyq`) in the lesson that teaches
  it, with its full solution; `_coverage.md` must reach 100 %.
- Each lesson opens with a **GATE radar** (patterns, years, marks), as in
  Digital Logic.
- For every PYQ pattern, at least one **similar question** of our own in the
  same style (MCQ / MSQ / NAT, same marks), in `practice.json` with a full
  solution, re-derived by a script. ≥ 25 per chapter.
- PYQs whose key is doubtful (`needsReview`) are re-solved; disagreements go
  to `_errata/os.md` and through `src/gate/fixes`, never silently.

## Order of work

N0 → N1 for the whole subject (outline, this table confirmed against the
PYQs), then one chapter per pull request: chapter 2 (scheduling) first, as it
is the most animation-heavy and sets the pattern, then 5, 6, 3, 4, 1, 7.

## Live figures

The recorded animations stay. On top of them every lesson gets a figure the reader changes and runs: the plan, the order of work and
the way a figure is made are in [`docs/gate/os/LIVE.md`](../os/LIVE.md).
