---
id: inter-process-communication
subject: os
chapter: processes
title: "Inter-process communication"
order: 7
prerequisites: []
pyq_topics: [os/processes]
est_minutes: 95
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every trace, cost, order and program output is computed by content/gate-notes/_checks/os/oslib_c1_07.py and re-checked in ch1_l07_inter-process-communication.py, which also recompiles all seven POSIX C programs with gcc."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Ch. 3: 3.4 IPC (shared-memory and message-passing models), 3.5 POSIX shared memory, 3.6 sockets and pipes; link properties: direct/indirect, sync/async, buffering."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.3 (IPC: message passing, send/receive, blocking/non-blocking, buffering, mailboxes) and Section 2.5 (UNIX pipes)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Ch. 5 (message passing: blocking/non-blocking primitives, direct/indirect addressing, queueing discipline) and Ch. 3 (cooperating processes)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Ch. 5 (process API), Ch. 6 (limited direct execution: the kernel boundary every channel crosses), Ch. 26-31 (why shared memory needs locks, semaphores)."
  - "Hailperin, Operating Systems and Middleware (CC BY-SA), Ch. 3 (processes/threads) and Ch. 6 (synchronisation and message passing, ports)."
  - "POSIX/Linux man pages: pipe(7), fifo(7), mq_overview(7), signal(7), sigaction(2), socket(7), socketpair(2), dup2(2), shm_open(3), mmap(2); xv6 (MIT) pipe.c and sys_pipe for the kernel pipe implementation."
  - "GATE PYQs and official keys: src/gate/questions.json (cse-1999-a-9, it-2005-cs-19); both keys re-derived in ch1_l07_inter-process-communication.py."
updated: "2026-12-03"
---

Picture two chefs working in separate kitchens who must serve one dinner together. The head chef needs to tell the sous chef "the sauce is ready", and the sous chef needs to hand back the plated dish. They could share one big whiteboard on the wall — both write and read it directly, fast, but they must agree on rules so they do not write over each other. Or the head chef could leave written orders on a spike by the pass — each note is a self-contained message, the kitchen (the kernel) keeps the spike, and nobody has to be in the room at the same time. Every way a computer's processes talk to each other is one of these two ideas.

**Inter-process communication (IPC)** is everything an operating system provides so that processes can exchange data and coordinate. This lesson builds the whole map: the two fundamental models (shared memory and message passing), the properties every communication link has (direct or indirect naming, synchronous or asynchronous, zero/bounded/unbounded buffering), and the concrete mechanisms you will actually program — pipes (anonymous and named), POSIX message queues, signals and sockets — each with a small complete C program whose output is re-verified with gcc in the checks behind this lesson.

## Where this fits

This lesson assumes only what earlier lessons of this chapter built: what a process is and that `fork()` gives two processes with separate address spaces. It feeds the synchronisation chapter directly — shared memory is useless without locks and semaphores — and the networking course, which extends sockets from this machine to others. The scheduling lessons explain when a blocked sender or receiver gets the CPU again.

