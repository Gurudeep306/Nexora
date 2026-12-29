---
id: cost-of-io
subject: coa
chapter: input-output
title: What a transfer costs
order: 4
prerequisites: [interrupts]
pyq_topics: [coa/io]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 4, and Mano, Computer System Architecture, chapter 11."
updated: "2026-12-28"
---

A fast disk sends 100 million bytes in a second. If every byte rang the bell, and every bell cost only 1 µs, one second of data would need 100 seconds of processor time.
So calling is not always the answer. When does it pay, and how much?

You know polling and interrupts now. In this lesson we put a **price** on them. All questions of this kind come down to one drawing: a line of time.

Scope: **GATE 2027**, “I/O interface”.

:::why{#why}
- **The problem:** Every interrupt has a price: save, jump, restore. The program does not get this time back.
- **The obvious way:** Say “an interrupt takes only 4 µs, that is nothing”.
- **Where it hurts:** 4 µs are nothing once a second. 200,000 times a second they are 80% of all time.
- **The idea:** Never look at one interrupt alone. Look at **one period**, from one call to the next, and ask which part of it is lost.
:::

:::terms{#terms}
- **Overhead:** Time that is spent on getting there and back, not on the data.
- **Period:** The time from one interrupt to the next.
- **Program-controlled (programmed) I/O:** The program waits in a loop until the device is ready, then moves the byte itself.
- **Interrupt mode:** The device calls when a byte is ready.
- **Performance gain:** Old time divided by new time.
:::

## First on the way to a shop

:::machine{#fig-story spec="coa-11-story4" depth="quick"}
:::

The way costs the same for one apple and for six. So the question is always: **how often is the way paid, and what does it bring each time?**

:::world{#world}
- **Network cards:** They can collect several packets and then call once. Drivers call this interrupt coalescing.
- **Serial ports of a PC:** The usual chip (16550) keeps 16 bytes in a small store, so that it need not call for each of them.
- **Your keyboard:** Ten calls a second cost nearly nothing. Nobody would build a store for them.
- **When it is not this simple:** An interrupt also pushes useful data out of the cache. The real price is higher than the time of the handler.
:::

## Share of time for interrupts

**Picture it:** a teacher teaches for an hour, and someone knocks every ten minutes. Each knock takes one minute. You need not look at the whole hour: in **one** stretch of ten minutes, one is lost.

:::machine{#fig-share spec="coa-11-share" depth="quick"}
:::

**Rule:** one period stands for all time.

$$\text{share lost} = \frac{\text{overhead of one interrupt}}{\text{period}}$$

What is left, $1 - \text{share lost}$, belongs to the program. Overhead is everything from leaving the program to coming back to it.

::::example{#ex-period level="easy" title="A clock that ticks" depth="quick"}
A clock interrupts every 2 ms. Saving takes 5 µs, the handler 25 µs, restoring 10 µs. Which share is left for the program?

:::step{why="All three parts are lost for the program."}
$5 + 25 + 10 = 40$ µs.
:::

:::step{why="Bring both to the same unit: 2 ms are 2000 µs."}
$40/2000 = 2\%$ is lost.
:::

:::answer
**98%** is left.
:::
::::

**Spot it:** “an interrupt arrives every …”, “percentage of time for the main program”, “overhead”.

:::trick{#trick-period title="Draw one period" depth="quick"}
Draw a line from one call to the next. Mark what is lost, divide by the length.

- **Works when:** the calls come evenly, and the overhead is shorter than the period.
- **Fails when:** a **rate** is given. Then the period is 1 divided by the rate. If the overhead is longer than the period, the program never runs at all.
- **Example:** 500 calls a second: the period is 2 ms.
:::

::::example{#ex-share view="row" level="easy" title="Every 200 µs" adds="one overhead, one period" depth="quick"}
An interrupt comes every 200 µs and costs 30 µs. What is left for the program?

:::step{why="Lost share first."}
$30/200 = 15\%$.
:::

:::answer
**85%**.
:::

:::machine{#fig-ex-share spec="coa-11-ex-share" depth="quick"}
:::
::::

::::example{#ex-cycles view="row" level="medium" title="In cycles" adds="a rate and a clock instead of times" depth="quick"}
A 10 MHz processor gets 2000 interrupts a second. Each costs 500 cycles. Which share is lost?

:::step{why="Count cycles over one second."}
$2000 \times 500 = 10^6$ cycles.
:::

:::answer
$10^6 / 10^7 = $ **10%**. Times are not needed at all.
:::
::::

::::example{#ex-max view="row" level="gate" title="How many are allowed?" adds="from the share back to the rate" depth="quick"}
A program needs at least 80% of the processor. An interrupt costs 25 µs. How many interrupts a second are allowed? If each brings 4 bytes, which rate is that?

:::step{why="20% of a second may be lost."}
$200\,000$ µs, and each costs 25 µs.
:::

:::step{why="Divide."}
$200\,000 / 25 = 8000$.
:::

:::answer
**8000 a second**, which brings $32\,000$ bytes a second.
:::

:::machine{#fig-ex-max spec="coa-11-ex-max" depth="quick"}
:::
::::

:::pyq{id="cse-1993-ii-a-6-8" view="row" title="Time for the main program" tests="fig-share,trick-period" depth="quick"}
:::
:::practice{id="nx-coa-11-04-q01" view="row" title="What is left?" depth="quick"}
:::
:::practice{id="nx-coa-11-04-q02" view="row" title="The highest rate" depth="quick"}
:::

## Program or interrupt?

**Picture it:** you wait for a parcel. You can stand at the door until it comes, or work and be called by the bell. The parcel does not come any faster. But **your** time is quite different.

:::machine{#fig-gain spec="coa-11-gain" depth="quick"}
:::

**Rule:** compare how long the **processor** is busy with one item.

$$\text{gain} = \frac{\text{busy without}}{\text{busy with}} = \frac{1/\text{rate of the device}}{\text{overhead of one interrupt}}$$

- In the waiting loop the processor is busy for as long as the device needs.
- With interrupts it is busy for the overhead only.

If the items are there already, the device does not limit anything. Then count the instructions of the loop:

:::machine{#fig-move spec="coa-11-move" depth="quick"}
:::

$$T_{\text{loop}} = \text{before} + n \times (\text{cycles of one turn})$$

::::example{#ex-turn level="medium" title="A loop in cycles" depth="quick"}
One turn has 6 instructions: two of them take 3 cycles, the other four take 1. Two instructions of 1 cycle stand before the loop. How many cycles for 200 bytes, one byte in each turn?

:::step{why="Add up one turn."}
$2 \times 3 + 4 \times 1 = 10$.
:::

:::step{why="The turns, then what runs once."}
$200 \times 10 + 2 = 2002$.
:::

:::answer
**2002 cycles.** The part before the loop hardly matters.
:::
::::

**Spot it:** “program controlled mode”, “interrupt overhead”, “performance gain”, “speedup of the DMA design”.

:::trick{#trick-one title="Take one item" depth="quick"}
Work out the time of **one** byte both ways, then divide. Leave out what happens only once.

- **Works when:** many items are moved, or the ratio of one item is asked.
- **Fails when:** only a few are moved. Then the start counts: 20 cycles are much against 10 bytes.
- **Example:** 7 cycles against 2: about 3.5 times, a little less because of the start.
:::

::::example{#ex-gain view="row" level="easy" title="A faster device" adds="the gain shrinks with the rate" depth="quick"}
A device gives 50 KB a second (1 K = 1000), byte by byte. An interrupt costs 5 µs. What is the gain over the waiting loop?

:::step{why="Time of one byte."}
$1/50\,000$ s $= 20$ µs.
:::

:::answer
$20/5 = $ **4**. For a device of 200 KB a second it would be 1: no gain at all.
:::

:::machine{#fig-ex-gain spec="coa-11-ex-gain" depth="quick"}
:::
::::

::::example{#ex-word view="row" level="medium" title="A word at a time" adds="one overhead for several bytes" depth="quick"}
A device gives 40 KB a second (1 K = 1000). An interrupt costs 5 µs. What is the gain if the interface collects 4 bytes and then calls once?

:::step{why="Four bytes take four times as long."}
$4 \times 25 = 100$ µs.
:::

:::answer
$100/5 = $ **20**, four times the gain of single bytes.
:::

:::machine{#fig-ex-word spec="coa-11-ex-word" depth="quick"}
:::
::::

::::example{#ex-few view="row" level="gate" title="Does DMA always win?" adds="the start against the loop" depth="quick"}
A loop needs 7 cycles for a byte and 2 before it. DMA needs 30 cycles to start and 2 for each byte. From how many bytes on is DMA faster?

:::step{why="Write both for n bytes."}
$2 + 7n$ and $30 + 2n$.
:::

:::step{why="DMA wins when its number is smaller."}
$30 + 2n < 2 + 7n$, so $n > 5.6$.
:::

:::answer
**From 6 bytes on.** For a single letter the loop is quicker.
:::
::::

:::pyq{id="cse-2005-cs-69" view="row" title="Interrupts against the loop" tests="fig-gain,trick-one" depth="quick"}
:::
:::pyq{id="cse-2011-cs-28" view="row" title="Speedup of the DMA design" tests="fig-move,trick-one" depth="quick"}
:::
:::practice{id="nx-coa-11-04-q03" view="row" title="Gain of interrupts" depth="quick"}
:::
:::practice{id="nx-coa-11-04-q04" view="row" title="Cycles of a loop" depth="quick"}
:::
:::practice{id="nx-coa-11-04-q05" view="row" title="Loop against DMA" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-mix title="One second or one byte" depth="quick"}
Choose one of them and stay with it. Overhead for one byte divided by one second gives a number that means nothing.
:::

:::trap{#trap-faster title="The device stays slow" depth="quick"}
Interrupts do not make the **device** faster. They only set the processor free while it waits.
:::

:::summary{#summary}
- Look at **one period**: overhead divided by period is lost, the rest is left.
- A rate is given? The period is 1 divided by the rate.
- Waiting loop: the processor is busy as long as the device needs for the item.
- Interrupt: it is busy for the overhead only. Gain = item time / overhead.
- Several bytes for each call: the overhead is paid less often.
- A loop costs: before + n × cycles of one turn.
:::
