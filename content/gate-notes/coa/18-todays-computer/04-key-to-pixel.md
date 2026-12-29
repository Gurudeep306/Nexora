---
id: key-to-pixel
subject: coa
chapter: todays-computer
title: From a key to a letter on the screen
order: 4
prerequisites: [power-button]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch18_in_use.py."
  - "Measured times from key to screen, and with screens of 60, 120 and 165 Hz: Dan Luu, Computer latency 1977 to 2017."
updated: "2026-12-28"
---

Press a key. The letter is there "at once".

In 1983 the letter on an Apple IIe took about 30 thousandths of a second. On many computers of today, thousands of times faster, it takes **more than 60**. How can that be?

Scope: **extra, not asked in GATE**. It puts interrupts, memory and the display of the last lessons into one line.

:::why{#why}
- **The problem:** Your finger and your eye are joined by a whole computer. Any delay in it feels like writing with gloves on.
- **The obvious way:** Buy a faster processor.
- **Where it hurts:** The processor needs a few milliseconds of the whole way. Most of it is **waiting**: for the keyboard to look, and for the screen's next picture.
- **The idea:** Follow one letter, write down each part of its way, and only then decide what is worth changing.
:::

:::terms{#terms}
- **Millisecond (ms):** A thousandth of a second. A core does millions of instructions in it.
- **Hertz (Hz):** Times a second. A screen of 60 Hz shows 60 pictures a second.
- **Frame:** One picture, and also the time it stays: 16.7 ms at 60 Hz.
- **Interrupt:** A device asks for attention, and the core leaves its program for a moment.
- **Latency:** The time from the cause to its effect.
:::

## Follow one letter

**Picture it:** a letter in the post. The postman drives fast, and the aeroplane is faster still. But the letter lies in boxes and waits for the next collection.

Tap a key on the laptop, or type one. Then change the keyboard, the screen and the program:

:::lab{lab="key-way"}
:::

The long strip shows all parts in proportion. Try to get below **40 ms**, and note which choice helped most.

## What the six parts do

| Part | What happens | At 60 Hz |
|---|---|---|
| Keyboard | The contact bounces, and a small controller asks all keys in turn | 15 to 60 ms |
| Interrupt | The number of the key reaches the kernel, which finds the right window | about 1 ms |
| Program | The editor puts the letter into its text | a few ms |
| Waiting | For the next beat of the screen | 0 to 16.7 ms |
| Drawing | The GPU joins all windows to one picture | 16.7 ms |
| Screen | The picture goes out line by line | 16.7 ms |

The parts from the drawing on are **tied to the beat of the screen**. A GPU that is finished early does not help: its picture may only leave at the next beat.

## Waiting for the beat

A letter that is ready just after a beat has to wait nearly a whole one. Change when it is ready, and how fast the screen beats:

:::machine{#fig-tick spec="coa-18-tick" depth="quick"}
:::

**Rule:** one frame lasts $1000 / f$ ms at $f$ Hz. On average a letter waits for half a frame, and then needs two more: one to draw it, one to show it.

::::example{#ex-way level="medium" title="A faster screen" depth="quick"}
Keyboard 30 ms, interrupt 1 ms, program 7 ms. On average, how long does a letter take at 60 Hz and at 120 Hz?

:::step{why="The parts that do not depend on the screen."}
$30 + 1 + 7 = 38$ ms.
:::

:::step{why="Two and a half frames."}
60 Hz: $2.5 \times 16.7 = 41.7$ ms. 120 Hz: $2.5 \times 8.3 = 20.8$ ms.
:::

:::answer
**About 80 ms and 59 ms.** Somebody measured one computer with both screens and found about 80 and 60.
:::
::::

::::example{#ex-cpu level="medium" title="A faster processor" depth="quick"}
In the example at 60 Hz, a new processor makes the interrupt and the program twice as fast. How much does it gain?

:::step{why="Only two parts change."}
$1 + 7 = 8$ ms become $4$ ms.
:::

:::step{why="Compare with the whole."}
$80 - 4 = 76$ ms.
:::

:::answer
**4 ms of 80, or 5%.** This is Amdahl's law again: a small part made faster stays a small gain.
:::
::::

## Why was 1983 faster?

- The Apple IIe looked at its keys more than 500 times a second.
- Its one program wrote the letter straight into the memory of the screen. The next picture showed it.
- There were no windows, no other programs and no GPU. So there was nothing to wait for.

We have won a great deal for those 40 ms: many programs at once, windows, and pictures without tearing. But it is good to know what it costs.

:::intuition{#picture title="Keep this picture" depth="quick"}
The letter does not travel for 80 ms. It travels for a few, and stands at bus stops for the rest.
:::

:::world{#world}
- **Games:** Players buy screens of 240 Hz for the smoother picture, and also for the shorter wait.
- **Pens on tablets:** The ink must stay under the tip. The system even guesses where the tip will be next.
- **Video calls:** The same list, with a network in the middle. When it grows to some tenths of a second, people begin to talk at the same time.
- **Finding slow parts:** Measure all parts first. The part that everybody talks about is seldom the long one.
:::

## The next wall

You now know what goes on in one laptop. But most of what you ask for each day is not answered by it: a search, a film, an answer from an AI. How do the other computers look, the one on your wrist and the one that fills a hall?

:::practice{id="nx-coa-18-04-q01" view="row" title="Where does the time go?" depth="quick"}
:::
:::practice{id="nx-coa-18-04-q02" view="row" title="One frame" depth="quick"}
:::
:::practice{id="nx-coa-18-04-q03" view="row" title="All parts together" depth="quick"}
:::
:::practice{id="nx-coa-18-04-q04" view="row" title="Just missed" depth="quick"}
:::
:::practice{id="nx-coa-18-04-q05" view="row" title="What helps most?" depth="quick"}
:::

:::summary{title="On one screen"}
- Key to screen: keyboard, interrupt, program, wait, draw, show.
- One frame lasts $1000/f$ ms: 16.7 at 60 Hz, 8.3 at 120 Hz.
- On average the screen's beat costs two and a half frames.
- The processor has only a few milliseconds of the whole 80.
- First measure every part. Then change the longest.
:::
