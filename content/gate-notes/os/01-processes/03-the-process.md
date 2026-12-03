---
id: the-process
subject: os
chapter: processes
title: "The process"
order: 3
prerequisites: []
pyq_topics: [os/processes]
est_minutes: 85
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every address, size, count and percentage is computed by content/gate-notes/_checks/os/oslib_c1_03.py and re-checked in ch1_l03_the-process.py (both POSIX demos are compiled with gcc there and their output asserted)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Ch. 3 (3.1 process concept and image; 3.2 scheduling; 3.3 operations on processes: creation, termination; the PCB in the process-representation figure) and Ch. 4 intro (threads)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Ch. 2 (2.1.1 creation, 2.1.2 termination, 2.1.3 states, 2.1.4 implementation and the PCB table; memory-layout figures of 2.1)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Ch. 3 (3.2 process states, 3.3 process description: PCB elements; 3.5 UNIX process management: fork/exec/wait)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Ch. 4 (program vs process, address space, PC/registers) and Ch. 5 (the process API: fork, exec, wait)."
  - "Hailperin, Operating Systems and Middleware, Ch. 2 (processes, states, the process image: text, data, heap, stack)."
  - "POSIX/Linux man pages (fork(2), execve(2), exit(2), wait(2), malloc(3), getpid(2)) and xv6 (MIT) proc.c: allocproc, the per-process kernel stack, the trapframe holding saved user registers."
  - "PYQs from src/gate/questions.json (cse-1999-a-37, cse-2000-a-1-20, cse-2005-cs-72) with verified solutions in src/gate/solutions; every key re-derived in ch1_l03_the-process.py (2005's key by compiling and running the fragment with gcc)."
updated: "2026-12-03"
---

Picture a recipe printed in a cookbook. The recipe is just ink on paper — nothing is being cooked. The moment a
cook opens the kitchen, measures the ingredients and starts following the steps, the recipe becomes a *cooking*:
same paper, but now there is a stove, a pot, hands moving and a clock running. A **program** is the recipe; a
**process** is the cooking. This lesson is about that transformation: what a process is, what it looks like in
memory (text, data, heap, stack), the PCB that the kernel keeps for it, how processes are created and
terminated, and the difference between CPU-bound and I/O-bound work — the ideas behind almost every GATE
question about processes.

## Where this fits

This lesson needs only the vocabulary of [Lesson 1](lesson:os-types): batch, multiprogramming, interrupt. The
next lessons go deeper into mechanisms: process states and transitions, `fork`/`exec`/`wait` in detail, threads
and IPC. We use `fork()` here only as a tool to show what the address space looks like — the full fork lesson
comes later.

