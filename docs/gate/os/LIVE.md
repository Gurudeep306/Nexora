# Operating Systems: figures that run

The course is complete in words, questions and recorded animations (`docs/gate/notes-pipeline/os.md`). On 2026-12-29 not one of its 36 lessons had a
figure the reader could change, while the subject is about things that move and depend on order. This page is the plan for that, lesson by lesson.

**What the owner asked for (2026-12-28):** the live subjects in the way COA was done, one at a time; no content copied from COA, because each subject
needs its own; good content and a proper showcase; first the subjects that better animations help most.

**What does not change:** text, ids, past questions, practice and recorded animations. A recorded animation goes only when a live figure shows the same
run and more. There is no history chapter here: what this subject needs is order, time and choice.

## The idea of the course: one small system you operate

Every figure shows the same few things, always at the same place and in the same form:

| Thing | How it is drawn |
|---|---|
| A process or thread | A card with its name and a bar of the work it has left. The same card in every chapter |
| Where it is | A place: a queue with numbered slots, the processor, a device, a lock's waiting line, finished |
| Time | One clock line running over bars: who had the CPU, who waited |
| Memory | Frames and pages as numbered cells; a page that leaves is seen leaving |
| The disk | The rendered drive of `public/coa/memory/`, its arm turned to the track |

So the scheduler of chapter 2, the semaphore of chapter 3 and the page fault of chapter 6 move the same cards, and the last chapter can run all of it at once.

## The main live figure of each lesson

*Change* is what the reader does; what follows is computed, never typed.

| Lesson | Change | What they see |
|---|---|---|
| os-types | jobs, and how many are in memory | the CPU's idle gaps fill as programs share it |
| kernel-and-system-calls | the call: `read`, `getpid`, a bad address, a timer tick | the mode bit, the trap, the way back |
| the-process | a small program line by line | stack, heap and data grow; a pointer into each |
| process-states | the next event | the card walks the state diagram; an arrow that does not exist is refused, with the reason |
| fork-exec-wait | own program of `fork`, `if`, `for`, `print` | the tree grows call by call; every line printed; zombies and orphans |
| threads | processes or threads, 1 to 4 cores | what is shared, what is copied, how long it takes |
| inter-process-communication | sizes of a pipe, speeds of both sides | writer blocks on full, reader on empty; end of file |
| scheduling-basics | order, bursts, arrivals | FCFS on cards, queue and clock; the convoy, the averages |
| sjf-srtf | the policy, the bursts, α | the same jobs under six rules; the guess following real bursts |
| round-robin | the quantum, the cost of a switch, own processes | the queue turning; the average against every quantum, pulled by hand |
| priority-scheduling | priorities, aging, the quanta of three queues | starvation and its cure; a long job sinking |
| multiprocessor-scheduling | cores, order of the list | the last finish against the two lower bounds |
| real-time-scheduling | periods and times of the tasks, RM or EDF | deadlines met and missed; U against the bound |
| critical-section | the interleaving, instruction by instruction | the lost update; every result that is possible |
| peterson-and-locks | who moves next | which of the three demands breaks, and the state that breaks it |
| semaphores | start value, order of `P` and `V` | the value, the waiting line, the threads inside |
| classic-problems-and-monitors | buffer size, one line left out; the rule for picking up forks | the same threads running into a deadlock; philosophers stuck in a ring |
| precedence-graphs | the graph's arrows | semaphores put on the arrows; all orders that remain |
| deadlock | who asks and who holds | the cycle appears; with two instances it may be harmless |
| bankers-algorithm | the three tables, a request | the safe order row by row; granted or refused, and why |
| deadlock-prevention | which of the four conditions is broken | the same program with and without the rule |
| contiguous-allocation | requests and releases, first/best/worst fit | the holes; the request that fails although enough is free |
| segmentation | an address | base, limit, trap |
| paging | the address, the page size | the bits split, the table, the frame |
| tlb | a run of addresses, entries | hits, misses, the average time term by term |
| multilevel-paging | bits of each level | the walk; which tables need not exist |
| demand-paging | a touch of a page | the fault's whole way to the disk and back |
| page-replacement | own reference string, frames, policy | the page that goes, and why; Belady's anomaly as a curve |
| working-sets-thrashing | the window, how many programs | the working set sliding; the CPU's use falling off the cliff |
| virtualization | guest instruction | trap, emulate, return |
| file-systems | `open`, `read`, `fork`, `link`, `unlink` | three tables and their counts |
| file-allocation | the block wanted | trips to the disk: contiguous, linked, FAT, inode |
| disk-scheduling | requests, the head, the policy | the arm on the drive, the path, the tracks counted |
| io-systems | device speed, polling, interrupts, DMA | where the CPU's cycles went |
| raid-journaling | a disk that dies; the moment the power fails | parity rebuilt; the journal replayed |
| protection-and-security | who, what, which right | the check, and where the rule is stored |

