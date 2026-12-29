---
id: many-cores
subject: coa
chapter: inside-todays-cpu
title: Many cores, one memory
order: 5
prerequisites: [vectors]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch14_todays_cpu.py."
  - "POWER4 of 2001 and the dual cores of 2005: IEEE Spectrum, Multicore CPU: Processor Proliferation."
  - "The rules of the figures are in client/src/motion/computer/beyond/rules/memory.ts."
updated: "2026-12-28"
---

You and a friend share a shopping list, and each of you has a copy. You cross out “milk”. Your friend's copy still says milk. Now there are two bottles.

Eight cores with eight caches have this trouble billions of times a second.

Scope: **extra, not asked in GATE**. It uses what you know about caches.

:::why{#why}
- **The problem:** Several cores work on one memory. Each keeps copies of what it uses in its own cache.
- **The obvious way:** Let every core write into its copy, and tidy up later.
- **Where it hurts:** Then one core sees 5 and another one 6, for the same number at the same time.
- **The idea:** Many may **read**, but only one may **write**. Before a write, all other copies are thrown away.
:::

:::terms{#terms}
- **Cache line:** The piece that is copied: often 64 bytes. Never a single number.
- **Coherence:** All cores see one value for each place in memory.
- **M, E, S, I:** The four states of a copy: changed, only one, shared, not valid.
- **Invalidate:** “Throw your copy away.”
- **Atomic:** Done in one go. Nobody can come in between.
- **False sharing:** Two numbers that nobody shares, in a line that everybody shares.
:::

## Three cores, one number

**Picture it:** a book in a library. Ten people may read copies at once. But whoever wants to **change** the text must first collect all copies.

Send reads and writes to the cores and watch the copies:

:::lab{lab="shared-line"}
:::

Try this:

1. Let core 1 read, then write. It writes **without a word**: it knew that it was alone.
2. Let core 1 and core 2 read, then core 1 write. Now it has to speak first.
3. Let the cores write in turns. Every write is a message, and the number travels round and round.

**Rule (MESI):** a line may be **changed** in one cache and in no other, or be the same in many. It is never both.

::::example{#ex-mesi level="medium" title="Four steps" depth="quick"}
No core has the line. Core 1 reads, core 2 reads, core 2 writes, core 1 reads. Which states have the two copies after each step?

:::step{why="Nobody else has it."}
Core 1: E. Core 2: I.
:::

:::step{why="Now two have it."}
Core 1: S. Core 2: S.
:::

:::step{why="A write throws the other copy away."}
Core 1: I. Core 2: M.
:::

:::step{why="The changed value is written back and shared."}
Core 1: S. Core 2: S.
:::

:::answer
**E I, S S, I M, S S.**
:::
::::

## Agreeing is not enough

Now all cores see the same value at any moment. Can two of them count together?

:::machine{#fig-lost spec="coa-14-lost" depth="quick"}
:::

Each read was right. But between reading and writing, the other one came in. So there are **atomic** instructions: the core keeps the line until all three steps are done.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two people write in one notebook. It is not enough that the page is always the newest one. Whoever wants to change a number must hold the notebook while reading **and** writing.
:::

## Sharing without knowing it

:::machine{#fig-neighbours spec="coa-14-neighbours" depth="quick"}
:::

Each core counts for itself. There is no mistake in the program, and still it crawls. The two counters lie in **one line**, and the line can be changed in one place only.

**Rule:** numbers that different cores write often belong in different lines.

::::example{#ex-false level="medium" title="How far apart?" depth="quick"}
A line has 64 bytes, a counter 8. Eight cores use `count[0]` to `count[7]`. How many lines is that, and what changes if each counter gets 64 bytes of room?

:::step{why="Eight counters of 8 bytes, starting at the beginning of a line."}
$8 \times 8 = 64$ bytes: all in **one** line.
:::

:::step{why="Now each begins a new line."}
8 lines, one for each core.
:::

:::answer
From **1 shared line to 8 private ones**. The program uses 512 bytes instead of 64, and may run many times faster.
:::
::::

:::world{#world}
- **2001:** IBM's POWER4 was the first widely used processor with two cores on one chip. In 2005 Intel and AMD brought two cores to ordinary computers and servers.
- **Wrong tickets sold twice:** The same lost update happens in databases. There it is called a race, and a lock helps.
- **Fast programs:** They give each core its own part of the data and add up at the end, once.
- **Large servers:** With a hundred cores, a table says who has which line, so that not everybody is asked each time.
:::

## The next wall

Now we can put many cores on a chip. But a phone lies in a pocket most of the day and only waits for a message. Should a core that can do eight instructions a cycle wait for a message?

:::practice{id="nx-coa-14-05-q01" view="row" title="Who may write?" depth="quick"}
:::
:::practice{id="nx-coa-14-05-q02" view="row" title="States after three steps" depth="quick"}
:::
:::practice{id="nx-coa-14-05-q03" view="row" title="Two cores count" depth="quick"}
:::
:::practice{id="nx-coa-14-05-q04" view="row" title="Counters in lines" depth="quick"}
:::
:::practice{id="nx-coa-14-05-q05" view="row" title="Which are true?" depth="quick"}
:::

:::summary{title="On one screen"}
- Each core has copies in its own cache. MESI keeps them from disagreeing.
- Many readers or one writer. A write throws all other copies away.
- The same value everywhere is not enough to count together: read, add and write must be one atomic step.
- The unit is a line of 64 bytes. Two counters in one line slow each other down although nobody shares them.
:::
