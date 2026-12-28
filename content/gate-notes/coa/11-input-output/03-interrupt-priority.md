---
id: interrupt-priority
subject: coa
chapter: input-output
title: Who is served first?
order: 3
prerequisites: [interrupts]
pyq_topics: [coa/io]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 4, and Mano, Computer System Architecture, chapter 11."
  - "Examples from practice: the Arm Cortex-M generic user guide (NVIC, vector table), the Linux manual page proc(5)."
updated: "2026-12-28"
---

A disk, a clock and a mouse call at the same moment. There is one processor, and it can run one handler at a time.
Who called? And who goes first?

These are **two** questions, and most wrong answers mix them up. We take them one after the other.

Scope: **GATE 2027**, “I/O interface (interrupt mode)”.

:::why{#why}
- **The problem:** A computer has dozens of devices, but the processor has only a few wires for requests.
- **The obvious way:** Let all of them pull **one** wire. It says “somebody calls”.
- **Where it hurts:** The processor does not know who. And if two call together, it does not know whom to serve first.
- **The idea:** Let the caller **say its number**, so nobody has to be asked. For the order, use a **rule in hardware** that decides within nanoseconds.
:::

:::terms{#terms}
- **Request wire (INTR):** All devices can pull it.
- **Grant wire (INTA):** The answer of the processor: “go ahead, who is it?”
- **Vector:** The number a device sends. It leads to its handler.
- **Vectored interrupt:** The device names itself. Non-vectored: a program has to find out.
- **Daisy chain:** The grant goes from device to device until one keeps it.
- **Mask:** One bit for each request. 0 means: not now.
- **Priority:** The order in which waiting requests are served.
:::

## First in a classroom

:::machine{#fig-story spec="coa-11-story3" depth="quick"}
:::

- The **name** answered “who?”.
- The **cut finger** answered “who first?”.

A vector is the name. Priority is the finger.

:::world{#world}
- **Small chips (Arm Cortex-M):** At the start of memory stands a table with one address for each interrupt. The number of the device picks the line.
- **The same chips:** Every interrupt has a priority that the program can set. A smaller number is more urgent.
- **Older PC cards:** Several cards shared one request wire. The system then ran their handlers one after the other: “was it you?”
- **When it is not this simple:** A processor with several cores also has to choose **which core** is interrupted.
:::

## Vectored or not?

**Picture it:** the door phone of a house. In the old one a bell rings, and you go down floor by floor to see who is there. The new one shows a name at once.

:::machine{#fig-identify spec="coa-11-identify" depth="quick"}
:::

**Rule:** it depends on **who does the searching**.

| | Non-vectored | Vectored |
|---|---|---|
| Who finds the caller? | a program, by polling the status bits | the device sends its number |
| First jump goes to | one fixed address | the right handler |
| Start of the handler | later, more so for the last in the row | always equally fast |

::::example{#ex-start level="medium" title="How much later?" depth="quick"}
Eight devices are asked in a fixed order, 2 µs for each question. How long does the search take at best, and at worst? How long with a vector?

:::step{why="The caller may be the first or the last in the row."}
1 question or 8 questions: 2 µs or 16 µs.
:::

:::answer
**2 to 16 µs.** With a vector there is no search at all.
:::
::::

**Spot it:** “vectored”, “identify the source”, “branch address”, “starts the ISR faster”.

:::trick{#trick-who title="Vector means: nobody asks" depth="quick"}
Read “vector” as “the device brings the address along”. Every sentence that then still polls is false.

- **Works when:** the question is **who** called.
- **Fails when:** the question is who goes **first**. A vector says nothing about that.
- **Example:** “With a vectored interrupt the processor polls the devices.” False.
:::

::::example{#ex-vector view="row" level="easy" title="From the number to the handler" adds="the vector is an index" depth="quick"}
The table of handler addresses starts at address 0, and each entry has 4 bytes. A device sends the vector 5. Where does the processor read the start address of the handler?

:::step{why="Five entries stand before it, numbers 0 to 4."}
$0 + 5 \times 4 = 20$.
:::

:::answer
**At address 20.** What it finds there goes into PC.
:::

:::machine{#fig-ex-vector spec="coa-11-ex-vector" depth="quick"}
:::
::::

::::example{#ex-average view="row" level="medium" title="Questions on average" adds="the average over all callers" depth="quick"}
Four devices call equally often, and the handler asks them in a fixed order. How many questions does it need on average?

:::step{why="Caller 1 needs one question, caller 4 needs four."}
$(1 + 2 + 3 + 4)/4$.
:::

:::answer
**2.5**. For $n$ devices it is $(n+1)/2$.
:::

:::machine{#fig-ex-average spec="coa-11-ex-average" depth="quick"}
:::
::::

::::example{#ex-weights view="row" level="gate" title="In which order should it ask?" adds="ask the frequent caller first" depth="quick"}
A causes 60% of the interrupts, B 30%, C 10%. A question takes 1 µs. How much time does the search take on average in the order A, B, C? How much in the order C, B, A?

:::step{why="Weigh the number of questions with the share."}
A, B, C: $0.6 \times 1 + 0.3 \times 2 + 0.1 \times 3 = 1.5$.
:::

:::step{why="The same for the other order."}
C, B, A: $0.1 \times 1 + 0.3 \times 2 + 0.6 \times 3 = 2.5$.
:::

:::answer
**1.5 µs and 2.5 µs.** But then A is also served first when several call. With polling both questions hang together.
:::
::::

:::pyq{id="cse-1995-a-3" view="row" title="In a vectored interrupt …" tests="fig-identify,trick-who" depth="quick"}
:::
:::pyq{id="cse-2020-cs-3" view="row" title="Four statements about interrupts" tests="trick-who" depth="quick"}
:::
:::pyq{id="cse-2026-2-cs-8" view="row" title="Which starts later?" tests="fig-identify,fig-daisy" depth="quick"}
:::
:::practice{id="nx-coa-11-03-q01" view="row" title="Average search time" depth="quick"}
:::
:::practice{id="nx-coa-11-03-q06" view="row" title="Where is the handler's address?" depth="quick"}
:::

## The daisy chain

**Picture it:** a plate with one piece of cake goes round the table. Whoever wants it keeps it, and those further down never see it.

:::machine{#fig-daisy spec="coa-11-daisy" depth="quick"}
:::

**Rule:** the device **nearest to the processor** that asks gets the grant. The priority lies in the wiring.

- One request wire and one grant wire are enough for any number of devices.
- Whoever keeps the grant sends its vector. So a chain and vectors go together well.
- It is **not fair:** if the first device asks all the time, the last one waits for ever.

::::example{#ex-daisy level="easy" title="Who gets it?" depth="quick"}
Devices 1 to 5 hang on a chain, 1 nearest to the processor. Devices 3 and 5 ask. Who gets the grant, and who passes it on?

:::step{why="1 and 2 did not ask."}
They pass the grant on.
:::

:::answer
**Device 3 keeps it.** Device 4 and device 5 never see this grant.
:::
::::

**Spot it:** “daisy chain”, “single interrupt request line and single grant line”, “non-uniform priority”.

:::trick{#trick-near title="Near wins, far waits" depth="quick"}
Order the devices by their distance from the processor. The first one that asks wins.

- **Works when:** the grant passes from device to device.
- **Fails when:** each device has a request wire of its own. Then the priority logic decides, not the place.
- **Example:** order D, B, A and requests from A and B: B wins.
:::

::::example{#ex-chain view="row" level="easy" title="Two ask" adds="the far device waits" depth="quick"}
Disk, network, printer hang on the chain in this order. Disk and printer ask. Who is second?

:::step{why="The disk keeps the first grant."}
Its request ends when it has been served.
:::

:::answer
**The printer**, with the next grant, if the disk does not ask again.
:::

:::machine{#fig-ex-chain spec="coa-11-ex-chain" depth="quick"}
:::
::::

::::example{#ex-delay view="row" level="medium" title="A chain takes time" adds="the delay grows with the place" depth="quick"}
Each device needs 40 ns to pass the grant on or to keep it. How long until device 3 has it? How many devices may hang on the chain if the grant must arrive within 500 ns?

:::step{why="Every device up to the third takes its time."}
$3 \times 40 = 120$ ns.
:::

:::answer
**120 ns**, and at most $\lfloor 500/40 \rfloor = $ **12 devices**.
:::

:::machine{#fig-ex-delay spec="coa-11-ex-delay" depth="quick"}
:::
::::

::::example{#ex-hungry view="row" level="gate" title="Does the last one ever get a turn?" adds="when a chain starves a device" depth="quick"}
Device 1 asks every 100 µs, and its handler takes 60 µs. Device 2 asks every 200 µs and needs 70 µs. Handlers are not interrupted. Is everybody served?

:::step{why="Add up the work of 200 µs."}
Device 1 twice: 120 µs. Device 2 once: 70 µs. Together 190 µs.
:::

:::step{why="That fits into 200 µs, but only just."}
95% of the time is used.
:::

:::answer
**Yes, all are served.** If device 2 needed more than 80 µs, its requests would pile up.
:::
::::

:::pyq{id="cse-1996-a-24" view="row" title="True of the daisy chain" tests="fig-daisy,trick-near" depth="quick"}
:::
:::pyq{id="cse-2005-cs-19" view="row" title="One request, one grant wire" tests="fig-daisy" depth="quick"}
:::
:::practice{id="nx-coa-11-03-q02" view="row" title="Who keeps the grant?" depth="quick"}
:::
:::practice{id="nx-coa-11-03-q03" view="row" title="True of a chain" depth="quick"}
:::

## Which device goes first?

**Picture it:** in a hospital nobody is treated in the order of arrival. The nurse asks one question: **who is harmed most by waiting?**

- A **temperature sensor** first: waiting may destroy the machine.
- Then the **disk:** its data runs on, and what is not taken is lost.
- A **printer** or a **key** can wait. A person does not notice a millisecond.

With separate request wires a small circuit decides. Tap requests R and mask bits M:

:::machine{#fig-mask spec="coa-11-mask" depth="quick"}
:::

And if a handler is running already? A more urgent request may break into it:

:::machine{#fig-nested spec="coa-11-nested" depth="quick"}
:::

**Rule:** a request is served when it is **not masked** and **nobody stronger** is waiting or running.

::::example{#ex-mask level="medium" title="What does the mask let through?" depth="quick"}
Mask bits for A, B, C (A strongest) are 0, 1, 1. All three ask. Who is served?

:::step{why="A has mask bit 0, so its request does not reach the logic."}
B and C are left.
:::

:::step{why="B is stronger than C."}
B blocks C.
:::

:::answer
**B.** Later C, and A only when its mask bit is 1 again.
:::
::::

**Spot it:** “highest priority”, “interrupt mask register”, “nested interrupts”.

:::trick{#trick-harm title="Ask what waiting destroys" depth="quick"}
Danger first, then data that would be lost, then the fast devices, then people.

- **Works when:** devices are compared by what they are.
- **Fails when:** the question fixes the priorities by a chain, by numbers or by a mask. Then only that counts.
- **Example:** power failure, disk, printer, keyboard.
:::

::::example{#ex-rank view="row" level="easy" title="Put them in order" adds="danger, data, people" depth="quick"}
Keyboard, power failure, network card. In which order should they be served?

:::step{why="What does each of them lose in a millisecond?"}
Power failure: everything. Network: packets. Keyboard: nothing.
:::

:::answer
**Power failure, network card, keyboard.**
:::
::::

::::example{#ex-nested view="row" level="medium" title="When is the disk finished?" adds="a handler that is interrupted" depth="quick"}
The disk asks at 3 and needs 6. An alarm asks at 6 and needs 3. A mouse asks at 4 and needs 2. The alarm is strongest, the mouse weakest. More urgent requests break in. When is each of them finished?

:::step{why="The disk runs from 3 to 6, then the alarm breaks in until 9."}
The disk still needs 3: it is finished at 12.
:::

:::answer
Alarm **9**, disk **12**, mouse **14**. The mouse waited 8, although it needed only 2.
:::

:::machine{#fig-ex-nested spec="coa-11-ex-nested" depth="quick"}
:::
::::

::::example{#ex-maskbits view="row" level="gate" title="Which mask does a handler set?" adds="the mask makes the priority" depth="quick"}
Four sources, 1 strongest to 4 weakest. The handler of source 2 may be interrupted by stronger ones only. Which mask (bits for 1, 2, 3, 4) does it set? What would the mask 1011 do?

:::step{why="Let through what is stronger, block itself and all weaker ones."}
1 allowed; 2, 3 and 4 blocked: 1000.
:::

:::answer
**1000.** With 1011 even source 3 and source 4 could break in. So the masks, set by software, decide the real order.
:::

:::machine{#fig-ex-masks spec="coa-11-ex-masks" depth="quick"}
:::
::::

:::pyq{id="cse-1998-a-18" view="row" title="Disk, printer, keyboard or floppy?" tests="trick-harm" depth="quick"}
:::
:::pyq{id="cse-2011-cs-11" view="row" title="The highest of four" tests="trick-harm" depth="quick"}
:::
:::pyq{id="cse-1992-b-5-b" view="row" title="Draw the priority logic" tests="fig-mask" depth="quick"}
:::
:::practice{id="nx-coa-11-03-q04" view="row" title="Grant with a mask" depth="quick"}
:::
:::practice{id="nx-coa-11-03-q05" view="row" title="When is it finished?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-vector title="A vector is no priority" depth="quick"}
A vector says **who** called. **Who goes first** is decided by the chain, the mask or the order of asking.
:::

:::trap{#trap-chain title="The chain is not polling" depth="quick"}
In a daisy chain the processor sends **one** grant. The devices pass it on by themselves, in hardware. No program asks anybody.
:::

:::summary{#summary}
- **Who called?** Vectored: the device says it. Non-vectored: a program asks round, which takes longer.
- **Daisy chain:** one request wire, one grant wire. The nearest device that asks wins.
- A chain can let distant devices starve.
- **Mask:** 0 keeps a request waiting. A handler masks itself and everything weaker.
- **Who goes first?** Danger, then data that would be lost, then people.
:::