:::table{#radar title="GATE radar: the process" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 3 (1999, 2000, 2005) — all in os/processes, about the process image, PCB and context switch |
| Marks | 1 one-mark MCQ (2000) and 2 two-mark (1999 MSQ, 2005 MCQ) |
| Pattern 1 | What a context switch does NOT do (swapping the image is not part of it): 1999 |
| Pattern 2 | What need not be saved on a context switch (the TLB is a cache, flush it): 2000 |
| Pattern 3 | fork() copies the address space: same virtual address, independent values: 2005 |
| What examiners test | PCB contents vs hardware caches; which segments exist and which grow; program vs process; address-space size from address bits; CPU-bound vs I/O-bound |
:::

## Program vs process

Think of a railway timetable printed at the station. The timetable is the **program**: passive, stored, unchanging.
A train actually moving along the route, with a driver, passengers and a live position, is the **process**. Many
trains can run from the same timetable at once — one program, many processes.

:::definition{#prog-vs-proc term="Program vs process" depth="standard"}
A **program** is passive: an executable file on disk containing machine code and initial data. A **process** is
active: a program loaded into memory and being executed, with its own **address space**, its own **program
counter** and CPU registers, and a **process control block (PCB)** in the kernel. One program can have many
processes (run it twice); a process belongs to exactly one program. GATE's convention: the file is the
program, the running instance is the process.
:::

::::example{#ex-prog-proc level="easy" title="One program, three processes" depth="quick"}
You open three terminal windows and run the same text editor in each. How many programs and how many processes
are there?

:::step{why="The program is the file on disk — shared, passive, counted once."}
One program (the editor's executable file).
:::

:::step{why="Each window runs its own instance with its own memory, registers and PCB — counted separately."}
Three processes.
:::

:::answer
1 program, 3 processes. Each process even shares the read-only text segment of the same file, but each has its
own data, heap and stack.
:::
::::

:::note{#prog-proc-gate title="Why it matters in GATE" depth="quick"}
Questions that ask "which of these is a program and not a process" are answered with "the file on disk".
*Common mistake:* calling a ready-queue process a program — anything with a PCB and a PC is a process.
:::

## The process image in memory

Picture a tall apartment building. The ground floor is fixed at opening: the lobby and the shop — that is the
**text and data** of a program. Above them, rooms are rented dynamically as tenants arrive — that is the
**heap**, growing upward. At the top floor, rooms are taken from the roof downward as more people need them —
that is the **stack**, growing downward. Between the heap and the stack is empty space, and if the two ever
meet, the building is full.

When the OS creates a process, it builds this building in the process's **address space**. The picture is the
**process image**:

:::viz{#image-viz spec="os-the-process-image" mode="animate" depth="standard"}
:::

:::definition{#process-image term="The process image (memory layout)" depth="standard"}
The **process image** is the process's memory as laid out by the loader, from low to high addresses:

1. **text** — the machine code of the program. Fixed size, read-only (often shared between processes running
   the same program);
2. **data** — initialised global and static variables, with the values written in the source. Fixed size;
3. **bss** — uninitialised global and static variables ("Block Started by Symbol"); the loader only reserves
   and zeroes this space, it is not stored in the file. Fixed size;
4. **heap** — memory allocated at run time (`malloc`/`new`). Starts page-aligned after the bss and **grows up**
   (towards higher addresses);
5. **stack** — one **frame** per active function call: local variables, arguments, return address. Starts at
   the top of the address space and **grows down** (towards lower addresses).

Between the heap end and the current stack pointer lies the **free gap** — the only room left for the heap and
stack to grow into.
:::

:::definition{#seg-text term="Text segment" depth="quick"}
The **text** segment holds the compiled machine code. Its size is fixed at load time and it is mapped read-only,
so several processes running the same program can share one copy in physical memory.
:::

:::definition{#seg-data term="Data segment" depth="quick"}
The **data** segment holds global and static variables that are **initialised** in the source code (for example
`int g = 7;`). Its bytes come straight from the executable file; its size is fixed.
:::

:::definition{#seg-bss term="BSS segment" depth="quick"}
The **bss** segment holds global and static variables that are **not initialised** (`int g;`). The executable
file stores only the size; at load time the loader zeroes the whole segment. This is why uninitialised globals
start at 0.
:::

:::definition{#seg-heap term="Heap" depth="standard"}
The **heap** is the pool for dynamic allocation: `malloc`, `calloc`, `new`. The kernel (or the C library) keeps
a **heap pointer** just past the last allocated block; every allocation moves it **up** by the requested size,
every `free` may move it back down. The heap starts page-aligned after the bss.
:::

:::definition{#seg-stack term="Stack" depth="standard"}
The **stack** holds one **stack frame** per active function call: the return address, the arguments and the local
variables. A call **pushes** a frame (the stack pointer **sp moves down**); a return **pops** it (sp moves back
up). The stack starts at the top of the address space and grows **down**, towards the heap.
:::

:::table{#image-table title="The sample process used in this lesson (32-bit style layout)" depth="standard"}
| Segment | Address range | Size |
|:--|:--|--:|
| text | 0x00400000 – 0x00402000 | 8 KB |
| data | 0x00402000 – 0x00403000 | 4 KB |
| bss | 0x00403000 – 0x00403800 | 2 KB |
| heap | 0x00404000 – 0x00407000 | 12 KB in use |
| free gap | 0x00407000 – 0x7FFFF000 | 0x7FBF8000 bytes |
| stack | sp 0x7FFFF000 – top 0x80000000 | 4 KB in use |
:::

The loader places text at a fixed base (0x00400000 on classic 32-bit Linux) and the stack at the top of the
address space. All numbers above come from the layout function and are asserted in the check script.

**Why it matters in GATE:** questions ask which segment holds a given variable (code → text, initialised global →
data, uninitialised global → bss, `malloc` → heap, local → stack), which segments can grow (heap and stack only),
and simple address arithmetic on a small address space. *Common mistake:* thinking the data segment holds
locals, or that the heap grows down — it grows **up**, the stack grows **down**.

:::trick{#trick-layout title="Shortcut: compute a layout in five additions" depth="standard"}
Write the segments in order — text, data, bss, heap, stack — and keep one running address: (1) text starts at
the load base; (2) each next fixed segment starts where the previous ended; (3) the heap starts at the next
page boundary after bss; (4) sp = stack top − stack used; (5) free gap = sp − heap end. *Worked use:* the
16-bit example below — five additions, no memorised offsets.
:::

::::example{#ex-layout level="medium" title="Where does each variable live?" depth="standard"}
Consider this program (globals `g_init = 7` and `g_zero`, a local `local = 3`, a static `s = 1`, and `int *p =
malloc(100)` inside `main`). Name the segment of `g_init`, `g_zero`, `local`, `s` and `*p`'s pointee.

:::step{why="g_init is a global with an initial value — its bytes are in the file."}
`g_init` → data segment.
:::

:::step{why="g_zero is a global without an initialiser — only its size is stored, and the loader zeroes it."}
`g_zero` → bss segment.
:::

:::step{why="local is a function local — it lives in main's stack frame."}
`local` → stack.
:::

:::step{why="static variables live with the globals, not on the stack — initialised ones in data."}
`s` → data segment (statics behave like globals).
:::

:::step{why="malloc allocates from the dynamic pool, which grows up from after the bss."}
The 100 bytes `p` points to → heap.
:::

:::answer
data: `g_init`, `s`; bss: `g_zero`; stack: `local`; heap: the pointee of `p`. The code of `main` itself is in
the text segment.
:::
::::

::::example{#ex-layout-calc level="gate" title="Layout arithmetic on a 16-bit machine (walked through)" depth="standard"}
A 16-bit machine has an address space of 0x0000–0xFFFF (2^16 = 65536 bytes). A program is loaded with text at
0x0400, and its segments are text 0x200, data 0x100, bss 0x80, heap 0x300 bytes (heap start aligned to 0x10),
stack top 0x10000 with 0x100 bytes of stack in use. Compute every boundary address.

:::step{why="text starts at the load base and runs for 0x200 bytes."}
text: 0x0400 – 0x0600.
:::

:::step{why="data starts where text ends: 0x0600 + 0x100."}
data: 0x0600 – 0x0700.
:::

:::step{why="bss follows data: 0x0700 + 0x80."}
bss: 0x0700 – 0x0780.
:::

:::step{why="the heap starts at the next 0x10 boundary after bss — 0x0780 is already aligned — and ends 0x300 later."}
heap: 0x0780 – 0x0A80 (heap end 0x0A80 = 2688 in decimal).
:::

:::step{why="the stack grows down from the top: sp = 0x10000 − 0x100."}
sp = 0xFF00 = 65280.
:::

:::step{why="the free gap is whatever lies between the heap end and sp."}
free gap = 0xFF00 − 0x0A80 = 0xF480 = 62592 bytes.
:::

:::answer
text 0x0400–0x0600, data 0x0600–0x0700, bss 0x0700–0x0780, heap 0x0780–0x0A80, sp 0xFF00, gap 0xF480. Total used
0x780 = 1920 bytes of the 65536-byte space.
:::
::::

Watch the same computation animated:

:::viz{#layout-calc-viz spec="os-the-process-layout-calc" mode="animate" depth="standard"}
:::

::::example{#ex-heap-growth level="easy" title="Heap growth on the sample image" depth="quick"}
On the 32-bit sample image, a `malloc` of 0x800 bytes succeeds. What is the new heap end, and how much does the
free gap shrink?

:::step{why="the heap grows up by the allocated size."}
New heap end = 0x00407000 + 0x800 = 0x00407800.
:::

:::step{why="the gap loses exactly what the heap gained."}
Gap shrinks by 0x800 = 2048 bytes.
:::

:::answer
Heap end 0x00407800; the free gap shrinks by 2048 bytes (from 0x7FBF8000 to 0x7FBF7800).
:::
::::

::::example{#ex-stack-pointer level="easy" title="Stack pointer after a call" depth="quick"}
On the sample image, a function call pushes a 0x40-byte frame. What is the new sp?

:::step{why="a push moves sp down by the frame size: sp = 0x7FFFF000 − 0x40."}
New sp = 0x7FFFEFC0.
:::

:::answer
sp = 0x7FFFEFC0 — lower than before, because the stack grows down. If a return pops the frame, sp goes back to
0x7FFFF000.
:::
::::


::::example{#ex-bss-zero level="easy" title="Why an uninitialised global starts at 0" depth="quick"}
Two runs of the same program print an uninitialised global `int g;`. Why is it 0 both times, and why does the
executable file not contain 1024 bytes for a `char buf[1024];` global?

:::step{why="the bss segment is not stored in the file — only its size is; the loader zeroes it at load time."}
`g` and `buf` live in bss, so the loader writes zeros over the whole segment.
:::

:::answer
bss is reserved and zeroed, not read from disk — that is why the file stays small and the values are reliably 0.
:::
::::

::::example{#ex-seg-fixed level="medium" title="Which segments are fixed at load time?" depth="quick"}
A running process's text is 8 KB, data 4 KB, bss 2 KB, heap 12 KB, stack 4 KB. If the program now calls
`malloc` 100 KB more and makes three nested calls, which segment sizes change and which stay fixed?

:::step{why="text, data and bss are written by the loader and never change afterwards."}
text 8 KB, data 4 KB, bss 2 KB stay fixed.
:::

:::step{why="malloc grows the heap; each call pushes a frame onto the stack."}
heap grows to 112 KB, stack grows by the three frames.
:::

:::answer
Only the heap and the stack change; text, data and bss are fixed for the life of the process.
:::
::::

::::example{#ex-multiprog level="medium" title="Why multiprogramming needs several processes in memory" depth="standard"}
One CPU runs a single I/O-bound process that spends 90% of its lifetime waiting for disk. What is the CPU
utilisation, and what happens when a second, identical process is also in memory?

:::step{why="the lone process uses the CPU only 10% of the time: cpu/(cpu+io) = 10/100."}
Utilisation = 10%.
:::

:::step{why="while one process waits for I/O the other can use the CPU; with two identical processes the CPU is busy whenever at least one is not in I/O."}
Two processes: busy unless both are in I/O at once — utilisation 1 − 0.9² = 19%.
:::

:::step{why="each doubling of the number of processes multiplies the idle probability: U = 1 − p^n."}
With n such processes, U = 1 − 0.9^n: n = 5 gives about 41%.
:::

:::answer
10% alone, 19% with two, 1 − 0.9^n with n — this is exactly why the OS keeps more than one process (program
image) in memory at once.
:::
::::

:::trap{#trap-growth title="Heap up, stack down" depth="quick"}
The heap grows towards **higher** addresses and the stack towards **lower** ones, so they grow **towards each
other** into the free gap. If a huge stack (deep recursion) or a huge heap meets the other, the process runs out
of memory — stack overflow or heap exhaustion. Reversing the directions is the most common wrong answer.
:::

## The address space

Think of a large office building where every company gets the same floor numbers: "room 1001" means a different
physical room in each company. The **virtual address space** works the same way: every process sees addresses
from 0 up to a maximum, and those addresses mean *its own* memory. Two processes can both use address 0x1000 for
completely different data.

:::definition{#address-space-def term="Address space" depth="standard"}
The **address space** of a process is the set of virtual addresses it may use, from 0 to 2^n − 1 on an n-bit
machine. Its size is **2^n bytes**: a 16-bit machine gives 64 KB (65536 bytes), a 32-bit machine 4 GiB
(2^32 = 4,294,967,296 bytes), a 64-bit machine 2^64 = 18,446,744,073,709,551,616 bytes. Each process has its
own address space, translated to physical memory by its own page table (Chapter 5); the CPU's page-table base
register says which process's table is active.
:::

:::viz{#virtual-viz spec="os-the-process-virtual" mode="animate" depth="standard"}
:::

::::example{#ex-address-space level="easy" title="Address-space sizes" depth="quick"}
Compute the address-space size of a 16-bit, a 24-bit, a 32-bit and a 64-bit machine.

:::step{why="size = 2^address bits."}
16 → 65536 B (64 KB); 24 → 16,777,216 B (16 MB); 32 → 4,294,967,296 B (4 GiB); 64 → 2^64 B ≈ 1.8 × 10^19 B (16 EiB).
:::

:::answer
64 KB, 16 MB, 4 GiB, 16 EiB. GATE's numeric questions are usually just this: 2^n, with n the address width.
:::
::::

:::note{#addr-gate title="Why it matters in GATE" depth="quick"}
"Size of the virtual address space" questions reduce to 2^(number of address lines). *Common mistake:* answering
the number of lines (32) instead of 2^32; or mixing up virtual (2^32) with physical (whatever RAM is fitted).
:::

## The process control block (PCB)

Picture a school registrar's card index: one card per student, holding the roll number, the class, the subjects
and the current marks. Nobody can be in two classes at once because the card says exactly where each student is.
The **PCB** is the OS's card for each process.

:::viz{#pcb-viz spec="os-the-process-pcb" mode="animate" depth="standard"}
:::

:::definition{#pcb-def term="Process control block" depth="standard"}
The **process control block (PCB)** is the kernel data structure holding everything about one process:

- **identification**: process id (PID), parent PID (PPID);
- **processor state**: program counter, all CPU registers, process state;
- **scheduling information**: priority, queue pointers, CPU time used;
- **memory management**: segment limits (text/data/heap/stack bounds), page-table base;
- **I/O status**: open files, devices in use;
- **accounting**: user, time limits, CPU time.

The PCB is created at process creation, updated constantly, and freed at termination. On a **context switch** the
kernel saves the running process's CPU state into its PCB and loads the next process's state from its PCB. (Linux
calls the PCB the *process descriptor*; some books say *task control block* — GATE uses **PCB**.)
:::

:::table{#pcb-table title="PCB contents with example values" depth="standard"}
| Group | Fields | Example |
|:--|:--|:--|
| identification | PID, PPID | 4021, 3900 |
| processor state | PC, registers, state | PC 0x00401036, eax=7…, running |
| scheduling | priority, queue pointer, CPU time | 120, queue node 17, 3.2 s |
| memory | segment limits, page-table base | see image, base 0x5C00 |
| I/O | open files/devices | stdin, stdout, disk fd 3 |
| accounting | user, limits | owner, 1 h |
:::

::::example{#ex-pcb level="easy" title="What must the PCB save for a process to resume?" depth="quick"}
A process is interrupted mid-instruction. List what the kernel must store so the process can continue later
exactly where it stopped.

:::step{why="the PC says which instruction is next; the registers hold the values the instruction was using."}
Program counter and all CPU registers.
:::

:::step{why="the kernel also tracks where the process is in its lifecycle and its resources."}
State, scheduling fields, memory fields, open files, accounting.
:::

:::answer
The whole PCB: PC, registers, state, scheduling, memory, I/O and accounting. That is why the PCB is also called
the **process state** — it is everything the CPU and kernel know about the process.
:::
::::

:::note{#pcb-gate title="Why it matters in GATE" depth="quick"}
GATE 2000 asks exactly this: on a context switch, the PC and general registers **must** be saved (they are in the
PCB), but the **TLB need not** — it is a hardware cache, flushed or tagged instead. *Common mistake:* answering
"all of the above" — the TLB is not saved.
:::

## Process creation

Picture ordering a custom-built PC online. The shop (the OS) receives your order, registers it (a PCB), prepares
a case with its own space (the address space), installs the components from the spec sheet (loads text and
data, zeroes bss), plugs in the power-on self-test sequence (initial stack and entry PC), and puts the machine
in the "ready to ship" queue. When it ships and powers on, it runs.

:::viz{#create-viz spec="os-the-process-create" mode="animate" depth="standard"}
:::

:::definition{#create-def term="Process creation" depth="standard"}
To create a process the kernel: (1) allocates and initialises a **PCB** (fresh PID, PPID of the creator, state
= created); (2) allocates an **address space**; (3) **loads** the program — copies the text and data segments
into memory and zeroes the bss, heap starts empty; (4) builds the **initial stack** (arguments, environment) and
sets the **PC to the entry point**; (5) sets state = **ready** and puts the PCB on the **ready queue**. On a
Unix-like system this happens through `execve` (often after a `fork` — next lesson); on xv6 the function
`allocproc` does steps 1–4.
:::

::::example{#ex-create-fork level="medium" title="How many processes after a fork loop?" depth="standard"}
A process runs `for (i = 0; i < 4; i++) fork();`. How many processes exist afterwards, and how many are
children?

:::step{why="every fork() doubles the number of processes: each existing process creates one child."}
After n iterations there are 2^n = 2^4 = 16 processes.
:::

:::step{why="the original process is not its own child."}
Children = 16 − 1 = 15.
:::

:::answer
16 processes in total, 15 of them children. (For n = 3 it would be 8 and 7.)
:::
::::

:::note{#create-gate title="Why it matters in GATE" depth="quick"}
Creation questions are usually fork-count questions (2^n total, 2^n − 1 children) or "which state after creation"
(ready). *Common mistake:* answering 2^n for the number of children — the original process is counted too.
:::

## Process termination

Picture a tenant handing in the keys. The landlord (the kernel) takes back the apartment (frees the address
space), disconnects the utilities (closes files), and keeps a small record with the final meter reading (the
exit status in the PCB) until the owner collects it — then the record itself is destroyed.

:::viz{#terminate-viz spec="os-the-process-terminate" mode="animate" depth="standard"}
:::

:::definition{#terminate-def term="Process termination" depth="standard"}
A process terminates when it finishes (returns from `main` / calls `exit(status)`) or is killed. The kernel then:
releases the address space and all resources (files, devices), keeps the PCB as a **zombie** holding the exit
status, until the parent collects it with `wait()`; the kernel then **reaps** the zombie, frees the PCB and the
PID may be reused. A child whose parent dies without waiting becomes an **orphan** and is adopted by init.
:::

Here is termination in real code — a child exits with status 42 and the parent collects it with `wait()`:

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
#include <stdlib.h>
int main(void) {
    pid_t pid = fork();
    if (pid == 0) {
        printf("child: exiting with status 42\n");
        exit(42);
    }
    int st = 0;
    wait(&st);
    printf("parent: child exited with status %d\n", WEXITSTATUS(st));
    return 0;
}
```

```text
child: exiting with status 42
parent: child exited with status 42
```

::::example{#ex-terminate level="easy" title="Reading the exit status" depth="quick"}
In the program above, what does `WEXITSTATUS(st)` return, and when is the child's PCB freed?

:::step{why="the child called _exit(42); wait() stores that status in st, and WEXITSTATUS extracts the 8-bit code."}
WEXITSTATUS(st) = 42, printed by the parent.
:::

:::step{why="the PCB survives as a zombie until wait() reaps it."}
The PCB is freed when the parent's wait() returns.
:::

:::answer
42; the PCB is freed at reaping, right after the parent's wait().
:::
::::

:::trap{#trap-zombie title="Zombie vs gone" depth="quick"}
After `exit()`, the process is **not** fully gone: its PCB (with the exit status) remains until the parent calls
`wait()`. A context switch never swaps the image to disk, and exit() never swaps either — but a zombie is not
swapped out; it simply waits in the PCB table. *Common mistake:* saying the PCB is freed immediately at exit().
:::

## fork(): the child gets a copy of the address space

Picture a photocopier duplicating a full notebook. The copy has the same page numbers — address 0x1000 in the
copy looks like address 0x1000 in the original — but it is a different physical sheet. After copying, each
person can scribble on their own notebook without affecting the other.

:::viz{#fork-copy-viz spec="os-the-process-fork-copy" mode="animate" depth="standard"}
:::

:::definition{#fork-copy-def term="What fork() copies" depth="standard"}
`fork()` creates a child process whose **address space is a copy** of the parent's: same virtual addresses, but
independent physical pages (on modern systems, copied lazily, copy-on-write). The child gets its own PCB with a
new PID and the parent's PID as PPID, and `fork()` returns **0 in the child** and the **child's PID in the
parent** — which is how each knows which branch to run.
:::

::::example{#ex-fork-values level="gate" title="The GATE 2005 pattern" depth="standard"}
Consider the fragment: `int a = 0;` then `if (fork() == 0) { a = a + 5; printf("%d,%d\n", a, &a); } else { a = a -
5; printf("%d,%d\n", a, &a); }`. Let u, v be the values printed by the parent and x, y by the child. Which
relation holds?

:::step{why="the child runs a = a+5 on its copy: x = 0 + 5 = 5. The parent runs a = a-5 on its copy: u = 0 - 5 = -5."}
u = −5, x = 5, so u + 10 = x.
:::

:::step{why="&a is the virtual address of a; both processes copied the same layout, so the virtual address is identical."}
v = y.
:::

:::answer
u + 10 = x and v = y — option C of GATE 2005. The values differ because the copies are independent; the address
is the same because the virtual layout was copied.
:::
::::

And here is the same program run for real — the addresses are identical in parent and child (the exact digits
differ per run, but within one run they match):

```c
#include <stdio.h>
#include <unistd.h>
int main(void) {
    int a = 0;
    if (fork() == 0) {
        a = a + 5;
        printf("child  a=%d addr=%p\n", a, (void *)&a);
    } else {
        a = a - 5;
        printf("parent a=%d addr=%p\n", a, (void *)&a);
    }
    return 0;
}
```

```text
child  a=5 addr=0x7ffc1234abcd
parent a=-5 addr=0x7ffc1234abcd
```

:::note{#fork-gate title="Why it matters in GATE" depth="quick"}
GATE 2005 is exactly the example above. The two facts tested: after fork the **virtual address** of a variable is
the same in both processes, and the **value** is independent. *Common mistake:* choosing v ≠ y — that would be
true for the physical address, but the program prints the virtual one.
:::

## The context switch: what is saved, what is not

Picture two drivers sharing one car. When the first parks it, he writes down the seat position, the mirror angle
and the radio station — and throws away the map on the passenger seat, because the next driver will bring his
own map. The written notes are the PCB; the map is the TLB.

:::viz{#context-viz spec="os-the-process-context" mode="animate" depth="standard"}
:::

:::definition{#context-switch-def term="Context switch and what it saves" depth="standard"}
A **context switch** changes the process running on a CPU. The kernel **saves** into the old process's PCB its
program counter, all CPU registers, state, scheduling, memory, I/O and accounting fields; it **switches the
page-table base register** to the next process's address space; and it **loads** the next process's PC and
registers from its PCB. Hardware caches are different: the **TLB** (translation look-aside buffer) and the CPU
data cache are **flushed or tagged**, never saved — they are caches, so their contents can simply be discarded
and rebuilt. A context switch never swaps the whole memory image to disk; swapping is a separate, much heavier
operation done only under memory pressure.
:::

::::example{#ex-context level="medium" title="What happens on a switch from A to B?" depth="standard"}
List the kernel's actions, in order, when switching from process A to process B.

:::step{why="first the CPU state goes into A's PCB."}
Save A's PC and registers into A's PCB; update A's state to ready.
:::

:::step{why="the address-space switch is just the page-table base register."}
Flush or tag the TLB; switch the page-table base register to B's table.
:::

:::step{why="then B's saved state is loaded and B resumes."}
Load B's PC and registers from B's PCB; B resumes where it stopped.
:::

:::answer
Save A's state → flush/tag TLB + switch page-table base → load B's state. The memory image itself is never
touched, let alone swapped to disk.
:::
::::

:::note{#context-gate title="Why it matters in GATE" depth="quick"}
GATE 1999 (option C: swapping the image to disk is **not** done on a context switch) and GATE 2000 (the TLB
**need not** be saved) both come straight from this definition. *Common mistake:* treating "swap out the memory
image" as part of every context switch — it is not; that is swapping.
:::

## Stack and heap in action

Picture a stack of cafeteria trays: you take a tray from the top (push) and put it back on top (pop). Next to it,
a row of free lockers fills from the lowest number upward as people claim them — that is the heap. The same call
can do both: locals go on the trays, `malloc` claims lockers.

:::viz{#stack-heap-viz spec="os-the-process-stack-heap" mode="animate" depth="standard"}
:::

::::example{#ex-stack-heap level="medium" title="Tracing one function call" depth="standard"}
Trace `sq(4)` where `sq` computes `int y = x*x; int *p = malloc(8); *p = y+1; return *p;`. Where do `y` and the
8 bytes live, and what happens to sp on entry and return?

:::step{why="the call pushes a frame with x, the return address and then y — all on the stack, sp moving down."}
Entry: sp decreases; `y` is on the stack.
:::

:::step{why="malloc takes 8 bytes from the heap — the heap pointer moves up, not the stack."}
`*p` lives on the heap; heap end += 8.
:::

:::step{why="return pops the whole frame — sp moves back up; the heap keeps its 8 bytes until free()."}
Exit: sp restored; heap allocation remains.
:::

:::answer
`y` on the stack, the 8 bytes on the heap; sp down on entry, back up on return. Forgetting `free(p)` leaks the
heap allocation.
:::
::::

## CPU-bound vs I/O-bound processes

Picture a kitchen with one stove. A CPU-bound cook uses the stove in long stretches and rarely leaves it. An
I/O-bound cook uses the stove for a minute, then leaves the pot on the counter (the I/O device) for ten minutes —
and while the pot simmers, the stove is free for someone else. That is why a system with several I/O-bound
processes keeps the CPU busy: when one waits for I/O, another cooks.

:::viz{#cpu-io-viz spec="os-the-process-cpu-io" mode="animate" depth="standard"}
:::

:::definition{#cpu-io-def term="CPU bursts, I/O bursts, CPU-bound vs I/O-bound" depth="standard"}
Every process alternates **CPU bursts** (using the processor) and **I/O bursts** (waiting for a device). A
**CPU-bound** process has long CPU bursts and short I/O waits — it keeps the CPU busy for most of its lifetime. An
**I/O-bound** process has short CPU bursts and long I/O waits — it is blocked most of the time, which is exactly
what frees the CPU for other processes (this is why multiprogramming works). The **CPU utilisation** of a lone
process is (total CPU time) / (its lifetime) = cpu / (cpu + io).
:::

::::example{#ex-cpu-io level="easy" title="Utilisation of a lone process" depth="quick"}
A process runs alone: CPU for 60 ms, then I/O for 40 ms. What percentage of its lifetime is the CPU busy with it?

:::step{why="lifetime = 60 + 40 = 100 ms; CPU time = 60 ms."}
CPU share = 60/100.
:::

:::answer
60%. The other 40% the CPU is free — which is why adding a second process can raise total CPU use.
:::
::::

::::example{#ex-cpu-io-2 level="medium" title="Two processes on one CPU" depth="standard"}
Process A: CPU 30, I/O 10, CPU 30. Process B: CPU 5, I/O 50, CPU 5. Both arrive at 0; one CPU, non-preemptive,
each with its own I/O device. Draw the CPU timeline and give the makespan, busy and idle time.

:::step{why="A runs 0-30, then blocks; B runs 30-35, then blocks; both are off the CPU until A's I/O ends at 40."}
CPU: A 0–30, B 30–35, idle 35–40, A 40–70, idle 70–85, B 85–90.
:::

:::step{why="makespan is when the last process finishes; busy is the non-idle time."}
Makespan 90; busy 70; idle 20 (35–40 and 70–85).
:::

:::step{why="each process's own CPU share: A has 60 CPU of 70 lifetime, B has 10 of 60."}
A is CPU-bound: 60/70 ≈ 85.7% CPU. B is I/O-bound: 10/60 ≈ 16.7% CPU. Overall CPU busy 70/90 ≈ 77.8%.
:::

:::answer
Timeline as above; makespan 90, busy 70, idle 20, overall utilisation 77.8%. B's long I/O (35–85) is what leaves
the CPU idle at times — a CPU-bound mix would keep it busier.
:::
::::

:::trick{#trick-bursts title="Shortcut: burst accounting" depth="standard"}
For a lone process: CPU share = cpu/(cpu+io). For a set on one CPU: count CPU segments on the timeline (idle only
when every process is in I/O), makespan = end of the last segment. *Worked use:* ex-cpu-io-2 above — 60/70 and
10/60 by inspection, idle only at 35–40 and 70–85.
:::

## GATE questions on this lesson

Each question below says what it tests and which part to revise; its walkthrough scene re-derives the key.

**What a context switch does NOT do** — tests the context-switch definition (no swapping of the image on a
switch); revise "The context switch". Watch the walkthrough, then try the question:

:::viz{#pyq-1999-viz spec="os-the-process-pyq-1999" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-a-37" tests="context-switch-def,pcb-def,ex-context" depth="standard"}
:::

**What need not be saved on a context switch** — tests PCB contents vs hardware caches (the TLB is flushed, not
saved); revise "The process control block" and "The context switch":

:::viz{#pyq-2000-viz spec="os-the-process-pyq-2000" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2000-a-1-20" tests="pcb-def,context-switch-def" depth="standard"}
:::

**fork() and the address of a variable** — tests that fork copies the address space: same virtual address
(v = y), independent values (u + 10 = x); revise "fork(): the child gets a copy of the address space":

:::viz{#pyq-2005-viz spec="os-the-process-pyq-2005" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2005-cs-72" tests="fork-copy-def,ex-fork-values,address-space-def" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-01-03-q01" depth="standard"}
:::

:::practice{id="nx-os-01-03-q02" depth="standard"}
:::

:::practice{id="nx-os-01-03-q03" depth="standard"}
:::

:::practice{id="nx-os-01-03-q04" depth="standard"}
:::

:::practice{id="nx-os-01-03-q05" depth="standard"}
:::

:::practice{id="nx-os-01-03-q06" depth="standard"}
:::

:::practice{id="nx-os-01-03-q07" depth="standard"}
:::

:::practice{id="nx-os-01-03-q08" depth="standard"}
:::

:::practice{id="nx-os-01-03-q09" depth="standard"}
:::

:::practice{id="nx-os-01-03-q10" depth="standard"}
:::

:::practice{id="nx-os-01-03-q11" depth="standard"}
:::

:::practice{id="nx-os-01-03-q12" depth="standard"}
:::

:::practice{id="nx-os-01-03-q13" depth="standard"}
:::

:::practice{id="nx-os-01-03-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **program** is a passive file on disk; a **process** is that program loaded in memory with a PCB, an address
  space and a running PC. One program, many processes.
- The **process image** from low to high addresses: **text** (code, fixed, read-only), **data** (initialised
  globals, fixed), **bss** (uninitialised globals, zeroed, fixed), **heap** (malloc, grows **up**), free gap,
  **stack** (call frames, grows **down** from the top; sp = top − used). Locals → stack, globals → data/bss.
- The **address space** is 2^n bytes for n address lines: 16-bit → 64 KB, 32-bit → 4 GiB, 64-bit → 16 EiB. Every
  process has its own; the same virtual address maps to different physical frames via its own page table.
- The **PCB** holds PID/PPID, PC + registers + state, scheduling, memory (incl. page-table base), open files,
  accounting. On a **context switch** the CPU state is saved to/loaded from the PCB and the page-table base is
  switched; the **TLB and caches are flushed, not saved**; the memory image is **never swapped** on a switch.
- **Creation**: allocate PCB → allocate address space → load text/data, zero bss → init stack + set PC → ready
  queue. `fork()` in a loop of n gives 2^n processes (2^n − 1 children), each child a **copy** of the address
  space (same virtual addresses, independent values).
- **Termination**: `exit(status)` frees resources and leaves a **zombie** PCB until the parent's `wait()` reaps
  it; then the PCB is freed.
- **CPU-bound** processes have long CPU bursts (high CPU share, e.g. 60/70 ≈ 85.7%); **I/O-bound** ones block in
  I/O most of their life (e.g. 10/60 ≈ 16.7%), freeing the CPU for others — the reason multiprogramming works.
:::
