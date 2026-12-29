---
id: fork-exec-wait
subject: os
chapter: processes
title: "fork, exec and wait"
order: 5
prerequisites: []
pyq_topics: [os/processes]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every count, tree, value and page number is computed by content/gate-notes/_checks/os/oslib_c1_05.py and re-checked in ch1_l05_fork-exec-wait.py, where the six POSIX demos are compiled with gcc and their output asserted."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Ch. 3 (3.3.1 creation: fork/exec and the copied address space; 3.3.2 termination: exit, wait, zombies, orphans; the process-tree figure) and Ch. 2 (fork/exec/wait example programs)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Sec. 2.1 (2.1.1 creation events and fork; 2.1.2 termination: exit, waitpid, zombies; 2.1.6 process hierarchy and init) and Sec. 2.2 (the shell's fork/exec/wait)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Ch. 3 (3.5 process control: creation steps, UNIX fork/exec/wait) and Ch. 4 (4.3 the exec family and wait)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Ch. 5 (the process API: fork, the exec variants, wait/waitpid, zombies, the shell example) and Ch. 4 (limited direct execution)."
  - "Hailperin, Operating Systems and Middleware, Ch. 2 (process creation and termination, the exec family, wait semantics)."
  - "POSIX/Linux man pages (fork(2), exec(3), execve(2), exit(3), wait(2), waitpid(2)) and xv6 (MIT): allocproc, uvmcopy in fork, sys_exec replacing the image, sys_wait reaping the zombie."
  - "PYQs from src/gate/questions.json (cse-2005-cs-72, cse-2008-cs-66, cse-2012-cs-8, cse-2019-cs-17, it-2004-it-64, cse-2024-1-cs-47, cse-2026-1-cs-53); every key re-derived in ch1_l05_fork-exec-wait.py, the count keys both by interpreter and by gcc runs."
updated: "2026-12-03"
---

You type `ls` in a terminal and press Enter. A list of files appears, and the prompt comes back, waiting for your next command. It looks like one small event.

It is not. For that short moment a second process came to life, turned into the program `ls`, did its work, ended, and left a small note about how it went. Three calls did this: `fork`, `exec` and `wait`. This lesson follows them one at a time.