:::table{#radar title="GATE radar: inter-process communication" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 2 of the os/processes bank (1999, 2005 IT) |
| Marks | 2 one-mark questions |
| Pattern 1 | OS abstractions matched to hardware: a signal is the abstraction of an interrupt (1999) |
| Pattern 2 | A user-installed signal handler executes in user mode, not kernel mode (2005 IT) |
| What examiners test | Signal = software interrupt; handler runs in user mode; the rest of IPC (pipes, queues, shared memory) is tested through concepts and our practice set, since GATE's os/processes bank has only these two IPC questions |
| Beyond the PYQs | The full university syllabus: shared vs message passing, link properties, pipes, FIFOs, message queues, signals, sockets — all covered below |
:::

## Why processes need to communicate

:::intuition{#ipc-why title="Two rooms, one kitchen" depth="standard"}
A single process is a person cooking alone: everything it needs is in its own kitchen. Real systems are kitchens with several cooks. A compiler is a pipeline — the preprocessor's output is the parser's input. A web server forks a child per request and must collect the child's result. A music player reads the file while the decoder consumes it. In each case the work is split between processes on purpose: to use several cores, to isolate a crash, to reuse a running program. Splitting only pays off if the parts can talk — so the OS provides the channels, and this lesson is the map of them.
:::

:::definition{#ipc-def term="Cooperating process and IPC" depth="standard"}
A **cooperating process** is one that can affect or be affected by another process — typically because they share data or must synchronise. **Inter-process communication (IPC)** is the set of mechanisms an OS provides for cooperating processes to exchange data and events. Every IPC mechanism is described by the same four questions: *Who* do you name (another process, or a mailbox)? *Which direction* does data flow? *Do the operations block?* *How much can be in transit* (the buffer capacity)?
:::

**Why it matters in GATE:** GATE's os/processes bank tests IPC through the signal questions (1999, 2005 IT) embedded at the end of this lesson; the conceptual vocabulary — software interrupt, user-mode handler, blocking vs non-blocking — is what the options in such questions turn on. *Common mistake:* thinking a signal can carry data. It cannot: a signal is just a number (which signal) delivered to a process.

::::example{#ex-why-ipc level="easy" title="Why split a job into processes at all?" depth="quick"}
A program must read a 1 GB file, compress it, and write the result. Name three reasons to do the stages in separate processes rather than one.

:::step{why="Isolation: a bug in the compressor cannot corrupt the reader's memory — separate address spaces."}
One: fault isolation. Each stage has its own address space, so a crash in one does not smash the others.
:::

:::step{why="Concurrency: while the compressor works on chunk k, the reader can already read chunk k+1 — several cores work at once."}
Two: parallelism. The stages run at the same time on different cores.
:::

:::step{why="Reuse: the compressor is a standard tool (gzip) that already exists; no need to rewrite it inside the program."}
Three: reuse. Each stage can be an existing program; they only need a channel between them.
:::

:::answer
Isolation, parallelism and reuse — and every one of them requires IPC between the stages.
:::
::::

:::note{#recap-why title="Recap" depth="quick"}
Cooperating processes share data or synchronise, so the OS must give them channels. Every channel answers four questions: naming (direct/indirect), direction, blocking, buffer capacity. GATE tests the signal corner of this: a signal is a software interrupt, and its handler runs in user mode.
:::

## The two fundamental models

:::intuition{#models-intuition title="The whiteboard and the order spike" depth="standard"}
Two mechanisms cover everything. **Shared memory**: the OS maps the same physical pages into two address spaces, and the processes read and write them directly — like two cooks using one whiteboard. It is the fastest channel there is, because data is never copied; the price is that the processes must synchronise access themselves. **Message passing**: processes call `send`/`receive` primitives, and the kernel copies each message from the sender into a channel and out to the receiver — like leaving orders on a spike. It is slower (at least two copies per message) but inherently safe: the kernel serialises access to the channel, so no races.
:::

:::viz{#models-viz spec="os-inter-process-communication-model" mode="animate" depth="standard"}
:::

:::definition{#models-def term="Shared-memory vs message-passing IPC" depth="standard"}
In the **shared-memory model**, the OS establishes a region of shared memory (for example with `shm_open` + `mmap(MAP_SHARED)` on POSIX) and the processes communicate by ordinary loads and stores to it; synchronisation is entirely the processes' own job. In the **message-passing model**, processes use `send(message)` and `receive(message)` primitives; the kernel owns the channel, copies data, and handles synchronisation and buffering. Books agree on the models; they differ in emphasis — Silberschatz treats pipes and sockets as message passing, Tanenbaum stresses that message passing needs no shared hardware at all (it works across machines), while shared memory does not.
:::

:::table{#models-table title="The two models side by side" depth="standard"}
| Property | Shared memory | Message passing |
|:--|:--|:--|
| Data movement | plain load/store; no copy | kernel copies in on send, out on receive |
| Speed | fastest (no kernel involvement per access) | slower: at least two copies per message |
| Safety | processes must synchronise (race conditions) | kernel serialises the channel — no races |
| Setup cost | one-time mapping (page tables, shm object) | none, or a small channel creation |
| Works across machines? | no (needs shared physical memory) | yes (sockets) |
| Natural for | large or frequent data (buffers, tables) | small messages, requests, events |
:::

**Why it matters in GATE:** questions that ask "which model for X" are answered from this table: large local data → shared memory; small messages or remote hosts → message passing. *Common mistake:* choosing shared memory and forgetting that it still needs synchronisation — the channel is fast, the access is not automatically safe.

:::viz{#cost-viz spec="os-inter-process-communication-cost" mode="animate" depth="standard"}
:::

::::example{#ex-cost-1 level="easy" title="The crossover point" depth="quick"}
A toy cost model: a message transfer costs 8 units (two kernel copies plus overhead); shared memory costs 40 units of one-time setup plus 1 unit per access. From how many transfers on is shared memory cheaper?

:::step{why="Shared wins when 40 + n < 8n, i.e. 40 < 7n."}
$40 + n < 8n \iff n > 40/7 \approx 5.71$.
:::

:::answer
The first integer is **n = 6**. At 5 transfers message passing costs 40 vs shared 45; at 6 it is 48 vs 46 — shared wins from 6 on.
:::
::::

::::example{#ex-cost-2 level="medium" title="Comparing totals for a fixed job" depth="standard"}
A producer must hand a consumer 8 data items, one transfer each. With the same cost model, what does each model cost in total, and which would you pick?

:::step{why="Message passing: 8 transfers × 8 units."}
$8 \times 8 = 64$ units.
:::

:::step{why="Shared memory: 40 setup + 8 accesses × 1."}
$40 + 8 = 48$ units.
:::

:::answer
Message passing 64, shared memory 48 — pick shared memory (plus a lock) for this job. The crossover example shows the same conclusion for any n ≥ 6.
:::
::::

:::trick{#trick-model title="Shortcut: the one-line model choice" depth="standard"}
Compare **setup + accesses × per-access** (shared) against **transfers × per-message** (message passing) and pick the smaller; if the data is large or the transfers are many, shared memory wins; if hosts differ, only message passing exists. *Worked use:* ex-cost-2 above: 40+8 = 48 < 64 = 8×8, so shared memory.
:::

:::note{#recap-models title="Recap" depth="quick"}
Shared memory = same pages in two address spaces, plain loads/stores, needs own synchronisation, fastest, local only. Message passing = send/receive through a kernel channel, copies data, inherently synchronised, works across machines. Choose by total cost, not by habit.
:::

## Shared memory in practice: shm_open, mmap, fork

:::intuition{#shared-analogy title="Two desks bolted to the same wall panel" depth="standard"}
`shm_open` creates a named object backed by a file (or RAM); `ftruncate` gives it a size; `mmap(MAP_SHARED)` bolts a window onto that object in a process's address space. After `fork()`, both parent and child have the window — the same physical page, not a copy. A store through one window is instantly visible through the other.
:::

:::viz{#shared-viz spec="os-inter-process-communication-shared" mode="animate" depth="standard"}
:::

Here is the complete program — run it and you get exactly the output shown:

```c
#define _POSIX_C_SOURCE 200809L
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

struct shared { int value; };

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    char name[64];
    snprintf(name, sizeof name, "/nx-ipc-c1-07-%ld", (long)getpid());
    int fd = shm_open(name, O_CREAT | O_EXCL | O_RDWR, 0600);
    if (fd < 0) die("shm_open");
    if (ftruncate(fd, (off_t)sizeof(struct shared)) < 0) die("ftruncate");
    struct shared *mem = mmap(NULL, sizeof *mem, PROT_READ | PROT_WRITE,
                              MAP_SHARED, fd, 0);
    if (mem == MAP_FAILED) die("mmap");
    if (shm_unlink(name) < 0 || close(fd) < 0) die("cleanup name");
    mem->value = 10;
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        mem->value = 42;
        _exit(0);
    }
    if (waitpid(pid, NULL, 0) < 0) die("waitpid");
    printf("shared value: %d\n", mem->value);
    if (munmap(mem, sizeof *mem) < 0) die("munmap");
    return 0;
}
```

```text
shared value: 42
```

:::definition{#shared-def term="POSIX shared memory flow" depth="standard"}
The POSIX shared-memory flow is: `shm_open(name, O_CREAT|O_RDWR, mode)` → a file descriptor for a shared object; `ftruncate(fd, size)` → its size; `mmap(NULL, size, PROT_READ|PROT_WRITE, MAP_SHARED, fd, 0)` → map it into the address space; `shm_unlink(name)` → remove the name (the mapping survives). `MAP_SHARED` is the crucial flag: with `MAP_PRIVATE` the pages would be copy-on-write — exactly what a plain `fork()` gives, and precisely what shared memory must avoid. After `fork()`, both processes' page tables point at the same physical frames for the mapped region.
:::

**Why it matters in GATE:** conceptual questions ask which flag makes memory shared (`MAP_SHARED`, not `MAP_PRIVATE`) and why shared memory still needs semaphores — because the loads and stores themselves are not atomic across processes. *Common mistake:* believing `fork()` shares memory. It does not: the child gets *copies* (copy-on-write); only an explicit `mmap(MAP_SHARED)` region is shared.

::::example{#ex-shared-1 level="easy" title="What does the parent print?" depth="quick"}
In the program above, the parent sets `mem->value = 10`, forks, the child sets `mem->value = 42` and exits, the parent waits and prints. What is printed, and why?

:::step{why="The mapping is MAP_SHARED, so parent and child address the same physical page."}
The child's store of 42 lands in the shared page itself, not in a copy.
:::

:::step{why="waitpid() orders the events: the parent reads only after the child's store."}
The parent's load then sees 42.
:::

:::answer
**shared value: 42**. If the mapping had been MAP_PRIVATE (or if the child had written an ordinary variable), the parent would print 10 — the check re-runs the program with gcc and asserts the printed 42.
:::
::::

::::example{#ex-shared-2 level="medium" title="Why the wait matters" depth="standard"}
Suppose the parent removed `waitpid` and read `mem->value` immediately after `fork()`. Which values could it print, and why is the program then racy?

:::step{why="Without the wait, the parent's load may run before or after the child's store — the scheduler decides."}
Possible prints: 10 (parent first) or 42 (child first). Both are correct executions.
:::

:::step{why="The outcome depends on timing, not on the program text — that is the definition of a race condition."}
This is a data race on the shared variable: unsynchronised read/write access from two processes.
:::

:::answer
10 or 42, nondeterministically. This is exactly why shared memory must be paired with synchronisation (Chapter 3): the channel is shared, the access is not automatically safe.
:::
::::

:::trap{#trap-fork-share title="fork() copies; mmap(MAP_SHARED) shares" depth="standard"}
After `fork()`, a normal variable is private to each process (copy-on-write pages). Only regions mapped with `MAP_SHARED` — or System V `shmget`/`shmat` — are truly shared. Exam statements like "after fork the child shares the parent's memory" are false without the shared mapping.
:::

:::note{#recap-shared title="Recap" depth="quick"}
`shm_open` + `ftruncate` + `mmap(MAP_SHARED)` gives two processes the same physical pages; data crosses with plain loads/stores and no kernel copy. `MAP_PRIVATE` would copy. Shared data still needs locks — that is the next chapter.
:::

## Message passing: primitives and the four link properties

:::intuition{#mp-intuition title="The order spike by the pass" depth="standard"}
Instead of a shared whiteboard, the kitchen uses a spike: `send` writes a complete note and pins it; `receive` takes a note off. The spike lives in the kitchen (the kernel), so the sender and receiver never touch the same object — the kernel serialises everything. Message passing is this spike, formalised into primitives with precise blocking and buffering rules.
:::

:::definition{#message-def term="Message passing and its primitives" depth="standard"}
In **message passing**, processes communicate with two primitives: `send(message)` and `receive(message)`. The OS maintains a **communication link** between them with four fixed properties:

1. **Naming** — *direct* (each process names the other: `send(Q, m)`) or *indirect* (they name a shared **mailbox**/port: `send(M, m)`);
2. **Direction** — simplex, half-duplex (one direction at a time) or full-duplex (both ways);
3. **Synchronisation** — *synchronous* (blocking: `send`/`receive` wait until the other side is ready) or *asynchronous* (non-blocking: they return immediately, or fail with an error like `EAGAIN`);
4. **Buffering (capacity)** — *zero* (no messages stored; sender and receiver must rendezvous), *bounded* (up to n messages queued; operations block when full/empty) or *unbounded* (sender never blocks).

Every real mechanism (pipes, queues, sockets) is one combination of these four choices.
:::

:::viz{#direct-viz spec="os-inter-process-communication-direct" mode="animate" depth="standard"}
:::

:::definition{#direct-def term="Direct communication" depth="standard"}
In **direct communication** the link is between exactly two processes, and each names the other explicitly: `send(Q, message)` from P, `receive(P, message)` at Q (symmetric naming), or `send(Q, m)` / `receive(m)` (asymmetric, only the sender names Q). The link is established automatically; the inconvenience is that changing one process's name requires changing the other's code.
:::

:::definition{#indirect-def term="Indirect communication and mailboxes" depth="standard"}
In **indirect communication** processes communicate through a **mailbox** (port): `send(M, message)` puts the message in M, `receive(M, message)` takes one out. A link exists between two processes only if they share a mailbox. A mailbox may be owned by a process or by the OS. Crucially, **one message is delivered to exactly one receiver** — it is removed from the mailbox, never copied to all receivers.
:::

**Why it matters in GATE:** MSQs ask which statements about links are true; the testable facts are "direct link = exactly two processes", "indirect = via mailbox", "a message in a mailbox goes to one receiver". *Common mistake:* thinking a broadcast mailbox copies every message to all receivers. Standard mailboxes do not (broadcast is a special extra).

::::example{#ex-mailbox-1 level="easy" title="One message, three receivers" depth="quick"}
Process P sends one message M to mailbox MB, which receivers R, S and T all share. How many of them get M?

:::step{why="receive removes the message from the mailbox; there is one copy."}
Exactly one of R, S, T — whichever receives first.
:::

:::answer
**One** receiver gets M. The mailbox delivers each message to a single receiver; the others get nothing (or a later message).
:::
::::

::::example{#ex-direct-1 level="easy" title="Naming the partner" depth="quick"}
Process A wants to send to B. Write the primitive calls under (a) symmetric direct naming, (b) asymmetric direct naming, (c) indirect naming via mailbox MB.

:::step{why="Symmetric: both sides name each other."}
(a) A: `send(B, m)`; B: `receive(A, m)`.
:::

:::step{why="Asymmetric: only the sender names the receiver."}
(b) A: `send(B, m)`; B: `receive(m)`.
:::

:::step{why="Indirect: both name the mailbox."}
(c) A: `send(MB, m)`; B: `receive(MB, m)`.
:::

:::answer
(a) send(B,m)/receive(A,m); (b) send(B,m)/receive(m); (c) send(MB,m)/receive(MB,m). GATE's distinction: direct links connect exactly two named processes; indirect ones go through the shared mailbox.
:::
::::

### Synchronous vs asynchronous: blocking and the rendezvous

:::viz{#sync-viz spec="os-inter-process-communication-sync" mode="animate" depth="standard"}
:::

:::definition{#sync-def term="Synchronous (blocking) and asynchronous (non-blocking)" depth="standard"}
A **synchronous** `send` blocks until the message is handed over (received, or at least buffered by the kernel in a zero-capacity rendezvous); a **synchronous** `receive` blocks until a message is available. An **asynchronous** operation returns immediately: `send` returns once the message is queued (or fails with `EAGAIN` if the buffer is full and `O_NONBLOCK` is set), `receive` returns immediately with a message or with `EAGAIN` if none is waiting. With **zero capacity**, synchronous send and receive form a **rendezvous**: neither proceeds until the other arrives, and no message is ever stored.
:::

**Why it matters in GATE:** "blocking" vs "non-blocking" is the standard vocabulary; a zero-capacity synchronous link is called a rendezvous. *Common mistake:* saying a blocking send "stores the message and returns". On a zero-capacity link it stores nothing — it waits for the receiver.

::::example{#ex-rendez-1 level="medium" title="The rendezvous trace" depth="standard"}
A zero-capacity link connects a sender and a receiver. The sender sends at t = 1, the receiver arrives at t = 2. Describe each party's state at t = 0, 1, 2, 3.

:::step{why="At t = 0 the receiver is away, so nothing can be handed over."}
Sender ready, receiver away, channel empty.
:::

:::step{why="At t = 1 the sender wants to hand over but the receiver has not arrived: zero capacity means the sender must wait."}
Sender blocked (waiting), receiver away.
:::

:::step{why="At t = 2 both are present: the handoff happens directly, message M changes hands, and neither side stored it."}
Sender in handoff, receiver arrived, M delivered.
:::

:::step{why="At t = 3 the handoff is complete: both run on and the channel is empty again."}
Sender running, receiver running, channel empty.
:::

:::answer
ready/away → blocked/away → handoff/arrived → running/running. The sender was slowed to the receiver's pace — that is the rendezvous, and the price of zero buffering.
:::
::::

### Buffering: how much can be in transit?

:::viz{#block-viz spec="os-inter-process-communication-block" mode="animate" depth="standard"}
:::

:::definition{#buffering-def term="Link capacity (buffering)" depth="standard"}
The **capacity** of a link is the number of messages it can hold in transit. **Zero capacity**: no buffering; a synchronous send blocks until the receiver takes the message (rendezvous). **Bounded capacity n**: up to n messages wait; a `send` blocks when n are queued (or fails `EAGAIN` if non-blocking), a `receive` blocks when the queue is empty (or fails `EAGAIN`). **Unbounded capacity**: the sender never blocks (in practice limited by memory). Pipes use a bounded byte buffer (64 KB by default on Linux); POSIX message queues use `mq_maxmsg` messages.
:::

**Why it matters in GATE:** "a blocking send on a full bounded buffer sleeps until a receive frees a slot; one receive releases exactly one blocked sender" is the exact semantics the buffering questions assume. *Common mistake:* thinking a non-blocking send on a full buffer waits anyway — it does not; it fails immediately with `EAGAIN`.

::::example{#ex-buffer-1 level="medium" title="Blocking on a full buffer" depth="standard"}
A bounded mailbox has capacity 2 and holds M1, M2. A blocking send of M3 arrives, then a receive happens. Trace the states.

:::step{why="The buffer is full (2 of 2), so the blocking send cannot complete — it sleeps with M3 pending."}
State: buffer [M1, M2], pending send M3 (blocked).
:::

:::step{why="The receive takes M1 out and the kernel immediately moves the pending M3 into the freed slot."}
Receiver gets M1; buffer becomes [M2, M3]; the blocked send completes.
:::

:::answer
One receive releases exactly one blocked sender: M1 out, M3 in, buffer [M2, M3]. A non-blocking send instead would have failed with EAGAIN at once.
:::
::::

::::example{#ex-buffer-2 level="medium" title="Blocking receive on an empty buffer" depth="standard"}
The same mailbox is now empty. A blocking receive arrives, then a send of M9. What happens?

:::step{why="Empty buffer: the blocking receive sleeps until a message exists."}
Receiver blocked, buffer empty.
:::

:::step{why="The send of M9 wakes the receiver; the message is handed over (with zero or one slot used momentarily)."}
M9 delivered to the waiting receiver; buffer empty again.
:::

:::answer
The receive blocks until the send arrives, then completes with M9. Blocking works symmetrically: sends wait when full, receives wait when empty; non-blocking variants return EAGAIN instead.
:::
::::

:::trick{#trick-blocking title="Shortcut: blocking ⇔ wait, non-blocking ⇔ EAGAIN" depth="standard"}
For any bounded channel: blocking operation + full/empty → the process sleeps until the opposite operation makes room; non-blocking operation + full/empty → immediate `EAGAIN` error, no sleep. *Worked use:* ex-buffer-1: blocking send on full → sleep; ex-buffer-2: blocking receive on empty → sleep; the M4 send with `O_NONBLOCK` on a full pipe → EAGAIN at once.
:::

:::note{#recap-mp title="Recap" depth="quick"}
Message passing = `send`/`receive` over a link fixed by four properties: direct/indirect naming, direction, blocking (synchronous/asynchronous), and capacity (zero/bounded/unbounded). Direct links join exactly two processes; mailboxes deliver each message to one receiver; zero capacity + blocking = rendezvous; bounded buffers block on full/empty, non-blocking fails with EAGAIN.
:::

## Pipes: the classic channel

:::intuition{#pipe-analogy title="A speaking tube between two rooms" depth="standard"}
A **pipe** is a one-way speaking tube: one end for talking, one for listening. Bytes go in one end, in order, and come out the other. The tube has a limited length — if nobody listens, the speaker eventually blocks. And when the last person holding the talk end leaves, the listener hears silence: end of stream. That is a Unix pipe, exactly.
:::

:::definition{#pipe-def term="Anonymous pipe" depth="standard"}
`pipe(fd)` creates an **anonymous pipe** and returns two file descriptors: `fd[0]` (read end) and `fd[1]` (write end). The pipe is a **half-duplex, bounded byte buffer in kernel memory** (64 KB by default on Linux) with **zero message boundaries** — it is a byte stream. It is inherited across `fork()`, which is how parent and child get connected: they already share the descriptors. Writes of up to `PIPE_BUF` (4096 bytes on Linux) are **atomic** — they are never interleaved with other writers' data. A `read` returns `min(requested, available)` bytes; it returns **0 (EOF)** only when *every* write end is closed.
:::

:::viz{#pipe-viz spec="os-inter-process-communication-pipe" mode="animate" depth="standard"}
:::

Here is the complete parent-child program, and its verified output:

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    int fd[2];
    if (pipe(fd) < 0) die("pipe");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        if (close(fd[0]) < 0) die("child close read");
        if (write(fd[1], "hello", 5) != 5) die("write");
        if (close(fd[1]) < 0) die("child close write");
        _exit(0);
    }
    if (close(fd[1]) < 0) die("parent close write");
    char buf[64];
    ssize_t n = read(fd[0], buf, sizeof buf - 1);
    if (n < 0) die("read");
    buf[n] = '\0';
    if (close(fd[0]) < 0) die("parent close read");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    printf("parent received: %s\n", buf);
    printf("child status: %d\n", WEXITSTATUS(status));
    return 0;
}
```

```text
parent received: hello
child status: 0
```

**Why it matters in GATE:** the conceptual facts examiners use are: a pipe is half-duplex (one direction), a byte stream (no message boundaries), bounded (a blocking write sleeps when full), and EOF means *all* write ends closed. *Common mistake:* expecting a read to return a whole "message" — a pipe has no messages, only bytes.

### EOF and file-descriptor lifetimes

:::viz{#fds-viz spec="os-inter-process-communication-fds" mode="animate" depth="standard"}
:::

:::definition{#eof-def term="EOF on a pipe" depth="standard"}
A pipe's write end is an **open file description** with a reference count: one per file-descriptor entry pointing at it (in any process). `read` returns 0 — **EOF** — if and only if the buffer is empty **and** the reference count of the write end is zero. That is why each process closes the end it does not use: a parent that keeps its copy of `fd[1]` open will never see EOF, and its `read` will block forever.
:::

:::trap{#trap-eof title="The classic deadlock: forgetting to close the write end" depth="standard"}
Parent and child both keep `fd[1]` open. The child writes, exits — but the parent's `read` blocks forever because the parent itself holds a write end, so the count never reaches zero. The fix is always the same: **each process closes the end it does not use, immediately after fork**. Exam questions about "read hangs / returns 0" are testing exactly this.
:::

::::example{#ex-pipe-1 level="easy" title="What the parent reads" depth="quick"}
In the pipe program above, the child writes 5 bytes and exits; the parent reads once with a 63-byte buffer. What does the parent print?

:::step{why="One read returns min(63, available) = 5 bytes: the whole write, since it fit in the buffer."}
buf = "hello", n = 5.
:::

:::step{why="The child exited with status 0 and was reaped by waitpid."}
WEXITSTATUS = 0.
:::

:::answer
`parent received: hello` and `child status: 0` — byte for byte what the gcc re-run asserts in the check.
:::
::::

::::example{#ex-pipe-2 level="medium" title="Counting open write ends" depth="standard"}
After `pipe(fd)` and `fork()`, both processes hold fd[0] and fd[1]. The child closes fd[0], writes, closes fd[1], exits. The parent closes fd[1] then reads. How many write-end references exist at each stage, and when does the parent see EOF?

:::step{why="pipe: 1 reference (parent). fork: 2. child closes its fd[1] at exit: 1 (the parent's)."}
References: 1 → 2 → after child exit 1.
:::

:::step{why="The parent closed its own fd[1] before reading: 0 references remain."}
EOF: the parent's read returns the 5 bytes, and a further read would return 0.
:::

:::answer
1, 2, then 0 after both the child exits and the parent closes fd[1]. EOF appears exactly when the count hits 0 — the fd-lifetime scene traces all six stages.
:::
::::

### A pipe is a byte stream: read boundaries

:::viz{#stream-viz spec="os-inter-process-communication-stream" mode="animate" depth="standard"}
:::

:::definition{#pipe-stream term="Stream semantics and short reads" depth="standard"}
A pipe preserves **byte order only**. If a writer writes "ab" (2 bytes) and then "cde" (3 bytes), a reader asking for 4 bytes gets "abcd" — crossing the write boundary — and the next read of 4 gets just "e" (1 byte). So every reader must either know its own framing (fixed-size records, length prefixes, delimiter) or read in a loop until it has enough bytes. A read never returns more than is available: short reads are normal, not errors.
:::

::::example{#ex-stream-1 level="medium" title="Two writes, two reads" depth="standard"}
A child writes "ab" with one `write`, then "cde" with another. The parent calls `read(fd, buf, 4)` twice. What does each read return?

:::step{why="The pipe stores the concatenation 'abcde'; the first read takes the first 4 bytes."}
First read: "abcd" (4 bytes) — it spans both writes.
:::

:::step{why="Only 1 byte remains, so the second read of 4 returns a short read."}
Second read: "e" (1 byte).
:::

:::answer
"abcd" then "e". Message boundaries are lost; only the byte order survives. The socket scene shows the identical rule for SOCK_STREAM.
:::
::::

::::example{#ex-atomic-1 level="gate" title="Atomic writes and PIPE_BUF" depth="standard"}
Three processes share one pipe and each writes one record of 400 bytes in a single `write`. With PIPE_BUF = 512, how many distinct byte orders can appear in the pipe?

:::step{why="A write of ≤ PIPE_BUF bytes is atomic: the kernel writes it whole, never interleaved with other writes."}
Each record stays contiguous; only the order of the three whole records can vary.
:::

:::step{why="Three records can be ordered in 3! ways."}
$3! = 6$ distinct orders.
:::

:::answer
**6** possible orders (PQR, PRQ, QPR, QRP, RQP, RPQ) — each record intact. Had a record exceeded PIPE_BUF, its bytes could interleave with another writer's, and the count would explode. The check enumerates all 6 orders with code.
:::
::::

:::trap{#trap-pipebuf title="PIPE_BUF bounds atomicity, not capacity" depth="standard"}
`PIPE_BUF` (4096 on Linux) guarantees that a single write of at most that many bytes is not interleaved with other writes. It says nothing about how much the pipe can hold (the 64 KB buffer) — a large write can still block when the buffer fills, and can be split across reads.
:::

### dup2 and the shell pipeline

:::intuition{#dup2-analogy title="Re-plugging a cable" depth="standard"}
`dup2(oldfd, newfd)` makes `newfd` refer to the same open file as `oldfd` — like unplugging a cable from one socket and plugging it into another. The shell uses this to build `cmd1 | cmd2`: in the child for cmd1, `dup2(pipe_write, 1)` makes **stdout** point into the pipe, so the command's ordinary `printf` goes to the pipe instead of the terminal.
:::

:::viz{#dup2-viz spec="os-inter-process-communication-dup2" mode="animate" depth="standard"}
:::

```c
#define _POSIX_C_SOURCE 200809L
#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    int fd[2];
    if (pipe(fd) < 0) die("pipe");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        if (close(fd[0]) < 0) die("close read");
        if (dup2(fd[1], STDOUT_FILENO) < 0) die("dup2");
        if (close(fd[1]) < 0) die("close original write");
        execl("/bin/echo", "echo", "through-pipe", (char *)NULL);
        die("execl");
    }
    if (close(fd[1]) < 0) die("parent close write");
    char buf[128];
    size_t used = 0;
    ssize_t n;
    while ((n = read(fd[0], buf + used, sizeof buf - 1 - used)) > 0)
        used += (size_t)n;
    if (n < 0) die("read");
    buf[used] = '\0';
    if (close(fd[0]) < 0) die("close read");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    printf("parent: %s", buf);
    return 0;
}
```

```text
parent: through-pipe
```

::::example{#ex-dup2-1 level="medium" title="Where does echo's output go?" depth="standard"}
In the program above, what does the parent finally print, and why does the read loop terminate?

:::step{why="dup2(fd[1], 1) makes stdout the pipe's write end, so /bin/echo's 'through-pipe' goes into the pipe."}
The parent reads "through-pipe\n" from fd[0].
:::

:::step{why="echo exits, closing the last write end (the child closed the original fd[1]); the parent's read loop ends at EOF (read returns 0)."}
The while loop stops on n = 0.
:::

:::answer
`parent: through-pipe`. The loop reads until EOF — the read-in-a-loop pattern the stream-semantics rule demands.
:::
::::

:::note{#recap-pipes title="Recap" depth="quick"}
`pipe()` gives a half-duplex byte stream between related processes: fd[0] reads, fd[1] writes; writes ≤ PIPE_BUF are atomic; reads return min(requested, available); EOF needs all write ends closed. `dup2` wires a descriptor (usually stdout/stdin) into the pipe — that is how `|` works in the shell.
:::

### Named pipes (FIFOs)

:::intuition{#fifo-analogy title="A letterbox in the hallway" depth="standard"}
An anonymous pipe exists only inside a family (parent–child). A **named pipe** is a letterbox mounted in the hallway — the file system: `mkfifo` creates a path, and *any* two processes can open it. Opening for write blocks until someone opens for read; the bytes then flow with the same rules as an anonymous pipe.
:::

:::definition{#fifo-def term="Named pipe (FIFO)" depth="standard"}
`mkfifo(path, mode)` creates a **FIFO** — a special file-system entry. Processes open it with `open(path, O_RDONLY)` or `O_WRONLY`; the open for write blocks until a reader opens (and vice versa), which synchronises strangers. Data flows as a byte stream with the same semantics as an anonymous pipe, and EOF arrives when the last writer closes. The FIFO persists in the file system until `unlink` — unlike `pipe()`, which has no name and vanishes with its descriptors.
:::

:::viz{#fifo-viz spec="os-inter-process-communication-fifo" mode="animate" depth="standard"}
:::

```c
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    char path[128];
    snprintf(path, sizeof path, "/tmp/nx-ipc-c1-07-%ld.fifo", (long)getpid());
    if (mkfifo(path, 0600) < 0) die("mkfifo");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        int out = open(path, O_WRONLY);
        if (out < 0) die("open writer");
        if (write(out, "named pipe", 10) != 10) die("write");
        if (close(out) < 0) die("close writer");
        _exit(0);
    }
    int in = open(path, O_RDONLY);
    if (in < 0) die("open reader");
    char buf[32];
    ssize_t n = read(in, buf, sizeof buf - 1);
    if (n < 0) die("read");
    buf[n] = '\0';
    if (close(in) < 0 || unlink(path) < 0) die("cleanup");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    printf("fifo: %s\n", buf);
    return 0;
}
```

```text
fifo: named pipe
```

**Why it matters in GATE:** the conceptual distinction is "anonymous pipe needs a common ancestor (fork); FIFO has a path, so unrelated processes can use it". *Common mistake:* thinking a FIFO preserves message boundaries — it is still a byte stream.

::::example{#ex-fifo-1 level="medium" title="Who can use a FIFO?" depth="standard"}
Process X (a daemon started at boot) and process Y (a client started by a user) need a one-way channel. Neither forked the other. Which mechanism fits, and what must each do first?

:::step{why="A plain pipe() is anonymous — it can only be inherited through fork, which X and Y do not share."}
Anonymous pipe: impossible here.
:::

:::step{why="mkfifo(path) creates a named entry; X opens it for reading, Y for writing — the opens rendezvous."}
Named pipe: X: `open(path, O_RDONLY)`, Y: `open(path, O_WRONLY)`.
:::

:::answer
A **FIFO** at a known path. Y's open-for-write blocks until X opens for read (and vice versa); after that, bytes flow one way with pipe semantics, and the path is unlinked when done.
:::
::::

:::note{#recap-fifo title="Recap" depth="quick"}
`mkfifo` makes a named, persistent pipe in the file system; any processes can open the two ends (opens rendezvous); data is a byte stream; EOF when the last writer closes; `unlink` removes the entry.
:::

## Message queues: messages with boundaries and priorities

:::intuition{#mq-analogy title="A numbered-ticket dispenser" depth="standard"}
A pipe is a conveyor belt — bytes, no boxes. A **message queue** is a dispenser of sealed envelopes: each `send` posts one whole envelope with a number on it, and `receive` takes the envelope with the highest number first. The envelopes never merge or split. POSIX gives exactly this with `mq_open`/`mq_send`/`mq_receive`.
:::

:::definition{#mq-def term="POSIX message queue" depth="standard"}
`mq_open(name, O_CREAT|O_RDWR, mode, &attr)` creates a queue whose attributes fix `mq_maxmsg` (bounded capacity, in messages) and `mq_msgsize` (max bytes per message). `mq_send(mq, data, len, priority)` posts a whole message with a **priority** (a non-negative integer); `mq_receive(mq, buf, size, &prio)` removes and returns the **oldest message among those with the numerically highest priority** — FIFO within one priority level. Sends block when `mq_maxmsg` messages are queued (or fail `EAGAIN` with `O_NONBLOCK`); receives block when empty. Unlike a pipe, **each message arrives whole** — boundaries are preserved.
:::

:::viz{#mq-viz spec="os-inter-process-communication-mq" mode="animate" depth="standard"}
:::

```c
#define _POSIX_C_SOURCE 200809L
#include <fcntl.h>
#include <mqueue.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    char name[64];
    snprintf(name, sizeof name, "/nx-ipc-mq-c1-07-%ld", (long)getpid());
    struct mq_attr attr = {0};
    attr.mq_maxmsg = 4;
    attr.mq_msgsize = 32;
    mqd_t mq = mq_open(name, O_CREAT | O_EXCL | O_RDWR, 0600, &attr);
    if (mq == (mqd_t)-1) die("mq_open");
    if (mq_unlink(name) < 0) die("mq_unlink");
    if (mq_send(mq, "low", 4, 1) < 0) die("mq_send low");
    if (mq_send(mq, "urgent", 7, 9) < 0) die("mq_send urgent");
    for (int i = 0; i < 2; ++i) {
        char buf[33];
        unsigned int priority;
        ssize_t n = mq_receive(mq, buf, sizeof buf, &priority);
        if (n < 0) die("mq_receive");
        buf[n] = '\0';
        printf("priority %u: %s\n", priority, buf);
    }
    if (mq_close(mq) < 0) die("mq_close");
    return 0;
}
```

```text
priority 9: urgent
priority 1: low
```

**Why it matters in GATE:** the testable facts are "mq_receive returns the highest-priority message first, FIFO within a priority" and "queues preserve message boundaries, pipes do not". *Common mistake:* assuming a message queue is FIFO by arrival alone — priority reorders it.

::::example{#ex-mq-1 level="easy" title="Which message comes out first?" depth="standard"}
A queue receives "low" with priority 1, then "urgent" with priority 9. Two `mq_receive` calls follow. What does each return?

:::step{why="mq_receive picks the numerically highest priority, not the oldest arrival."}
First receive: "urgent" (priority 9), even though "low" arrived first.
:::

:::step{why="Only the low-priority message remains."}
Second receive: "low" (priority 1).
:::

:::answer
"urgent" then "low" — exactly the output the gcc re-run asserts: `priority 9: urgent` then `priority 1: low`.
:::
::::

::::example{#ex-mq-2 level="medium" title="When the queue is full" depth="standard"}
A queue has mq_maxmsg = 4 and already holds 4 messages. A process calls (a) blocking `mq_send`, (b) `mq_send` with O_NONBLOCK. What happens in each case?

:::step{why="Bounded capacity in messages: a blocking send sleeps until a receive frees a slot."}
(a) The sender blocks; when a receiver takes one message, the send completes.
:::

:::step{why="Non-blocking: no sleeping — the call fails immediately."}
(b) `mq_send` returns −1 with errno = EAGAIN.
:::

:::answer
(a) waits; (b) fails at once with EAGAIN. Same blocking rule as pipes, but counted in whole messages, not bytes.
:::
::::

:::trick{#trick-mq title="Shortcut: pipe vs queue in one line" depth="standard"}
Pipe/FIFO/socket-stream = **byte stream** (boundaries lost, PIPE_BUF only makes single writes atomic). Message queue / datagram = **whole messages** (boundaries kept, optional priorities). If the question says "each message must arrive intact", the answer is a queue or datagram, never a pipe. *Worked use:* ex-mq-1 — the queue returns "urgent" whole, first, because of priority.
:::

:::note{#recap-mq title="Recap" depth="quick"}
POSIX message queues hold whole messages (mq_msgsize each) up to mq_maxmsg; mq_receive takes the highest priority first, oldest within a priority; sends block when full, EAGAIN when non-blocking; boundaries are preserved — the key difference from pipes.
:::

## Signals: asynchronous notification

:::intuition{#signal-analogy title="A doorbell, not a letter" depth="standard"}
A pipe carries letters (data). A **signal** is a doorbell: it tells you *that something happened*, carries no payload, and interrupts whatever you were doing. Ctrl-C rings SIGINT; a segmentation fault rings SIGSEGV; `kill` lets one process ring another's bell. The OS delivers the bell; what happens next is up to the process's handler.
:::

:::definition{#signal-def term="Signal" depth="standard"}
A **signal** is a **software interrupt**: a small notification (just a number, 1–64) delivered by the kernel to a process, asynchronously, in response to an event — a keypress (SIGINT), a hardware fault (SIGSEGV), a timer (SIGALRM), or another process (`kill(pid, sig)`). Each signal has a **default action** (terminate, ignore, stop, core dump) or a process-installed **handler** set with `sigaction`. When a signal arrives, the kernel interrupts the process, builds a frame on its **user stack**, and runs the handler **in user mode**; when the handler returns, the interrupted context resumes. SIGKILL and SIGSTOP cannot be caught, blocked or ignored. Signals carry **no data** — they are a coordination mechanism, not a data channel.
:::

:::table{#signal-table title="Common signals" depth="standard"}
| # | Name | Default | Typical source |
|:--|:--|:--|:--|
| 1 | SIGHUP | terminate | terminal hung up |
| 2 | SIGINT | terminate | Ctrl-C |
| 9 | SIGKILL | terminate | kill -9 (uncatchable) |
| 10 | SIGUSR1 | terminate | user-defined |
| 11 | SIGSEGV | core | invalid memory access |
| 12 | SIGUSR2 | terminate | user-defined |
| 13 | SIGPIPE | terminate | write to a pipe with no readers |
| 15 | SIGTERM | terminate | polite termination request |
:::

:::viz{#signal-viz spec="os-inter-process-communication-signal" mode="animate" depth="standard"}
:::

```c
#define _POSIX_C_SOURCE 200809L
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

static volatile sig_atomic_t seen = 0;

static void on_usr1(int signal_number) {
    (void)signal_number;
    static const char message[] = "handler: user code\n";
    ssize_t ignored = write(STDOUT_FILENO, message, sizeof message - 1);
    (void)ignored;
    seen = 1;
}

int main(void) {
    struct sigaction action = {0};
    action.sa_handler = on_usr1;
    if (sigemptyset(&action.sa_mask) < 0) return 1;
    if (sigaction(SIGUSR1, &action, NULL) < 0) return 1;
    if (raise(SIGUSR1) != 0) return 1;
    if (seen != 1) return 1;
    printf("main: resumed\n");
    return 0;
}
```

```text
handler: user code
main: resumed
```

**Why it matters in GATE:** the two embedded PYQs test exactly this corner — a signal is the abstraction of an **interrupt** (1999), and a user-installed handler executes in **user mode** (2005 IT). *Common mistake:* answering "kernel mode" for the handler — the kernel only *delivers*; the handler is user code. Another classic slip: treating signals as a data channel — they carry a number only.

::::example{#ex-signal-1 level="easy" title="In which mode does the handler run?" depth="standard"}
A process installs a SIGUSR1 handler with `sigaction` and then calls `raise(SIGUSR1)`. In which mode does the handler execute, and what happens after it returns?

:::step{why="The kernel delivers the signal, but the handler itself is ordinary user code on the user stack."}
The handler runs in **user mode**.
:::

:::step{why="After the handler returns, the kernel restores the interrupted context."}
main resumes and prints "main: resumed".
:::

:::answer
User mode, then normal resumption. The gcc re-run of the program above prints exactly `handler: user code` then `main: resumed` — asserted in the check.
:::
::::

::::example{#ex-signal-2 level="medium" title="Why signals cannot carry data" depth="standard"}
A process wants to send the integer 12345 to another process every second. Can it use signals? What should it use instead?

:::step{why="A signal's entire payload is the signal number (1–64) — there is no data field."}
Signals can only say WHICH event happened, not carry values.
:::

:::step{why="For data, use a pipe (byte stream), a message queue (whole messages), shared memory (large data), or a socket (across machines)."}
Any of the data channels of this lesson fits; a pipe is the simplest for one-way local data.
:::

:::answer
No — signals carry no data. Use a pipe (or queue/shared memory/socket). Signals are for notification and coordination only.
:::
::::

:::trap{#trap-sigpipe title="SIGPIPE: writing to a dead pipe" depth="standard"}
If a process writes to a pipe whose read end is fully closed, the kernel sends it **SIGPIPE** (default: terminate). Programs that must survive a closed reader either ignore SIGPIPE or handle it and check for EPIPE. Exam statements about "writing to a pipe with no readers kills the writer by default" test this signal.
:::

:::note{#recap-signal title="Recap" depth="quick"}
A signal is a software interrupt: a number delivered asynchronously by the kernel; default action or a user handler; the handler runs in USER mode on the user stack; SIGKILL/SIGSTOP are uncatchable; signals carry no data. Ctrl-C = SIGINT; a write to a reader-less pipe = SIGPIPE.
:::

## Sockets: IPC across machines

:::intuition{#socket-analogy title="A phone call instead of a speaking tube" depth="standard"}
Pipes, FIFOs, queues and shared memory all live on one machine. A **socket** is the OS's phone call: two endpoints (possibly on different hosts) connected by a channel the kernel routes through the network stack. Locally, `socketpair()` gives two connected sockets and behaves much like a full-duplex pipe.
:::

:::definition{#socket-def term="Sockets and stream vs datagram" depth="standard"}
A **socket** is an endpoint of a communication channel created with `socket(domain, type, protocol)`; `socketpair(AF_UNIX, type, 0, sv)` creates a connected pair locally. With **`SOCK_STREAM`** (TCP) the socket is a **byte stream** — identical semantics to a pipe: order preserved, no message boundaries, reads may be short. With **`SOCK_DGRAM`** (UDP) each `send` is one **datagram** that arrives whole or not at all — message boundaries preserved, but delivery is not guaranteed. Sockets are the only IPC mechanism here that crosses machine boundaries; the networking course builds on them.
:::

:::viz{#socket-viz spec="os-inter-process-communication-socket" mode="animate" depth="standard"}
:::

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/socket.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

static void die(const char *what) { perror(what); exit(EXIT_FAILURE); }

int main(void) {
    int sv[2];
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, sv) < 0) die("socketpair");
    pid_t pid = fork();
    if (pid < 0) die("fork");
    if (pid == 0) {
        if (close(sv[0]) < 0) die("close parent socket");
        if (write(sv[1], "ab", 2) != 2) die("write ab");
        if (write(sv[1], "cde", 3) != 3) die("write cde");
        if (close(sv[1]) < 0) die("close child socket");
        _exit(0);
    }
    if (close(sv[1]) < 0) die("close child side");
    int status;
    if (waitpid(pid, &status, 0) < 0) die("waitpid");
    if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) return 1;
    char first[5], second[5];
    ssize_t n1 = read(sv[0], first, 4);
    ssize_t n2 = read(sv[0], second, 4);
    if (n1 != 4 || n2 != 1) die("short socket read");
    first[n1] = '\0';
    second[n2] = '\0';
    if (close(sv[0]) < 0) die("close parent side");
    printf("socket reads: %s | %s\n", first, second);
    return 0;
}
```

```text
socket reads: abcd | e
```

**Why it matters in GATE:** the one conceptual fact is stream vs datagram: SOCK_STREAM/TCP = byte stream like a pipe (the output above shows a 4-byte read spanning two writes); SOCK_DGRAM/UDP = whole messages. *Common mistake:* assuming a stream read returns a whole "send" — it does not, as the `abcd | e` output proves.

::::example{#ex-socket-1 level="medium" title="Stream reads over a socketpair" depth="standard"}
The child writes "ab" then "cde" over a SOCK_STREAM socketpair and exits; the parent reads 4 bytes, then 4 bytes. What are the two reads?

:::step{why="SOCK_STREAM preserves byte order only: the stream is 'abcde'."}
First read(4): "abcd".
:::

:::step{why="One byte remains; the second read is short."}
Second read(4): "e" (1 byte).
:::

:::answer
"abcd" (4 bytes) then "e" (1 byte) — the program prints `socket reads: abcd | e`, asserted by gcc in the check. Identical rule to pipes.
:::
::::

:::note{#recap-socket title="Recap" depth="quick"}
Sockets are endpoints for IPC, local (socketpair) or networked (TCP/UDP). SOCK_STREAM = byte stream (like a pipe, short reads normal); SOCK_DGRAM = whole datagrams. Sockets are the only mechanism that crosses hosts.
:::

## Choosing a mechanism

:::intuition{#choose-analogy title="Picking the right courier" depth="standard"}
A postcard (signal: tiny, no reply), a letter in a letterbox (pipe: one-way stream, anyone at the address), a sealed parcel with tracking (message queue: whole, prioritised), a shared whiteboard (shared memory: fast, you manage it), a phone call (socket: two-way, possibly long-distance). The OS gives you all of them; the skill is picking.
:::

:::table{#choose-table title="Which mechanism for which job" depth="standard"}
| Need | Mechanism | Why |
|:--|:--|:--|
| Small control notification ("stop", "file saved") | signal | asynchronous, no data, handler-based |
| One-way byte stream between related processes | anonymous pipe | inherited across fork, simple |
| One-way stream between UNRELATED processes | named pipe (FIFO) | has a file-system path |
| Whole messages with priorities, local | POSIX message queue | boundaries kept, priority order |
| Large or frequent data, same machine | shared memory + locks | no copies; you synchronise |
| Byte stream between hosts | TCP socket (SOCK_STREAM) | routed, reliable, ordered |
| Whole messages between hosts | UDP socket (SOCK_DGRAM) | datagrams, boundaries kept |
| Redirect a command's stdout into a pipe | dup2 | shell pipelines are built on it |
:::

::::example{#ex-model-1 level="easy" title="Match the job to the mechanism" depth="quick"}
Match each job to a mechanism: (a) a large read-only lookup table shared by two local processes; (b) "pause" notifications between two processes on one host; (c) whole prioritised commands to a local worker; (d) a byte stream to a server on another machine.

:::step{why="Large local shared data: shared memory avoids copying; synchronisation is needed but the table is read-only."}
(a) shared memory (read-only, so no locks needed here).
:::

:::step{why="A tiny control event with no data: a signal."}
(b) signal.
:::

:::step{why="Whole messages with priorities on one host: a POSIX message queue."}
(c) message queue.
:::

:::step{why="A stream across machines: a TCP socket."}
(d) SOCK_STREAM socket (TCP).
:::

:::answer
(a) shared memory, (b) signal, (c) message queue, (d) TCP socket. Each row of the choice table is one of these reasonings.
:::
::::

::::example{#ex-choose-1 level="medium" title="Why not shared memory over a network?" depth="standard"}
Two processes on different machines want to exchange a 10 MB file. A colleague suggests "shared memory — it's fastest". Why is that impossible, and what should they use?

:::step{why="Shared memory needs the same physical memory mapped into both address spaces — impossible across machines."}
Shared memory is local only; there is no physical page to share over a network.
:::

:::step{why="Message passing over a socket copies the data through both kernels — slower, but it is the only option that works."}
Use a TCP socket and stream the file; or send it as one large message over a queue-like protocol.
:::

:::answer
Shared memory cannot cross machines — only message passing (sockets) can. Speed is irrelevant when the mechanism does not exist.
:::
::::

::::check{#check-ipc title="Quick self-test" depth="standard"}
1) A signal handler installed with sigaction runs in which mode? 2) A pipe read of 10 bytes with 3 bytes available returns how many? 3) mq_receive on a queue holding priorities 1 and 9 takes which first? 4) After fork, are ordinary variables shared?

:::answer
1) **User mode**. 2) **3 bytes** (short read). 3) The **priority-9** message. 4) **No** — fork copies (copy-on-write); only mmap(MAP_SHARED) regions are shared.
:::
::::

:::note{#recap-choose title="Recap" depth="quick"}
Pick by the four questions: who (direct/mailbox/remote), direction, blocking, capacity — then by data shape: streams (pipes, SOCK_STREAM) vs whole messages (queues, SOCK_DGRAM) vs shared pages vs notifications (signals).
:::

## Common mistakes

- Saying a signal carries data, or that the handler runs in kernel mode — signals carry a number only; the handler is user code.
- Expecting a pipe read to return one whole "message" — pipes are byte streams; reads can be short and can span writes.
- Forgetting that EOF needs ALL write ends closed — keep no unused end open, or read blocks forever.
- Believing fork() shares memory — it copies; only MAP_SHARED mappings are shared.
- Assuming a message queue is plain FIFO — mq_receive is highest-priority first.
- Confusing PIPE_BUF (atomic-write bound) with the pipe's capacity (buffer size).
- Treating non-blocking operations as "wait anyway" — they return EAGAIN immediately.

## GATE questions on this lesson

Each question below says what it tests and which section to revise, and has its own animated walkthrough — watch it before you try the question.

**OS abstractions matched to hardware — a signal is the abstraction of an interrupt.** Tests the signals section (a signal = software interrupt); revise "Signals: asynchronous notification" and watch the walkthrough fill the matching table:

:::viz{#pyq-1999-viz spec="os-inter-process-communication-pyq99" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1999-a-9" tests="signal-def,ipc-def" depth="standard"}
:::

**The mode in which a signal handler executes.** Tests that delivery is kernel work but the handler is user code; revise "Signals" and the scene above, then watch the mode walkthrough:

:::viz{#pyq-2005-viz spec="os-inter-process-communication-pyq05" mode="animate" depth="standard"}
:::

:::pyq{id="it-2005-cs-19" tests="signal-def" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-01-07-q01" depth="standard"}
:::

:::practice{id="nx-os-01-07-q02" depth="standard"}
:::

:::practice{id="nx-os-01-07-q03" depth="standard"}
:::

:::practice{id="nx-os-01-07-q04" depth="standard"}
:::

:::practice{id="nx-os-01-07-q05" depth="standard"}
:::

:::practice{id="nx-os-01-07-q06" depth="standard"}
:::

:::practice{id="nx-os-01-07-q07" depth="standard"}
:::

:::practice{id="nx-os-01-07-q08" depth="standard"}
:::

:::practice{id="nx-os-01-07-q09" depth="standard"}
:::

:::practice{id="nx-os-01-07-q10" depth="standard"}
:::

:::practice{id="nx-os-01-07-q11" depth="standard"}
:::

:::practice{id="nx-os-01-07-q12" depth="standard"}
:::

:::practice{id="nx-os-01-07-q13" depth="standard"}
:::

:::practice{id="nx-os-01-07-q14" depth="standard"}
:::

:::summary{#summary title="Summary" depth="quick"}
- **IPC** lets cooperating processes exchange data and events. Every channel is fixed by four properties: **naming** (direct: two named processes / indirect: a mailbox), **direction** (half/full duplex), **synchronisation** (blocking/synchronous vs non-blocking/asynchronous), **capacity** (zero = rendezvous, bounded, unbounded).
- **Shared memory** (`shm_open` + `mmap(MAP_SHARED)`): same physical pages in two address spaces, plain loads/stores, fastest, local only, needs its own synchronisation. `fork()` alone copies — it does not share.
- **Message passing**: `send`/`receive` through a kernel-owned link; data is copied; the kernel serialises, so no races; works across machines via sockets. Each mailbox message goes to exactly one receiver.
- **Pipes**: `pipe()` gives a half-duplex **byte stream** (fd[0] read, fd[1] write) between related processes; writes ≤ `PIPE_BUF` are atomic; reads return `min(requested, available)` (short reads normal); **EOF only when all write ends are closed** — close the end you do not use. `dup2` wires stdout/stdin into a pipe (shell `|`). **FIFOs** (`mkfifo`) are named pipes any processes can open.
- **POSIX message queues**: whole messages up to `mq_msgsize`, at most `mq_maxmsg`; `mq_receive` takes the **highest priority first** (FIFO within a priority); boundaries preserved — unlike pipes.
- **Signals** are **software interrupts**: a number delivered asynchronously by the kernel; the handler runs in **user mode**; SIGKILL/SIGSTOP uncatchable; no data payload. SIGPIPE = write to a reader-less pipe.
- **Sockets**: `socketpair`/TCP (`SOCK_STREAM`, byte stream like a pipe) and UDP (`SOCK_DGRAM`, whole datagrams); the only IPC that crosses hosts.
- Choose by data shape and distance: streams vs whole messages vs shared pages vs notifications; compare total cost (setup + per-access vs per-message) when both are possible.
:::