**The finale** (chapter 8, "The whole system"): *You tap an app's icon.* One opened computer runs the reader's own program for the app (rule `rules/whole.ts`, second
engine `_checks/os/_whole.py`): interrupt, `fork` and `exec`, page faults, turns, a lock, files, the disk. Tabs and taps go into the processor, the memory, the disk and the
kernel's lists; the pictures come from `scripts/coa/parts/system.py`. Then: where the 53 ms go and what one change is worth, and which chapter a question asks about. The
second lesson collects every trick of the subject (`:::tricks{#all}`), with the case where it fails.

## Order of work

Chapter 2 first, because it makes the cards, the places and the clock. Then 3, 6, 5, 4, 1, 7, and the finale last. One chapter is one pull request, live as soon as it is whole. Built: 1 to 7 and the finale.

**Drawn live, 2D or 3D (owner, 2026-12-29).** A figure must not feel like a ready-made video: the reader works in the drawing itself, looks closer and sees what is inside.

## How a figure is made

`"kind": "system"` in `content/gate-notes/os/machines/os-NN-name.json`; everything else as in [`network-figures.md`](../../ui/network-figures.md) and
[`computer-figures.md`](../../ui/computer-figures.md). Code in `client/src/motion/system/`: `rules/` (what happens, no drawing), `views/` (rule to steps),
`panels/`. All panels of the other two courses may be used. New here:

| Panel | Shows |
|---|---|
| `places` | Queues, the processor, a device, "finished", and the cards of the processes that move between them. `wide` and `narrow` say which places stand in one row |
| `threads` | Code of several threads side by side, a bar at the line each one runs next, and a key that moves it. Named marks show many threads in one code |
| `shared` | Variables, semaphores with the line of those who sleep, a buffer, what was printed |
| `picks` | Answers the reader can tap; each plays the run that proves it |
| `graph` | Boxes with arrows, a label on an arrow; turns on a phone. For precedence, resource allocation, process trees |
| `round` | The philosophers' table: live in 3D (`live/Table3D.tsx`), flat until that draws and where there is no 3D |
| `grants` | Who holds and who waits: processes above, boxes with a socket for each piece below; solid arrows for "has", dashed for "wants", dotted for "may ask one day" |
| `family` | Processes under their parents, as an exam draws them, or as a list where there is no room; a place is kept from the start for each one that is born later |
| `chain` | Cards in columns with arrows from one to the next: descriptors, open files, inode, names; the lists between an inode and a block |
| `blocks` | The blocks of a disk in a grid with arrows, the drives of an array side by side, or a table whose fields can be tapped |
| `strips` | Memory standing upright and to scale: blocks, holes that can be tapped, one address, something waiting outside, and bands from one strip to the next |
| `frames` | A memory module with its frames, the disk beside it, pages that move between the two, and marks (R, D, a clock hand) |

- The scheduler is `client/src/gate/notes/labs/schedLogic.ts`, held to `_checks/os/schedlib.py` on its vectors. Do not write another.
- A rule has a second engine in `_checks/os/` and a test that compares both (`tests/system-*.test.js`).
- Programs of threads are text (`rules/threads.ts`): `start S = 1`, then `A: P(S); x = x + 1; V(S)`. The rule tries every order, so "possible" and "never" are found, not
  typed. The second engine is `_checks/os/_threads.py`.
- A tap in the drawing may add a move: it sets a control to `tap:<program>:<order>`, and the view gives `at`, the step the figure goes on from. It then moves on and does
  not start again. With `on: true` it also plays on from there, for a figure where one choice leads to the next (choosing the victims in `os-06-replace`).
- A cell of a table may carry a `tap`, so a page table is worked in directly; in a `table` panel a whole row may.
- C with `fork` is read by `rules/fork.ts` (fork, wait, exit, exec, printf, if, while, for, whole numbers). A new word of C belongs there and in the test's random programs.
- The drive with its arm is `drive()` of `client/src/motion/computer/disk/drive.ts`; `radius(share)` turns a track into a place on the platter.
- Up to 40 steps are allowed here, because the reader may give own processes; a figure's first run stays under 16.
- **A panel in live 3D** ([`live-3d.md`](../../ui/live-3d.md)): its layout adds an item `k: 'live'` over its flat things, with the panel as `data`; `SystemFigure` says which component shows it
  (`LIVE`), and `NetStage` leaves the flat things out once it has drawn. The component moves by itself from one step's panel to the next, and its names are real buttons.
- Look at a figure: `/viz-lab?machine=os/os-02-fcfs`. A new file needs a new start of the dev server.
