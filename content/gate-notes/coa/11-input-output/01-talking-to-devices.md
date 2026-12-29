---
id: talking-to-devices
subject: coa
chapter: input-output
title: Talking to a device
order: 1
prerequisites: [instruction-cycle]
pyq_topics: [coa/io]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 4, and Mano, Computer System Architecture, chapter 11."
  - "Examples from practice: the Arduino language reference (Serial.begin), the Linux kernel documentation (NAPI)."
updated: "2026-12-28"
---

Your processor does three billion things in a second. You press perhaps five keys in that second.
How does so fast a machine work with somebody so slow, and not lose a single letter?

So far the processor has only spoken to memory. Now we connect the world: keys, screens, disks. Three small questions come up at once, and this lesson answers them one by one.

Scope: **GATE 2027**, “I/O interface”.

:::why{#why}
- **The problem:** Keyboard, screen and disk are all different. Each has its own speed, and none is as fast as the processor.
- **The obvious way:** Give every device its own wires to the processor.
- **Where it hurts:** Twenty devices would need twenty bundles of wires. Tomorrow's device would find no place at all.
- **The idea:** Hang all of them on the bus that is there already. Then we only need **a number** for each, **a sign** that it is ready, and somebody who **looks** at that sign.
:::

:::terms{#terms}
- **Device (I/O device):** Anything outside processor and memory: keyboard, screen, disk, network.
- **Interface (controller):** The electronics between the bus and the device. It holds a few registers.
- **Data register:** Where the letter or the word is handed over.
- **Status register:** Its bits say how things stand: “a key has been pressed”, “the printer is busy”.
- **Port:** The number of a device register, when devices have numbers of their own.
- **Polling:** The program itself looks at the status bit, again and again.
:::

## First in a canteen

:::machine{#fig-story spec="coa-11-story" depth="quick"}
:::

Three things went wrong, and three rules repaired them:

1. **Who is meant?** A number.
2. **Has it been heard?** A nod.
3. **Is it ready?** Look again and again.

In the machine they are called address, handshake and polling.

:::world{#world}
- **Phone processors (ARM):** They have no special instructions for devices. Every device answers at a memory address.
- **PC processors (x86):** They know both ways. The instructions `IN` and `OUT` still exist, but modern cards use memory addresses.
- **An Arduino board:** `Serial.begin(9600)` sends 8 data bits, no parity, 1 stop bit. That is 10 bits a letter, so 960 letters a second.
- **When it is not this simple:** Polling is not always bad. When very many packets arrive, Linux switches a network card from interrupts to polling.
:::

## Reach a device

**Picture it:** a street with houses 0 to 99. You can give the new shop one of these numbers, or start a second list: “shop 1, shop 2”. In the first case one house number is gone. In the second you must always say which list you mean.

:::machine{#fig-address spec="coa-11-address" depth="quick"}
:::

**Rule:** the two ways differ in **who uses the numbers**.

| | Memory-mapped | Isolated (I/O-mapped) |
|---|---|---|
| Numbers | shared with memory | a second set, the ports |
| Instructions | `LOAD`, `STORE`, all of them | only `IN` and `OUT` |
| Extra wire | none | “memory or device?” |
| Memory loses addresses | yes | no |
| Kept from user programs by | the protection of **memory** | making `IN` and `OUT` privileged |

::::example{#ex-table level="easy" title="Read the key" depth="quick"}
The data register of the keyboard answers at the memory address `F000`. How does a program read the letter into R1, and how would it do so if the keyboard were port 0?

:::step{why="At a memory address any memory instruction works."}
`LOAD R1, F000`
:::

:::step{why="A port is no memory address, so LOAD would open memory word 0."}
`IN R1, 0`
:::

:::answer
**`LOAD` in the first case, `IN` in the second.** The keyboard is the same. Only the way to it differs.
:::
::::

**Spot it:** “memory mapped”, “isolated”, “no explicit I/O instruction”, “protection of I/O”.

:::trick{#trick-mapped title="Read “device” as “memory address”" depth="quick"}
With memory-mapped I/O, replace “device” by “memory address” in every option. What holds for memory then holds for the device.

- **Works when:** the machine has no I/O instructions.
- **Fails when:** devices have ports. Then memory protection does not see them, and `IN` and `OUT` must be privileged.
- **Example:** who guards memory? The operating system, through its tables. So it guards the devices too.
:::

::::example{#ex-print view="row" level="easy" title="Print a letter" adds="writing to a device is a STORE" depth="quick"}
The screen answers at `F001`. Which instruction shows the letter in R1, and does memory change?

:::step{why="The value travels away from the processor."}
`STORE R1, F001`.
:::

:::answer
**`STORE`, and memory does not change.** The address belongs to the screen, so memory stays silent.
:::

:::machine{#fig-ex-print spec="coa-11-ex-print" depth="quick"}
:::
::::

::::example{#ex-space view="row" level="medium" title="Room for memory" adds="devices use up addresses" depth="quick"}
A processor has 16 address bits, one byte at each address. Devices answer at `F000` to `FFFF`. How much memory can be used? How much with isolated I/O?

:::step{why="Count the addresses of the devices."}
`F000` to `FFFF` are $2^{12} = 4096$ addresses, so 4 KB.
:::

:::answer
$64 - 4 = $ **60 KB**. With isolated I/O the full **64 KB**.
:::

:::machine{#fig-ex-space spec="coa-11-ex-space" depth="quick"}
:::
::::

::::example{#ex-protect view="row" level="gate" title="Keep a program away from the disk" adds="protection comes from the page tables" depth="quick"}
Devices are memory-mapped. A user program must not touch the disk registers. Which helps?
(i) Make `LOAD` and `STORE` privileged. (ii) Leave the page with these addresses out of the table of the program.

:::step{why="(i) hits every program, for every variable."}
Without `LOAD` no user program could work at all.
:::

:::step{why="(ii) uses what protects memory anyway."}
An access to that page is refused by the hardware, because the **operating system** has set up the table so.
:::

:::answer
**Only (ii).** The system decides, and the hardware watches.
:::
::::

:::pyq{id="cse-2005-cs-20" view="row" title="Protection with memory-mapped I/O" tests="fig-address,trick-mapped" depth="quick"}
:::
:::practice{id="nx-coa-11-01-q01" view="row" title="True of memory-mapped I/O" depth="quick"}
:::

## Keep in step

**Picture it:** you hand a glass to a friend. You let go only when you feel that it is held. Between two people who cannot feel each other, you would say: “Now!” and count together. These are the two ways to keep in step.

**The first way: ask and answer.** Two extra wires, and no clock.

:::machine{#fig-handshake spec="coa-11-handshake" depth="quick"}
:::

**The second way: count together.** There is only **one** wire, so nobody can answer. A start bit says “now”, and both sides count at the same speed.

:::machine{#fig-serial spec="coa-11-serial" depth="quick"}
:::

**Rule:** the line carries **more** than the data.

$$\text{bits a second} = \text{letters a second} \times (1 + \text{data} + \text{parity} + \text{stop})$$

The 1 is the start bit. It is always there, also when a question forgets to name it. In these questions a **baud** is one bit a second.

::::example{#ex-frame level="medium" title="What does the line need?" depth="quick"}
Letters have 8 data bits, a parity bit and 1 stop bit. 200 letters a second are to be sent. How many bits a second must the line carry?

:::step{why="Add the start bit yourself."}
$1 + 8 + 1 + 1 = 11$ bits for each letter.
:::

:::step{why="200 of them in each second."}
$200 \times 11 = 2200$.
:::

:::answer
**2200 bits a second**, for only 1600 bits of data.
:::
::::

**Spot it:** “handshake”, “start and stop bits”, “parity bit”, “baud rate”, “characters per second”.

:::trick{#trick-frame title="Data plus the frame" depth="quick"}
Write the four numbers in a row: start 1, data, parity, stop. Add, then multiply by the letters.

- **Works when:** every letter is sent on its own (asynchronous).
- **Fails when:** a whole block shares one frame (synchronous), or the question gives the time for a line of text. Then divide bits by time.
- **Example:** 7 data, parity, 1 stop: 10 bits. 120 letters need 1200.
:::

::::example{#ex-seven view="row" level="easy" title="The smallest frame" adds="without a parity bit" depth="quick"}
7 data bits, no parity, 1 stop bit, 100 letters a second. How many bits a second?

:::step{why="Start, data, stop."}
$1 + 7 + 0 + 1 = 9$.
:::

:::answer
$100 \times 9 = $ **900**.
:::

:::machine{#fig-ex-seven spec="coa-11-ex-seven" depth="quick"}
:::
::::

::::example{#ex-rate view="row" level="medium" title="Backwards: how many letters?" adds="from the line to the letters" depth="quick"}
A line carries 9600 bits a second: 8 data bits, no parity, 1 stop bit. How many letters, and which share of the line is data?

:::step{why="Divide by the whole frame, not by 8."}
$9600 / 10 = 960$ letters a second.
:::

:::answer
**960 letters**, and $8/10 = $ **80%** of the line is data.
:::

:::machine{#fig-ex-rate spec="coa-11-ex-rate" depth="quick"}
:::
::::

::::example{#ex-shake view="row" level="gate" title="How long does a handshake take?" adds="every answer has to travel too" depth="quick"}
A signal needs 20 ns from one side to the other. The receiver needs 50 ns to take the byte. Data is on the wires before Ready goes up. How long from “Ready up” until the sender sees “Accepted down”?

:::step{why="Four changes, and each has to travel."}
Ready up, Accepted up, Ready down, Accepted down: $4 \times 20 = 80$ ns.
:::

:::step{why="In between the receiver works."}
50 ns.
:::

:::answer
**130 ns** for each byte. A longer cable makes every byte slower, not only the first one.
:::
::::

:::pyq{id="cse-1998-a-16" view="row" title="The baud rate for 300 letters" tests="fig-serial,trick-frame" depth="quick"}
:::
:::pyq{id="cse-1992-a-1-v" view="row" title="Why a handshake is reliable" tests="fig-handshake" depth="quick"}
:::
:::pyq{id="it-2004-it-11" view="row" title="Bit rate of a screen line" tests="trick-frame" depth="quick"}
:::
:::practice{id="nx-coa-11-01-q02" view="row" title="Letters on a line" depth="quick"}
:::
:::practice{id="nx-coa-11-01-q03" view="row" title="Order of the handshake" depth="quick"}
:::

## What does polling cost?

**Picture it:** your phone is silent, so you look at it every five minutes. Each look takes only seconds. But you pay for all of them, and a message can still lie there for almost five minutes.

:::machine{#fig-polling spec="coa-11-polling" depth="quick"}
:::

**Rule:** look at **one second**, and add up both parts.

$$\text{busy} = \frac{1}{\text{interval}} \times t_{\text{look}} + \text{events} \times t_{\text{work}}$$

The first part is paid **always**. Look more often, and keys wait less but the processor pays more.

::::example{#ex-poll level="medium" title="A mouse that is polled" depth="quick"}
A program looks at the mouse every 25 ms. Each look takes 30 µs. Twice a second the mouse has moved, and this takes 400 µs more. Which share of the time is used?

:::step{why="Looks in one second."}
$1000 / 25 = 40$, so $40 \times 30 = 1200$ µs.
:::

:::step{why="The events come on top."}
$2 \times 400 = 800$ µs.
:::

:::answer
$2000$ µs of $1\,000\,000$ µs, which is **0.2%**.
:::
::::

**Spot it:** “polls every … ms”, “checks the status bit”, “fraction of a second”.

:::trick{#trick-second title="Put everything into one second" depth="quick"}
Turn both ways into microseconds for one second. Then compare or divide.

- **Works when:** looks and events come at a steady rate.
- **Fails when:** the program does **nothing but** wait for the device. Then its share is 100%, whatever a single look costs.
- **Example:** every 5 ms, 10 µs a look: $200 \times 10 = 2000$ µs, or 0.2%.
:::

::::example{#ex-idle view="row" level="easy" title="Nobody types" adds="polling costs without any event" depth="quick"}
A keyboard is polled every 10 ms, with 50 µs for each look. Nobody presses a key. What does polling cost?

:::step{why="The looks do not know that they are in vain."}
$100 \times 50 = 5000$ µs in each second.
:::

:::answer
**0.5%**, for nothing.
:::

:::machine{#fig-ex-idle spec="coa-11-ex-idle" depth="quick"}
:::
::::

::::example{#ex-often view="row" level="medium" title="How often must it look?" adds="the interval follows from the device" depth="quick"}
A device delivers 5000 bytes a second and can hold only one byte. A look takes 20 µs, taking the byte included. How often must the program look at least, and what share is that?

:::step{why="A second byte would overwrite the first."}
One byte comes every $1/5000$ s $= 200$ µs. So the interval is at most 200 µs.
:::

:::answer
At least **5000 times a second**, and $5000 \times 20$ µs $= 0.1$ s, which is **10%**.
:::
::::

::::example{#ex-cross view="row" level="gate" title="When is an interrupt cheaper?" adds="the point where both cost the same" depth="quick"}
Polling: 100 looks a second, 20 µs each, and 100 µs more for each key. Interrupt: 500 µs for each key in all. Up to how many keys a second is the interrupt cheaper?

:::step{why="Write both for k keys in one second."}
Polling $2000 + 100k$, interrupts $500k$.
:::

:::step{why="Set them equal."}
$400k = 2000$, so $k = 5$.
:::

:::answer
**Below 5 keys a second.** At 5 both cost 2500 µs.
:::

:::machine{#fig-ex-cross spec="coa-11-ex-cross" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-24" view="row" title="Polling against interrupts" tests="fig-polling,trick-second" depth="quick"}
:::
:::practice{id="nx-coa-11-01-q04" view="row" title="Share of time for polling" depth="quick"}
:::
:::practice{id="nx-coa-11-01-q05" view="row" title="The longest wait" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-start title="The start bit is not named" depth="quick"}
“8 data bits, a parity bit and 2 stop bits” are **12** bits on the line, not 11. The start bit is there, although nobody says so.
:::

:::trap{#trap-silent title="Silence is not free" depth="quick"}
Polling costs the same whether keys come or not. An interrupt costs nothing until it comes.
:::

:::summary{#summary}
- A device is a few registers with a **number**.
- **Memory-mapped:** shares the addresses of memory, `LOAD` and `STORE` work, protection as for memory.
- **Isolated:** own ports, `IN` and `OUT`, which must be privileged.
- **Handshake:** Ready up, Accepted up, Ready down, Accepted down. No clock, any speed.
- **Serial line:** letters × (1 start + data + parity + stop).
- **Polling:** looks × time + events × work, paid in every second.
:::
