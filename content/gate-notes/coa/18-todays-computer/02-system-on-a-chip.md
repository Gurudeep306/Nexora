---
id: system-on-a-chip
subject: coa
chapter: todays-computer
title: What an app wakes on the chip
order: 2
prerequisites: [open-a-laptop, big-and-small-cores]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch18_in_use.py."
  - "One video circuit against a program on a general chip: Hameed and others, Understanding sources of inefficiency in general-purpose chips, ISCA 2010."
updated: "2026-12-28"
---

Watch a film for two hours on a laptop. The battery hardly moves and the fan is silent.

Now blur the background of one photo in an old program. The fan starts at once. Both are millions of pixels. What is the difference?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A film must be unpacked: 24 or 60 pictures a second, with millions of pixels each. That never stops while you watch.
- **The obvious way:** Let the cores do it. They can do everything.
- **Where it hurts:** Being able to do everything is expensive. For each small sum a core fetches an instruction, decodes it, looks for its numbers and puts the result away.
- **The idea:** Put a circuit on the chip that can do **only this one thing**. It has no instructions to fetch. The large cores sleep.
:::

:::terms{#terms}
- **System on a chip (SoC):** Cores, GPU, and many special circuits on one piece of silicon, with one common memory.
- **Video block:** Packs and unpacks films, and does nothing else.
- **Display part:** Reads the finished picture from memory and sends it to the screen.
- **Neural engine:** A grid that multiplies and adds, as in chapter 15.
- **Asleep:** The clock of a block is stopped, or its supply is switched off.
:::

## Five things you do every day

**Picture it:** a large kitchen at night. Somebody wants a coffee. You do not wake the cook, the baker and the butcher. There is a machine for coffee.

Choose what you do and press play. Then take a block away and look who must do its work:

:::lab{lab="app-blocks"}
:::

Three things to try:

1. **Watch a film** as it is, and then without the video block. Count the cores that must wake.
2. **Blur a background** without the neural engine. Its work goes to the GPU first. Take that away too.
3. **Read a page.** Almost the whole chip is dark, and that is most of your day.

## A film, picture after picture

Four pictures of a film, with times made up to be easy to read. Change who unpacks them:

:::machine{#fig-awake spec="coa-18-awake" depth="quick"}
:::

- With the video block the row of the large cores stays **empty**.
- Without it, they work most of the time, for the same film.

How much is that worth? In 2010 a group built such a circuit and compared it with a chip of four ordinary cores, for packing a film in H.264. The circuit needed about **500 times less energy**.

## Why a fixed circuit needs so little

A core doing one addition is like an office that writes an order, files a copy, calls for two folders and signs the result, for $2 + 3$.

- **No instructions:** The work is laid down in the wires. Nothing is fetched, nothing is decoded.
- **Only as wide as needed:** Pixels have 8 or 10 bits. A core moves 64 each time.
- **Its numbers lie beside it:** A small memory holds just the pieces of the picture it needs next.

**The price:** when a new way of packing films is invented, the circuit cannot learn it. Then the cores must help out, until you buy a new chip. So only work that is **common, heavy and unlikely to change** gets a block of its own.

::::example{#ex-energy level="medium" title="A film from one battery" depth="quick"}
The battery holds 60 Wh. Screen and everything else need 2.8 W. The video block adds 0.2 W. The cores would add 9.2 W for the same film. How long does the battery last each way?

:::step{why="With the block."}
$60 / (2.8 + 0.2) = 20$ hours.
:::

:::step{why="With the cores."}
$60 / (2.8 + 9.2) = 5$ hours.
:::

:::answer
**20 hours against 5.** The film is the same, picture by picture.
:::
::::

::::example{#ex-dark level="medium" title="One block for one job" depth="quick"}
A block takes 1% of the chip. It does a job that the cores would need 40 J for, with only 0.4 J. You do this job 100 times a day. How much energy does it save each day?

:::step{why="One job."}
$40 - 0.4 = 39.6$ J.
:::

:::step{why="All of them."}
$39.6 \times 100 = 3{,}960$ J.
:::

:::answer
**3,960 J, about 1.1 Wh.** That is a good part of a phone's battery of 14 Wh. If nobody did this job, the block would be a dark spot and nothing more.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A modern chip is not one strong worker. It is a house full of specialists, and nearly all of them are asleep.
:::

:::world{#world}
- **Phones:** They have been built like this for many years, because their battery is small and there is no fan.
- **"Works better on the new model":** Often there is a new block, for example for a new way of packing films.
- **Your browser:** When it cannot use the video block for a film, it falls back to the cores. You hear it.
- **Server chips:** They have blocks as well: for encryption, for compressing, for moving data.
:::

## The next wall

Everything on this chip can be woken. But by whom? You press the power button, and there is no program running that could wake anybody. Who is first?

:::practice{id="nx-coa-18-02-q01" view="row" title="Why a block of its own?" depth="quick"}
:::
:::practice{id="nx-coa-18-02-q02" view="row" title="Who takes over?" depth="quick"}
:::
:::practice{id="nx-coa-18-02-q03" view="row" title="Hours of film" depth="quick"}
:::
:::practice{id="nx-coa-18-02-q04" view="row" title="How often must it be used?" depth="quick"}
:::
:::practice{id="nx-coa-18-02-q05" view="row" title="What deserves a block?" depth="quick"}
:::

:::summary{title="On one screen"}
- A chip of today holds cores, a GPU and many circuits for one job each.
- A fixed circuit has no instructions to fetch, so it needs far less energy, in one study about 500 times.
- Its price: it cannot learn anything new.
- While you read or watch, almost the whole chip sleeps.
- If a block is missing, the cores do its work: the same result, with a warm laptop.
:::
