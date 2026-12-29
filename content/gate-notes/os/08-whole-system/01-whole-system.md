---
id: whole-system
subject: os
chapter: whole-system
title: "One tap, and the whole system works"
order: 1
prerequisites: [process-states, semaphores, demand-paging]
pyq_topics: []
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The computer in the figure is simulated millisecond by millisecond, and a second program (content/gate-notes/_checks/os/_whole.py) compares every run."
  - "The numbers of the examples and answers are worked out again in content/gate-notes/_checks/os/ch8_whole-system.py."
  - "Facts checked against Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 1, 3, 5, 6 and 10, and Arpaci-Dusseau, Operating Systems: Three Easy Pieces."
updated: "2026-12-29"
---

You tap the icon of a photo app while music plays. A moment later the photo is there, and the music never stopped.

In between, the app was born, waited three times for the disk, met a locked door, and stood in line again and again. You know each of these from its own chapter. Here they happen **together**, to one program.

:::why{#why-whole-system}
- **The problem:** each chapter showed one part alone. A real program meets all of them within a tenth of a second.
- **The obvious way:** add up the work of the program. That gives 11 ms, but the app needs 53.
- **Where it hurts:** the parts wait for each other. A slow disk makes a program lose its turn, and a long lock makes a fast program slow.
- **The idea:** follow **one process** and ask at every moment: does it run, does it stand in line, or does it sleep? And if it sleeps, who will wake it?
:::

:::terms{#terms-whole-system}
- **Ready:** the process could run, but another one has the processor.
- **Asleep (blocked):** it waits for the disk, a lock or a child. The processor would be no use to it.
- **System call:** a program asks the kernel for something.
- **Page fault:** a page is touched that is not in memory.
- **Interrupt:** a device or the clock calls the kernel, whatever is running.
- **Turnaround time:** from the start of a process to its end, with all waiting.
:::

:::world{#world-whole-system}
- **The second start of an app is quicker.** Its pages and files are still in memory, so the disk is not asked.
- **An old laptop with an SSD** feels new, although its processor is the same. Most of the waiting was for the disk.
- **The task manager** shows 2 % for a program that seems slow. It is not working hard; it is asleep.
- **When it is not this simple:** real computers have several cores, and a trip to an SSD takes far less than the 1 ms used here.
:::

## From the tap to the photo

**Picture it:** a kitchen with one stove. The cook of one dish waits for a delivery, so another cook uses the stove. A bell rings when the delivery is there.

**Try it: open the computer.** Tap the processor, the memory, the disk or the kernel's lists to go inside, at any step. Then write your own program for the app.

:::machine{#fig-whole spec="os-08-whole" depth="quick"}
:::

- **Photo app:** it ends 53 ms after the tap, and runs for only 11 of them.
- **Same file twice:** 29 ms. The second `read` needs no disk, because the page is still in memory.
- **Big app:** 66 ms with 4 frames, 78 ms with 3 and 57 ms with 6. Too little memory costs trips to the disk.
- **Music never gives back its lock:** the app never comes to its end. Nobody is left who could wake it.

**Rule:** the kernel gets the processor in only three ways.

- A program **asks**: a system call.
- An instruction **fails**: an exception, such as a page fault.
- Something **outside** calls: an interrupt from the clock or a device.

::::example{#ex-enter level="medium" title="Who called the kernel?" depth="quick"}
Four moments of the run: your finger touches the screen; Home calls `fork()`; the app touches a page on the disk; the disk has finished. Which are interrupts?

:::step{why="Did the running program ask for it?"}
Only `fork()` is a request: a system call.
:::

:::step{why="Did an instruction of the running program fail?"}
The missing page: an exception.
:::

:::answer
**The touch and the disk.** Both come from outside, and the program that is running has nothing to do with them.
:::
::::

**Spot it:** “which event moves a process from running to ready”, “user mode to kernel mode”, “in which order”.

:::trick{#trick-who-called title="Asked, failed, or called from outside" depth="quick"}
Name who is the reason. The running program asked: system call. Its instruction failed: exception. Somebody else: interrupt.

- **Works when:** the event is described by what happens.
- **Fails when:** the question says “software interrupt” or “trap”. Many books use these words for a system call.
- **Example:** the clock ends a turn. The program did nothing, so it is an interrupt.
:::

::::example{#ex-wake view="row" level="easy" title="The disk is ready. Who runs now?" adds="woken is not running" depth="quick"}
Music is running when the disk finishes the page of the app. Music has 2 ms of its turn left. What is the state of the app now?

:::step{why="Its reason to sleep is gone, but the processor is taken."}
From asleep to ready.
:::

:::answer
**Ready.** In round robin, Music first finishes its turn.
:::
::::

::::example{#ex-family view="row" level="medium" title="Two processes, one program" adds="a second process appears" depth="quick"}
`fork(); print(hi); wait(); print(end);` How many lines are printed, and which one can never be the first?

:::step{why="After fork() both processes go on with the next line."}
Each prints `hi` and `end`: 4 lines.
:::

:::step{why="In both of them, hi stands before end."}
So the first line is always a `hi`.
:::

:::answer
**4 lines; `end` is never the first.** For the child, `wait()` returns at once, because it has no child.
:::
::::

::::example{#ex-turns view="row" level="gate" title="Trips and turns together" adds="the disk and the scheduler in one clock" depth="quick"}
Round robin with turns of 3 ms. P works 1 ms, reads from the disk for 8 ms, works 1 ms, reads again for 8 ms and works 1 ms. Q only calculates, without end. P begins at 0. When does it end?

:::step{why="P works until 1 and sleeps until 9. Q takes turns from 1 to 4, 4 to 7 and 7 to 10."}
P stands in line from 9 to 10.
:::

:::step{why="P works from 10 to 11 and sleeps until 19. The third turn of Q goes from 17 to 20."}
P works from 20 to 21.
:::

:::answer
**At 21 ms:** 3 ms of work, 16 ms of disk, 2 ms in line.
:::
::::

:::practice{id="nx-os-08-01-q01" view="row" title="A page on the disk" depth="quick"}
:::
:::practice{id="nx-os-08-01-q02" view="row" title="One trip between two turns" depth="quick"}
:::

## Where does the time go?

**Picture it:** you were in town for three hours and bought one shirt. The buying took five minutes. If you want to be quicker, do not try to pay faster.

**Try it: guess first,** then tap a change. The app does the same work every time.

:::machine{#fig-time spec="os-08-time" depth="quick"}
:::

- **SSD:** 30 ms instead of 53. The disk was the longest wait.
- **More memory:** still 53 ms. The app looks at each of its pages for the first time, and that always costs a trip.
- **Short lock:** 50 ms. Of the 6 ms saved, 3 are lost again in line.
- **Longer turns:** 65 ms. A program that often sleeps comes back again and again, and each time it stands behind a long turn.

**Rule:** the time to the end is the work and every wait.

$$\text{turnaround} = \text{work} + \text{disk} + \text{locks} + \text{time in line}$$

::::example{#ex-rest level="medium" title="The wait that nobody tells you" depth="quick"}
A program ends 40 ms after its start. It worked for 9 ms, made 3 trips of 8 ms to the disk and waited 2 ms for a lock. How long did it stand in the ready line?

:::step{why="Everything that is known."}
$9 + 3 \times 8 + 2 = 35$ ms.
:::

:::answer
**5 ms**, what is left of 40.
:::
::::

**Spot it:** “CPU burst and I/O burst”, “CPU utilisation”, “degree of multiprogramming”.

:::trick{#trick-rest title="The time in line is what is left" depth="quick"}
Do not collect the pieces in line one by one. Take the end, subtract the start, the work and every sleep.

- **Works when:** the process does one thing at a time, so no two of these overlap.
- **Fails when:** a process has several threads. One may work while another sleeps.
- **Example:** started at 0, ended at 21, 3 ms of work, 16 ms of disk: $21 - 3 - 16 = 2$ ms.
:::

::::example{#ex-three view="row" level="easy" title="Filling the waiting time" adds="more programs, the same processor" depth="quick"}
A program works for 2 ms and then waits 8 ms for its own device, again and again. How busy is the processor with one such program, and at most with three?

:::step{why="2 of every 10 ms are work."}
One program: 20 %.
:::

:::answer
**20 % and 60 %.** The other two work while the first one waits.
:::
::::

::::example{#ex-frames view="row" level="medium" title="One frame more" adds="memory decides the number of trips" depth="quick"}
A program touches its pages in the order 1, 2, 3, 4, 1. Memory is empty, LRU, one trip takes 8 ms. How long does it wait for the disk with 3 frames, and with 4?

:::step{why="With 3 frames, page 4 pushes out page 1, which is wanted next."}
5 faults: 40 ms.
:::

:::step{why="With 4 frames, page 1 is still there at the end."}
4 faults: 32 ms.
:::

:::answer
**40 ms and 32 ms.** With 100 frames it would still be 32: four pages are seen for the first time.
:::
::::

::::example{#ex-share view="row" level="gate" title="How many programs keep it busy?" adds="waiting by chance" depth="quick"}
Each program waits for a device 80 % of its time, independent of the others. How many must be in memory so that the processor is busy at least 80 % of the time?

:::step{why="The processor is idle only when all n wait at the same moment."}
Idle: $0.8^n$, and this may be 0.2 at most.
:::

:::step{why="Try the numbers near it."}
$0.8^7 \approx 0.21$ and $0.8^8 \approx 0.17$.
:::

:::answer
**8 programs.**
:::
::::

:::practice{id="nx-os-08-01-q03" view="row" title="How long in line?" depth="quick"}
:::
:::practice{id="nx-os-08-01-q04" view="row" title="Three programs that wait" depth="quick"}
:::

## Which chapter is asked?

**Picture it:** a doctor hears one sentence, “it hurts when I swallow”, and the lamp goes to the throat.

**Try it: name the chapter** before you think about any number.

:::machine{#fig-signs spec="os-08-signs" depth="quick"}
:::

**Rule:** name the chapter first. Then only the pictures and rules of that one are left.

::::example{#ex-units level="medium" title="Units of one resource" depth="quick"}
“Three processes need 2, 3 and 4 units of one resource, and ask for them one by one. What is the smallest number of units with which nobody can get stuck?” Which chapter, and what is the answer?

:::step{why="Processes that hold units and want more: deadlock."}
The worst case: each has one unit less than it needs, $1 + 2 + 3 = 6$.
:::

:::step{why="One more unit lets somebody finish."}
$6 + 1$
:::

:::answer
**Deadlock; 7 units.**
:::
::::

**Spot it:** a counter that goes up and down is synchronisation. Tracks are the disk. Bits of an address are memory. Faults are virtual memory.

:::trick{#trick-chapter title="Underline the thing that is shared" depth="quick"}
The processor is shared: scheduling. A variable: synchronisation. Units that are held: deadlock. Frames: memory. The arm of the disk: disk scheduling.

- **Works when:** the question is about one chapter.
- **Fails when:** two are shared, as with CPU bursts and disk trips. Then draw one clock with a row for each.
- **Example:** “S = 1, two processes, both inside”: the variable is shared, so synchronisation.
:::

::::example{#ex-counter view="row" level="easy" title="A counter" adds="only up and down" depth="quick"}
A counting semaphore starts at 2. Then `wait` is called 5 times and `signal` 3 times. What is its value, if it may become negative?

:::step{why="wait takes one away, signal adds one."}
$2 - 5 + 3$
:::

:::answer
**0.** Synchronisation.
:::
::::

::::example{#ex-table view="row" level="medium" title="Bits and bytes" adds="cut the address" depth="quick"}
Virtual addresses have 32 bits, a page has 4 KB, an entry of the page table 4 bytes. How big is the table of one process, with one level?

:::step{why="4 KB inside a page need 12 bits."}
$2^{32-12} = 2^{20}$ pages.
:::

:::answer
$2^{20} \times 4$ bytes $=$ **4 MB.** Memory management.
:::
::::

::::example{#ex-spare view="row" level="gate" title="A number that nobody needs" adds="drop what the chapter does not ask for" depth="quick"}
“A disk has 200 tracks and blocks of 4 KB. The head stands at 50. Requests: 90, 45, 60. How many tracks does the arm cross with SSTF?”

:::step{why="Always to the nearest one: 45, then 60, then 90."}
$5 + 15 + 30$
:::

:::answer
**50 tracks.** The 4 KB and the 200 are not needed.
:::
::::

:::practice{id="nx-os-08-01-q05" view="row" title="Enough for everybody" depth="quick"}
:::
:::practice{id="nx-os-08-01-q06" view="row" title="More frames" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-woken title="Woken is not running" depth="quick"}
When a trip to the disk ends, the process becomes **ready**. It still has to stand in line, and this is the time that is most often forgotten.
:::

:::trap{#trap-busy title="A process that sleeps needs no turn" depth="quick"}
While a process waits for the disk, it is not in the ready line. Do not give it a turn in your chart, and do not count this time as waiting time.
:::

:::summary{#summary}
- Follow one process: it **runs**, stands **in line**, or **sleeps**.
- The kernel is called in three ways: system call, exception, interrupt.
- While one sleeps, another works. That is why the processor stays busy.
- Turnaround is the work and every wait. What is left over is the time in line.
- The first look at a page always costs a trip. More memory saves only the later ones.
- Name the chapter before you calculate.
:::

Next: [Every trick, and when it fails](lesson:trick-sheet).
