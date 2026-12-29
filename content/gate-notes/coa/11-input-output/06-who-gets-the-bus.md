---
id: who-gets-the-bus
subject: coa
chapter: input-output
title: Who may use the bus?
order: 6
prerequisites: [dma]
pyq_topics: [coa/io]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every decision of an arbiter is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 4 (bus arbitration, synchronous and asynchronous bus), and Mano, Computer System Architecture, chapter 13 (serial, parallel and dynamic arbitration)."
  - "PCI Local Bus Specification 2.2 (a pair of request and grant wires for each device); Bosch, CAN Specification 2.0 (arbitration by identifier)."
updated: "2026-12-28"
---

In the last lesson the DMA controller took the bus from the processor. We said: “it asks, and it gets it”.

But whom does it ask? And what if the disk, the network card and the graphics card all ask in the **same nanosecond**?

Scope: **not named in the GATE 2027 list**, but part of every course on this subject, and the same ideas are asked with interrupts.

:::why{#why}
- **The problem:** The bus is one bundle of wires. If two parts drive it at once, a 0 meets a 1, and nobody can read anything.
- **The obvious way:** Everybody looks whether the bus is free, and then starts.
- **Where it hurts:** Two look at the same moment, both see “free”, and both start.
- **The idea:** Before each trip there is a **decision**. Exactly one gets the bus, by a rule that is fixed in hardware.
:::

:::terms{#terms}
- **Master:** A part that can start a trip on the bus: processor, DMA controller, network card.
- **Slave:** A part that only answers: memory, a simple keyboard.
- **Arbitration:** The decision who is the next master. The circuit is the **arbiter**.
- **Request, grant, busy:** “I want it”, “you may”, “it is taken”.
- **Starvation:** Somebody waits for ever, because others always go first.
- **Round robin:** Whoever was just served is last in the order.
- **Wait state:** A clock cycle in which the bus only waits for a slow part.
:::

## First at a bridge

:::machine{#fig-story spec="coa-11-story6" depth="quick"}
:::

- The **sign** makes sure that there is only one at a time.
- The **rule** says who. It can be quick and unfair, or fair.

:::world{#world}
- **The PCI slots of older PCs:** Each card had a request wire and a grant wire of its own. The next master was chosen while the current one was still at work, so no time was lost.
- **In a car:** Brakes, engine and doors share two wires, the CAN bus. No arbiter exists. All send their number at once, and here a **0** beats a 1, so the smallest number wins.
- **In a phone chip:** Many masters share one way to memory. The screen gets it early enough, or the picture would tear.
- **When it is not this simple:** Modern cards (PCI Express) share nothing. Each has its own wires to a switch. The arbiter now sits **inside the switch**.
:::

## A chain

**Picture it:** a tray of sweets goes along a row of children. The first who is hungry takes it. Who sits at the end sees it seldom.

:::machine{#fig-chain spec="coa-11-arb-chain" depth="quick"}
:::

You know this from [interrupts](lesson:interrupt-priority). There the grant looked for a caller. Here it looks for a master.

**Rule:** the grant stops at the first master that asks. So the **place in the chain is the priority**.

$$T_{\text{worst}} = n \times t_{\text{one master}}$$

- Good: three wires, however many masters.
- Bad: slow for a long chain, unfair, and one broken master cuts off all behind it.

::::example{#ex-chain level="easy" title="The way of the grant" depth="quick"}
Eight masters hang on a chain. Each hands the grant on in 3 ns. How long does the last one wait for the grant at least? How long in a chain of 32?

:::step{why="The grant has to pass into every master up to the last. The arbiter itself is not counted."}
$8 \times 3 = 24$ ns and $32 \times 3 = 96$ ns.
:::

:::answer
**24 ns and 96 ns.** At 100 MHz the second is almost ten cycles, before any data has moved.
:::
::::

**Spot it:** “daisy chaining”, “serial arbitration”, “the device closest to the arbiter”.

:::trick{#trick-place title="Chain: the nearest always wins" depth="quick"}
In a daisy chain ignore the times of the requests that wait together. Take the one nearest to the arbiter.

- **Works when:** all requests are there when the grant starts.
- **Fails when:** the grant has already passed a master that asks only now. It must wait for the next round.
- **Example:** masters 2, 5 and 7 wait. Master 2 gets the bus, even if 7 asked first.
:::

## A counter

**Picture it:** a waiting room. The nurse calls: “Number 1? Number 2?” Whoever is there and wants to go in stands up.

:::machine{#fig-poll spec="coa-11-arb-poll" depth="quick"}
:::

- No master depends on the one before it. If one breaks, the others still work.
- If the counter always starts at 0, the order is fixed. If it **goes on from where it stopped**, everybody has a turn.

## A pair of wires for each

:::machine{#fig-own spec="coa-11-arb-own" depth="quick"}
:::

The arbiter sees all requests **at the same time**. So it can use any rule, and it is the fastest of the three.

:::machine{#fig-wires spec="coa-11-arb-wires" depth="quick"}
:::

**Rule:** for $n$ masters, with one shared busy wire:

| Way | Wires | Time to decide | Order |
|---|---|---|---|
| Chain | 3 | grows with $n$ | fixed by the place |
| Counter | $\lceil \log_2 n \rceil + 2$ | grows with $n$ | fixed, or in turn |
| Pair for each | $2n + 1$ | always short | any rule |

::::example{#ex-wires view="row" level="easy" title="16 masters" adds="count each kind" depth="quick"}
How many wires does arbitration need for 16 masters, in each of the three ways?

:::step{why="Chain: request, grant, busy. Counter: 4 bits can name 16 masters."}
$3$, and $4 + 2 = 6$.
:::

:::step{why="Two for each master, and one busy wire."}
$2 \times 16 + 1 = 33$.
:::

:::answer
**3, 6 and 33.** Many books leave out the busy wire of the last way and write $2n$. Read what a question counts.
:::
::::

:::practice{id="nx-coa-11-06-q01" view="row" title="True or false about the three ways" depth="quick"}
:::
:::practice{id="nx-coa-11-06-q02" view="row" title="Wires of a counter" depth="quick"}
:::

## Fair, or first come?

A rule can be right in every single case and still be bad.

:::machine{#fig-fair spec="coa-11-arb-fair" depth="quick"}
:::

**Rule:** in turn, among $n$ masters nobody waits longer than one trip of every other master:

$$T_{\text{wait}} \leq (n - 1) \times T_{\text{trip}}$$

With a fixed order there is no such limit for the last one.

::::example{#ex-turn view="row" level="medium" title="In turn" adds="start after the one served last" depth="quick"}
Four masters 0 to 3 always ask. Master 2 was served last. Who gets the next six trips?

:::step{why="Start after 2 and go round."}
$3, 0, 1, 2, 3, 0$.
:::

:::answer
**3, 0, 1, 2, 3, 0.** With a fixed order it would be 0 six times.
:::

:::machine{#fig-ex-turn spec="coa-11-ex-turn" depth="quick"}
:::
::::

:::trick{#trick-turn title="Many trips later" depth="quick"}
In turn, with all $n$ masters asking, the $k$-th trip after master $m$ goes to master $(m + k) \bmod n$.

- **Works when:** every master asks all the time.
- **Fails when:** one of them is quiet. It is passed over, and all after it move up.
- **Example:** $n = 4$, $m = 2$, $k = 6$: $8 \bmod 4 = 0$.
:::

**In practice** both are mixed: a screen that must not stop gets a high priority, and all others take turns.

:::practice{id="nx-coa-11-06-q03" view="row" title="The tenth trip" depth="quick"}
:::

## Without any arbiter

Can the masters agree among themselves? Yes, with a trick of the wires: a wire shows 1 as soon as **anybody** drives a 1.

:::machine{#fig-contest spec="coa-11-arb-contest" depth="quick"}
:::

**Picture it:** all shout their number, digit by digit, highest digit first. Whoever hears a larger digit than their own falls silent.

**Derive it:** look at the highest bit where the numbers differ. The masters with a 0 there drop out, and all who are left have a 1. Then the same with the next bit. This is how you compare numbers. So the **largest** is left.

::::example{#ex-contest view="row" level="medium" title="Three numbers" adds="the wires show a mixture first" depth="quick"}
Masters 4, 5 and 7 start with 0100, 0101 and 0111. What do the wires show at first, and at the end?

:::step{why="Each wire is 1 if any master drives a 1."}
$0100 \lor 0101 \lor 0111 = 0111$.
:::

:::step{why="4 and 5 see a 1 in place 1 where they have a 0."}
They fall silent there and below. 7 finds its own number.
:::

:::answer
**0111 both times: master 7.** The first look is only by luck already right. With 0101 and 0110 it is 0111, which is nobody.
:::

:::machine{#fig-ex-contest spec="coa-11-ex-contest" depth="quick"}
:::
::::

:::trick{#trick-largest title="Just take the largest" depth="quick"}
For self-selection you need no steps: the winner is the largest number.

- **Works when:** a 1 beats a 0, and the highest bit counts first.
- **Fails when:** a 0 beats a 1, as on the CAN bus. Then the smallest wins.
- **Example:** 0101, 0110 and 0011: 0110 gets the bus.
:::

:::practice{id="nx-coa-11-06-q04" view="row" title="Who is left?" depth="quick"}
:::

## The trip itself

Now one master has the bus. How do both sides know **when** the data is there? There are two ways.

- **Asynchronous:** with a question and an answer, the [handshake](lesson:talking-to-devices) from Lesson 1. It fits any speed.
- **Synchronous:** with one clock for all. No answers, so it is faster. But everybody must keep to whole cycles.

:::machine{#fig-sync spec="coa-11-sync" depth="quick"}
:::

| | Synchronous | Asynchronous |
|---|---|---|
| In step by | one clock | request and answer |
| A slow part | costs whole wait cycles | takes just as long as it needs |
| Long wires | bad: the clock arrives at different times | fine |
| Used for | processor to memory | devices of very different speed |

## Many words for one address

The address, the decision and the wait cost the same for one word as for many. So take **many**.

:::machine{#fig-block spec="coa-11-block" depth="quick"}
:::

**Rule:** one cycle for the address, $w$ waiting cycles, then a word in each cycle:

$$\text{rate} = \frac{k \times \text{bytes in a word}}{(1 + w + k) \times T}$$

::::example{#ex-block view="row" level="gate" title="A block of 16 words" adds="the useful share of the cycles" depth="quick"}
A bus runs at 100 MHz and carries 4 bytes in a cycle. A trip has 1 cycle for the address and 3 waiting cycles. What data rate do blocks of 16 words reach, and what single words?

:::step{why="Cycles for the block: 1 + 3 + 16 = 20, so 200 ns for 64 bytes."}
$64 / (200 \times 10^{-9}) = 320$ MB/s.
:::

:::step{why="A single word: 5 cycles, 50 ns, 4 bytes."}
$4 / (50 \times 10^{-9}) = 80$ MB/s.
:::

:::answer
**320 against 80 MB/s.** The wires could carry 400. This is why a cache fetches a whole block, and why DMA likes bursts.
:::

:::machine{#fig-ex-block spec="coa-11-ex-block" depth="quick"}
:::
::::

But a long block makes all others wait. So the arbiter limits its length. That is the same choice as between burst and stealing in [the last lesson](lesson:dma).

:::practice{id="nx-coa-11-06-q05" view="row" title="Rate of a block" depth="quick"}
:::
:::practice{id="nx-coa-11-06-q06" view="row" title="A wait in whole cycles" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-daisy title="A chain is not fair" depth="quick"}
“Daisy chaining gives all devices the same priority” is false. The place decides, always in the same way.
:::

:::trap{#trap-cycles title="Half a cycle does not exist" depth="quick"}
On a synchronous bus round every wait **up** to whole cycles. 45 ns at 100 MHz are 5 cycles, not 4.5.
:::

:::summary{#summary}
- One master at a time. The arbiter decides before each trip.
- Chain: 3 wires, the nearest wins, the time grows with $n$.
- Counter: $\lceil \log_2 n \rceil + 2$ wires. Pair for each: $2n + 1$, the fastest.
- Fixed order can starve somebody. In turn, nobody waits longer than $n - 1$ trips.
- Self-selection: the largest number stays on the wires.
- Synchronous: one clock, whole wait cycles. Asynchronous: request and answer.
- Block of $k$ words: $1 + w + k$ cycles. Long blocks use the bus well.
:::
