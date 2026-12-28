---
id: power-button
subject: coa
chapter: todays-computer
title: What happens after the power button
order: 3
prerequisites: [system-on-a-chip]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch18_in_use.py."
  - "Times of a real start: a Dell Latitude 7420 with Fedora 43, as posted in the Fedora discussion on systemd-analyze times."
updated: "2026-12-28"
---

To start a program, a program must copy it from the disk into memory. That is the job of the operating system.

But the operating system is a program too. It lies on the disk. **Who starts the first one?**

Scope: **extra, not asked in GATE**. You need only the program counter from the GATE part.

:::why{#why}
- **The problem:** Without power, the main memory is empty. The core can read a disk only with a program, and that program is on the disk.
- **The obvious way:** Keep the system in a memory that does not forget.
- **Where it hurts:** A system has thousands of millions of bytes and changes every month. The memory that a core can read directly after power-on is small and slow.
- **The idea:** A **chain**. A tiny program that is always there starts a small one, that one starts a larger one, and so on. Each only has to know the next.
:::

:::terms{#terms}
- **Reset address:** The fixed value of the program counter after power-on.
- **Firmware (UEFI):** The first program. It lies in a flash chip of its own on the board.
- **Loader:** A small program on the disk that fetches the kernel.
- **Kernel:** The heart of the operating system: it alone may touch the devices.
- **Driver:** The part of the kernel that knows one kind of device.
- **Process:** A running program.
:::

## Press it

**Picture it:** a dark theatre. The caretaker switches on one lamp. By its light the electrician finds the main switch. Then the stage crew can work, and at last the actors come.

Press play. On the left you see which part is awake, on the right what you would see yourself. Then **take a link out of the chain**:

:::lab{lab="power-on"}
:::

Look closely at one thing: the earlier a link is missing, the **less** the computer can tell you about it. Without firmware there is not even a picture. Without a driver there is a whole page of text.

## The trick with the cache

Stage 3 looks odd. The firmware is a program with variables, and variables need memory. But the main memory works only after the firmware has set it up.

- The core has a **cache**, and that works at once.
- The firmware tells it: never write back, never throw anything out.
- For some moments the cache **is** the main memory. A few hundred kilobytes are enough.
- Then the firmware sets up the real memory and gives the cache back to its usual job.

## Where the seconds go

One real laptop, measured part by part:

:::machine{#fig-start spec="coa-18-start" depth="quick"}
:::

- The **kernel** needs one second. It is not the slow part.
- The **firmware and the loader** need more than half of the time. A good part of it is waiting: for devices to answer, and for you, in case you want to choose another system.
- **Sleep** goes round all of this. The main memory stays supplied, so nothing has to be fetched. That is why opening the lid is so much quicker.

## The longest chain

In the last part dozens of programs start. Many need others: the network needs the settings from the disk. Look at both ways:

:::machine{#fig-chain spec="coa-18-chain" depth="quick"}
:::

**Rule:** side by side, the start takes as long as its **longest chain**. Only what lies on this chain is worth making faster.

::::example{#ex-chain level="medium" title="How long is the start?" depth="quick"}
A takes 2 s. B needs A and takes 4 s. C needs A and takes 1 s. D needs B and C and takes 2 s. How long does it take in turn, and how long side by side?

:::step{why="In turn: add all."}
$2 + 4 + 1 + 2 = 9$ s.
:::

:::step{why="Side by side: look for the longest chain."}
A, B, D: $2 + 4 + 2 = 8$ s. A, C, D: $2 + 1 + 2 = 5$ s.
:::

:::answer
**9 s in turn, 8 s side by side.** Making C twice as fast gains nothing at all.
:::
::::

## Who checks the first one?

If somebody swaps the loader on your disk, everything after it can lie to you. So each link checks the **signature** of the next before it hands over:

- The firmware checks the loader, the loader checks the kernel.
- On many machines the firmware itself is checked too, with a key burnt into the processor that nobody can change any more.
- One wrong signature, and the chain stops there. This is called **secure boot**.

:::intuition{#picture title="Keep this picture" depth="quick"}
Nobody starts the computer. Each one starts the next, and then steps back.
:::

:::world{#world}
- **"Boot":** It comes from pulling yourself up by your own bootstraps, which is what it seems to do.
- **Beeps and blinking lamps:** They are the language of a machine that has no memory and no picture yet.
- **Phones:** They start with the same chain, and check it more strictly.
- **"Turn it off and on again":** It helps so often because the chain begins with everything empty and in order.
:::

## The next wall

Now the computer is awake and waits for you. You press one key. The letter appears "at once". It does not: it goes through nearly every part you know. How long is that way?

:::practice{id="nx-coa-18-03-q01" view="row" title="The first program" depth="quick"}
:::
:::practice{id="nx-coa-18-03-q02" view="row" title="Dark, but the fan runs" depth="quick"}
:::
:::practice{id="nx-coa-18-03-q03" view="row" title="Why the cache?" depth="quick"}
:::
:::practice{id="nx-coa-18-03-q04" view="row" title="The longest chain" depth="quick"}
:::
:::practice{id="nx-coa-18-03-q05" view="row" title="A faster kernel" depth="quick"}
:::

:::summary{title="On one screen"}
- After power-on a core reads its first instruction from one fixed address, in the firmware.
- The chain: firmware, loader, kernel, first process, all others.
- Until the main memory is set up, the cache serves as memory.
- The earlier a link is missing, the less the machine can tell you.
- Side by side, a start takes as long as its longest chain.
:::
