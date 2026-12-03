---
id: kernel-and-system-calls
subject: os
chapter: processes
title: "Kernel, modes and system calls"
order: 2
prerequisites: []
pyq_topics: [os/processes]
est_minutes: 85
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every classification, step count, path length and mode-flip count is computed by content/gate-notes/_checks/os/oslib_c1_02.py and re-checked in ch1_l02_kernel-and-system-calls.py, which also compiles and re-runs the lesson's C programs with gcc."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Ch. 1 (dual mode, mode bit, privileged instructions, system calls, OS structures) and Ch. 2 (hardware protection, interrupts)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Sec. 1.5.2 (system calls, the trap), Sec. 1.6 (OS structures), Sec. 2.2 (interrupts)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Ch. 2 (processor modes, interrupts, OS structure)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Ch. 6 (limited direct execution, the trap)."
  - "POSIX/Linux man pages and xv6 (MIT) for exact system-call behaviour; the small C programs are re-run with gcc in the check script."
  - "PYQs from src/gate/questions.json (11 ids in the radar below), verified solutions in src/gate/solutions; every key re-derived in ch1_l02_kernel-and-system-calls.py."
updated: "2026-12-03"
---

Every time you click a button or press a key, your program asks the operating system for something: open a
file, draw a window, read the keyboard. The program cannot touch the disk or the screen hardware directly —
only a small, trusted piece of software called the **kernel** may do that, and it does it only after the
processor itself has switched into a protected **kernel mode**. This lesson is about that switch: the two CPU
modes, the mode bit, privileged instructions, traps and interrupts, the system call as a controlled trap from
user mode into the kernel and back, the C library wrapper that hides the trap from you, and the different ways
the kernel itself can be structured. GATE loves this lesson: it asks which instructions are privileged, which
events force a switch to kernel mode, how a system call is invoked, what it costs, and which hardware a
multi-user OS cannot work without.

## Where this fits

This is the second lesson of Chapter 1. It assumes nothing from the other lessons; it gives the vocabulary
(kernel, mode, trap, system call) that the later lessons about processes, threads and IPC build on. Chapter 2
on CPU scheduling will use the timer interrupt and the context switch from here.

