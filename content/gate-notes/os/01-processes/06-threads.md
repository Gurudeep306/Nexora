---
id: threads
subject: os
chapter: processes
title: "Threads"
order: 6
prerequisites: []
pyq_topics: [os/processes]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every cost, ratio, interleaving and shared/private classification is computed by content/gate-notes/_checks/os/oslib_c1_06.py and re-checked in ch1_l06_threads.py; the two POSIX programs are compiled with gcc -pthread there."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 4 (4.1 motivation; 4.2 benefits; 4.3 multithreading models many-to-one/one-to-one/many-to-many/two-level; 4.4 thread libraries and pthreads; 4.5 implicit threading; 4.6 cancellation, signals, thread pools, TLS)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.2 (2.2.1 thread usage, 2.2.2 classical thread model — what is shared vs per-thread, 2.2.3 POSIX threads, 2.2.4 user-space vs kernel threads, 2.2.5 hybrid approaches, multiprocessor parallelism)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 4 (4.1 processes and threads, 4.2 multithreading, 4.3 thread functionality, user-level vs kernel-level threads, 4.4 Solaris thread states and LWPs; Chapter 5 relation to processes)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 26 (26.1 motivation, 26.2 a threaded program, 26.3 why threads, the shared address space, 26.4 concurrency problems; Chapter 27 thread API: create, join, locks)."
  - "Hailperin, Operating Systems and Middleware, Chapter 6 (processes and threads, thread states, user-level vs kernel threads)."
  - "POSIX/Linux man pages (pthread_create, pthread_join, pthread_exit) and xv6 (MIT) for the exact system-call behaviour of thread creation in a real kernel."
  - "PYQs: src/gate/questions.json (cse-2004-cs-11, cse-2007-cs-17, cse-2011-cs-16, cse-2014-1-cs-20, cse-2017-1-cs-18, cse-2017-2-cs-7, cse-2023-cs-12, cse-2024-1-cs-14, it-2004-it-14) with the verified solutions in src/gate/solutions; every key re-derived in ch1_l06_threads.py."
updated: "2026-12-03"
---

Picture a busy restaurant kitchen. The kitchen itself — the stoves, the pantry, the refrigerator, the order tickets — is one thing, built once. The cooks are many: each cook works through the orders, but every cook reaches into the **same** pantry and reads the **same** tickets. Each cook, though, keeps a private cutting board with their own half-chopped ingredients, and each cook is standing at their own step of their own recipe. If one cook's phone rings and they step out, the others keep cooking — the kitchen does not stop.

A **process** is the kitchen; a **thread** is a cook. This lesson builds the whole idea: what a thread is, what the threads of one process share and what each keeps private, why operating systems added them (the costs they avoid), the difference between user-level and kernel-level threads, the three multithreading models, and the POSIX `pthread` calls you can run today. GATE has asked about this split — especially *what threads share* — in almost every recent paper, so we end with all nine thread PYQs of this chapter walked through.

## Where this fits

This lesson assumes only what every earlier lesson of this chapter established: a process is a program in execution with its own address space. Threads refine that picture — they are units of execution *inside* one address space. The next lesson, inter-process communication, is about processes that do **not** share memory; threads are the opposite case, and the synchronisation chapter after that deals with the dangers of sharing. If you have not read the process lessons yet, read them first — everything here sits on top of "one address space per process".

