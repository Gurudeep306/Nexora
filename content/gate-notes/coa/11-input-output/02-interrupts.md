---
id: interrupts
subject: coa
chapter: input-output
title: The device calls
order: 2
prerequisites: [talking-to-devices]
pyq_topics: [coa/io]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 4, and Mano, Computer System Architecture, chapter 11."
  - "Examples from practice: the Linux manual page proc(5) (/proc/interrupts), the RISC-V privileged architecture manual (mret)."
updated: "2026-12-28"
---

You are deep in a film, and your phone rings. You press pause, talk, and go on at exactly the same picture. The film has not lost a single second.
A processor does the same, thousands of times a second. How can a program be stopped **anywhere** without noticing it?

In the last lesson the program had to look at the device again and again. Now the device may call by itself. That is comfortable, but it is also dangerous: the call can come at any moment.

Scope: **GATE 2027**, “I/O interface (interrupt mode)”.

:::why{#why}
- **The problem:** Polling pays for a thousand looks to find one key.
- **The obvious way:** Give the device a wire to the processor. When it has something, it pulls the wire, and the processor jumps to the right routine.
- **Where it hurts:** The jump destroys PC and changes registers. The program that was running can never go on.
- **The idea:** Before the jump, **write down where we were**. After the work, put everything back. The call becomes invisible to the program.
:::

:::terms{#terms}
- **Interrupt:** A request from outside to stop the running program for a moment.
- **Handler (interrupt service routine, ISR):** The routine that does what the device wants.
- **Status (PSW):** The flags of the last calculation, the mode, and whether interrupts are allowed.
- **Vector:** What tells the processor where the right handler starts.
- **Enable, disable:** Allow interrupts, or let them wait.
- **Privileged:** An instruction that only the operating system may use.
- **Exception:** An interruption that an instruction itself has caused, such as a division by 0.
:::

## First in your kitchen

:::machine{#fig-story spec="coa-11-story2" depth="quick"}
:::

The note is the whole secret. It holds two things: **where to go on**, and **how things stood**. In the processor these are PC and the status.

:::world{#world}
- **Your laptop, right now:** On Linux, the file `/proc/interrupts` counts every interrupt since the start. Look twice, and the numbers have grown.
- **Several programs at once:** A clock interrupts a hundred times a second or more. At each of them the system may give the processor to another program.
- **RISC-V chips:** The way back is one instruction, `mret`. It restores the mode and PC together.
- **When it is not this simple:** Some requests cannot be switched off, for example an error in memory. They are called non-maskable.
:::

## In which order does it happen?

**Picture it:** think of the kitchen again: finish pouring, write the note, turn off the bell, go to the door, do the work, read the note, go on. Change any two of these, and something is lost.

The program below adds 3 + 2 + 1. A key breaks into it, wherever you like. Try the handler that forgets R1 as well.

:::machine{#fig-interrupt spec="coa-11-interrupt" depth="quick"}
:::

**Rule:** finish, save, jump, serve, restore.

1. **Finish** the running instruction.
2. **Save** PC and status, and disable further interrupts.
3. **Jump:** PC gets the start address of the handler.
4. **Serve** the device. The handler itself saves every register that it uses.
5. **Restore** status and PC. The program goes on.

The processor looks at the request wire **between two instructions**. If interrupts are disabled, the request has to wait.

::::example{#ex-why level="easy" title="Why not jump at once?" depth="quick"}
Somebody proposes: “Load the handler's address first, then save PC. It is quicker.” What goes wrong?

:::step{why="PC has room for one address only."}
Loading the new address deletes the old one.
:::

:::step{why="What is saved afterwards is the new content."}
The saved address is that of the handler itself.
:::

:::answer
**The way back is lost.** The handler would return to its own start, for ever.
:::
::::

**Spot it:** “correct sequence of steps”, “events that occur after an interrupt”, “when does the processor check”.

:::trick{#trick-anchors title="Finish first, restore last" depth="quick"}
Put “finishes the instruction” first and “restores” last. Then save **before** the new PC is loaded.

- **Works when:** a device interrupts from outside.
- **Fails when:** the instruction itself causes the trouble, like a page fault. It is stopped halfway and started again later.
- **Example:** save, jump, finish, restore, serve become finish, save, jump, serve, restore.
:::

::::example{#ex-latency view="row" level="easy" title="The longest wait" adds="the time until the handler starts" depth="quick"}
The longest instruction takes 12 cycles. Saving PC, saving status and reading the vector take 3 cycles each. How many cycles after a request does the handler start at the latest?

:::step{why="Worst case: a long instruction has just begun."}
12 cycles until it is finished.
:::

:::answer
$12 + 3 + 3 + 3 = $ **21 cycles**, if interrupts are enabled.
:::

:::machine{#fig-ex-latency spec="coa-11-ex-latency" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="medium" title="A handler is interrupted too" adds="the stack keeps the order" depth="quick"}
Handler 1 is interrupted by a more urgent handler 2. Both saved PC and status on the stack. Where does the first `RETI` lead?

:::step{why="The words on top were saved last, by the second interrupt."}
They belong to handler 1.
:::

:::answer
**Back into handler 1**, and the second `RETI` leads into the program. The stack turns the order round by itself.
:::

:::machine{#fig-ex-order spec="coa-11-ex-order" depth="quick"}
:::
::::

::::example{#ex-forget view="row" level="gate" title="What does the program print?" adds="who saves the registers" depth="quick"}
The program adds 3 + 2 + 1. A key arrives during its 4th instruction, `ADDI R1, R1, −1`. The handler loads the key, 75, into R1 and does **not** restore it. What is printed at the end?

:::step{why="ADDI is finished first: R1 = 2, and R2 = 3 already."}
After the handler R1 is 75 instead of 2.
:::

:::step{why="The loop knows nothing of it and counts down from 75."}
$3 + (75 + 74 + \dots + 1) = 3 + 2850$.
:::

:::answer
**2853** instead of 6. The hardware saves PC and status. Registers are the duty of the handler.
:::

:::machine{#fig-ex-forget spec="coa-11-ex-forget" depth="quick"}
:::
::::

:::pyq{id="cse-2018-cs-9" view="row" title="Five events in order" tests="fig-interrupt,trick-anchors" depth="quick"}
:::
:::pyq{id="cse-2025-1-cs-1" view="row" title="Three steps in order" tests="trick-anchors" depth="quick"}
:::
:::pyq{id="cse-2009-cs-8" view="row" title="When does the processor look?" tests="fig-interrupt" depth="quick"}
:::
:::pyq{id="cse-1998-a-20" view="row" title="True of interrupts" tests="fig-interrupt" depth="quick"}
:::
:::practice{id="nx-coa-11-02-q01" view="row" title="Who saves what?" depth="quick"}
:::
:::practice{id="nx-coa-11-02-q02" view="row" title="From request to handler" depth="quick"}
:::

## Which address is saved?

**Picture it:** you lay a bookmark into a book. You put it where you will **go on**, not at the page you have just finished.

:::machine{#fig-saved spec="coa-11-saved" depth="quick"}
:::

**Rule:** the saved address is that of the **next** instruction.

$$\text{saved} = \text{start} + (\text{words up to and with this instruction}) \times (\text{addresses in a word})$$

One word fills several addresses when memory is byte addressable, and exactly one when it is word addressable.

::::example{#ex-saved level="medium" title="Count to the end of it" depth="quick"}
A program starts at 500. Its instructions have 1, 2, 1, 1 words. A word has 32 bits, and memory is byte addressable. An interrupt comes during the third. What is saved?

:::step{why="Include the interrupted instruction itself."}
$1 + 2 + 1 = 4$ words.
:::

:::step{why="A word has 4 bytes, and each has an address."}
$500 + 4 \times 4 = 516$.
:::

:::answer
**516**, where the fourth instruction begins.
:::
::::

**Spot it:** “which return address is pushed on the stack”, “interrupt during the execution of …”.

:::trick{#trick-saved title="Add the words, with this one" depth="quick"}
Write the sizes down to the interrupted line, add them, times bytes in a word, plus the start.

- **Works when:** the interrupted instruction does not jump. Passes of a loop change nothing, the address is the same.
- **Fails when:** it is a jump that is taken. Then its target is saved.
- **Example:** 2, 1, 1 words of 4 bytes from 1000: 1016.
:::

::::example{#ex-bytes view="row" level="easy" title="Words of two bytes" adds="a word of another size" depth="quick"}
Words have 16 bits, memory is byte addressable, the start is 3000. Sizes: 2, 1, 1, 2, 1 words. The third instruction is interrupted. What is saved?

:::step{why="Four words of 2 bytes each."}
$3000 + 4 \times 2$.
:::

:::answer
**3008**.
:::

:::machine{#fig-ex-bytes spec="coa-11-ex-bytes" depth="quick"}
:::
::::

::::example{#ex-jump view="row" level="medium" title="During a jump" adds="the target is the next instruction" depth="quick"}
`BNZ loop` stands at 106, the loop begins at 102. An interrupt comes during `BNZ`, and R1 is not 0. What is saved?

:::step{why="An instruction is always finished, and jumping is its work."}
PC becomes 102.
:::

:::answer
**102**, not 108. Next means “next to run”, not “next in memory”.
:::

:::machine{#fig-ex-jump spec="coa-11-ex-jump" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="gate" title="Backwards from the saved address" adds="find the interrupted instruction" depth="quick"}
A program starts at 1000: sizes 2, 1, 1, 2, 1 words, word size 32 bits, byte addressable. The address 1016 was saved, and none of them is a jump. Which instruction was interrupted?

:::step{why="Turn the address into words."}
$(1016 - 1000)/4 = 4$ words are finished.
:::

:::step{why="Add the sizes until 4 is reached."}
$2 + 1 + 1 = 4$, after the third instruction.
:::

:::answer
**The third.** The fourth begins at 1016.
:::
::::

:::pyq{id="cse-2007-cs-73" view="row" title="Interrupted at INC R3" tests="fig-saved,trick-saved" depth="quick"}
:::
:::practice{id="nx-coa-11-02-q03" view="row" title="The saved address" depth="quick"}
:::
:::practice{id="nx-coa-11-02-q04" view="row" title="Bytes or words?" depth="quick"}
:::

## The way back

**Picture it:** a guest has a key to one room. The guard may open all. When the guard leaves, the big key must be handed in at the very moment the door closes. Otherwise a stranger could stand inside with it.

:::machine{#fig-back spec="coa-11-back" depth="quick"}
:::

**Rule:** the return from an interrupt restores **PC and status in one instruction**. It is privileged, and nothing may come in between.

::::example{#ex-ret level="medium" title="RET or RETI?" depth="quick"}
A handler ends with the ordinary `RET` of a function. PC is right again. What is still wrong?

:::step{why="RET only takes an address from the stack."}
The status word is still on the stack, and is never put back.
:::

:::answer
**Interrupts stay off**, the processor stays in system mode, and the flags are those of the handler.
:::
::::

**Spot it:** “return from exception”, “RFE”, “IRET”, “must be privileged”.

:::trick{#trick-rfe title="Whoever changes the mode is guarded" depth="quick"}
Ask of an instruction: does it change the mode, the mask or the page tables? Then it must be privileged.

- **Works when:** the processor has two modes.
- **Fails when:** it goes **from** user **to** system mode in a controlled way. A system call may be used by everybody, for it can only land at fixed places.
- **Example:** `RETI` privileged, “disable interrupts” privileged, `ADD` not.
:::

::::example{#ex-loop view="row" level="easy" title="What if a user could use it?" adds="the reason for the privilege" depth="quick"}
Suppose `RETI` were not privileged. What could a user program do?

:::step{why="RETI takes mode and PC from the stack, and the program can write there."}
It writes “system mode” and an address of its own, then runs `RETI`.
:::

:::answer
**It would be in system mode with its own code.** All protection would be gone.
:::

:::machine{#fig-ex-user spec="coa-11-ex-user" depth="quick"}
:::
::::

::::example{#ex-between view="row" level="medium" title="An exception in between" adds="why nothing may come between" depth="quick"}
The return is written as two instructions: first restore the status (interrupts on, user mode), then PC. A new request arrives between them. What is saved?

:::step{why="Interrupts are on already, but PC still points into the handler."}
The address of the second instruction, together with **user** mode.
:::

:::answer
**User mode and a system address.** Coming back, the processor refuses to go on. Hence one instruction, not two.
:::

:::machine{#fig-ex-between spec="coa-11-ex-between" depth="quick"}
:::
::::

::::example{#ex-which view="row" level="gate" title="Which must be privileged?" adds="test each instruction with one question" depth="quick"}
(i) Disable interrupts (ii) Read a register (iii) Return from an interrupt (iv) System call (v) Set the page table

:::step{why="Which of them could break the protection?"}
(i) would let a program keep the processor for ever, (iii) and (v) give it system rights.
:::

:::answer
**(i), (iii) and (v).** The system call must be open to everybody: it is the front door.
:::
::::

:::pyq{id="cse-2008-cs-34" view="row" title="Return from exception" tests="fig-back,trick-rfe" depth="quick"}
:::
:::practice{id="nx-coa-11-02-q05" view="row" title="A handler that ends wrongly" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-now title="Not at once" depth="quick"}
An interrupt is served after the running **instruction**, not after the fetch, and not after the whole program.
:::

:::trap{#trap-next title="Not the interrupted one" depth="quick"}
Saved is the address **after** the interrupted instruction. It is finished already, and would otherwise run twice.
:::

:::summary{#summary}
- The device calls. The program does not have to look.
- Order: **finish, save PC and status, jump, serve, restore**.
- The hardware saves PC and status, the handler saves its registers.
- The processor looks at the request wire between two instructions.
- Saved address: the instruction that would run next, counted in the unit of an address.
- The return restores PC and mode in **one** privileged instruction.
:::
