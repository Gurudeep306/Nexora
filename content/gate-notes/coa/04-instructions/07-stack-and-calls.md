---
id: stack-and-calls
subject: coa
chapter: instructions
title: The stack and calls
order: 7
prerequisites: [bytes-and-words]
pyq_topics: [coa/isa]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every stack and every call is worked out, and compared with a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapters 2.6 and 2.7, and Patterson and Hennessy, Computer Organization and Design, chapter 2.8."
  - "Real calls: Intel 64 and IA-32 Architectures Software Developer's Manual, volume 1, chapter 6; RISC-V Unprivileged ISA Specification, chapter “RV32I” (JAL); The SPARC Architecture Manual, Version 8, chapter 4 (register windows)."
updated: "2026-12-28"
---

A function calls another one, that one calls a third, and each of them comes back to exactly the right line. The processor has one PC, and each call overwrites it.
**Where are all the ways back kept?**

You know that PC holds the address of the next instruction. A call must save it before it jumps, and the last one saved is needed first.

Scope: **GATE 2027**. SP before and after, what lies on the stack, and register windows.

:::why{#why}
- **The problem:** A routine is called from many places. After it, the program must go on **behind** the call, wherever that was.
- **The obvious way:** Keep the way back in one fixed place.
- **Where it hurts:** The routine calls another one, and the second way back overwrites the first. The program never returns.
- **The idea:** Pile them up. Calls end in the opposite order in which they began, so the way back on **top** is always the right one.
:::

:::terms{#terms}
- **Stack:** A part of memory used from one end only: last in, first out (LIFO).
- **SP, stack pointer:** The address of the top of the stack.
- **Push, pop:** Put a word on top, take the top word off.
- **Return address:** Where the program goes on after the call: the address of the **next** instruction.
- **PSW:** Program status word: the flags and the state of the processor.
- **Nested call:** A call inside a routine that was called itself.
- **Register window:** The registers that one routine can see at the moment.
:::

## First in a kitchen

Cooking, a phone call, the doorbell. Only one rule is needed to lose nothing.

:::machine{#fig-doorbell spec="coa-04-doorbell" depth="quick"}
:::

The pile of notes is the **stack**. A note is written before you leave, and it names the line where you will **go on**.

- **Push** when something is interrupted.
- **Pop** when you come back.
- A note that has been taken off is not wiped from memory. It only no longer counts.

:::intuition{#picture title="Keep this picture" depth="quick"}
A stack needs no more than one address and one habit: always work at the end that SP points to. Whether that end moves up or down is a matter of taste, so every question must tell you.
:::

:::world{#world}
- **x86:** `CALL` pushes the return address, `RET` pops it. The stack grows toward **lower** addresses.
- **ARM and RISC-V:** The call puts the return address into a **register**. Only a routine that calls again saves it on the stack.
- **“Stack overflow”:** A recursion without an end pushes until the room for the stack is used up. The system then stops the program.
- **When there is no stack:** Some very old machines wrote the return address into the routine itself. Then a routine could not call itself.
:::

## Push and pop

**Picture it:** a pile of plates and a finger that points to the top one. To add a plate, the finger goes up first. To take one, it comes down afterwards.

:::machine{#fig-stack spec="coa-04-stack" depth="quick"}
:::

| Growth | SP points to | Push | Pop |
|---|---|---|---|
| down | the top word | SP − 1, write | read, SP + 1 |
| up | the top word | SP + 1, write | read, SP − 1 |
| up | the first free | write, SP + 1 | SP − 1, read |

**Rule:** pop undoes push, in the opposite order. After $a$ pushes and $b$ pops of words of $s$ addresses, SP has moved by

$$s \cdot (a - b)$$

in the direction of growth. An operation such as `ADD` on a stack is two pops and one push.

::::example{#ex-order level="medium" title="What comes off?" depth="quick"}
Empty stack. PUSH 4, PUSH 7, POP to R1, PUSH 5, PUSH 1, POP to R2, POP to R3. What is in the registers, and what is left?

:::step{why="7 was the last one."}
R1 = 7.
:::

:::step{why="Now 4, 5, 1 lie there."}
R2 = 1, R3 = 5.
:::

:::answer
R1 = **7**, R2 = **1**, R3 = **5**, and **4** is left.
:::
::::

**Spot it:** “LIFO”, “using X as a stack pointer”, “top of the stack”, `-(SP)` and `(SP)+`.

:::trick{#trick-pair title="Pop is push backwards" depth="quick"}
Write down the push in two moves. For the pop turn the order **and** each move round. A pair that does not fit loses or doubles a word.

- **Works when:** push and pop belong to the same stack.
- **Fails when:** the question defines its own modes. Then take a stack of two numbers and try each option.
- **Example:** push = move, write. So pop = read, move back.
:::

::::example{#ex-pushes view="row" level="easy" title="Four operations" adds="count pushes minus pops" depth="quick"}
SP = 100, the stack grows down, SP points to the top word, one address for each word. PUSH 5, PUSH 8, POP, PUSH 2. Where is SP, and what is on top?

:::step{why="Three pushes, one pop."}
$100 - (3 - 1) = 98$.
:::

:::answer
SP = **98**, on top **2**. The 8 has been overwritten.
:::

:::machine{#fig-ex-pushes spec="coa-04-ex-pushes" depth="quick"}
:::
::::

::::example{#ex-free view="row" level="medium" title="SP at the first free place" adds="SP is one place beyond the top" depth="quick"}
SP = 200 points to the first **free** place, the stack grows up. PUSH 4, PUSH 6, PUSH 1, POP. Where is SP, and where does the top word stand?

:::step{why="Write first, then move."}
4 at 200, 6 at 201, 1 at 202.
:::

:::step{why="Pop moves back first."}
SP = 202, and 1 is read.
:::

:::answer
SP = **202**, the top word 6 stands at **201**.
:::

:::machine{#fig-ex-free spec="coa-04-ex-free" depth="quick"}
:::
::::

::::example{#ex-postfix view="row" level="gate" title="A sum without brackets" adds="an operation is two pops and a push" depth="quick"}
PUSH 9, PUSH 2, PUSH 3, MUL, SUB. What is on top at the end, and how many words did the stack hold at most?

:::step{why="MUL takes 2 and 3."}
$6$.
:::

:::step{why="SUB takes the upper one away from the lower one."}
$9 - 6 = 3$.
:::

:::answer
**3**, and at most **3 words**. For SUB the order counts: second from the top minus top.
:::

:::machine{#fig-ex-postfix spec="coa-04-ex-postfix" depth="quick"}
:::
::::

:::pyq{id="it-2008-it-38" view="row" title="ADD with a stack pointer X" tests="fig-stack,trick-pair" depth="quick"}
:::
:::pyq{id="cse-1995-a-2" view="row" title="One true statement" tests="fig-stack,trick-pair" depth="quick"}
:::
:::practice{id="nx-coa-04-07-q01" view="row" title="SP after seven operations" depth="quick"}
:::
:::practice{id="nx-coa-04-07-q02" view="row" title="Which pop fits?" depth="quick"}
:::

## What does a call leave on the stack?

**Picture it:** before you leave the kitchen you write the note. Not “I was at line 7”, but “go on at line 8”.

:::machine{#fig-call spec="coa-04-call" depth="quick"}
:::

**Rule:** a CALL that is $c$ long and stands at $P$ does three things:

1. The fetch: PC = P + c. This is the return address.
2. It pushes PC, and on some machines PSW too. SP moves by the size of what is pushed.
3. PC = address of the routine.

$$\text{SP moves by } \text{size of PC} + \text{size of PSW}$$

The length of the CALL changes the **return address**, but not how far SP moves.

::::example{#ex-two-calls level="medium" title="Two calls deep" depth="quick"}
Memory is byte addressable. CALL has 4 bytes, and only PC (4 bytes) is pushed. The stack grows down from SP = 5000. A CALL at 200 jumps to 800, and a CALL at 820 to 900. What lies on the stack?

:::step{why="First return address."}
204, at 4996.
:::

:::step{why="Second one."}
824, at 4992.
:::

:::answer
**204 and 824**, with 824 on top. SP = **4992**. The next RET leads to 824.
:::
::::

**Spot it:** “value of the stack pointer after execution of the CALL”, “content of PC just before the fetch of a CALL”, “nested subroutine calls”.

:::trick{#trick-pushed title="Count only what is pushed" depth="quick"}
For SP, add the sizes of the pushed registers and look which way the stack grows. PC, the length of the CALL and the target are there to distract.

- **Works when:** SP alone is asked.
- **Fails when:** the **content** of the stack is asked. Then the length of the CALL matters.
- **Example:** PC and PSW of 2 bytes, growing up from 016E: 0172.
:::

:::trick{#trick-anyreg title="Is it possible, or only convenient?" depth="quick"}
A stack is an area of memory and an address. Any register, or even a place in memory, can hold this address. A special SP makes it shorter and faster, not possible.

- **Works when:** the question asks what the machine **can** do.
- **Fails when:** it asks what one instruction does by itself. PUSH needs its SP.
- **Example:** no SP register: nested calls and interrupts still work.
:::

::::example{#ex-call-one view="row" level="easy" title="SP after one call" adds="PC and PSW are pushed" depth="quick"}
PC and PSW have 2 bytes each, CALL has 4. The stack grows down, SP = 6000. What is SP after the CALL?

:::step{why="Two registers are pushed."}
$2 + 2 = 4$ bytes.
:::

:::answer
**5996.** The 4 bytes of the CALL itself only decide the return address.
:::

:::machine{#fig-ex-call-one spec="coa-04-ex-call-one" depth="quick"}
:::
::::

::::example{#ex-call-nest view="row" level="medium" title="Two calls, one return" adds="the inner call ends first" depth="quick"}
CALL and PC have 2 bytes, only PC is pushed, SP = 900, growing down. A CALL at 100 leads to 300, a CALL at 306 to 500, then comes one RET. Where are PC and SP?

:::step{why="Return addresses 102 and 308."}
308 is on top.
:::

:::step{why="RET pops it."}
PC = 308, SP = $900 - 4 + 2$.
:::

:::answer
PC = **308**, SP = **898**.
:::

:::machine{#fig-ex-call-nest spec="coa-04-ex-call-nest" depth="quick"}
:::
::::

::::example{#ex-call-hex view="row" level="gate" title="Upward, in hexadecimal" adds="carry in hexadecimal, twice" depth="quick"}
The stack grows **up** and SP = 01FE points to the top word. CALL has 4 bytes, PC and PSW have 2 each, PC = 3FFC before the fetch. What are SP and the pushed PC?

:::step{why="The fetch moves PC on."}
$3FFC + 4 = 4000$.
:::

:::step{why="Two words of 2 bytes, upward."}
$01FE + 4 = 0202$.
:::

:::answer
SP = **0202**, pushed PC = **4000**. In hexadecimal, C + 4 = 10.
:::

:::machine{#fig-ex-call-hex spec="coa-04-ex-call-hex" depth="quick"}
:::
::::

:::pyq{id="cse-2015-2-cs-42" view="row" title="SP after CALL with PSW" tests="fig-call,trick-pushed" depth="quick"}
:::
:::pyq{id="cse-2001-a-10" view="row" title="A machine without SP" tests="fig-call,trick-anyreg" depth="quick"}
:::
:::practice{id="nx-coa-04-07-q03" view="row" title="The word on top" depth="quick"}
:::
:::practice{id="nx-coa-04-07-q04" view="row" title="SP deep inside" depth="quick"}
:::

## Calls without memory

**Picture it:** two offices with a hatch in the wall between them. What one clerk lays into the hatch, the other finds in his own. Nobody walks through the corridor.

Each call saves registers in memory and passes parameters through it. With **register windows** the processor has many registers, and each routine sees only a part of them.

:::machine{#fig-windows spec="coa-04-windows" depth="quick"}
:::

- **in:** the parameters that came from the caller
- **local:** for this routine alone
- **out:** the parameters for the next one. They **are** its “in” registers
- **global:** seen by all

**Rule:** the windows stand in a ring, and each overlap counts once. With $W$ windows, $G$ global, $L$ local and $I$ in registers

$$\text{registers} = G + W\,(L + I)$$

::::example{#ex-seen level="medium" title="Seen and existing" depth="quick"}
8 windows, 10 global, 10 local, 6 in and 6 out registers. How many does one routine see, how many exist?

:::step{why="One window: everything that it can name."}
$10 + 10 + 6 + 6 = 32$.
:::

:::step{why="All: the overlap once."}
$10 + 8 \times (10 + 6) = 138$.
:::

:::answer
**32 seen, 138 existing.** An instruction needs only 5 bits for a register.
:::
::::

**Spot it:** “multiple register windows with overlap”, “parameters are passed in registers”, “window overflow”.

:::trick{#trick-hatch title="What goes through the hatch?" depth="quick"}
The overlap passes **parameters**, the window holds **locals**. Both stay out of memory. Instructions are fetched as ever.

- **Works when:** calls are not deeper than there are windows.
- **Fails when:** they are deeper. Then whole windows are saved in memory after all.
- **Example:** fewer trips for locals and parameters: yes. For instruction fetches: no.
:::

::::example{#ex-win-count view="row" level="easy" title="Count each register once" adds="the overlap counted once" depth="quick"}
5 windows with 4 in, 6 local and 4 out registers, 10 global. How many registers are there?

:::step{why="Out is the in of the next one, so it is left out."}
$5 \times (6 + 4) = 50$.
:::

:::answer
$10 + 50 = $ **60**, and not 80.
:::

:::machine{#fig-ex-win-count spec="coa-04-ex-win-count" depth="quick"}
:::
::::

::::example{#ex-win-spill view="row" level="medium" title="More calls than windows" adds="where the idea ends" depth="quick"}
3 windows in a ring. The last one's “out” would be the first one's “in”, so only 2 routines can be open at once. Main calls A, A calls B, B calls C, C calls D. How many windows must be saved?

:::step{why="Five routines are open."}
Room for $3 - 1 = 2$.
:::

:::answer
**3 windows** go to memory, always the oldest one.
:::

:::machine{#fig-ex-win-spill spec="coa-04-ex-win-spill" depth="quick"}
:::
::::

::::example{#ex-win-trips view="row" level="gate" title="Trips saved" adds="what the many registers buy" depth="quick"}
A call saves and restores 8 registers and passes 3 parameters through the stack (written once, read once). How many data trips do 1000 calls make, if no window overflows, with and without windows?

:::step{why="Without: $2 \times 8 + 2 \times 3 = 22$ for each call."}
$22{,}000$.
:::

:::step{why="With windows: nothing goes through memory."}
$0$.
:::

:::answer
**22,000 against 0.** The return address is kept in the window, too.
:::
::::

:::pyq{id="cse-2008-cs-37" view="row" title="What do overlapping windows save?" tests="fig-windows,trick-hatch" depth="quick"}
:::
:::practice{id="nx-coa-04-07-q05" view="row" title="Registers in the machine" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-return title="The return address is not the CALL" depth="quick"}
It is the address **behind** the CALL. With the address of the CALL itself, the program would call again and again.
:::

:::trap{#trap-convention title="No convention is “normal”" depth="quick"}
Up or down, top word or first free place: read it in the question. The same four operations give four different values of SP.
:::

:::summary{#summary}
- Stack: last in, first out. SP moves by size × (pushes − pops).
- Pop is push backwards, in order and in direction.
- CALL: fetch, push PC (and PSW), jump. The pushed PC is the **next** address.
- SP moves by what is pushed, not by the length of the CALL.
- A stack needs no special register.
- Windows: registers $= G + W(L + I)$. Overlap passes parameters without memory.
:::