:::table{#radar title="GATE radar: threads" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 9 (2004, 2007, 2011, 2014, 2017 ×2, 2023, 2024, IT 2004) |
| Marks | 9 one-mark questions: 7 MCQ, 2 MSQ |
| Pattern 1 | What threads share vs keep private: 2017-1, 2017-2, IT 2004, 2024 |
| Pattern 2 | User-level vs kernel-level threads: true/false statements: 2004, 2007, 2014 |
| Pattern 3 | What the OS keeps per thread: 2011 |
| Pattern 4 | What a same-process thread context switch saves: 2023 |
| What examiners test | Shared = address space (code, globals, heap, files); private = stack, registers, PC. ULT: fast switch, blocking call blocks all, no multiprocessor parallelism, invisible to kernel. KLT: per-thread blocking, parallel, slower switch. Thread switch does NOT save the page-table base register |
:::

## Why processes alone are not enough

:::intuition{#why-threads title="The web server with a thousand tabs" depth="standard"}
Imagine a web server that must serve 1000 clients at once. With processes only, every client needs its own `fork()`: a new address space, a copied page table, a new PCB in the kernel. Now imagine the same server with threads: one process, and inside it 1000 lightweight workers, each with a small stack, all sharing the server's code, its open sockets and its cache of web pages. If one worker waits for the disk, the other 999 keep serving. That is the entire motivation for threads in one picture.
:::

A process has two separable jobs: it owns **resources** (an address space, open files, a PID) and it is a unit of **execution** (it has a program counter, registers, a stack — it runs). For most of the history of operating systems those two jobs were glued together: one process = one execution. Threads unglued them: the process stays the resource-owning container, and one or more threads are the things that actually execute.

:::definition{#thread-def term="Thread" depth="standard"}
A **thread** is a basic unit of CPU execution inside a process. It has its own **program counter**, **register set**, **stack** and **thread id**, but it shares with the other threads of its process the **code segment**, the **data segment (global variables)**, the **heap**, the **open files** and, in general, the whole **address space**. A traditional process has exactly one thread and is called a **single-threaded process**; a process with several threads is **multithreaded**.
:::

:::viz{#one-process-viz spec="os-threads-one-process" mode="animate" depth="standard"}
:::

The books describe the same split in one line: a process is a grouping of resources, a thread is the entity scheduled on the CPU. Silberschatz calls a thread a "lightweight process" precisely because it carries only the execution state, not the resources.

**Why it matters in GATE:** the shared/private split is the single most-asked thread fact (2017 ×2, IT 2004, 2024). **Common mistake:** saying threads share "everything" — they do not; the stack, registers and PC are per thread, and that is exactly what the 2017 questions test.

:::trick{#trick-shared title="Shortcut: shared = address space, private = CPU state" depth="standard"}
For any "do threads share X?" question, ask one thing: *does X live in the address space or in the CPU?* Address space (code, globals, heap, open files, page table) → **shared**. CPU state (PC, registers, stack pointer, stack, thread-local data) → **private**. *Worked use:* GATE 2017-2 lists program counter, stack, address space, registers — only "address space" lives in the address space, so the answer is III only (B). IT 2004 asks the complement — the stack is CPU-side, so "stack" is NOT shared (A).
:::

::::example{#ex-server-cost level="easy" title="A thousand clients: fork vs thread" depth="standard"}
A web server must handle 1000 clients concurrently. Typical costs on a modern system: `fork()` ≈ 1000 µs (new address space, copied page table), `pthread_create` ≈ 50 µs (a stack and a small control block inside the same address space). How much time does setup alone take with 1000 processes, and with 1000 threads?

:::step{why="Setup cost is just count × per-unit cost."}
Processes: $1000 \\times 1000\\ \\mu s = 1{,}000{,}000\\ \\mu s = 1.0$ s. Threads: $1000 \\times 50\\ \\mu s = 50{,}000\\ \\mu s = 0.05$ s.
:::

:::step{why="The ratio is the point: creating a thread is 20× cheaper in this model, and no page table is copied."}
$1000/50 = 20$.
:::

:::answer
1.0 s with processes vs 0.05 s with threads — a 20× saving on setup alone, before any memory savings. This is why servers are threaded.
:::
::::

::::example{#ex-fork-memory level="medium" title="The hidden copy: page tables" depth="standard"}
A process has a 4 MB address space, 4 KB pages, 8-byte page-table entries. How many page-table bytes does each `fork()` copy, and how much for 1000 forks? What do 1000 threads copy?

:::step{why="Page-table size = address space / page size × entry size."}
$4\\,\\text{MB} / 4\\,\\text{KB} = 1024$ entries; $1024 \\times 8\\ \\text{B} = 8192$ B per fork.
:::

:::step{why="fork duplicates the page table; a thread shares the one true table."}
1000 forks copy $1000 \\times 8192\\ \\text{B} = 8{,}192{,}000\\ \\text{B} \\approx 8$ MB. 1000 threads copy 0 B.
:::

:::answer
8192 B per fork (8 MB for 1000 forks); threads copy 0 — they share the address space, which is the whole point.
:::
::::

::::example{#ex-page-table-16mb level="easy" title="A bigger address space: 16 MB" depth="standard"}
A process has a 16 MB address space with 4 KB pages and 8-byte page-table entries. How many page-table bytes does each `fork()` copy, and what do 100 forks copy in total? What do 100 threads copy?

:::step{why="Entries = address space ÷ page size; bytes = entries × entry size."}
$16\\,\\text{MB} / 4\\,\\text{KB} = 4096$ entries; $4096 \\times 8\\ \\text{B} = 32768$ B per fork.
:::

:::step{why="100 forks each duplicate the table; threads share the single table, so they copy nothing."}
100 forks: $100 \\times 32768 = 3{,}276{,}800\\ \\text{B} \\approx 3.2$ MB. 100 threads: 0 B.
:::

:::answer
32768 B per fork, 3,276,800 B for 100 forks, 0 B for 100 threads — the page table scales with the process, not the thread.
:::
::::

::::example{#ex-switch-budget level="medium" title="The switching budget of a busy server" depth="standard"}
A server performs 2000 context switches per second. Using process switch = 10 µs and same-process thread switch = 2 µs, what is the total switching time per second with each kind of worker?

:::step{why="Total = count × per-switch cost."}
Processes: $2000 \\times 10\\ \\mu s = 20000\\ \\mu s = 20$ ms per second. Threads: $2000 \\times 2\\ \\mu s = 4000\\ \\mu s = 4$ ms.
:::

:::step{why="The difference is pure address-space work: a thread switch keeps the same page table and TLB."}
Saving: $20 - 4 = 16$ ms per second — 1.6 % of the CPU reclaimed just on switching.
:::

:::answer
20 ms vs 4 ms per second — a 5× saving, worth 16 ms of CPU every second in this model.
:::
::::

:::note{#recap-why title="Recap" depth="quick"}
A thread is the execution unit inside a process's resource container. Creating and switching threads is far cheaper than processes because nothing about the address space is duplicated. GATE's shared/private questions reduce to: address space → shared, CPU state → private.
:::

## What threads share and what each keeps private

:::intuition{#shared-private title="One pantry, many cutting boards" depth="standard"}
Back to the kitchen: the pantry, the stoves and the order tickets are shared by all cooks — one pantry. But each cook's cutting board with their chopped onions is theirs alone; another cook never reaches onto it. In the same way, all threads of a process read and write the **same** memory (globals, heap), while each thread's **stack** holds its own local variables and return addresses.
:::

:::definition{#shared-private-def term="Shared vs private resources of a process" depth="standard"}
The threads of one process **share**: the code (text) segment, the data segment (global variables), the heap, the open files and other OS resources (the file-descriptor table, signal handlers, the PID), and the address space itself — one page table. Each thread **keeps private**: its own stack, its register set (including the program counter and stack pointer), its thread id, its thread-local storage and (in POSIX) its own signal mask.
:::

:::viz{#two-stacks-viz spec="os-threads-two-stacks" mode="animate" depth="standard"}
:::

The animation runs the exact pthread program shown later in this lesson: T1 and T2 both execute `shared += 100`, each pushing frames on its **own** stack, both writing the **same** shared variable. Because `main` joins each thread before starting the next, the output is deterministic: 100, then 200, then 200.

:::table{#shared-table title="The shared/private split" depth="standard"}
| Resource | Shared by all threads? | Why |
|:--|:--:|:--|
| Code (text) segment | yes | one copy of the program |
| Global variables (data segment) | yes | one copy in the address space |
| Heap | yes | one allocator, one address space |
| Open files / fd table | yes | per-process resource |
| Address space / page table | yes | the process owns one |
| Stack | **no** | per-thread call frames |
| Registers | **no** | per-thread CPU state |
| Program counter | **no** | each thread is at its own instruction |
| Thread id, thread-local storage | **no** | per-thread identity |
:::

:::trap{#trap-stack title="Threads do NOT share the stack" depth="standard"}
The most common wrong answer in GATE: "all threads share a common stack" (it is literally option C of GATE 2024 — false). Each thread gets its own stack at creation, so local variables and function calls never clash. Only if a programmer deliberately passes a pointer into another thread's stack do they interact — and that is a bug farm.
:::

**Why it matters in GATE:** 2017-1, 2017-2, IT 2004 and 2024 all test this table. **Common mistake:** answering "heap is not shared" or "globals are not shared" — both live in the data/heap area of the shared address space.

:::viz{#pyq-2017-viz spec="os-threads-pyq-2017" mode="animate" depth="standard"}
:::

GATE 2017 (paper 2) asks which of program counter, stack, address space, registers are shared by all threads — only the address space. Revise the table and the scene above:

:::pyq{id="cse-2017-2-cs-7" tests="shared-private-def,shared-table,trick-shared" depth="standard"}
:::

GATE 2017 (paper 1) asks whether threads share global variables and the heap — they share both:

:::pyq{id="cse-2017-1-cs-18" tests="shared-private-def,trick-shared" depth="standard"}
:::

IT 2004 asks which is NOT shared — the stack:

:::pyq{id="it-2004-it-14" tests="shared-private-def,trap-stack" depth="standard"}
:::

GATE 2024 ties it together: threads are not protected from each other by default, because they share memory:

:::viz{#pyq-2024-viz spec="os-threads-pyq-2024" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-14" tests="shared-private-def,trap-stack,thread-costs" depth="standard"}
:::

::::example{#ex-shared-classify level="easy" title="Classify five items" depth="quick"}
For each of these, say shared or private for the threads of one process: (a) a global array `int a[100]`; (b) a local variable inside a function; (c) an open file descriptor; (d) the return address of a function call; (e) a `static` variable inside a function.

:::step{why="Ask where each item lives: address space → shared, CPU state/stack → private."}
Globals and statics live in the data segment; locals and return addresses live on the stack; fds are process resources.
:::

:::step{why="Apply the rule item by item."}
(a) shared, (b) private, (c) shared, (d) private, (e) shared.
:::

:::answer
(a), (c), (e) shared; (b), (d) private. Note the trap inside (e): `static` changes lifetime, not location — it still lives in the data segment, shared by all threads.
:::
::::

::::example{#ex-two-stacks-trace level="medium" title="Two threads, one shared variable" depth="standard"}
T1 runs `shared += 100; printf(...)` then returns; main joins T1, then T2 runs the same code. If `shared` starts at 0, what are the three printed lines?

:::step{why="T1 adds 100 first and prints; main's join makes the order deterministic."}
`thread 1: shared = 100`.
:::

:::step{why="T2 then adds another 100 to the same cell and prints."}
`thread 2: shared = 200`, then `main: shared = 200`.
:::

:::answer
The three lines are `thread 1: shared = 100`, `thread 2: shared = 200`, `main: shared = 200` — the exact output of the pthread program below, re-run with gcc in this lesson's check.
:::
::::

::::example{#ex-classify-2 level="medium" title="Classify five more items" depth="standard"}
For threads of one process, say shared or private: (a) a buffer returned by `malloc`; (b) a function parameter; (c) a `FILE *` opened by `main`; (d) a loop counter inside a function; (e) a `static` local variable.

:::step{why="malloc allocates from the one shared heap; parameters and loop counters are locals on the thread's own stack; the FILE* lives in the shared fd table."}
(a) shared, (b) private, (c) shared, (d) private.
:::

:::step{why="A static local keeps its value across calls, so it must live in the data segment — one shared copy."}
(e) shared.
:::

:::answer
(a), (c), (e) shared; (b), (d) private. Two traps in one: malloc memory is shared even though the pointer variable itself is private, and static is shared even though it is declared inside a function.
:::
::::

::::example{#ex-stack-memory level="easy" title="What 50 stacks cost" depth="quick"}
Each thread is created with a 1 MB stack. A process runs 50 threads. How much stack memory do they use in total, and how large is the page table they all share (4 MB address space, 4 KB pages, 8-byte entries)?

:::step{why="Stacks are per thread: total stack memory = count × per-thread stack."}
$50 \\times 1\\ \\text{MB} = 50$ MB of stacks.
:::

:::step{why="The page table is per process: one table, shared by all 50 threads."}
$4\\ \\text{MB} / 4\\ \\text{KB} = 1024$ entries; $1024 \\times 8\\ \\text{B} = 8192$ B — a single 8 KB page table for all 50 threads.
:::

:::answer
50 MB of stacks but only one 8192-byte page table — the per-thread cost is the stack, not the address space.
:::
::::

:::note{#recap-shared title="Recap" depth="quick"}
Shared: everything in the address space (code, globals, heap, files). Private: stack, registers, PC, thread-local data. Sharing memory is what makes threads cheap to create and able to communicate for free — and, as the synchronisation chapter will show, what makes them dangerous without locks.
:::

## The benefits of threads

:::intuition{#benefits title="Four things a second cook buys you" depth="standard"}
One cook in the kitchen is slow to respond when a big order arrives, cannot use the second stove, and re-buys the whole kitchen for every new cook. Four cooks sharing one kitchen: orders get answered immediately (responsiveness), the pantry is used once (resource sharing), hiring a cook is cheap (economy), and with four stoves the kitchen really does four times the work (scalability).
:::

The textbooks list exactly four benefits of multithreading, and GATE statements are built from them:

1. **Responsiveness.** A program can keep running even if part of it is blocked. A browser keeps responding to clicks while one tab downloads a file, because the UI runs on a different thread.
2. **Resource sharing.** Threads share the process's memory and resources automatically. Processes can share only through explicit IPC (pipes, shared memory) — the next lesson.
3. **Economy.** Creating and switching threads is cheaper than processes: no address space is duplicated, and a same-process switch does not change the page table.
4. **Scalability.** On a multiprocessor, threads of one process can run truly in parallel on different CPUs — a single-threaded process can use only one CPU no matter how many exist.

:::viz{#create-cost-viz spec="os-threads-create-cost" mode="animate" depth="standard"}
:::

:::trick{#trick-cost title="Shortcut: compare costs as ratios" depth="standard"}
When a GATE-style question gives costs (or you use typical ones), never compute absolute times unless asked — compute the **ratio**. Here: create ratio $= 1000/50 = 20$, switch ratio $= 10/2 = 5$. *Worked use:* "how many times cheaper is a thread switch than a process switch?" is answered by $10/2 = 5$ directly, no other numbers needed.
:::

::::example{#ex-benefit-economy level="medium" title="Setup and switching on a busy server" depth="standard"}
A server handles requests by creating one worker per request and later switching between 5000 pairs of workers. Using fork = 1000 µs, pthread_create = 50 µs, process switch = 10 µs, thread switch = 2 µs: compare the total setup cost and the total switch cost.

:::step{why="Setup: 1000 creates at each cost."}
Processes: $1000 \\times 1000\\ \\mu s = 1.0$ s. Threads: $1000 \\times 50\\ \\mu s = 0.05$ s.
:::

:::step{why="Switching: 5000 switches at each cost."}
Processes: $5000 \\times 10\\ \\mu s = 50{,}000\\ \\mu s = 0.05$ s. Threads: $5000 \\times 2\\ \\mu s = 10{,}000\\ \\mu s = 0.01$ s.
:::

:::answer
Setup: 1.0 s vs 0.05 s (20×). Switching: 0.05 s vs 0.01 s (5×). Both numbers come straight from the ratios 20 and 5.
:::
::::

::::example{#ex-scalability level="medium" title="Parallelism on four CPUs" depth="standard"}
A compute job is split into 4 equal independent parts. On one CPU it takes 40 s. A single-threaded process runs on a 4-CPU machine; a 4-thread process (one-to-one model) runs on the same machine. What are the two makespans (ideal case)?

:::step{why="A single-threaded process can occupy only one CPU, however many exist."}
Single-threaded: 40 s — the other 3 CPUs are useless to it.
:::

:::step{why="Four threads of one process can be scheduled on four CPUs at once (one-to-one model), so the work divides by 4."}
4 threads: $40/4 = 10$ s.
:::

:::answer
40 s vs 10 s — a 4× speedup, possible only because the threads share one address space and can run in parallel. This is benefit 4, and it is exactly what many-to-one CANNOT do (next sections).
:::
::::

**Why it matters in GATE:** statements like "kernel threads can be scheduled on different processors" (2007) and "related kernel threads can run in parallel" are these benefits rephrased. **Common mistake:** claiming user-level threads give multiprocessor parallelism — with one kernel thread behind them, they cannot.

::::example{#ex-economy-day level="medium" title="One day of a web server" depth="standard"}
A web server handles 10000 requests a day, creating one worker per request. With `fork()` at 1000 µs per worker the creation cost alone is one value; with `pthread_create` at 50 µs it is another. What are the two totals, and what is saved?

:::step{why="Total = requests × per-create cost."}
Processes: $10000 \\times 1000\\ \\mu s = 10^{7}\\ \\mu s = 10$ s. Threads: $10000 \\times 50\\ \\mu s = 5 \\times 10^{5}\\ \\mu s = 0.5$ s.
:::

:::step{why="The saving is the difference of the two totals — the 20× create ratio applied to the whole day."}
Saved: $10 - 0.5 = 9.5$ s per day, before counting the memory saved (0 page tables copied).
:::

:::answer
10 s vs 0.5 s — 9.5 s of pure setup saved every day by threading the server.
:::
::::

::::example{#ex-responsiveness level="easy" title="The browser that stays alive" depth="quick"}
A browser runs its UI on one thread and a file download on another. The download blocks for 3 s waiting for the network. For how long is the UI unable to respond to clicks, in each design?

:::step{why="With two threads, the download thread blocks alone; the UI thread keeps running on the CPU."}
Threaded: the UI never stops — 0 s unresponsive.
:::

:::step{why="With a single thread, the one thread is inside the blocking read for the whole 3 s, so the UI freezes too."}
Single-threaded: 3 s unresponsive.
:::

:::answer
0 s vs 3 s — this is benefit 1 (responsiveness), and the reason every interactive program is multithreaded.
:::
::::

:::note{#recap-benefits title="Recap" depth="quick"}
Four benefits: responsiveness, resource sharing, economy (create 20×, switch 5× cheaper in our model), scalability (real parallelism on multiprocessors — only with kernel threads).
:::

## The costs and dangers of threads

:::intuition{#costs title="The shared pantry has no walls" depth="standard"}
Because threads share memory, there are no walls between them: any thread can overwrite any variable another thread is using. Processes are protected from each other by their separate address spaces; threads are not. Sharing buys free communication and paid-for danger.
:::

:::definition{#thread-costs term="Costs of threads" depth="standard"}
Threads are not free: (1) **no protection between threads** — one thread's bug can corrupt another's data, since there is no memory protection between them; (2) **synchronization is the programmer's job** — shared data needs locks, and the next chapters are entirely about that; (3) a blocking system call's effect depends on the thread model (user-level: the whole process can block); (4) debugging is harder — the interleaving of threads is not deterministic; (5) one thread's `exit` or fatal error can take down the whole process.
:::

:::viz{#race-viz spec="os-threads-counter-race" mode="animate" depth="standard"}
:::

The animation shows the classic **lost update**: `shared++` is really *load, add, store*, and if T1 loads before T2 stores, one increment disappears. The final value is 1 instead of 2. This is not a toy — it is the reason the synchronisation chapter exists.

::::example{#ex-lost-update level="medium" title="Predict the final value" depth="standard"}
`shared = 0`. T1 and T2 each execute one increment, compiled as load/add/store. The actual interleaving is: T1 load, T2 load, T2 add, T2 store, T1 add, T1 store. What is the final value of `shared`, and how many updates were lost?

:::step{why="Track the registers: T1 loads 0; T2 loads 0; T2 adds (r2=1) and stores → shared=1."}
After T2's store: shared = 1, r1 = 0, r2 = 1.
:::

:::step{why="T1 adds to its stale r1=0 → r1=1, and stores → shared=1 again. T2's update is gone."}
Final: shared = 1; lost updates = 2 − 1 = 1.
:::

:::answer
Final value 1, one lost update. Run the same increments with each thread finishing before the other starts (or under a lock) and the result is 2 with 0 lost — the check script runs both schedules and asserts both.
:::
::::

::::example{#ex-protection level="easy" title="Are threads protected from each other?" depth="quick"}
True or false: the threads of one process are, by default, protected from each other the way processes are.

:::step{why="Protection between processes comes from separate address spaces; threads share one address space, so there is nothing to protect them with."}
False — any thread can write any shared variable.
:::

:::step{why="GATE 2024's only true statement is exactly this: no protection between threads by default."}
The correct choice says "not protected from each other by default".
:::

:::answer
False. Memory protection exists between processes, not between the threads of one process.
:::
::::

:::trap{#trap-race title="A join is not a lock" depth="standard"}
Joining a thread (waiting for it to finish) makes output deterministic, but it does **not** make shared access safe — the lost update above happens even with joins if both threads run *concurrently*. Only synchronization (mutexes, semaphores — next chapter) fixes it.
:::

::::example{#ex-lost-update-3 level="gate" title="Three threads, all stale loads" depth="standard"}
`shared = 0`. Three threads T1, T2, T3 each perform one increment (load/add/store). The interleaving is: T1 load, T2 load, T3 load, T3 add, T3 store, T2 add, T2 store, T1 add, T1 store. What is the final value, and how many updates are lost?

:::step{why="All three loads read 0 before any store happens, so every register holds 0 when the adds run."}
After the loads: r1 = r2 = r3 = 0. Each add makes its register 1; each store writes 1.
:::

:::step{why="The last store wins: shared = 1. Three increments ran, so lost = 3 − 1 = 2."}
Final: shared = 1; lost updates = 2.
:::

:::answer
1, with 2 lost updates — the check script runs this exact schedule through the same simulator as the two-thread scene and asserts (1, 2).
:::
::::

::::example{#ex-exit-process level="easy" title="One thread calls exit()" depth="quick"}
A process has three threads. T2 calls `exit(0)` while T1 and T3 are mid-computation. What happens to T1 and T3?

:::step{why="exit() terminates the whole process, not just the calling thread — unlike a return or pthread_exit."}
T1 and T3 are killed immediately, mid-work; their partial results are lost.
:::

:::step{why="This is one of the costs of sharing: one thread's fatal call takes down everyone."}
The process ends with status 0.
:::

:::answer
The whole process exits; T1 and T3 die with it. (A thread that wants to end only itself uses return or pthread_exit.)
:::
::::

:::note{#recap-costs title="Recap" depth="quick"}
Threads cost you protection and determinism; in exchange you get cheap communication and parallelism. Every shared variable is a promise to synchronize — that promise is the next chapter.
:::

## User-level vs kernel-level threads

:::intuition{#ult-klt title="Who keeps the rota?" depth="standard"}
A club of 30 members can keep its own rota in a notebook (the club's secretary schedules who speaks at meetings — the clubhouse management knows nothing about it). Or the clubhouse manager can keep the rota and schedule everyone personally. The first is fast and private but the manager cannot help if the secretary is stuck; the second is slower to change but each member can be handled individually.
:::

The single most important design choice in threading is **who manages the threads**: a library in user space, or the kernel.

:::definition{#ult-def term="User-level threads (ULT)" depth="standard"}
**User-level threads** are managed entirely by a **thread library in user space**. The kernel knows nothing about them: to the kernel the process looks like one ordinary single-threaded process. Creation, switching, scheduling and synchronization of user threads are all done by library code running in user mode — no system call, no mode switch. The classic model is **many-to-one**: many user threads multiplexed onto one kernel thread.
:::

:::definition{#klt-def term="Kernel-level threads (KLT)" depth="standard"}
**Kernel-level threads** (kernel-supported threads) are managed **directly by the kernel**. Creating, switching, scheduling and blocking a thread are kernel operations. The classic model is **one-to-one**: each user thread maps to a kernel thread. Linux (pthreads), Windows and macOS use this.
:::

:::viz{#ult-block-viz spec="os-threads-ult-block" mode="animate" depth="standard"}
:::

:::viz{#klt-block-viz spec="os-threads-klt-block" mode="animate" depth="standard"}
:::

:::table{#ult-klt-table title="User-level vs kernel-level threads" depth="standard"}
| Property | User-level (many-to-one) | Kernel-level (one-to-one) |
|:--|:--|:--|
| Managed by | user-space library | the kernel |
| Kernel sees | one process | each thread individually |
| Create/switch cost | fast (no kernel entry) | slower (mode switch) |
| Blocking system call | blocks the WHOLE process | blocks only that thread |
| Multiprocessor parallelism | none (one kernel thread) | yes, true parallelism |
| Examples | green threads, GNU Pth | Linux pthreads, Windows threads |
:::

**Why it matters in GATE:** 2004, 2007 and 2014 are exactly this table turned into statements. **Common mistake:** saying "context switch is faster with kernel-supported threads" — it is the opposite: the kernel switch pays a mode change (GATE 2004 statement 1 is false for this reason).

:::trick{#trick-ult-klt title="Shortcut: ask 'who would notice a block?'" depth="standard"}
To decide what a blocking call does, ask who manages the thread. User-level → the kernel sees one entity, so blocking it blocks everything. Kernel-level → the kernel blocks just that thread. *Worked use:* GATE 2007 option D ("blocking one kernel thread blocks all related threads") fails this test — kernel threads are independent, so D is the FALSE statement and the key.
:::

GATE 2004 asks which statements about user-level and kernel-supported threads are true — revise the table and the two blocking scenes:

:::viz{#pyq-2004-viz spec="os-threads-pyq-2004" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2004-cs-11" tests="ult-def,klt-def,ult-klt-table,trick-ult-klt" depth="standard"}
:::

GATE 2007 asks for the single FALSE statement — the blocking-behaviour row is the one to check:

:::viz{#pyq-2007-viz spec="os-threads-pyq-2007" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2007-cs-17" tests="klt-def,ult-klt-table,trick-ult-klt" depth="standard"}
:::

GATE 2014-1 asks which statement is FALSE; the code-segment row of the shared table decides it:

:::pyq{id="cse-2014-1-cs-20" tests="shared-private-def,klt-def,ult-klt-table" depth="standard"}
:::

GATE 2011 asks what the OS keeps per thread — the per-thread data structures are the thread id, the CPU register state and the stack, but **not** virtual-memory state, which belongs to the process:

:::pyq{id="cse-2011-cs-16" tests="thread-def,shared-private-def" depth="standard"}
:::

::::example{#ex-ult-scenario level="medium" title="A user-level thread blocks on read" depth="standard"}
A process runs 3 user-level threads (many-to-one). U2 calls `read()` on a slow socket and blocks. Which threads can run while the read is pending?

:::step{why="In many-to-one all user threads ride on the single kernel thread; the kernel blocks that one entity, so nobody in the process runs."}
None — U1, U2 and U3 are all blocked; the whole process waits.
:::

:::step{why="The library cannot help: it runs in user space and the kernel has already parked the only kernel thread, so the same result holds whichever thread made the call."}
All three user threads are blocked, whoever called read().
:::

:::answer
None. This is GATE 2004 statement 2 and the key weakness of user-level threads.
:::
::::

::::example{#ex-klt-scenario level="easy" title="A kernel thread blocks on read" depth="quick"}
Same situation, but the 3 threads are kernel-level (one-to-one). U2 blocks on `read()`. Which threads can run?

:::step{why="The kernel blocks only K2; K1 and K3 stay ready and keep the CPU busy."}
U1 and U3.
:::

:::step{why="Exactly one kernel thread is blocked — the one that made the call — and the other two keep running; blocking is private to the caller."}
K2 is the only blocked thread.
:::

:::answer
U1 and U3 keep running — blocking is private to the calling kernel thread.
:::
::::

::::example{#ex-ult-parallel level="gate" title="Parallelism check on a multiprocessor" depth="standard"}
A machine has 4 CPUs. Process P has 8 user-level threads (many-to-one). Process Q has 8 kernel-level threads (one-to-one). At most how many CPUs can each process use at the same instant?

:::step{why="Many-to-one: 8 user threads share ONE kernel thread → one CPU."}
P can use 1 CPU.
:::

:::step{why="One-to-one: 8 kernel threads can be placed on 4 CPUs, 4 running at a time (up to min(8,4))."}
Q can use up to 4 CPUs at once.
:::

:::answer
P: 1; Q: 4. Parallelism of user-level threads is bounded by their single kernel thread.
:::
::::

::::example{#ex-ult-switch-count level="easy" title="How many ULT switches per KLT switch?" depth="quick"}
A user-level thread switch costs 0.5 µs (pure library code); a kernel-level thread switch costs 2 µs (mode change). How many user-level switches fit into one kernel-level switch?

:::step{why="Divide the kernel-switch cost by the user-switch cost."}
$2 / 0.5 = 4$.
:::

:::step{why="So the kernel switch is 4× slower here — the opposite of the common wrong claim (GATE 2004 statement 1)."}
One KLT switch = 4 ULT switches.
:::

:::answer
4 — user-level switches are faster because they never enter the kernel.
:::
::::

::::example{#ex-klt-create-bulk level="medium" title="Creating 200 threads in each model" depth="standard"}
A program creates 200 threads. In one-to-one each creation is a kernel operation at 50 µs; in many-to-one each is a library operation at 1 µs. Compare the creation totals — then name the price many-to-one pays.

:::step{why="Total = count × per-create cost."}
One-to-one: $200 \\times 50\\ \\mu s = 10000\\ \\mu s = 10$ ms. Many-to-one: $200 \\times 1\\ \\mu s = 200\\ \\mu s = 0.2$ ms.
:::

:::step{why="Many-to-one is 50× cheaper to create here, but its single kernel thread means any blocking system call stops all 200 threads."}
The price is blocking behaviour, not creation cost.
:::

:::answer
10 ms vs 0.2 ms — but many-to-one pays with whole-process blocking and no parallelism.
:::
::::

:::note{#recap-ult-klt title="Recap" depth="quick"}
ULT: library-managed, invisible to the kernel, fast switches, but a blocking call blocks the whole process and no multiprocessor parallelism. KLT: kernel-managed, per-thread blocking, true parallelism, but every switch costs a kernel entry. GATE 2004/2007/2014 are this table.
:::

## The three multithreading models

:::intuition{#models-intro title="Mapping cooks to stoves" depth="standard"}
You have some cooks (user threads) and some stoves with a manager's key (kernel threads). You can give all cooks one stove key to share (many-to-one), give every cook their own stove key (one-to-one), or give a few stove keys to a pool of cooks (many-to-many). The mapping decides who blocks whom and how many stoves you can really use.
:::

:::viz{#many-to-one-viz spec="os-threads-many-to-one" mode="animate" depth="standard"}
:::

:::definition{#many-to-one term="Many-to-one model" depth="standard"}
Many user-level threads are mapped to **one** kernel thread. Thread management is done by the library in user space; the kernel schedules only the single process. If any thread makes a blocking system call, the whole process blocks. And because only one kernel thread exists, the process cannot benefit from multiprocessors.
:::

:::viz{#one-to-one-viz spec="os-threads-one-to-one" mode="animate" depth="standard"}
:::

:::definition{#one-to-one term="One-to-one model" depth="standard"}
Each user-level thread maps to **one** kernel thread. It gives more concurrency: a blocking call blocks only its own thread, and threads can run in parallel on multiprocessors. The cost: creating a user thread now requires creating a kernel thread, which is more expensive, and with very many threads the kernel's thread tables become a burden.
:::

:::viz{#many-to-many-viz spec="os-threads-many-to-many" mode="animate" depth="standard"}
:::

:::definition{#many-to-many term="Many-to-many model" depth="standard"}
**Many** user-level threads are multiplexed onto a **smaller or equal** number of kernel threads (sometimes called light-weight processes, LWPs). The number of kernel threads can be tuned to the application (e.g. one per CPU). A blocking call blocks only the LWP it runs on, and the library can re-map its user threads onto the remaining LWPs; parallelism is real but bounded by the number of kernel threads. A **two-level model** variant binds some user threads permanently to LWPs and multiplexes only the rest.
:::

:::table{#models-table title="The three models compared" depth="standard"}
| Model | User threads → kernel threads | Blocking call | Parallelism | Used by |
|:--|:--|:--|:--|:--|
| Many-to-one | many → 1 | blocks whole process | none | green threads, GNU Pth |
| One-to-one | 1 → 1 | blocks that thread only | up to #CPUs | Linux, Windows, macOS |
| Many-to-many | many → m ≤ n | blocks one LWP's group | up to m | older Solaris, Windows fibers |
:::

::::example{#ex-model-map level="easy" title="How many kernel threads?" depth="quick"}
A process has 5 user threads. Under many-to-one, one-to-one, and many-to-many with 2 LWPs, how many kernel-level entities serve it?

:::step{why="The model definitions give the mapping directly: 1, n, min(n, m)."}
many-to-one: 1; one-to-one: 5; many-to-many: min(5, 2) = 2.
:::

:::step{why="The same mapping formula gives all three: 1, n, and min(n, m) — and the lesson's check script recomputes exactly these three numbers for 5 user threads."}
Kernel-level entities: 1, 5, 2.
:::

:::answer
1, 5, and 2 respectively — the check script computes the same mapping for these numbers.
:::
::::

::::example{#ex-m2m-block level="gate" title="One LWP blocks in many-to-many" depth="standard"}
A many-to-many process has 4 user threads U1–U4 on 2 LWPs (U1, U2 on LWP1; U3, U4 on LWP2). U1 calls a blocking `read()`. What happens?

:::step{why="The kernel blocks LWP1 only; U2 was multiplexed on it, so the library re-maps U2 onto LWP2."}
LWP1 blocks; U2 moves to LWP2; U3 and U4 are unaffected.
:::

:::step{why="Parallelism now is bounded by the remaining LWPs: one CPU's worth."}
The process can still use 1 LWP (≈ 1 CPU) while the read is pending.
:::

:::answer
Only LWP1 blocks; the library reschedules U2 onto LWP2, so the other three threads keep running on one kernel thread.
:::
::::

:::trick{#trick-models title="Shortcut: parallelism = number of kernel threads" depth="standard"}
Whatever the model, the number of CPUs a process can use at once equals the number of **kernel-level** entities it has (1 for many-to-one, n for one-to-one, m for many-to-many). *Worked use:* "8 user threads, many-to-one, 4 CPUs" → 1 CPU used; "8 user threads, one-to-one" → min(8, 4) = 4.
:::

::::example{#ex-m2m-cpus level="medium" title="CPUs usable in many-to-many" depth="standard"}
A process has 10 user threads multiplexed onto 3 LWPs, on an 8-CPU machine. At most how many CPUs can it use at the same instant?

:::step{why="Parallelism is bounded by the kernel-level entities: min(#LWPs, #CPUs)."}
$\\min(3, 8) = 3$ CPUs.
:::

:::step{why="The 10 user threads are library-scheduled onto the 3 LWPs; the kernel places only those 3."}
7 user threads would still wait — the LWPs are the bottleneck.
:::

:::answer
3 CPUs — many-to-many parallelism never exceeds the number of kernel threads.
:::
::::

::::example{#ex-two-level level="gate" title="The two-level model" depth="standard"}
A process uses the two-level model: 6 user threads, of which 2 are bound permanently to their own LWPs and the remaining 4 are multiplexed onto 2 more LWPs. How many kernel threads exist, and how many CPUs can the process use at once on a 4-CPU machine?

:::step{why="Two-level = some 1-to-1 bindings plus a many-to-many pool: kernel threads = 2 bound + 2 pool = 4."}
Kernel threads = 4.
:::

:::step{why="Usable CPUs = min(kernel threads, CPUs) = min(4, 4)."}
CPUs usable = 4.
:::

:::answer
4 kernel threads, up to 4 CPUs — the bound threads keep their LWP even if they block, and the pool gives bounded extra parallelism.
:::
::::

:::note{#recap-models title="Recap" depth="quick"}
Many-to-one: cheap, blocks all, no parallelism. One-to-one: kernel-managed, per-thread blocking, real parallelism, pricier. Many-to-many: pool of LWPs, bounded parallelism, local blocking, more complex. GATE's model questions reduce to the mapping and the blocking behaviour.
:::

## POSIX threads in practice: pthread_create and pthread_join

:::intuition{#pthreads title="Hiring and waiting for a cook" depth="standard"}
`pthread_create` is the hiring: you hand the new thread its starting routine and one argument, and it starts running concurrently with you. `pthread_join` is the waiting: you block until that specific thread has finished, optionally collecting its return value. Without a join, `main` may exit and kill the whole process while its threads are still working.
:::

:::definition{#pthreads-def term="The pthread API" depth="standard"}
The POSIX thread library (`#include <pthread.h>`, link with `-pthread`) provides: `pthread_create(&tid, attr, start_routine, arg)` — creates a thread running `start_routine(arg)`, returns 0 on success; `pthread_join(tid, &retval)` — blocks the caller until thread `tid` terminates and optionally receives its return value; `pthread_exit(retval)` — terminates the calling thread; `pthread_self()` — the caller's thread id. A thread also ends by returning from its start routine.
:::

Here is a complete, small program. Both threads update the same global `shared`; each has its own local `id` on its own stack:

```c
#include <stdio.h>
#include <pthread.h>

int shared = 0;                    /* data segment: every thread sees this */

void *worker(void *arg) {
    int id = *(int *)arg;          /* private copy: on this thread's stack */
    shared += 100;                 /* both threads update the SAME variable */
    printf("thread %d: shared = %d\n", id, shared);
    return NULL;                   /* ending a thread: return or pthread_exit */
}

int main(void) {
    pthread_t t1, t2;
    int a = 1, b = 2;
    pthread_create(&t1, NULL, worker, &a);   /* t1 runs worker(&a) */
    pthread_join(t1, NULL);                   /* main waits for t1 to finish */
    pthread_create(&t2, NULL, worker, &b);
    pthread_join(t2, NULL);
    printf("main: shared = %d\n", shared);
    return 0;
}
```

```text
thread 1: shared = 100
thread 2: shared = 200
main: shared = 200
```

The output is deterministic because `main` joins T1 before creating T2. (This exact program is compiled with `gcc -Wall -Werror -pthread` and its output asserted in this lesson's check script.)

And here is the companion program showing that locals live on separate stacks:

```c
#include <stdio.h>
#include <pthread.h>

void *worker(void *arg) {
    int id = *(int *)arg;
    int local = id * 10;   /* a local: stored on THIS thread's own stack */
    printf("thread %d: local = %d\n", id, local);
    return NULL;
}

int main(void) {
    pthread_t t1, t2;
    int a = 1, b = 2;
    pthread_create(&t1, NULL, worker, &a);
    pthread_join(t1, NULL);
    pthread_create(&t2, NULL, worker, &b);
    pthread_join(t2, NULL);
    printf("main: each thread used its own stack\n");
    return 0;
}
```

```text
thread 1: local = 10
thread 2: local = 20
main: each thread used its own stack
```

:::viz{#pthread-viz spec="os-threads-pthread" mode="animate" depth="standard"}
:::

:::trap{#trap-arg-life title="The argument must outlive the thread" depth="standard"}
`pthread_create` passes the argument **by pointer**. If you pass `&local_of_main` and main's local goes out of scope before the thread reads it, the thread reads garbage. Pass a pointer to something that lives (a global, the heap, or a main local that outlives the join) — as the program above does by joining before `a`/`b` are reused.
:::

:::trick{#trick-join-order title="Shortcut: join before reuse for deterministic output" depth="standard"}
In exam questions that ask you to *predict printed output*, joins are what make the order fixed. If two threads print without a join between them, either order is possible and the question would be unfair — so GATE-style programs join first. *Worked use:* in the program above, join(t1) before create(t2) forces "thread 1" before "thread 2".
:::

**Why it matters in GATE:** pthread questions ask you to predict output or count threads; the rules are: create starts the thread concurrently, join waits, return/pthread_exit ends it, and the argument is a pointer. **Common mistake:** forgetting that `main` returning kills all threads — a missing join can truncate output.

::::example{#ex-pthread-output level="gate" title="Predict the output" depth="standard"}
In the first program above, what exactly is printed, in what order, and why is the order fixed?

:::step{why="T1 is created and joined before T2 is even created, so T1's printf strictly precedes T2's."}
Order: `thread 1: shared = 100`, then `thread 2: shared = 200`, then `main: shared = 200`.
:::

:::step{why="shared is one global: T1's += 100 makes it 100, T2's makes it 200, and main prints the same cell."}
Values: 100, 200, 200.
:::

:::answer
Exactly the three lines in the ```text block above — the check script compiles and runs the program and asserts this output byte for byte.
:::
::::

::::example{#ex-pthread-count level="medium" title="How many threads exist?" depth="quick"}
A program calls `pthread_create` twice in `main` and each created thread calls `pthread_create` once more (no joins). How many threads exist at the peak, including main?

:::step{why="main creates 2; each of those 2 creates 1 more: 1 + 2 + 2 = 5."}
Peak thread count = 5.
:::

:::step{why="Without joins, every created thread gets to run its own create before the peak is measured."}
The tree is main → 2 children → 2 grandchildren.
:::

:::answer
5 threads (main + 2 first-level + 2 second-level). Without joins the peak is reached when all creates have run.
:::
::::

::::example{#ex-pthread-arg level="medium" title="Why the cast?" depth="standard"}
Why does the worker do `int id = *(int *)arg;` instead of `int id = arg;`?

:::step{why="start_routine receives a single void* — a generic pointer. Dereferencing it as int* recovers the int the caller passed by address."}
`arg` is the address `&a`; `*(int *)arg` is the value `a`.
:::

:::step{why="The cast is needed because void* carries no type; passing several values means passing a pointer to a struct instead."}
One pointer, one cast — that is the whole protocol.
:::

:::answer
Because the API passes one generic `void *`; to pass an int you pass its address and cast back. Passing several values needs a struct.
:::
::::

::::example{#ex-pthread-nojoin level="medium" title="No join: what can be printed?" depth="standard"}
main creates two threads that each print one distinct line, then returns immediately without joining either. Which outputs are possible?

:::step{why="main returning runs exit(), which kills the process — possibly before either thread prints."}
Any prefix of the two lines is possible: nothing, line A, line B, or both.
:::

:::step{why="If both print, either order is possible because there is no join fixing the sequence."}
So the possible outputs are: empty, A only, B only, A then B, B then A.
:::

:::answer
Any of those five — that is why exam questions join before predicting output, and why real programs join before main returns.
:::
::::

::::example{#ex-pthread-ret level="medium" title="Collecting a return value with join" depth="standard"}
A worker thread ends with `return (void *)(long)42;`. main calls `pthread_join(t, &ret)` with `void *ret` and prints the collected value as an integer. What is printed?

:::step{why="Returning from the start routine passes the value to join, exactly like pthread_exit(ret)."}
join stores the pointer at &ret.
:::

:::step{why="Casting back: (long)ret = 42."}
main prints 42.
:::

:::answer
42 — join's second argument is how a thread hands a result back to its joiner.
:::
::::

### Beyond the core API: pools, cancellation, TLS, scheduler activations

Real programs rarely create one thread per task by hand. A **thread pool** creates a fixed set of workers once and hands them tasks from a queue — this avoids the per-task create cost and bounds the number of threads (the one-to-one model does not scale to thousands of kernel threads). **Cancellation** lets one thread ask another to terminate (`pthread_cancel`); the target can defer it until a cancellation point, which matters for cleaning up locks and memory. **Thread-local storage** (`__thread`, `pthread_key_create`) gives each thread its own copy of a variable — POSIX `errno` is per-thread for exactly this reason. And **scheduler activations** (historically Solaris) let the kernel tell the user-space library about events (a thread blocked, an extra CPU available) so the many-to-many mapping can be adjusted without a system call per event.

:::note{#recap-pthreads title="Recap" depth="quick"}
`pthread_create(&t, NULL, fn, &arg)` starts fn concurrently; `pthread_join(t, NULL)` waits for it; return or `pthread_exit` ends it; the argument is a pointer and must outlive the thread. Joins make output deterministic.
:::

## What a thread context switch saves

:::intuition{#ctx-switch title="Changing cooks, same kitchen" depth="standard"}
When the kitchen switches from cook T1 to cook T2, you write down where T1's recipe was (program counter), where their cutting board pile is (stack pointer) and what's in their hands (registers). You do **not** re-label the pantry — the kitchen, the pantry and the tickets are the same for both cooks. Switching kitchens (processes) would require re-labelling everything.
:::

:::definition{#ctx-switch-def term="Thread context switch" depth="standard"}
Switching the CPU from thread T1 to thread T2 **of the same process** saves and restores only the **CPU state**: the program counter, the stack pointer, the general-purpose registers and the flags. The **address-space state** — page-table base register, open files, the page table itself — is identical for both threads and is **not** touched. A switch between processes additionally saves the address-space state (page-table base register, kernel stack), which is why it is slower and flushes the TLB.
:::

:::viz{#pyq-2023-viz spec="os-threads-pyq-2023" mode="animate" depth="standard"}
:::

GATE 2023 asks exactly this — which of page-table base register, stack pointer, program counter, general-purpose registers must be saved on a T1→T2 switch within one process. Revise the definition and the scene:

:::pyq{id="cse-2023-cs-12" tests="ctx-switch-def,thread-def" depth="standard"}
:::

::::example{#ex-switch-save level="gate" title="What is saved, what is not" depth="standard"}
A CPU switches from thread T1 to thread T2 of the same process. Classify: (a) program counter, (b) page-table base register, (c) stack pointer, (d) general-purpose registers, (e) the open-file table.

:::step{why="CPU state is per thread and must be saved: PC, SP, registers."}
Saved: (a), (c), (d).
:::

:::step{why="Address-space state is per process and identical for T1 and T2: page-table base register, file table."}
Not saved: (b), (e).
:::

:::answer
Save the CPU state (a, c, d); do not save the address-space state (b, e). Same list as GATE 2023 — key B, C, D.
:::
::::

:::trick{#trick-switch title="Shortcut: thread switch = process switch minus the address space" depth="standard"}
Memorize one line: a same-process thread switch is a process context switch **minus everything about the address space**. The page-table base register is the canonical example — it is exactly what GATE 2023 lists as NOT saved. *Worked use:* any "which register is saved?" list — keep only the CPU registers.
:::

::::example{#ex-switch-flags level="easy" title="Are the condition flags saved?" depth="quick"}
On a T1→T2 switch within one process, is the CPU's condition-flags register saved?

:::step{why="Flags are part of the CPU state, and CPU state is per thread."}
Yes — the flags are saved together with the PC, the SP and the general registers.
:::

:::step{why="Only address-space state (page-table base register, file tables) is left untouched."}
Nothing about the address space is saved.
:::

:::answer
Yes, the flags are saved — they are CPU state, not memory state.
:::
::::

::::example{#ex-switch-not-saved-2 level="medium" title="Four process-level items" depth="standard"}
On a T1→T2 switch within one process, classify: (a) page-table base register, (b) open-file table, (c) signal handlers, (d) the address space. Saved or not?

:::step{why="All four describe the process's address space / OS resources, which T1 and T2 share identically."}
None of them is saved — they are per-process, not per-thread.
:::

:::step{why="A switch between two PROCESSES would save all of them (plus the kernel stack), because each process has its own address space."}
That is the whole difference between the two kinds of switch.
:::

:::answer
(a), (b), (c), (d): not saved on a same-process thread switch; saved on a process switch.
:::
::::

::::example{#ex-switch-saved-ms level="gate" title="What the saving is worth" depth="standard"}
A process context switch costs 10 µs, of which 6 µs is TLB refill; a same-process thread switch costs 2 µs. A server performs 5000 switches. How many milliseconds does it save by switching threads instead of processes?

:::step{why="Saving per switch = 10 − 2 = 8 µs."}
Per switch: 8 µs saved.
:::

:::step{why="Total = 5000 × 8 µs = 40000 µs = 40 ms."}
5000 switches: $5000 \\times 8\\ \\mu s = 40000\\ \\mu s = 40$ ms.
:::

:::answer
40 ms saved — and none of it required changing the page table, because the address space never changed.
:::
::::

:::note{#recap-ctx title="Recap" depth="quick"}
Same-process thread switch: save PC, SP, registers, flags; never the page-table base register or file tables — those belong to the shared address space. This is why thread switches are cheap and do not flush the TLB.
:::

## Common mistakes

- Saying threads share the stack, the registers or the program counter — they share only the address space (2017, IT 2004, 2024).
- Saying a blocking system call in a user-level thread blocks only that thread — it blocks the whole process (2004, 2007).
- Saying kernel-thread context switches are faster than user-thread switches — they cost a mode change, so they are slower.
- Believing many-to-one threads run in parallel on a multiprocessor — one kernel thread means one CPU.
- Saying a same-process thread switch saves the page-table base register — it does not (2023); only process switches do.
- Forgetting that `main` returning kills all threads — join your threads before exiting.
- Passing a pointer to a local that dies before the thread reads it.

## GATE questions on this lesson

Each question below is preceded by one line on what it tests and which section/scene to revise; all nine thread PYQs of this chapter are embedded above, at the point where the reader can solve them. The two statement walkthroughs (2004, 2007, 2024) and the shared/private walkthrough (2017) have their own animated scenes; the context-switch walkthrough (2023) is the scene in the previous section.


## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-01-06-q01" depth="standard"}
:::

:::practice{id="nx-os-01-06-q02" depth="standard"}
:::

:::practice{id="nx-os-01-06-q03" depth="standard"}
:::

:::practice{id="nx-os-01-06-q04" depth="standard"}
:::

:::practice{id="nx-os-01-06-q05" depth="standard"}
:::

:::practice{id="nx-os-01-06-q06" depth="standard"}
:::

:::practice{id="nx-os-01-06-q07" depth="standard"}
:::

:::practice{id="nx-os-01-06-q08" depth="standard"}
:::

:::practice{id="nx-os-01-06-q09" depth="standard"}
:::

:::practice{id="nx-os-01-06-q10" depth="standard"}
:::

:::practice{id="nx-os-01-06-q11" depth="standard"}
:::

:::practice{id="nx-os-01-06-q12" depth="standard"}
:::

:::practice{id="nx-os-01-06-q13" depth="standard"}
:::

:::practice{id="nx-os-01-06-q14" depth="standard"}
:::

:::practice{id="nx-os-01-06-q15" depth="standard"}
:::

:::practice{id="nx-os-01-06-q16" depth="standard"}
:::

:::practice{id="nx-os-01-06-q17" depth="standard"}
:::

:::practice{id="nx-os-01-06-q18" depth="standard"}
:::

:::practice{id="nx-os-01-06-q19" depth="standard"}
:::

:::practice{id="nx-os-01-06-q20" depth="standard"}
:::

:::practice{id="nx-os-01-06-q21" depth="standard"}
:::

:::practice{id="nx-os-01-06-q22" depth="standard"}
:::

:::practice{id="nx-os-01-06-q23" depth="standard"}
:::

:::practice{id="nx-os-01-06-q24" depth="standard"}
:::

:::practice{id="nx-os-01-06-q25" depth="standard"}
:::

:::practice{id="nx-os-01-06-q26" depth="standard"}
:::

:::practice{id="nx-os-01-06-q27" depth="standard"}
:::

:::practice{id="nx-os-01-06-q28" depth="standard"}
:::

:::practice{id="nx-os-01-06-q29" depth="standard"}
:::

:::practice{id="nx-os-01-06-q30" depth="standard"}
:::

:::practice{id="nx-os-01-06-q31" depth="standard"}
:::

:::practice{id="nx-os-01-06-q32" depth="standard"}
:::

:::practice{id="nx-os-01-06-q33" depth="standard"}
:::

:::practice{id="nx-os-01-06-q34" depth="standard"}
:::

:::practice{id="nx-os-01-06-q35" depth="standard"}
:::

:::practice{id="nx-os-01-06-q36" depth="standard"}
:::

:::practice{id="nx-os-01-06-q37" depth="standard"}
:::

:::practice{id="nx-os-01-06-q38" depth="standard"}
:::

:::practice{id="nx-os-01-06-q39" depth="standard"}
:::

:::practice{id="nx-os-01-06-q40" depth="standard"}
:::

:::practice{id="nx-os-01-06-q41" depth="standard"}
:::

:::practice{id="nx-os-01-06-q42" depth="standard"}
:::

:::practice{id="nx-os-01-06-q43" depth="standard"}
:::

:::practice{id="nx-os-01-06-q44" depth="standard"}
:::

:::practice{id="nx-os-01-06-q45" depth="standard"}
:::

:::practice{id="nx-os-01-06-q46" depth="standard"}
:::

:::practice{id="nx-os-01-06-q47" depth="standard"}
:::

:::practice{id="nx-os-01-06-q48" depth="standard"}
:::

:::practice{id="nx-os-01-06-q49" depth="standard"}
:::

:::practice{id="nx-os-01-06-q50" depth="standard"}
:::

:::practice{id="nx-os-01-06-q51" depth="standard"}
:::

:::practice{id="nx-os-01-06-q52" depth="standard"}
:::

:::practice{id="nx-os-01-06-q53" depth="standard"}
:::

:::practice{id="nx-os-01-06-q54" depth="standard"}
:::

:::practice{id="nx-os-01-06-q55" depth="standard"}
:::

:::practice{id="nx-os-01-06-q56" depth="standard"}
:::

:::practice{id="nx-os-01-06-q57" depth="standard"}
:::

:::practice{id="nx-os-01-06-q58" depth="standard"}
:::

:::practice{id="nx-os-01-06-q59" depth="standard"}
:::

:::practice{id="nx-os-01-06-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **thread** is a unit of execution inside a process: private PC, registers, stack and id; it shares the process's whole **address space** (code, globals, heap, open files). Shortcut: address space → shared, CPU state → private.
- **Benefits**: responsiveness, resource sharing, economy (thread create ≈ 20× cheaper than fork, same-process switch ≈ 5× cheaper in our model; no page table copied), scalability on multiprocessors.
- **Costs**: no protection between threads, shared data needs synchronization, blocking behaviour depends on the model, harder debugging.
- **User-level threads** (library-managed, invisible to the kernel): fast switches, but a blocking call blocks the whole process and there is no multiprocessor parallelism. **Kernel-level threads** (kernel-managed): per-thread blocking and true parallelism, slower switches.
- **Models**: many-to-one (many user → 1 kernel), one-to-one (1→1, Linux/Windows), many-to-many (many → m LWPs, bounded parallelism, local blocking).
- **pthreads**: `pthread_create` starts a thread concurrently, `pthread_join` waits for it, return/`pthread_exit` ends it; the argument is a pointer that must outlive the thread.
- A same-process thread switch saves only the **CPU state** (PC, SP, registers) — never the page-table base register.
:::