:::why{#why-fork}
- **The problem:** a running program, such as a terminal, must start another program and still be there when it is finished.
- **The obvious way:** let the terminal load `ls` into its own memory and jump to it.
- **Where it hurts:** then the terminal itself is gone. Its code and its variables were overwritten. After `ls` ends, nobody is left to show the next prompt.
- **The idea:** first make a **copy** of yourself (`fork`). Let the *copy* turn into the new program (`exec`). You stay as you are, and wait for the copy to finish (`wait`).
:::

:::viz{#story-shell-viz spec="os-story-shell" mode="animate"}
:::

:::terms{#terms-fork}
- **Parent and child:** the process that called `fork` and the new process it made.
- **Return value:** the number a call gives back to the program. After `fork` it tells you which copy you are.
- **Exit status:** the small number a process leaves behind when it ends. 0 means "all went well".
- **Shell:** the program behind the terminal prompt that reads your commands and starts them.
- **File descriptor:** a small number a process uses for an open file: 0 is input, 1 is output, 2 is errors.
- **Page:** a fixed-size piece of memory, usually 4 KB. Memory is copied and shared in pages.
:::

:::world{#world-fork}
- **Every terminal command:** `ls`, `gcc` and `python` are all started by fork, exec and wait on Linux and macOS.
- **`$?` in the shell:** type `echo $?` after a command. That is the exit status the shell collected with `wait`.
- **Build tools:** `make` starts a compiler for each file and stops when one exit status is not 0.
- **Not everywhere:** Windows starts a program with one call, `CreateProcess`, which makes a new process without copying the old one.
:::

## The office with a photocopier

Take a clerk with a report of 100 pages, and give each call one action.

1. **Copy.** The clerk photocopies the whole report. There are now two equal stacks. From this moment a note written on page 37 of one stack does not appear in the other. (**fork**)
2. **Swap.** A helper takes the copy, throws its pages away and puts a completely different document into the same folder. The folder keeps its number. (**exec**)
3. **Report back.** The helper finishes and leaves a slip: "done, no problems". The clerk picks up the slip, and only then is the folder number crossed off the list. (**exit** and **wait**)

Everything in this lesson, including the tricky GATE counts, comes from step 1 done several times and step 3 done at the wrong time.

## Where this fits

- **You can already:** describe a process: address space, PCB, program counter ([Lesson 3](lesson:the-process)), and its states ([Lesson 4](lesson:process-states)).
- **What is still missing:** how one process makes another, and how it learns the result.
- **What comes next:** threads, which *share* memory instead of copying it, and pipes, which connect two processes made by `fork`.

## fork(): one call, two processes

Start with the copy. Think of a cell dividing: before, one cell; after, two cells, each with everything. Neither starts again from birth. Both simply go on living from this moment.

A program after `fork()` is the same. Two processes stand at the same line, with the same variables. They need a way to know who is who, and that is what the return value is for.

:::definition{#fork-def term="fork()" depth="standard"}
`pid_t fork(void)` is a system call that creates a **child process**, a nearly exact duplicate of the calling (**parent**) process.

- The child gets a **copy of the parent's entire address space**: code, data, heap, stack.
- It also gets copies of the parent's open file descriptors and signal settings.
- Both processes go on at the statement **after** the `fork()` call, each with its own program counter and its own memory.

`fork()` returns **twice**:

- in the **parent**: the **process id (pid) of the child** — a positive integer;
- in the **child**: **0**;
- on **failure** (for example the process table is full): **−1**, and no child is created.

The pid is how the parent later refers to the child (in `waitpid`, `kill`, …). Because the two return
values are different, the usual idiom is `if (fork() == 0) { /* child */ } else { /* parent */ }`.
:::

:::table{#fork-returns title="fork()'s return value, precisely" depth="quick"}
| Where | Return value | Meaning |
|:--|:--|:--|
| Parent process | child's pid, a positive integer | lets the parent wait for / signal this child |
| Child process | 0 | the test `if (fork() == 0)` selects the child |
| On failure | −1 (and errno set, e.g. EAGAIN) | no child was created |
:::

:::viz{#viz-fork-copy spec="os-fork-exec-wait-fork-copy" mode="animate" depth="standard"}
:::

Two facts decide most GATE questions here:

1. After `fork`, *both* processes continue from the same line. The child does **not** start the program from the beginning.
2. The child's memory is a *copy*. A later write in one process is invisible in the other.

What they do share is the open files: if the child writes to a file both have open, the text really arrives in that file.

::::example{#ex-fork-returns level="easy" title="The three return values of fork()" depth="quick"}
A process calls `pid_t p = fork();` and the call succeeds, creating child 4021. What is `p` in the parent,
in the child, and what would it be if the call failed?

:::step{why="The parent receives the child's pid — that is the only way it can refer to the child later."}
Parent: p = 4021 (positive).
:::

:::step{why="The child receives 0, which is why `if (fork() == 0)` selects the child's branch."}
Child: p = 0.
:::

:::step{why="On failure no child exists and the call reports −1 (errno says why, e.g. EAGAIN when the process limit is hit)."}
Failure: p = −1.
:::

:::answer
Parent 4021, child 0, failure −1. A robust program checks `p < 0` before using the child branch.
:::
::::

Here is the GATE 2005 fragment, run for real. Compile it and run it twice — the addresses will differ between
runs (ASLR), but they are always *equal to each other*:

```c
#include <stdio.h>
#include <unistd.h>
int a = 0;
int main() {
    if (fork() == 0) { a = a + 5; printf("child  a=%d addr=%p\n", a, (void*)&a); }
    else            { a = a - 5; printf("parent a=%d addr=%p\n", a, (void*)&a); }
    return 0;
}
```

```text
child  a=5 addr=0x7ffc4a2b3c1c
parent a=-5 addr=0x7ffc4a2b3c1c
```

::::example{#ex-fork-values level="gate" title="Values diverge, the virtual address does not (GATE 2005)" depth="standard"}
In the program above, let u, v be the values printed by the parent (a and &a) and x, y those printed by the
child. Which relation holds?

:::step{why="The child runs a = a + 5 on its own copy: x = 0 + 5 = 5."}
x = 5.
:::

:::step{why="The parent runs a = a − 5 on its own copy: u = −5. Hence u + 10 = 5 = x — the direction matters: u = x + 10 would need u = 15."}
u = −5, so u + 10 = x.
:::

:::step{why="&a is the VIRTUAL address. fork copied the layout of the address space, so a sits at the same virtual address in both processes; only the physical pages behind it differ (copy-on-write, below). %p prints the virtual address, so v = y."}
v = y.
:::

:::answer
u + 10 = x and v = y — option C of GATE 2005. The compiler is re-run with gcc in the check script and prints
exactly these values with one shared address.
:::
::::

:::note{#note-fork-gate title="Why this matters in GATE" depth="quick"}
GATE 2005 is this exact fragment. **Common mistake:** thinking the parent and child share variables (they do
not — that is threads, Lesson 6) or that &a differs after fork (it does not — the *copy* keeps virtual
addresses). If a question prints pointers after fork, the pointers are always equal; the pointed-to values
diverge.
:::

:::trap{#trap-fork-return title="fork() in a condition is still one call" depth="standard"}
`if (fork() == 0)` calls fork **once**, not twice. A common wrong count is "the if runs fork in both
branches". There is exactly one fork() call site, executed once per process that reaches it — and after
the first fork, *two* processes reach the next line. That doubling is the whole of the next section.
:::

### What fork shares and what it copies

Two people can own separate notebooks and still use one bookmark in one shared library book. `fork` is like that:

- **Copied:** all memory. Each process has its own private version.
- **Shared:** the *open file description*, the kernel's note about an open file, including the position reached in it.

Example: the parent has a file open at position 100. The child reads 10 bytes. The parent's position is now 110, because both descriptors point to the same note.

This sharing is what makes a shell pipeline possible (Lesson 7): the child inherits its output, so its `printf` lands in the same pipe.

::::example{#ex-fork-shared-file level="medium" title="One file, two offsets" depth="standard"}
Parent opens a file and reads 100 bytes (offset now 100). It forks. The child reads 10 bytes. What offset
does the parent see now, and what would it be if fork had copied the file description instead?

:::step{why="fork copies memory but shares the open file description: the child's fd refers to the SAME kernel object with one shared offset."}
Parent's offset after the child's read: 110.
:::

:::step{why="If the description were copied (it is not), each process would have its own offset and the parent would still see 100."}
With a copied description the parent would still see 100 — that is the wrong model.
:::

:::answer
110 — file offsets are shared across fork because the open file description is shared; only memory is
copied.
:::
::::

## Counting processes: the tree and the closed form

One `fork` makes two processes. What do three make? Many people say four, "the first one plus three children". Let us count slowly with a chain letter: in each round, *everyone* who has the letter copies it once.

- Start: 1 person.
- Round 1: 1 copies → 2 people.
- Round 2: both copy → 4 people.
- Round 3: all four copy → 8 people.

The point is that the copies copy too. `fork()` three times in a row does the same, because each child also reaches the later `fork` lines.

:::viz{#viz-tree spec="os-fork-exec-wait-tree" mode="animate" depth="standard"}
:::

:::theorem{#tree-def name="n fork() calls in a row make 2^n processes" depth="standard"}
A program that executes the statement `fork();` exactly n times (in a straight line, no conditions) ends
with $2^n$ processes: the original plus $2^n - 1$ children. The process tree is a full binary tree of
depth n: every process except the leaves forks exactly once more.
:::

:::proof{#tree-def-proof of="tree-def" depth="standard"}
Induction on n. n = 0: one process, $2^0 = 1$. If a program with k fork calls has $2^k$ processes, adding
one more fork call at the end means each of those $2^k$ processes calls fork once, creating $2^k$ children:
total $2^k + 2^k = 2^{k+1}$.
:::

:::theorem{#loop-count-def name="fork() in a loop of n iterations: 2^n − 1 children" depth="standard"}
`for (i = 0; i < n; i++) fork();` creates $2^n - 1$ child processes ($2^n$ processes in total), because every
process created in iteration k also runs iteration k+1 and forks there. The same holds for
`for (i = 1; i <= n; i++) fork();` — the number of iterations is what matters, not the starting value.
:::

:::viz{#viz-loop-count spec="os-fork-exec-wait-loop-count" mode="animate" depth="standard"}
:::

:::trick{#trick-loop-count title="The one-line fork-loop count" depth="standard"}
Count the **fork call sites that every process reaches**. A loop `for (i=0; i<n; i++) fork();` is reached
by every process (children inherit the loop), so it contributes a doubling per iteration: children =
$2^n - 1$. Worked use: n = 4 → $2^4 - 1 = 15$ children, 16 processes; a printf after the loop runs
$2^4 = 16$ times.
:::

Run it yourself — this program runs `fork()` four times and then has every process print one line:

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int main() {
    int i;
    for (i = 0; i < 4; i++) fork();
    printf("proc\n");
    fflush(stdout);
    while (wait(NULL) > 0) ;
    return 0;
}
```

```text
proc
proc
proc
proc
proc
proc
proc
proc
proc
proc
proc
proc
proc
proc
proc
proc
```

::::example{#ex-loop-n level="medium" title="Four iterations" depth="standard"}
`for (i = 0; i < 4; i++) fork();` — how many children, how many processes, and how many times does a printf
after the loop run?

:::step{why="Each iteration doubles the population: 1 → 2 → 4 → 8 → 16."}
Processes: $2^4 = 16$.
:::

:::step{why="Children = total − the original = 16 − 1."}
Children: $2^4 - 1 = 15$.
:::

:::step{why="Every one of the 16 processes reaches the printf — children run the code after fork too."}
The printf runs 16 times (the demo above prints exactly 16 lines).
:::

:::answer
15 children, 16 processes, 16 printed lines.
:::
::::

::::example{#ex-loop-big level="medium" title="Ten iterations" depth="standard"}
`for (i = 0; i < 10; i++) fork();` — how many children?

:::step{why="Ten doublings: $2^{10} = 1024$ processes."}
Children = $2^{10} - 1 = 1023$.
:::

:::answer
1023 children. The count explodes exponentially — never run a large loop of fork() by accident; each
process also holds a pid and a PCB, so the system's process limit (EAGAIN) stops it eventually.
:::
::::

::::example{#ex-tree-3 level="easy" title="Three forks in a row: draw the tree" depth="quick"}
`fork(); fork(); fork();` — draw the process tree and count edges.

:::step{why="First fork: root P1 creates C2. Second: both P1 and C2 fork, creating C3, C4. Third: all four fork, creating C5..C8."}
The tree is a full binary tree of depth 3 with 8 nodes.
:::

:::step{why="Every node except the leaves has exactly one child edge… in this straight-line case each node forks once per remaining call, so the tree has 7 edges = 7 children."}
Edges = children = $2^3 - 1 = 7$.
:::

:::answer
8 processes, 7 children, 7 edges — matches the animation os-fork-exec-wait-tree.
:::
::::

:::note{#note-tree-gate title="Why this matters in GATE" depth="quick"}
GATE 2008, 2012 and IT 2004 all ask for this count with different loop shapes. **Common mistake:** answering
n (one child per call) or n(n+1)/2 — both forget that *children also run the loop and fork*. Always ask:
does every existing process reach this fork()?
:::

## fork() behind a condition in the loop

Now add a rule: "copy the letter only in even rounds". In odd rounds nothing happens and the number stays. So only the rounds that *really copy* double it. A `fork` inside an `if` in a loop is counted the same way.

:::theorem{#cond-count-def name="fork() behind a loop condition" depth="standard"}
In `for (i = 0; i < n; i++) if (i % k == 0) fork();` the fork executes only in the iterations where the
condition is true — there are $\lceil n/k \rceil$ of them (i = 0, k, 2k, …). Every process that exists runs
the whole loop with its own copy of i, so each such iteration doubles the population:
children $= 2^{\lceil n/k \rceil} - 1$.
:::

:::viz{#viz-cond-loop spec="os-fork-exec-wait-cond-loop" mode="animate" depth="standard"}
:::

The subtle point is that the *condition* is evaluated per process with its own i — but since i is the loop
variable and every process walks the same values 0..n−1, the condition is true for the same iterations in
every process. What changes is only *how many* processes test it.

::::example{#ex-cond-count level="gate" title="Even iterations only (GATE 2019 pattern)" depth="standard"}
`for (i = 0; i < 10; i++) if (i % 2 == 0) fork();` — how many children?

:::step{why="i % 2 == 0 for i = 0, 2, 4, 6, 8 — five iterations, not ten."}
Forking iterations: $\lceil 10/2 \rceil = 5$.
:::

:::step{why="Each forking iteration doubles the population: $2^5 = 32$ processes."}
Children $= 2^5 - 1 = 31$.
:::

:::answer
31. This is GATE 2019's NAT answer, re-derived both by the interpreter and by running the compiled program
(32 processes print their marker line).
:::
::::

::::example{#ex-cond-2026 level="gate" title="fork() == 0 continue, else break (GATE 2026 pattern)" depth="standard"}
`for (i = 0; i < 3; i++) { if (fork() == 0) continue; break; } printf("Hello!");` — how many printfs?

:::step{why="Iteration i: the surviving process forks; the child (return 0) continues the loop, the parent (return pid) breaks out and prints. So one process survives per iteration."}
After 3 iterations, 3 parents have printed, and the last child has i = 3, exits the loop, and prints too.
:::

:::step{why="Printers = n (the breakers) + 1 (the final child) = 4; children created = n = 3."}
Printfs = 4.
:::

:::answer
4. General rule for this shape: n iterations → n + 1 printers. See the walkthrough scene
os-fork-exec-wait-pyq-2026.
:::
::::

:::note{#note-cond-gate title="Why this matters in GATE" depth="quick"}
GATE 2019 and 2026-1 both hide the fork behind a condition or a branch. **Common mistake:** counting only
the *original* process's forks (n calls → n children). Children inherit the program counter, so they run
the remaining iterations too — that is what makes the count exponential.
:::

## Counting printed lines: "how many times is this printed"

GATE likes to ask for lines on the screen, not for processes. The step from one to the other is small: a line is printed once by **every process that reaches it**. Four people pass a notice board, and each says "hi" once: four times "hi". So ask first *how many processes are alive at this line*.

:::theorem{#print-count-def name="A statement after k fork() calls runs 2^k times" depth="standard"}
If a program executes k consecutive `fork();` calls and then a statement S, then S executes $2^k$ times —
once in each of the $2^k$ processes. More generally, any statement that all processes reach executes once
per process.
:::

:::viz{#viz-print-count spec="os-fork-exec-wait-print-count" mode="animate" depth="standard"}
:::

**Try it: your own fork program.** Take one of the examples, or paste the program of an exam question. The key moves everybody by one call, a tap moves one process alone.

:::machine{#fig-fork spec="os-01-fork" depth="quick"}
:::

- **Two forks:** 4 processes, and `hello` stands on the screen 4 times. The names beside a line show who comes to it next.
- **Each other turn:** the loop has 6 turns, but only 3 of them fork: 8 processes.
- **With wait:** 8 processes print `hello` 14 times, 2 + 4 + 8.
- **Like a shell:** `never` is never printed, because after `exec` the old program is gone.
- **Let a child end before its parent calls `wait`:** the red card is a zombie.

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int main() {
    fork();
    fork();
    printf("hello\n");
    fflush(stdout);
    while (wait(NULL) > 0) ;
    return 0;
}
```

```text
hello
hello
hello
hello
```

::::example{#ex-print-count level="easy" title="Two forks, one printf" depth="quick"}
`fork(); fork(); printf("hello\n");` — how many lines?

:::step{why="Two doublings: 4 processes reach the printf."}
$2^2 = 4$ lines.
:::

:::answer
4 lines — the demo above prints exactly four.
:::
::::

::::example{#ex-while-print level="gate" title="fork + printf + wait inside a while loop (GATE 2024 pattern)" depth="standard"}
`int x = 3; while (x > 0) { fork(); printf("hello"); wait(NULL); x--; }` — how many times does printf
execute?

:::step{why="Iteration 1: 1 process forks → 2 processes, BOTH print (x is copied, both still have x = 3 → then 2). 2 prints."}
Prints so far: 2.
:::

:::step{why="Iteration 2: both processes (x = 2) fork → 4 processes, all print. 4 more prints."}
Prints so far: 2 + 4 = 6.
:::

:::step{why="Iteration 3: all 4 (x = 1) fork → 8 processes, all print. 8 more prints. Then x-- makes x = 0 for everyone and the loop ends."}
Total: 2 + 4 + 8 = 14.
:::

:::step{why="wait(NULL) reaps one child per process and does not change the count; children created: 1 + 2 + 4 = 7."}
Children: 7; processes at the end: 8.
:::

:::answer
14 printf executions — GATE 2024-1's NAT answer. The compiled demo prints exactly 14 hellos (see below).
:::
::::

:::trap{#trap-buffer title="The stdio buffer is copied by fork too" depth="standard"}
`printf` does not write at once. It collects text in a **buffer** in the process's memory, which is written out ("flushed") later. And memory is exactly what `fork()` **copies**.

- So the child also owns text that the parent had printed but not yet flushed, and prints it a second time.
- Run the 2024 pattern *without* the `fflush` and send the output into a pipe: you can see 24 lines instead of 14, though `printf` ran only 14 times.
- GATE counts **executions of the statement**, not bytes flushed.
- In your own programs, call `fflush(stdout)` before `fork` (or use `write()`), and the output matches the count.
:::

Here is the 2024 pattern as a runnable program (with the fflush fix):

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int main() {
    int x = 3;
    while (x > 0) {
        fork();
        printf("hello\n");
        fflush(stdout);
        wait(NULL);
        x--;
    }
    return 0;
}
```

```text
hello
hello
hello
hello
hello
hello
hello
hello
hello
hello
hello
hello
hello
hello
```

:::note{#note-print-gate title="Why this matters in GATE" depth="quick"}
GATE 2024-1 (14) and 2026-1 (4) are trace questions. **Common mistake:** forgetting that after fork both
processes continue the loop, or counting the wait as a process. Count prints per iteration: the population
doubles each iteration, so the prints are $2 + 4 + 8 + \dots$
:::

## The exec family: run a different program in this process

So far the child is only a second copy of the same program. The terminal does not want a second terminal. It wants `ls`.

`exec` is the swap in the photocopier story: the pages go, the folder stays. It **replaces the whole image of the calling process** (code, data, heap, stack) with a new program from the disk, and starts that program at its entry point. The process itself survives, with its pid, its PCB and its open files.

:::definition{#exec-def term="exec" depth="standard"}
The **exec family** loads a new program over the calling process's memory. On **success** the call **never
returns** — execution continues in the new program. It returns **−1 only on failure** (file not found,
no permission), which is why the error check comes right after the call. Six C-library wrappers all end
in the single system call `execve(path, argv, envp)`:

- `execl(path, arg0, …, NULL)` / `execle(…, envp)` — arguments as a list;
- `execv(path, argv)` / `execvp(file, argv)` — arguments as a vector; the `p` versions search **PATH**;
- `execve(path, argv, envp)` — the actual system call.
:::

:::table{#exec-family title="The exec family (all wrappers of execve)" depth="standard"}
| Call | Signature | Use |
|:--|:--|:--|
| execl | `execl(path, arg0, …, NULL)` | argument list, full path |
| execle | `execle(path, arg0, …, NULL, envp)` | list + own environment |
| execv | `execv(path, argv)` | argument vector |
| execve | `execve(path, argv, envp)` | the system call itself |
| execlp | `execlp(file, arg0, …, NULL)` | searches PATH (like the shell) |
| execvp | `execvp(file, argv)` | PATH search + vector |
:::

:::viz{#viz-exec spec="os-fork-exec-wait-exec" mode="animate" depth="standard"}
:::

:::definition{#exec-preserves term="What exec keeps and what it throws away" depth="standard"}
exec **discards** the old text, data, bss, heap and stack (the whole address space is rebuilt) and resets
caught signal handlers. exec **keeps**: the **pid**, the parent pid, the **open file descriptors** (so the
new program inherits stdin/stdout/stderr — that is why it can print), the working directory, and the
process's credentials.
:::

::::example{#ex-exec-what-changes level="easy" title="What changes across exec?" depth="quick"}
A child with pid 101 calls `execl("/bin/ls", "ls", "-l", NULL)`. After it succeeds, what is the pid, what
is the code in memory, and can it still write to stdout?

:::step{why="exec replaces the image, not the process: the PCB and pid are untouched."}
pid = 101 still.
:::

:::step{why="The address space is rebuilt from /bin/ls: old variables and code are gone."}
Code in memory = /bin/ls's code; the old heap/stack are gone.
:::

:::step{why="Open file descriptors survive exec, so fd 1 is still the terminal."}
Yes, it prints to the same stdout.
:::

:::answer
pid unchanged, image replaced, fds kept. Run the demo below to see it.
:::
::::

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int main() {
    if (fork() == 0) {
        execl("/bin/echo", "echo", "hello from exec", NULL);
        perror("exec failed");   /* only reached if exec fails */
    }
    wait(NULL);
    return 0;
}
```

```text
hello from exec
```

:::trap{#trap-exec-return title="exec returns only on failure" depth="standard"}
`if (execl(...) == -1) perror(...)` is the correct pattern — but note the call returns −1, not a false
value, and nothing after a successful exec in that process ever runs. A common wrong belief is that exec
"returns to the caller when the new program exits"; it does not — the new program's exit ends the process.
:::

:::note{#note-exec-gate title="Why this matters in GATE" depth="quick"}
Questions ask what exec preserves: **pid and open files yes, memory contents no**. **Common mistake:**
thinking exec creates a new process (it does not — that is fork) or that it returns on success.
:::

## The shell pattern: fork → exec → wait

Now put the calls together. What does the terminal do between your Enter key and the next prompt? Exactly the scene at the top of this lesson, and it is a short loop.

:::definition{#shell-def term="How a shell runs a command" depth="standard"}
The shell loops: **read** a command line → **fork()** → in the **child**, **exec** the command (the child
becomes the command and never returns to the shell) → in the **parent**, **wait()** for the child to finish
and collect its exit status → print the next prompt. The status is what `$?` shows.
:::

:::viz{#viz-shell spec="os-fork-exec-wait-shell" mode="animate" depth="standard"}
:::

::::example{#ex-shell-trace level="medium" title="Trace one command through the shell" depth="standard"}
You type `echo hi`. Walk through the three calls: who runs what, and what does each process return?

:::step{why="The shell (pid S) reads the line and calls fork(): child pid C, shell gets C, child gets 0."}
fork: shell S continues as parent, child C is created.
:::

:::step{why="The child calls execlp on echo: its image becomes /bin/echo, which prints hi and exits with status 0. The child never returns to the shell loop."}
Child: exec → prints "hi" → exit(0).
:::

:::step{why="The shell called wait(&st): it blocks until C exits, gets pid C and st = 0 (success)."}
Parent: wait returns C, WEXITSTATUS(st) = 0 → $? = 0.
:::

:::answer
fork (S → S,C), child execs echo, parent waits and reaps C. No zombie is left because the parent waited.
:::
::::

## exit() and wait(): ending a process cleanly

Now the end. A process cannot just vanish, because somebody wants to know the result. Think of returning a library book: you hand it in at the desk (**exit**), and only when the librarian has checked it is your record closed (**wait**).

:::definition{#exit-def term="exit()" depth="standard"}
`void exit(int status)` ends the calling process.

- The kernel frees its address space, closes its files and releases its resources.
- It **keeps the PCB with the exit status**. The process is now a **zombie**, until the parent collects the status with `wait`.
- `status` is 8 bits. The parent reads it with `WIFEXITED(st)` and `WEXITSTATUS(st)` (or `WIFSIGNALED` if the child was killed).
- `_exit()` does the same but skips the stdio flush.
:::

:::definition{#wait-def term="wait() and waitpid()" depth="standard"}
- **`pid_t wait(int *status)`** **blocks** until any child ends, returns that child's **pid**, writes the packed status into `*status`, and **reaps** the child (its PCB is freed).
- **`waitpid(pid, &st, 0)`** waits for a *specific* child. `pid = −1` means any child, like `wait`.
- **With `WNOHANG`** it returns **0 at once** if the child is still running: it looks, but does not wait.
- **With no children at all**, both return **−1** and set `errno = ECHILD`.
:::

:::table{#wait-rules title="wait family at a glance" depth="standard"}
| Call | Behaviour | Status |
|:--|:--|:--|
| `wait(&st)` | blocks until ANY child exits; returns its pid | `WIFEXITED` / `WEXITSTATUS` / `WIFSIGNALED` |
| `waitpid(pid, &st, 0)` | blocks until THAT child exits | pid = −1 → any child, like wait |
| `waitpid(pid, &st, WNOHANG)` | returns 0 at once if the child still runs | non-blocking poll |
| `wait(…)` with no children | returns −1 immediately, `errno = ECHILD` | nothing to reap |
:::

:::viz{#viz-exit-wait spec="os-fork-exec-wait-exit-wait" mode="animate" depth="standard"}
:::

```c
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>
int main() {
    pid_t p = fork();
    if (p == 0) { exit(42); }          /* child: exit with status 42 */
    int st;
    wait(&st);                          /* parent: block, then reap */
    printf("child exited with status %d\n", WEXITSTATUS(st));
    return 0;
}
```

```text
child exited with status 42
```

::::example{#ex-wait-status level="medium" title="Reading the exit status" depth="standard"}
A child calls `exit(42)`; the parent does `wait(&st)` then `WEXITSTATUS(st)`. What is printed, and what
does wait return?

:::step{why="wait returns the terminated child's pid; the status word is packed by the kernel."}
wait returns the child's pid.
:::

:::step{why="WEXITSTATUS(st) extracts the low 8 bits the child passed to exit: 42."}
Printed: 42.
:::

:::answer
wait → child pid; WEXITSTATUS(st) → 42. (If the child were killed by a signal, WIFEXITED(st) would be
false and WIFSIGNALED(st) true.)
:::
::::

::::example{#ex-waitpid level="medium" title="waitpid variants" depth="standard"}
A parent has two children, A (pid 100) and B (pid 101). Match the call to the behaviour:
`wait(&st)`, `waitpid(100, &st, 0)`, `waitpid(-1, &st, 0)`, `waitpid(100, &st, WNOHANG)`.

:::step{why="wait(&st) and waitpid(-1, &st, 0) are the same: block until ANY child exits."}
Both reap whichever of A, B exits first.
:::

:::step{why="waitpid(100, &st, 0) blocks until A specifically exits — even if B exits first, it keeps waiting."}
A only.
:::

:::step{why="WNOHANG makes it a poll: if A is still running it returns 0 at once instead of blocking."}
Non-blocking check on A.
:::

:::answer
wait/waitpid(−1): any child. waitpid(100,…,0): only A, blocking. waitpid(100,…,WNOHANG): only A, returns 0
if A is alive. And if the parent had no children, all of them return −1 with errno = ECHILD.
:::
::::

:::note{#note-wait-gate title="Why this matters in GATE" depth="quick"}
**Common mistake:** thinking wait returns the exit *status* directly (it returns the *pid*; the status
comes through the pointer) or that wait with no children blocks forever (it returns −1 / ECHILD).
:::

## Zombies and orphans

The tidy order is: child exits, parent waits. What if it does not go like that? Two things can happen at the library desk:

- You hand in the book, but the librarian never checks it. Your record stays open. (**Zombie**: the child is dead, the parent has not waited.)
- The librarian goes home while you are still reading. Another librarian takes over your record. (**Orphan**: the parent is dead, the child still runs, and init adopts it.)

:::definition{#zombie-def term="Zombie" depth="standard"}
A process that has called `exit()` but whose parent has **not yet called wait()** is a **zombie**.

- It is dead: no code runs, its memory is freed.
- Its **PCB and pid stay allocated**, to hold the exit status.
- It cannot be killed, since it is already dead. Only reaping removes it.
- If the parent never waits, the zombie stays until the parent itself exits. Then init reaps it.
:::

:::definition{#orphan-def term="Orphan" depth="standard"}
A process whose **parent has exited** (before the child) is an **orphan**. The kernel immediately
**reparents** it to **init (pid 1)**, which waits for its children in a loop — so orphans are always
reaped when they exit and never become permanent zombies. (On modern Linux the reparenting target is the
nearest subreaper, typically init.)
:::

:::viz{#viz-zombie spec="os-fork-exec-wait-zombie" mode="animate" depth="standard"}
:::

::::example{#ex-zombie level="easy" title="Who becomes the zombie?" depth="quick"}
Parent P forks child C. C calls `exit(0)` and P keeps running without calling wait. What is C now, and
what removes it?

:::step{why="C has exited but P has not reaped it: C's PCB keeps the status 0, so C is a zombie — dead but present."}
C is a zombie.
:::

:::step{why="Only the parent's wait() (or init's, after P exits and C is reparented) frees the PCB."}
P's wait() reaps C; if P exits first, init reaps C.
:::

:::answer
C is a zombie until reaped. If P never waits and P itself exits, C is reparented to init and reaped then.
:::
::::

::::example{#ex-orphan level="easy" title="Who becomes the orphan?" depth="quick"}
P forks C, then P calls `exit(0)` while C is still running. What happens to C?

:::step{why="P is gone, so C's parent pid dangles; the kernel reparents C to init (pid 1)."}
C becomes an orphan and is adopted by init.
:::

:::step{why="init waits for its children, so when C later exits it is reaped immediately — no zombie."}
C runs to completion and is reaped by init.
:::

:::answer
Parent-exits-first → orphan → adopted by init → reaped at exit. The reverse order (child exits first,
parent never waits) → zombie.
:::
::::

:::trap{#trap-zombie-dir title="The direction decides" depth="standard"}
Child exits first + parent never waits → **zombie**. Parent exits first → **orphan** (adopted by init).
Getting the direction backwards is the classic error. Also: a zombie holds a pid; thousands of zombies
exhaust the pid table, which is why servers always wait for their children.
:::

## Copy-on-write: fork is cheap because it copies almost nothing

One worry is left. The shell copies *all* its memory, and `exec` throws the copy away a moment later. Is that not a great waste?

It would be, if the copy were really made. A clever photocopier would print nothing at first. It lets both people read the same 100 pages, and copies a single page only when somebody wants to write on it. The kernel does just this. It is called **copy-on-write (COW)**.

:::definition{#cow-def term="Copy-on-write after fork" depth="standard"}
With COW, `fork()` goes like this:

1. It copies only the **page table** (the list that says where each page is), so that the two processes can change separately later.
2. It marks all **data pages shared and read-only** in both processes. No data page is copied yet.
3. The first time either process **writes** to a page, the hardware reports a protection fault. The kernel copies *that one page* and lets the write go ahead.
4. Pages never written stay shared.
:::

:::viz{#viz-cow spec="os-fork-exec-wait-cow" mode="animate" depth="standard"}
:::

:::derivation{#cow-cost of="cow-def" depth="standard"}
Take an address space of $P$ data pages, of which $W$ are written after the fork.

- Without COW, `fork` copies $P$ pages.
- With COW, $W$ pages are copied, plus the page table. One entry per page and 512 entries in a 4 KB page make about $P/512$ pages of table, which is small.
- The saving is about $P - W$ pages.

In the shell, the child writes almost nothing before `exec` throws the copy away, so $W$ is close to 0 and `fork` is nearly free. That is why the fork-then-exec design works at all.
:::

::::example{#ex-cow level="medium" title="Pages copied after fork" depth="standard"}
A process with 16 data pages forks; the child then writes 5 of them and execs nothing. How many data pages
were copied, and how many stay shared?

:::step{why="Only written pages are copied: 5."}
Copied = 5.
:::

:::step{why="The other 16 − 5 = 11 remain shared read-only between parent and child."}
Shared = 11.
:::

:::answer
5 copied, 11 shared — versus 16 copied without COW. The scene os-fork-exec-wait-cow shows the same grid.
:::
::::

::::example{#ex-cow-cost level="medium" title="Cost of fork with and without COW" depth="standard"}
An address space has 100,000 pages (400 MB). fork() then: (a) no COW, (b) COW and the child writes 1 % of
the pages before exec. Compare the pages copied.

:::step{why="Without COW every data page is copied at fork."}
(a) 100,000 pages = 400 MB copied.
:::

:::step{why="With COW only the written 1 % is copied; exec then discards even those."}
(b) 1,000 pages = 4 MB copied (and thrown away by exec).
:::

:::answer
400 MB vs 4 MB — a 100× saving, which is why fork+exec is the standard way to start programs.
:::
::::

:::note{#note-cow-gate title="Why this matters in GATE" depth="quick"}
**Common mistake:** saying fork copies the whole address space eagerly. It copies the *page table* and
(COW) nothing else until a write. fork is O(1) in data pages, not O(address space).
:::

## GATE questions on this lesson

:::table{#radar title="GATE radar: fork, exec and wait" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 7 (2004 IT, 2005, 2008, 2012, 2019, 2024-1, 2026-1), all in os/processes |
| Marks | 4 one-mark (2012, 2019 NAT, 2026-1 NAT is 2-mark, 2019 is 1-mark NAT) — 3 MCQ 1–2 marks, 3 NAT 1–2 marks, 1 MCQ 2 marks |
| Pattern 1 | fork() in a loop → 2^n − 1 children (closed form): 2008, 2012, IT 2004 |
| Pattern 2 | fork() behind a loop condition → 2^ceil(n/k) − 1: 2019 (i%2==0, n=10 → 31) |
| Pattern 3 | fork() + printf in loops → 2^n prints; with wait in the loop: 2024-1 (→ 14), 2026-1 (→ 4) |
| Pattern 4 | fork() copies the address space: values diverge, virtual addresses equal: 2005 |
| What examiners test | Return values (pid / 0 / −1), that children also run the rest of the loop, same virtual address after fork, zombie/orphan direction, exec replacing the image but not the pid, wait returning the status |
:::

Each question says what it tests and which section to revise; every numeric/trace question has its own
animated walkthrough — watch it before you try the question.

**fork() return values and the copied address space** — tests the return-value table and that values
diverge while virtual addresses stay equal; revise "fork(): one call, two processes":

:::viz{#pyq-2005-viz spec="os-fork-exec-wait-pyq-2005" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2005-cs-72" tests="fork-def,fork-returns,ex-fork-values" depth="standard"}
:::

**Children of a fork loop, closed form 2^n − 1** — tests the doubling rule; revise "Counting processes":

:::viz{#pyq-2008-viz spec="os-fork-exec-wait-pyq-2008" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2008-cs-66" tests="loop-count-def,trick-loop-count,ex-loop-n" depth="standard"}
:::

Same pattern with three explicit calls — tests the tree count:

:::viz{#pyq-2012-viz spec="os-fork-exec-wait-pyq-2012" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2012-cs-8" tests="tree-def,loop-count-def,ex-tree-3" depth="standard"}
:::

Same closed form with a 1..n loop — tests that only the iteration count matters:

:::viz{#pyq-2004-viz spec="os-fork-exec-wait-pyq-2004" mode="animate" depth="standard"}
:::

:::pyq{id="it-2004-it-64" tests="loop-count-def,ex-loop-big" depth="standard"}
:::

**fork() behind i % 2 == 0** — tests the ceil(n/k) rule; revise "fork() behind a condition":

:::viz{#pyq-2019-viz spec="os-fork-exec-wait-pyq-2019" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2019-cs-17" tests="cond-count-def,ex-cond-count" depth="standard"}
:::

**fork + printf + wait inside a while loop** — tests per-iteration print counts; revise "Counting printed
lines". The walkthrough lands on 14:

:::viz{#pyq-2024-viz spec="os-fork-exec-wait-pyq-2024" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-47" tests="print-count-def,ex-while-print,trap-buffer" depth="standard"}
:::

**fork() == 0 continue / break** — tests the surviving-chain pattern (n iterations → n + 1 printers):

:::viz{#pyq-2026-viz spec="os-fork-exec-wait-pyq-2026" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-1-cs-53" tests="cond-count-def,ex-cond-2026" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-01-05-q01" depth="standard"}
:::

:::practice{id="nx-os-01-05-q02" depth="standard"}
:::

:::practice{id="nx-os-01-05-q03" depth="standard"}
:::

:::practice{id="nx-os-01-05-q04" depth="standard"}
:::

:::practice{id="nx-os-01-05-q05" depth="standard"}
:::

:::practice{id="nx-os-01-05-q06" depth="standard"}
:::

:::practice{id="nx-os-01-05-q07" depth="standard"}
:::

:::practice{id="nx-os-01-05-q08" depth="standard"}
:::

:::practice{id="nx-os-01-05-q09" depth="standard"}
:::

:::practice{id="nx-os-01-05-q10" depth="standard"}
:::

:::practice{id="nx-os-01-05-q11" depth="standard"}
:::

:::practice{id="nx-os-01-05-q12" depth="standard"}
:::

:::practice{id="nx-os-01-05-q13" depth="standard"}
:::

:::practice{id="nx-os-01-05-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **fork()** creates a child that is a copy of the parent's address space; both continue after the call.
  Returns: parent gets the child's **pid (> 0)**, child gets **0**, failure gives **−1**.
- After fork, **values diverge** (private copies) but **virtual addresses stay the same** (GATE 2005:
  u + 10 = x and v = y).
- **Counts:** n straight `fork();` → $2^n$ processes, $2^n − 1$ children. In a loop of n iterations, every
  process forks each iteration → same $2^n − 1$. Behind `if (i % k == 0)`: $2^{\lceil n/k \rceil} − 1$
  (2019: 31). A statement after k forks runs $2^k$ times. `fork()==0 continue; break;` over n iterations →
  n + 1 printers (2026-1: 4). while + fork + printf + wait with x = 3 → 2 + 4 + 8 = 14 prints (2024-1).
- **Trap:** fork copies the stdio buffer; without fflush a piped run can print more lines than the printf
  executed. GATE counts executions.
- **exec** (6 wrappers over `execve`) replaces the whole image — **never returns on success** (returns −1
  on failure) — but keeps the **pid and the open file descriptors**.
- **Shell** = loop { read; fork; child exec; parent wait }.
- **exit(status)** frees everything but the PCB → **zombie** until the parent's **wait** reaps it and
  returns its pid (status via WEXITSTATUS). wait with no children → −1/ECHILD; waitpid WNOHANG polls.
- Parent exits first → child is an **orphan**, reparented to **init** and reaped there.
- **Copy-on-write:** fork copies the page table only; a page is copied on the first write. fork+exec is
  therefore nearly free.
:::