:::table{#radar title="GATE radar: kernel, modes and system calls" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 11 (1997, 1999 ×3, 2001 ×3, 2005 IT, 2011, 2021, 2023) |
| Marks | 9 one-mark, 2 two-mark (1999-a-35, 2001-a-45); 5 MCQ, 1 matching, 4 MSQ, 1 mark-based MCQ set |
| Pattern 1 | Which events/hardware force or allow kernel mode: dual-mode requirement (1999), mode-drop direction (2001), user->kernel guarantees (2023), handler mode (IT 2005) |
| Pattern 2 | System calls: invoked by a software interrupt/trap (1999); software interrupt's purpose (2001); which libc calls always trap (2021) |
| Pattern 3 | Interrupts: what the OS may do on an interrupt (1997); what does NOT interrupt a running process (2001) |
| Pattern 4 | Cost accounting: mode switch t1 vs context switch t2 (2011) |
| Pattern 5 | Abstractions: thread/address space/file/signal vs CPU/memory/disk/interrupt (1999 matching) |
| What examiners test | Privileged = machine-wide state change; traps only raise privilege; a syscall = 2 mode flips; signal handlers run in user mode; malloc/printf are not always system calls; scheduler process is not an interrupt |
:::

## What the kernel is

:::intuition{#kernel-analogy title="The school principal's office" depth="standard"}
Think of a school where students (your programs) may use the classrooms, the library and the sports field,
but may not touch the exam papers, the mark register or the electrical mains. Those live in the principal's
office. A student who needs something from the office does not go in — they send a written request (a
chit) through the class monitor, the office does the work, and the answer comes back. The office staff is
the **kernel**: the only code allowed to touch the hardware and the shared resources. Everything else —
every app, every game, every browser tab — is an ordinary user program that must go through the kernel.
:::

:::definition{#kernel-def term="Kernel and user mode programs" depth="standard"}
The **kernel** is the part of the operating system that runs in **kernel mode** (also called privileged,
supervisor or system mode): it may execute every instruction the CPU has and may access all of memory and
every device. **User programs** run in **user mode**: they may use only non-privileged instructions and only
their own memory. The kernel is always resident in memory; user programs are loaded, run and removed.
:::

The kernel provides services: creating processes, scheduling them on the CPU, managing memory, driving
devices, storing files, communicating over the network. It exposes these services through **system calls**,
the subject of the middle of this lesson.

**Why it matters in GATE:** almost every protection question in the paper reduces to "user mode cannot do
this; only the kernel can, and user code reaches it only through a trap". *Common mistake:* thinking the OS
is a process that "owns" the CPU — it is not; it is code that the CPU runs when the mode bit says so.

## Dual mode and the mode bit

Imagine the CPU has a single switch on its front panel labelled MODE. In one position the CPU obeys every
instruction; in the other it refuses a whole class of instructions. That switch is the **mode bit** (one
bit in the processor status word, PSW).

:::viz{#viz-modes spec="os-kernel-and-system-calls-modes" mode="animate" depth="standard"}
:::

:::definition{#dual-mode term="Dual mode and the mode bit" depth="standard"}
The hardware provides **at least two execution modes** distinguished by a **mode bit** in the PSW. This
course (and Silberschatz) uses the convention **bit = 0: kernel mode, bit = 1: user mode**. When the bit
is 1, the CPU executes only **non-privileged** instructions; a privileged instruction in user mode does not
execute — the hardware raises a **trap** (transfers control to the kernel) instead. When the bit is 0, all
instructions execute.
:::

:::definition{#mode-bit term="The mode bit can only be raised by the hardware" depth="standard"}
No user-mode instruction can set the mode bit to 0 (enter kernel mode). The only ways into kernel mode are
hardware events: **interrupts**, **exceptions (traps)** and **system-call trap instructions**. Leaving kernel
mode needs no event: the kernel clears the bit on its return path (for example with the privileged
return-from-trap instruction, which restores the saved PSW whose mode bit is 1). This asymmetry — entering
kernel mode requires a trap, leaving it does not — is exactly GATE 2001's mode-switch question.
:::

**Why it matters in GATE:** GATE 1999 asks what hardware a multi-user, multi-processing OS cannot be built
without (answer: address translation and dual mode — not DMA, not demand paging), and GATE 2001 asks how the
CPU drops from privileged to non-privileged mode (answer: no interrupt needed, a non-privileged instruction
on the kernel's return path does it). *Common mistake:* believing a software interrupt is needed to RETURN
to user mode — interrupts only ever raise privilege.

### Privileged instructions

Which instructions are privileged is a hardware design decision, but the rule is always the same: an
instruction is privileged if it changes **machine-wide** state rather than just the running program's state.

:::viz{#viz-priv spec="os-kernel-and-system-calls-priv" mode="animate" depth="standard"}
:::

:::table{#priv-table title="The privileged-instruction rule of thumb" depth="standard"}
| Instruction class | Examples | Privileged? | Why |
|:--|:--|:--|:--|
| I/O and device control | IN, OUT, disk commands | yes | devices are shared by all processes |
| Halt / reset the CPU | HLT | yes | stops the whole machine |
| Interrupt mask and vector table | CLI, STI, LIDT | yes | changes how all interrupts are handled |
| Timer | set interval timer | yes | the timer drives the scheduler |
| Memory-wide operations | clear all memory | yes | can destroy other processes' data |
| Mode / PSW changes | load PSW, IRET | yes | changes privilege itself |
| Arithmetic, logic, data movement in user memory | ADD, MOV, LOAD, STORE | no | touches only the running program |
| Jumps, branches, calls, returns | JMP, CALL, RET | no | control flow of the running program |
| Read clock/counter | RDTSC | no | read-only, per-program view |
:::

:::trick{#trick-priv title="Shortcut: is this instruction privileged?" depth="standard"}
Ask one question: *if a buggy user program executed this, could it damage other programs or the machine?*
If yes (I/O, halt, interrupts, timer, clearing memory, changing the mode), it is privileged and traps in
user mode. If it only touches the program's own registers and memory, it is not. *Worked use:* GATE-style
"which of these is privileged: read clock, add, I/O out, jump" — only the I/O out; the clock read is
read-only and arithmetic and jumps touch only the program itself.
:::

**Why it matters in GATE:** "a user program executes a privileged instruction" always means *trap to the
kernel, instruction refused* — never "executes anyway". *Common mistake:* classifying by how "dangerous the
name sounds" instead of by whether it changes machine-wide state.

::::example{#ex-priv-classify level="easy" title="Classify six instructions" depth="quick"}
Classify each as privileged or not, and say what happens if a user program executes it: (a) HLT, (b) ADD,
(c) IN, (d) RDTSC, (e) CLI, (f) JMP.

:::step{why="HLT stops the whole CPU — machine-wide. ADD, RDTSC and JMP touch only the running program."}
(a) privileged — traps in user mode. (b), (d), (f) not privileged — run normally.
:::

:::step{why="IN reads a device port shared by all processes; CLI disables interrupts for the whole machine."}
(c) privileged — traps. (e) privileged — traps.
:::

:::answer
Privileged: HLT, IN, CLI (3 of 6). Not privileged: ADD, RDTSC, JMP. In user mode each privileged one raises
a trap instead of executing.
:::
::::

::::example{#ex-modebit level="easy" title="Reading the mode bit" depth="quick"}
The mode bit is 0 while the disk driver runs after a timer interrupt, and 1 while your editor runs.
Which code is the kernel and which is the user program?

:::step{why="Our convention: bit 0 = kernel mode, bit 1 = user mode."}
Bit 0 -> the disk driver is kernel code. Bit 1 -> the editor is a user program.
:::

:::answer
Kernel = bit 0, user = bit 1. If a question uses the opposite convention it will say so; the logic (one
mode is privileged, the other is not) is what is tested, not the number.
:::
::::

::::example{#ex-dualmode-need level="medium" title="Why multi-user needs two modes (GATE 1999 pattern)" depth="standard"}
A multi-user, multi-processing OS runs on hardware with address translation and DMA, but no dual mode.
What breaks?

:::step{why="Address translation isolates each process's memory, but the CPU still obeys every instruction from every process."}
Any user program can execute IN/OUT directly, halt the CPU, or clear memory — it can damage every other
user and the OS itself.
:::

:::step{why="Dual mode is the hardware primitive that makes protection enforceable."}
With only one mode there is no privileged class of instructions, so the kernel cannot reserve any operation
to itself. DMA and address translation are not substitutes: DMA is a data-transfer shortcut, translation
protects memory, neither protects the CPU's control instructions.
:::

:::answer
The system cannot be built: without two modes there is no protection. (GATE 1999-a-35's required pair is
address translation + dual mode; DMA and demand paging are not required.)
:::
::::

## Traps and interrupts: the three ways into the kernel

Think of a doorbell, a fire alarm and a scheduled appointment. The doorbell (a visitor) and the fire alarm
(a fault in the building) are events the building cannot ignore — the hardware forces the CPU to react
immediately. The appointment (you deliberately walking to the principal's office) is something you choose to
do. The CPU has exactly these three kinds of events, and all three transfer control to the kernel:

:::viz{#viz-isr spec="os-kernel-and-system-calls-isr" mode="animate" depth="standard"}
:::

:::definition{#event-kinds term="Interrupts, exceptions (traps) and system calls" depth="standard"}
An **interrupt** is an asynchronous hardware event: a device (disk, keyboard, network) or the timer signals
on an IRQ line. An **exception** (also called a trap in the general sense) is synchronous: the CPU itself
raises it while executing an instruction — a page fault, a divide by zero, or an invalid/privileged
instruction. A **system call** is a deliberate software interrupt: user code executes a trap instruction
(e.g. `syscall` on x86-64, `int 0x80` or `svc` elsewhere) to ask the kernel for a service. All three: the
hardware saves the interrupted PC and PSW on the kernel stack, sets the mode bit to 0, and jumps through the
**interrupt vector table** to the handler. The handler runs in kernel mode and ends with a privileged
return-from-interrupt (IRET), which restores PC, PSW and the mode bit — the interrupted program resumes
exactly where it stopped.
:::

:::table{#vector-table title="A small interrupt vector table (our model)" depth="quick"}
| Vector | Source | Kind |
|:--:|:--|:--|
| 0 | divide error | exception |
| 14 | page fault | exception |
| 32 | timer (IRQ0) | hardware interrupt |
| 33 | keyboard (IRQ1) | hardware interrupt |
| 34 | disk (IRQ2) | hardware interrupt |
| 128 | system call (trap instruction) | software interrupt |
:::

**Why it matters in GATE:** GATE 2001 asks which of these does NOT interrupt a running process — a device, the
timer and power failure all do (hardware IRQ lines); the **scheduler process** does not, because it is just
kernel code that runs after some interrupt, not an interrupt source. *Common mistake:* calling the scheduler
an interrupt; it is a consequence of one.

:::trick{#trick-mode-count title="Shortcut: count mode flips per event" depth="standard"}
Every entry into the kernel flips the mode bit once, and every return flips it back: a system call, a page
fault, a device interrupt — each costs exactly **2 mode flips** (user->kernel, kernel->user). A timer
interrupt that also reschedules adds **1 context switch** on top. *Worked use:* a program makes 3 system
calls and hits 1 page fault: mode flips = 4 events x 2 = 8; context switches = 0 unless a handler blocks.
:::

::::example{#ex-events level="medium" title="Classify the events and count the flips" depth="standard"}
A running process (a) executes a `syscall` instruction, (b) accesses a page that is not in memory, (c) the
timer chip signals, (d) the disk controller signals "read done", (e) divides by zero. For each: kind of
event, and how many mode flips it causes.

:::step{why="(a) is a deliberate software interrupt — the system-call trap. (b) and (e) are exceptions raised by the MMU/ALU."}
(a) software interrupt, (b) exception (page fault), (e) exception (divide by zero).
:::

:::step{why="(c) and (d) are asynchronous hardware interrupts on IRQ lines."}
(c) timer interrupt, (d) disk I/O interrupt — both hardware interrupts.
:::

:::step{why="Each event enters and leaves the kernel exactly once: 2 flips each."}
5 events x 2 = 10 mode flips total. Context switches: 0, unless the OS decides to reschedule on (c) or (d).
:::

:::answer
(a) software interrupt, (b) page fault exception, (c) timer interrupt, (d) device interrupt, (e) divide-by-zero
exception; 2 mode flips each, 10 in total.
:::
::::

::::example{#ex-interrupt-may level="easy" title="What may the OS do after an interrupt? (GATE 1997 pattern)" depth="standard"}
A disk interrupt arrives while process P runs. Which statements are always true: (a) P is set to blocked and
another process is scheduled, (b) P is resumed after the interrupt is processed, (c) the OS may do either,
depending on the interrupt and its policy?

:::step{why="The hardware only forces the kernel to run the ISR; what happens to P afterwards is the OS's decision."}
A quick I/O-completion interrupt may just record the event and resume P; a timer interrupt may trigger the
scheduler and move P to ready.
:::

:::answer
Only (c) — "may" — is correct (GATE 1997's answer D). Neither "always blocks" nor "always resumes" holds.
:::
::::

::::example{#ex-vector level="easy" title="Reading a vector table" depth="quick"}
Using the table above: the keyboard IRQ arrives — which vector does the CPU jump through, and in which mode
does the handler run? What instruction ends it?

:::step{why="The keyboard is IRQ1 = vector 33; the hardware sets kernel mode before the jump."}
Vector 33, handler runs in kernel mode (bit 0), and IRET (privileged) ends it and restores user mode.
:::

:::answer
Vector 33; kernel mode; IRET. The handler may read the key, post it to the process and return — the process
resumes with its PC/PSW restored.
:::
::::

## System calls: the controlled trap into the kernel

Picture a bank counter with a glass window. You (the user program) cannot walk behind the counter — the
glass and the mode bit are the same idea. You hand over a filled deposit slip (the **system call** with its
arguments); the teller (the kernel) does the privileged work behind the counter, stamps your slip and hands
back a receipt (the **return value**). You never touched the vault.

:::viz{#viz-trap spec="os-kernel-and-system-calls-trap" mode="animate" depth="standard"}
:::

:::definition{#syscall-def term="System call" depth="standard"}
A **system call** is the interface through which a user program requests a kernel service. The program calls
a C library wrapper function (e.g. `read`, `open`, `fork`); the wrapper copies the arguments and a **system
call number** into CPU registers, executes a **trap instruction** (a software interrupt), and the hardware
switches to kernel mode and jumps through the vector table to the kernel's dispatch code. The kernel looks
up the number, runs the handler in kernel mode with full privileges, puts the result in a register, and
returns with a privileged return-from-trap — restoring the user mode bit and the saved PC/PSW, so the
program continues after the call. One system call flips the mode bit exactly **twice** (in and out).
:::

:::note{#syscall-gate-note title="Why it matters in GATE" depth="quick"}
GATE 1999 asks how system calls are usually invoked — by a **software interrupt** (the trap instruction), not
by polling, an indirect jump or a privileged instruction executed by the user program. GATE 2001 adds: the
processor needs the software interrupt *to obtain system services which need execution of privileged
instructions* — user code cannot run them itself. **Common mistake:** saying a system call is "a function
call into the kernel" — the mode change is the point; a normal function call never leaves user mode.
:::

### The C library wrapper

You rarely write the trap instruction yourself: the C standard library wraps every system call in an
ordinary function. The wrapper does the register dance and executes the trap; the rest of libc is pure
user-mode code.

:::viz{#viz-libc spec="os-kernel-and-system-calls-libc" mode="animate" depth="standard"}
:::

:::definition{#libc-def term="The C library wrapper" depth="standard"}
Functions like `printf`, `malloc` and `strlen` are **library** functions: most of their work happens in user
mode, and they invoke a system call only when they must cross into the kernel. `printf` formats into a
user-mode buffer and calls `write` only when the buffer flushes; `malloc` calls `brk`/`mmap` only when the
heap must grow; `strlen` never traps at all. By contrast `exit`, `sleep`, `getpid`, `open`, `read`, `write`
and `close` cannot be done in user mode, so their wrappers **always** execute a system call.
:::

**Why it matters in GATE:** GATE 2021 asks which standard C library functions *always* invoke a system call in
a single-threaded UNIX/Linux process — `exit` and `sleep` yes; `malloc` and `strlen` no. *Common mistake:*
treating every libc call as a system call; the wrapper hides the trap, and many calls never make it.

:::trick{#trick-always-syscall title="Shortcut: does this libc call always trap?" depth="standard"}
Ask: *can this be done entirely in user mode?* Process control (`exit`), waiting (`sleep`), identity
(`getpid`), file/device I/O (`open`, `read`, `write`, `close`) — no, so they always trap. Pure computation
(`strlen`, `sqrt`, `abs`) — yes, never. Cached work (`malloc` with a warm heap, `printf` with buffer room) —
only sometimes. *Worked use:* GATE 2021's `exit, malloc, sleep, strlen` -> answer `exit` and `sleep`.
:::

### System calls in C: small complete programs

Here are the smallest programs that show the two layers. Each is complete and prints exactly the output
shown; the check script compiles them with `gcc` and asserts the output.

```c
/* write_direct.c — the raw wrapper: one write() system call, no stdio */
#include <unistd.h>
int main(void) {
    write(1, "direct write syscall\n", 21);
    return 0;
}
```
Output: `direct write syscall`

```c
/* printf_wrap.c — printf is a library function that calls write() for you */
#include <stdio.h>
int main(void) {
    printf("printf wrapper\n");
    return 0;
}
```
Output: `printf wrapper`

Both print with a single `write` system call underneath — but in the second program the call is made by
libc, in user mode, and only `write` itself traps. The next program shows that the libc wrapper and the raw
`syscall()` entry point reach the same kernel service:

```c
/* getpid_twice.c — getpid() wrapper vs the raw syscall() entry */
#include <stdio.h>
#include <unistd.h>
#include <sys/syscall.h>
int main(void) {
    long a = getpid();
    long b = syscall(SYS_getpid);
    printf("wrapper=%ld raw=%ld same=%d\n", a, b, a == b);
    return 0;
}
```
Output: `wrapper=<pid> raw=<pid> same=1` (both numbers equal — the wrapper is just a trap around the same
kernel service).

::::example{#ex-syscall-steps level="medium" title="Order the steps of one system call" depth="standard"}
A user program calls `n = read(0, buf, 10)`. Put these in the order they happen: (a) kernel runs the
`sys_read` handler in kernel mode; (b) user code continues after the call with `n` set; (c) the wrapper
executes the trap instruction; (d) hardware saves PC/PSW, sets the mode bit to 0 and jumps via vector 128;
(e) the wrapper copies arguments and the syscall number into registers; (f) the kernel dispatches on the
syscall number; (g) return-from-trap restores PC/PSW and the mode bit.

:::step{why="The wrapper first prepares the call, then the trap instruction fires."}
(e) then (c).
:::

:::step{why="The trap is a hardware event: save state, switch mode, jump through the vector table."}
(d) then (f) — the dispatch table maps the number to the handler.
:::

:::step{why="The handler runs with full privileges; the return restores the user state."}
(a), then (g), then (b).
:::

:::answer
(e), (c), (d), (f), (a), (g), (b). Mode flips: exactly 2 (in at the trap, out at the return).
:::
::::

::::example{#ex-syscall-count level="easy" title="How many mode flips?" depth="quick"}
A program makes one `getpid()` call and later one `write()` call. How many times does the mode bit flip,
and how many context switches happen (assume neither call blocks)?

:::step{why="Each system call enters and leaves the kernel once: 2 flips per call."}
2 calls x 2 flips = 4 mode flips. A non-blocking call never changes which process runs.
:::

:::answer
4 mode flips, 0 context switches. (A blocking `read` from disk would add a context switch when the
scheduler picks another process while waiting.)
:::
::::

### Mode switch vs context switch: what a switch costs

Think of moving from your classroom to the lab (you stay you — quick) versus moving house to a new city
(everything about your life is packed, transported and unpacked — slow). A **mode switch** is the first; a
**context switch** is the second.

:::viz{#viz-t1t2 spec="os-kernel-and-system-calls-t1t2" mode="animate" depth="standard"}
:::

:::theorem{#t1t2-thm name="A mode switch is always cheaper than a context switch" depth="standard"}
Let $t_1$ be the time to switch between user and kernel mode and $t_2$ the time to switch between two
processes. Then $t_1 < t_2$: a mode switch saves only the PC, the PSW and the mode bit and jumps through the
vector table, while a context switch must additionally save the whole PCB (all registers, memory-map state,
accounting), run the scheduler, and load the new process's PCB. Every context switch contains two mode
switches; the converse is false.
:::

**Why it matters in GATE:** this is exactly GATE 2011 (answer: $t_1 < t_2$). *Common mistake:* thinking a
system call causes a context switch — it does not; only a scheduling decision does.

::::example{#ex-count-switches level="medium" title="Count flips and switches for a scenario" depth="standard"}
Process P makes a blocking `read()` from disk, and a timer interrupt fires while P waits. Count the mode
flips and the context switches.

:::step{why="read() traps in (1 flip); the handler blocks P, the scheduler picks Q (1 context switch), and Q is dispatched out of kernel mode (1 flip)."}
So far: 2 flips, 1 context switch.
:::

:::step{why="The timer IRQ traps in (1 flip) and IRET returns (1 flip); if it reschedules, add 1 more context switch."}
Timer adds 2 flips and, if it reschedules, 1 context switch.
:::

:::answer
Mode flips: 4 (syscall in/out + timer in/out). Context switches: 1 (the blocking read) plus possibly 1 more
if the timer reschedules. Never confuse the two counts — GATE 2011's t1/t2 question is precisely this
distinction.
:::
::::

### Signals: an interrupt delivered to your program

A signal is the OS's abstraction of an interrupt aimed at a process: Ctrl-C, a segmentation fault, a timer
alarm. The kernel delivers it; your own handler code runs — but in **user mode**, because the handler is
your code, not the kernel's.

:::viz{#viz-pyq05 spec="os-kernel-and-system-calls-pyq05" mode="animate" depth="standard"}
:::

```c
/* signal_user.c — the handler runs in user mode, like any user code */
#include <stdio.h>
#include <signal.h>
#include <unistd.h>
static void handler(int s) {
    (void)s;
    write(1, "handler ran in user mode\n", 25);
}
int main(void) {
    signal(SIGUSR1, handler);
    raise(SIGUSR1);
    write(1, "back in main\n", 14);
    return 0;
}
```
Output:
```
handler ran in user mode
back in main
```

The `raise()` makes the kernel post SIGUSR1 to the process; the kernel sets up the user stack, points the
PC at `handler` and returns to **user mode**. The handler executes there — it cannot run privileged
instructions — and when it returns, `main` resumes.

:::definition{#signal-def term="Signal delivery" depth="standard"}
A signal is generated by an event (keyboard interrupt, fault, timer, `kill`/`raise` from another process).
The kernel's ISR runs in kernel mode, marks the signal pending on the target process, and on the return to
user mode arranges for the process's **signal handler** to run — in **user mode**, on the user stack. If no
handler is installed, the default action runs (terminate, stop, ignore...). The interrupted user code
resumes after the handler returns.
:::

**Why it matters in GATE:** IT 2005 asks in which mode a Ctrl-C handler executes — **user mode**, not kernel or
"super user" (that is a user id, not a CPU mode). *Common mistake:* answering kernel mode because the
interrupt went to the kernel; delivery is kernel work, execution is user code.

::::example{#ex-signal-mode level="easy" title="Which mode runs the handler?" depth="quick"}
A user process installs a SIGINT handler that saves files before exiting. On Ctrl-C, in which mode does the
handler run: kernel, super user, privileged, or user?

:::step{why="The keyboard interrupt runs the kernel ISR in kernel mode, but the handler is the process's own code; the kernel returns to user mode to run it."}
The handler runs in user mode. "Super user"/root is a permission id, not a CPU mode.
:::

:::answer
User mode (IT 2005's answer D).
:::
::::

### What forces a switch to kernel mode

:::viz{#viz-pyq23 spec="os-kernel-and-system-calls-pyq23" mode="animate" depth="standard"}
:::

:::definition{#mode-guarantee term="Events that guarantee user -> kernel" depth="standard"}
A **system call** (trap instruction) and a **page fault** (raised by the MMU) always switch the CPU to kernel
mode — by hardware design. An ordinary **function call** never does (it stays inside user-mode code), and a
**malloc call** does not guarantee it (usually pure user-mode heap bookkeeping; it traps only when the heap
must grow). Hardware interrupts (timer, devices, power failure) also always enter the kernel.
:::

**Why it matters in GATE:** GATE 2023's MSQ — the guaranteeing options are page fault and system call.
*Common mistake:* picking "malloc call" because it *can* trap; the question says *guarantee*.

::::example{#ex-guarantee level="medium" title="Which of these guarantee kernel mode?" depth="standard"}
(a) a function call `f()` inside the program, (b) `malloc(100)`, (c) accessing a page in swap space,
(d) `open("f", O_RDONLY)`, (e) an ordinary `add` instruction.

:::step{why="(a) and (e) are user-mode instructions — no mode change. (b) usually does not trap."}
Only (c) and (d) are guaranteed: (c) is a page fault (MMU trap), (d) is a system call (trap instruction).
:::

:::answer
(c) and (d). (b) traps only when the heap must grow, so it is not a guarantee — exactly GATE 2023's
distinction between C/D and B.
:::
::::

## OS structures: how the kernel itself is organised

A big hospital can be one building where every department is a corridor away (fast, but one fire is fatal),
or a campus where departments are separate buildings reached by shuttle buses (slower, but a fire in one
building harms nobody else). Operating systems are organised the same way.

:::viz{#viz-mono spec="os-kernel-and-system-calls-mono" mode="animate" depth="standard"}
:::

:::viz{#viz-micro spec="os-kernel-and-system-calls-micro" mode="animate" depth="standard"}
:::

:::table{#structures-table title="The five structures compared" depth="standard"}
| Structure | What lives in the kernel | How parts talk | Path of one system call | Examples | Main trade-off |
|:--|:--|:--|:--|:--|:--|
| Monolithic | everything: FS, drivers, VM, IPC, scheduler | direct function calls | 4 steps: trap, dispatcher, service, return | early UNIX, MS-DOS | fastest; one bug crashes all |
| Layered | everything, arranged in layers; layer i calls only layer i-1 | downward calls only | 6+ hops down and back | THE, early MULTICS | clean; slow and rigid |
| Microkernel | only IPC, scheduling, low-level VM, ISRs | message passing | 5 steps: trap, kernel, msg to server, msg back, return | MINIX, QNX, Mach | reliable; slower per service |
| Modules | core kernel + loadable modules (drivers, FS) | modules register hooks, called through the core | like monolithic when loaded | Linux LKMs, Solaris, BSD | dynamic; module bug still crashes all |
| Hybrid | monolithic core + some user-space servers | both: calls in core, messages to servers | varies | macOS (XNU), Windows NT, Linux overall | balance of speed and reliability |
:::

:::trick{#trick-structure title="Shortcut: match the structure to the description" depth="standard"}
Read the question for two clues: (1) *what stays in the kernel?* — only IPC/scheduling/low-VM/ISRs means
microkernel; (2) *how do parts communicate?* — direct calls means monolithic/layered/modules, messages means
microkernel, both means hybrid. *Worked use:* "file system runs as a user-space server reached by messages"
-> microkernel (or the server part of a hybrid); "drivers load at runtime but run in kernel mode" -> modules.
:::

**Why it matters in GATE:** structure questions are really "where does this service run and how is it
reached". *Common mistake:* saying the file system *must* be in the kernel — true for monolithic Linux, false
for a pure microkernel; always read the structure named in the question.

::::example{#ex-structures level="medium" title="Name the structure" depth="standard"}
For each, name the structure: (a) all OS services in one kernel address space, system calls are direct
calls; (b) services in strict layers, each layer calls only the one below; (c) only IPC/scheduling/VM in the
kernel, the file system is a user-space server reached by messages; (d) a monolithic core that loads driver
modules at runtime; (e) monolithic core for performance plus a few user-space servers.

:::step{why="(a) direct calls inside one kernel = monolithic; (b) strict layers = layered."}
(a) monolithic, (b) layered.
:::

:::step{why="(c) minimal kernel + message-passing servers = microkernel; (d) core + runtime-loaded modules = modules; (e) both mechanisms = hybrid."}
(c) microkernel, (d) modules, (e) hybrid.
:::

:::answer
(a) monolithic, (b) layered, (c) microkernel, (d) modules, (e) hybrid.
:::
::::

::::example{#ex-path-length level="easy" title="Compare the syscall paths" depth="quick"}
Using the path lengths in the comparison table, how many more steps does a layered call take than a
monolithic one, and how many more than a microkernel one (in our model)?

:::step{why="Monolithic path = 4 steps, layered = 6, microkernel = 5."}
Layered minus monolithic = 6 - 4 = 2; layered minus microkernel = 6 - 5 = 1.
:::

:::answer
2 more than monolithic, 1 more than microkernel. (The exact counts are our model; the ordering — monolithic
shortest, layered longest — is the point.)
:::
::::

::::example{#ex-abstractions level="medium" title="Match abstractions to hardware (GATE 1999 pattern)" depth="standard"}
Match each OS abstraction to the hardware it abstracts: thread, virtual address space, file system, signal —
against CPU, memory, disk, interrupt.

:::step{why="A thread is a sequence of instructions the CPU executes — the CPU is what a thread abstracts."}
thread -> CPU.
:::

:::step{why="A virtual address space is a private address range backed by physical memory and the MMU; a file is bytes stored on disk blocks; a signal is the software image of an interrupt."}
virtual address space -> memory, file system -> disk, signal -> interrupt.
:::

:::answer
thread->CPU, virtual address space->memory, file system->disk, signal->interrupt — GATE 1999's option C
(A-3, B-2, C-4, D-1).
:::
::::

::::example{#ex-t1t2 level="easy" title="The t1/t2 relation (GATE 2011 pattern)" depth="quick"}
$t_1$ is the time to switch between user and kernel mode, $t_2$ between two processes. Which relation is
always true?

:::step{why="A context switch contains two mode switches plus the full PCB save/load and the scheduler's decision."}
$t_1 < t_2$. A mode switch touches only PC/PSW/mode bit; a context switch touches the whole process state.
:::

:::answer
$t_1 < t_2$ (GATE 2011's answer C).
:::
::::

::::example{#ex-hybrid level="medium" title="Why modern kernels are hybrid" depth="standard"}
A pure microkernel is reliable but slow; a pure monolith is fast but fragile. What does a hybrid do, and
name two real systems built that way?

:::step{why="Hybrid keeps the performance-critical services as direct calls in a monolithic core and moves only the services where reliability pays to user-space servers reached by messages."}
Example split: scheduling/VM/IPC and the hot path stay in the kernel; some servers run in user space.
:::

:::answer
macOS (XNU) and Windows NT are hybrids; modern Linux is usually described as a hybrid too (monolithic core
plus loadable modules).
:::
::::

## GATE questions on this lesson

Each question below says what it tests and which part of the lesson to revise; most have their own animated
walkthrough — watch it before you try the question.

**What the OS may do when an interrupt occurs** — tests that the interrupt forces the kernel to run, but
what happens to the process is the OS's choice; revise "Traps and interrupts". Walkthrough:

:::viz{#viz-pyq97 spec="os-kernel-and-system-calls-pyq97" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1997-a-23" tests="event-kinds,ex-interrupt-may" depth="standard"}
:::

**Matching abstractions to hardware** — tests what each OS abstraction really is; revise "What the kernel
is". Walkthrough:

:::viz{#viz-pyq99m spec="os-kernel-and-system-calls-pyq99m" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-a-9" tests="kernel-def,ex-abstractions" depth="standard"}
:::

**How a system call is invoked** — tests the trap/software-interrupt mechanism; revise "System calls".
Walkthrough:

:::viz{#viz-pyq01a spec="os-kernel-and-system-calls-pyq01a" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-a-11" tests="syscall-def,syscall-gate-note" depth="standard"}
:::

**Hardware a multi-user OS cannot work without** — tests protection primitives vs conveniences; revise
"Dual mode and the mode bit". Walkthrough:

:::viz{#viz-pyq99b spec="os-kernel-and-system-calls-pyq99b" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-a-35" tests="dual-mode,mode-bit,ex-dualmode-need,priv-table" depth="standard"}
:::

**The purpose of the software interrupt** — tests why the trap instruction exists; revise "System calls".
Walkthrough:

:::pyq{id="cse-2001-a-12" tests="syscall-def,event-kinds" depth="standard"}
:::

**Dropping from privileged to non-privileged mode** — tests the asymmetry: traps only raise privilege;
revise "Dual mode and the mode bit". Walkthrough:

:::viz{#viz-pyq01b spec="os-kernel-and-system-calls-pyq01b" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-a-13" tests="mode-bit,dual-mode,ex-t1t2" depth="standard"}
:::

**Which of these does not interrupt a running process** — tests interrupt sources vs kernel code; revise
"Traps and interrupts" (the vector-table scene covers this too):

:::pyq{id="cse-2001-a-45" tests="event-kinds,vector-table" depth="standard"}
:::

**Mode switch vs context switch cost** — tests t1 < t2; revise "Mode switch vs context switch". Walkthrough:

:::viz{#viz-t1t2b spec="os-kernel-and-system-calls-t1t2" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2011-cs-6" tests="t1t2-thm,ex-t1t2,ex-count-switches" depth="standard"}
:::

**The mode of a signal handler** — tests that handlers are user code; revise "Signals". Walkthrough:

:::viz{#viz-pyq05b spec="os-kernel-and-system-calls-pyq05" mode="animate" depth="standard"}
:::

:::pyq{id="it-2005-cs-19" tests="signal-def,ex-signal-mode" depth="standard"}
:::

**Which libc calls always invoke a system call** — tests the wrapper idea; revise "The C library wrapper".
Walkthrough:

:::viz{#viz-pyq21 spec="os-kernel-and-system-calls-pyq21" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2021-1-cs-14" tests="libc-def,trick-always-syscall" depth="standard"}
:::

**What guarantees a user -> kernel transition** — tests traps vs ordinary calls; revise "What forces a
switch to kernel mode". Walkthrough:

:::viz{#viz-pyq23b spec="os-kernel-and-system-calls-pyq23" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2023-cs-13" tests="mode-guarantee,ex-guarantee,trick-mode-count" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-01-02-q01" depth="standard"}
:::

:::practice{id="nx-os-01-02-q02" depth="standard"}
:::

:::practice{id="nx-os-01-02-q03" depth="standard"}
:::

:::practice{id="nx-os-01-02-q04" depth="standard"}
:::

:::practice{id="nx-os-01-02-q05" depth="standard"}
:::

:::practice{id="nx-os-01-02-q06" depth="standard"}
:::

:::practice{id="nx-os-01-02-q07" depth="standard"}
:::

:::practice{id="nx-os-01-02-q08" depth="standard"}
:::

:::practice{id="nx-os-01-02-q09" depth="standard"}
:::

:::practice{id="nx-os-01-02-q10" depth="standard"}
:::

:::practice{id="nx-os-01-02-q11" depth="standard"}
:::

:::practice{id="nx-os-01-02-q12" depth="standard"}
:::

:::practice{id="nx-os-01-02-q13" depth="standard"}
:::

:::practice{id="nx-os-01-02-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- The **kernel** runs in **kernel mode** (mode bit 0 in our convention) and may execute every instruction
  and touch all memory and devices; **user programs** run in **user mode** (bit 1) with only non-privileged
  instructions.
- **Privileged** = changes machine-wide state (I/O, halt, interrupt mask, timer, clear memory, PSW/mode).
  In user mode such an instruction **traps** instead of executing. Clock reads, arithmetic, jumps, calls are
  not privileged.
- Only hardware events enter kernel mode: **interrupts** (asynchronous, devices/timer/power), **exceptions**
  (synchronous: page fault, divide by zero, invalid/privileged instruction) and **system calls** (deliberate
  software interrupt via a trap instruction). Leaving kernel mode needs no event. All three save PC/PSW,
  set bit 0, jump via the **vector table**, run the handler in kernel mode, and return with IRET.
- A **system call** = libc wrapper puts arguments + syscall number in registers, executes the trap; kernel
  dispatches on the number, runs the handler, returns the result. One call = exactly **2 mode flips**.
- The **C library wrapper** runs in user mode; `printf`/`malloc`/`strlen` usually do not trap, while `exit`,
  `sleep`, `getpid`, `open`, `read`, `write`, `close` always do (they cannot be done in user mode).
- **Mode switch** ($t_1$) saves only PC/PSW/mode bit; **context switch** ($t_2$) saves the whole PCB and runs
  the scheduler — so $t_1 < t_2$ always (GATE 2011).
- **Signals** are interrupts delivered to a process; the handler runs in **user mode** (IT 2005).
- Page faults and system calls **guarantee** user->kernel; function calls and (usually) malloc do not
  (GATE 2023). A multi-user OS needs address translation + dual mode (GATE 1999).
- **Structures:** monolithic (all in kernel, direct calls, 4-step path), layered (downward-only calls,
  6+ hops), microkernel (IPC/sched/VM/ISRs in kernel, servers in user space, messages, 5-step path),
  modules (core + runtime-loaded kernel modules), hybrid (macOS XNU, Windows NT, Linux: core + modules).
:::
