---
id: memory-evolves
subject: coa
chapter: how-computers-evolved
title: How memory learned to keep up
order: 4
prerequisites: [valve-to-chip]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch13_steps.py."
  - "Magnetic cores on Whirlwind: Wikipedia, Magnetic-core memory. Intel 1103: Computer History Museum, The Storage Engine."
  - "Refresh every 64 ms: Wikipedia, Memory refresh. Manchester's tube store: University of Manchester, Computer 50."
updated: "2026-12-28"
---

Look away from this page and say the last sentence again. You can, because something in your head **held** it. How does a machine hold a 1 when nobody is writing it?

It turned out to be harder than calculating. For years, memory was the part that failed, and the part that decided how large a program could be.

Scope: **extra, not asked in GATE**. What today’s memory chips do in detail comes later in this part.

:::why{#why}
- **The problem:** A stored program needs a place for thousands of bits, each of them ready at once.
- **The obvious way:** Use the switches of the processor. Two valves can hold one bit.
- **Where it hurts:** A thousand bits would need two thousand valves: hot, expensive and always broken somewhere.
- **The idea:** Do not build a switch for each bit. Find a cheap **thing in nature** that stays the way you left it: a spot of charge, a magnet, a tiny bucket of electrons.
:::

:::terms{#terms}
- **Bit:** One 0 or 1.
- **Random access:** Every place can be reached equally fast, in any order.
- **Magnetic core:** A small ring that is magnetised one way round or the other.
- **Capacitor:** Two plates that hold a little electric charge, like a bucket.
- **Refresh:** Reading a value and writing it again before it fades.
- **DRAM:** Dynamic random access memory. “Dynamic” means that it must be refreshed.
:::

## Three things that remember

1. **A spot on a screen (1948).** The Baby kept its bits as charge on the glass of a tube. *Weak point:* the charge fades in a moment, so it is written again all the time.
2. **A magnetic ring (1953).** It is magnetised left or right, and it stays so for years, even without power. *Weak point:* people threaded the wires through the rings by hand.
3. **A bucket of electrons (1970).** One transistor and one tiny capacitor for a bit, printed by the thousand. *Weak point:* it leaks.

The second one ran almost every computer for about twenty years, and the third one is in your laptop now. Look at both closely.

## Rings on wires

**Picture it:** a field of sixteen rings. You want just one of them, and you do not want sixteen wires. So stretch four wires across and four wires down. Each ring sits where two of them cross.

- A ring turns over only when it feels a **full** current.
- Send **half** along one row and half down one column. Only the ring at the crossing feels both.

:::lab{lab="core-plane"}
:::

Try this:

1. Read a ring that holds 1. Watch the arrow on it turn over, a pulse leave along the thin sense wire, and the arrow turn back.
2. Take away the tick at **Write back**, and read the same ring twice. The second answer is 0.

**Rule:** reading a ring means pushing it to 0 and watching whether it moved. So a read **destroys** what it reads, and the machine has to write it back.

This looks like a silly weakness. But the memory in your laptop does exactly the same: reading empties the bucket, and it must be filled again.

::::example{#ex-wires level="easy" title="How many wires?" depth="quick"}
A plane has 32 rows and 32 columns. How many rings does it hold, and how many wires choose one of them?

:::step{why="One ring at each crossing."}
$32 \times 32 = 1{,}024$ rings.
:::

:::step{why="One wire for each row and each column."}
$32 + 32 = 64$ wires.
:::

:::answer
**1,024 bits with 64 wires** instead of 1,024. Rows and columns are used in every memory chip to this day.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A ring is a coin that lies heads or tails. It stays as it is without any help. But the only way to find out is to turn it to tails and feel whether it moved.

A capacitor is a cup with a tiny hole. It is quick to fill and very small, but somebody must go round and top it up.
:::

:::world{#world}
- **“Core dump”:** When a program crashes on Linux, the copy of its memory is still called a core dump. The word comes from these rings.
- **Your laptop's memory:** All of it is DRAM. Pull the plug, and in a short time every bit is gone. That is why you press Save.
- **Space:** Core memory was liked in spacecraft, because rings keep their bits without power.
- **Not everything forgets:** The storage in your phone holds charge behind a thick wall and keeps it for years. It is slower to write.
:::

## One transistor, one bucket

**Picture it:** the ring needs a hand to thread it. The chip of the last lesson is printed. So print the memory too: one transistor as a tap, one capacitor as a cup.

:::machine{#fig-cell spec="coa-13-cell" depth="quick"}
:::

- The **row wire** opens the taps of a whole row at once.
- The **bit wire** carries the charge in, or lets it out.
- Then the tap closes, and the charge is alone. It leaks away slowly.

**Rule:** each row must be read and written again in time. In many DRAM chips the limit is **64 ms**, so everything is refreshed about 16 times a second.

It sounds like a bad bargain, but it won. A cell of one transistor and one cup is the smallest that anyone has found, so it holds the most bits for the money. The first great success was the Intel 1103 of 1970, with 1,024 bits for about a cent each.

::::example{#ex-refresh level="medium" title="How much time goes into refresh?" depth="quick"}
A chip has 8,192 rows. Each must be refreshed once in 64 ms. How often is a row due?

:::step{why="Spread the rows evenly over the time."}
$64 \text{ ms} / 8{,}192 = 0.0078$ ms.
:::

:::answer
**One row every 7.8 µs**, for as long as the computer is on. If one refresh takes 0.35 µs, that is $0.35 / 7.8 \approx 4.5\%$ of the time.
:::
::::

## The next wall

Now both halves can be printed: switches and memory. But a computer is still a cabinet full of separate parts, and each maker's machine speaks its own language. The next lesson brings one language for many machines, and then a whole processor on one chip.

:::practice{id="nx-coa-13-04-q01" view="row" title="Why must a core be written back?" depth="quick"}
:::
:::practice{id="nx-coa-13-04-q02" view="row" title="Choosing one ring" depth="quick"}
:::
:::practice{id="nx-coa-13-04-q03" view="row" title="How many wires?" depth="quick"}
:::
:::practice{id="nx-coa-13-04-q04" view="row" title="What does “dynamic” mean?" depth="quick"}
:::
:::practice{id="nx-coa-13-04-q05" view="row" title="Refresh of a small chip" depth="quick"}
:::

:::summary{title="On one screen"}
- Memory uses something that stays as you left it: charge on glass, a magnetic ring, a charged capacitor.
- Half a current on a row and half on a column choose one bit out of many with few wires.
- Reading a ring destroys its value, so it is written back. Reading DRAM does the same.
- A DRAM cell is one transistor and one capacitor. It leaks, so it is refreshed, often within 64 ms.
- It won because it is the smallest cell, so it is the cheapest for a bit.
:::
