---
id: multiplexing
subject: cn
chapter: physical-layer
title: Many signals on one line
order: 4
prerequisites: [signals-and-bandwidth, modulation]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch15_lessons.py, ch15_tricks.py and ch15_practice.py, with the signals of _lib_signals.py."
  - "Facts checked against Forouzan, Data Communications and Networking, section 6.1, Tanenbaum and Wetherall, Computer Networks, section 2.5, and ITU-T Recommendation G.704."
updated: "2026-12-24"
---

A single fibre under the sea carries the calls, films and messages of millions of people at the same time. Why does nobody get the film of somebody else?

You can put [one signal on one wave](lesson:modulation). Now many signals want to use the same line.

Scope: **GATE support**. The syllabus names no signals, but the data link, delay and Ethernet questions stand on them.

:::why{#why}
- **The problem:** 1000 people in one city want to talk to 1000 people in another, 300 km away.
- **The obvious way:** 1000 pairs of wires, one for each talk.
- **Where it hurts:** The work of digging a trench of 300 km comes again for every bundle, and most wires are silent most of the day.
- **The idea:** One strong line for all. Give each signal its own frequencies, or its own moments.
:::

:::terms{#terms}
- **Multiplexer:** The box that puts many signals on one line. The **demultiplexer** takes them apart again.
- **FDM:** Division by frequency.
- **WDM:** The same with colours of light.
- **TDM:** Division by time.
- **Guard band:** An empty strip between two frequency ranges.
- **Slot:** The moment that belongs to one source.
- **Frame:** Here: one full round of slots. It is not the frame of the data link layer.
:::

## Three talks, one line

:::machine{#fig-three spec="cn-15-story-three" depth="quick"}
:::

- By **frequency**: all at the same time, each in its own range.
- By **time**: all on the same frequencies, one after another, very fast.
- The box on the other side must know the plan, or it cannot sort.

## Share the line yourself

1. **Everybody sends at once.** *Fails:* the signals add up to one mix.
2. **Each gets a range of frequencies.** *Fails:* no filter cuts exactly at its edge. Neighbours leak into each other.
3. **Leave a small gap between the ranges.** Now it works. These gaps are the guard bands of **FDM**.
4. **Or let them take turns.** *Fails:* a receiver that switches on late does not know whose turn it is.
5. **Mark the beginning of each round** with an extra bit. This is **TDM** with framing.

:::intuition{#picture title="Keep this picture" depth="quick"}
FDM is a motorway: many lanes side by side, with painted lines between them. TDM is a bridge with one lane, where cars from each road pass in turn.
:::

:::world{#world}
- **The knob of a radio:** It walks through the frequencies. Between two stations you hear noise: that is the unused gap.
- **Fibres between cities:** One fibre carries dozens of colours of light, each a line of its own. That is WDM.
- **Telephone lines between exchanges:** For decades 24 calls (T1, North America and Japan) or 30 calls (E1, India and Europe) took turns on one digital line.
:::

## By frequency and by colour: FDM and WDM

**Picture it:** a shelf is as wide as the line allows, and each signal is a box on it. The boxes must not touch, so you leave a finger’s breadth between them. How wide must the
shelf be?

- Each signal moves to its own band, and all travel at the same time.
- Between two neighbours stands a guard band. After the last one none is needed.
- With light the bands are colours, and it is called **WDM**:

:::machine{#fig-fdm spec="cn-15-fdm" depth="quick"}
:::

**Rule:** $W = nB + (n - 1)G$ for $n$ bands of width $B$ with guards $G$ between them.

Think of a fence: five boards have four gaps. That is where the $n - 1$ comes from, and it is the usual trap.

::::example{#ex-fdm level="easy" title="Five channels" depth="quick"}
Five channels of 100 kHz share a line, with guard bands of 10 kHz between them. Which bandwidth is needed at least?

:::step{why="Five bands."}
500 kHz.
:::

:::step{why="Five bands have four gaps."}
4 × 10 = 40 kHz.
:::

:::answer
**540 kHz.**
:::
::::

**Spot it:** “guard band”, “channels of … kHz”, several colours on one fibre.

:::trick{#trick-lend-guard title="Lend one guard, then divide" depth="quick"}
How many channels fit? Add one guard to the line. Now each channel has exactly one: $n = \lfloor (W + G) / (B + G) \rfloor$.

- **Works when:** guards stand only between channels.
- **Fails when:** guards stand at both ends too. Then take one guard away: $(W - G) / (B + G)$.
- **Example:** 1000 kHz, channels of 4, guards of 0.5: 1000.5 / 4.5, so 222.
:::

::::example{#ex-fdm-ten view="row" level="easy" title="Ten radio stations" adds="nine gaps for ten bands" depth="quick"}
Ten stations of 200 kHz with guards of 20 kHz. Which bandwidth?

:::step{why="Ten bands and nine gaps."}
2000 + 180.
:::

:::answer
**2180 kHz.**
:::

:::machine{#fig-ex-fdm-ten spec="cn-15-ex-fdm10" depth="quick"}
:::
::::

::::example{#ex-fdm-colours view="row" level="medium" title="Colours on one fibre" adds="each colour is a channel with its own rate" depth="quick"}
Four colours, each 50 GHz wide and side by side, carry 10 Gbps each. Give the width and the total rate.

:::step{why="No guards are asked for."}
4 × 50 = 200 GHz.
:::

:::step{why="The rates add up."}
4 × 10.
:::

:::answer
**200 GHz and 40 Gbps.**
:::

:::machine{#fig-ex-fdm-colours spec="cn-15-ex-fdmwdm" depth="quick"}
:::
::::

::::example{#ex-fdm-fit view="row" level="gate" title="How many fit?" adds="guards are fewer than channels" depth="quick"}
How many channels of 30 kHz with guards of 5 kHz between them fit into 1 MHz?

:::step{why="Lend one guard."}
1005 / 35 = 28.7.
:::

:::step{why="Check 28 channels."}
28 × 30 + 27 × 5 = 975 kHz.
:::

:::answer
**28.** A 29th would need 1010 kHz.
:::
::::

:::practice{id="nx-cn-15-04-q01" view="row" title="Twelve voices with guards" depth="quick"}
:::

:::practice{id="nx-cn-15-04-q05" view="row" title="As many channels as fit" depth="quick"}
:::

## By time: synchronous TDM

**Picture it:** a teacher goes from desk to desk in a class of ten and takes one page from each pupil. Each pupil writes a page in ten minutes. So the teacher must do ten desks in the same
ten minutes: one minute for each.

- Each signal gets the whole line, but only for a moment, again and again.
- One round is a **frame**, with one slot for each source.
- The line must be as fast as all sources together:

:::machine{#fig-tdm spec="cn-15-tdm" depth="quick"}
:::

**Rule:** the line needs $n \times r$ for $n$ sources of rate $r$.

While one source produces one slot of data, the line must carry a slot from **every** source. So bits on the line are $n$ times as short.

Slots are fixed. A silent source wastes its own, and **statistical** TDM gives it to others, at the price of an address in each slot.

::::example{#ex-tdm level="medium" title="Ten sources, one bit each" depth="quick"}
Ten sources send 100 kbps each, and a slot holds one bit. Give the line rate, the frame and the length of a bit on the line.

:::step{why="Ten sources share the line."}
10 × 100 kbps = 1 Mbps.
:::

:::step{why="One slot for each source."}
A frame has 10 bits.
:::

:::answer
**1 Mbps, 10 bits, 1 µs.** A frame lasts 10 µs, as long as one bit at a source.
:::
::::

**Spot it:** “time slots”, “each source sends … kbps”, “output frame”.

:::trick{#trick-unit-is-frame title="One unit in, one frame out" depth="quick"}
A frame lasts exactly as long as a source needs for one slot of data. So the frames in a second are the source rate over the bits of a slot.

- **Works when:** each source has one slot in each frame.
- **Fails when:** a fast source has several slots. Then use the rate of one slot.
- **Example:** 64 kbps and slots of 8 bits: 8000 frames a second.
:::

::::example{#ex-tdm-silent view="row" level="easy" title="One line is silent" adds="empty slots travel too" depth="quick"}
Four lines of 100 kbps share one, and one of them is silent. Give the line rate and the used share.

:::step{why="The silent line keeps its slot."}
4 × 100 kbps.
:::

:::step{why="Three of four slots are full."}
3 / 4.
:::

:::answer
**400 kbps, 75%.**
:::

:::machine{#fig-ex-tdm-silent spec="cn-15-ex-tdm4" depth="quick"}
:::
::::

::::example{#ex-tdm-demand view="row" level="medium" title="Mostly silent sources" adds="addresses pay off when few sources talk" depth="quick"}
Three sources fill 3 of 6 slots. How many slots does statistical TDM send?

:::step{why="Only full slots leave."}
3 instead of 6.
:::

:::answer
**3**, but each carries an address as well.
:::

:::machine{#fig-ex-tdm-demand spec="cn-15-ex-tdmstat" depth="quick"}
:::
::::

::::example{#ex-tdm-mixed view="row" level="gate" title="Unequal sources" adds="slots in proportion to the rates" depth="quick"}
Sources of 100, 200 and 300 kbps share a line. Slots have 8 bits. How are the slots given, and how many frames leave in a second?

:::step{why="The rates are as 1 to 2 to 3."}
1, 2 and 3 slots: 48 bits in a frame.
:::

:::step{why="One slot in a frame must carry 100 kbps."}
100,000 / 8.
:::

:::answer
**6 slots, 12,500 frames a second**, 600 kbps in all.
:::
::::

:::practice{id="nx-cn-15-04-q02" view="row" title="True of synchronous TDM" depth="quick"}
:::

## A frame with its framing bits: T1

**Picture it:** you come late to a round of people who speak one after another, without names. Whose turn is it? You cannot say, until somebody claps at the start of each round.

- The receiver of a TDM line has the same trouble. It sees one endless row of bits.
- So each frame carries extra bits, a pattern that marks its beginning.
- They say nothing for the user, but they need time on the line:

:::machine{#fig-t1 spec="cn-15-t1" depth="quick"}
:::

**Rule:** $R = (n b + f) \times F$ for $n$ slots of $b$ bits, $f$ framing bits and $F$ frames in a second.

First count all bits of one frame, then multiply by the frames in a second. The framing bits are inside the bracket, because they come in **every** frame.

::::example{#ex-t1 level="medium" title="The rate of T1" depth="quick"}
24 voices, 8 bits in a slot, one framing bit, 8000 frames a second. Which rate?

:::step{why="All slots and the framing bit."}
24 × 8 + 1 = 193 bits.
:::

:::step{why="Every frame is sent 8000 times a second."}
193 × 8000.
:::

:::answer
**1.544 Mbps.** The voices alone are 1.536 Mbps.
:::
::::

**Spot it:** “framing bit”, “synchronisation bit”, “T1”, “E1”.

:::trick{#trick-eight-kbps title="Every bit of a voice frame is 8 kbps" depth="quick"}
Telephone frames leave 8000 times a second, one in 125 µs. So count the bits of a frame and multiply by 8 kbps.

- **Works when:** a slot holds one sample of a voice.
- **Fails when:** a slot holds more samples. With two there are only 4000 frames.
- **Example:** T1: 193 × 8 kbps = 1544 kbps.
:::

::::example{#ex-t1-europe view="row" level="easy" title="E1" adds="whole slots can do the framing" depth="quick"}
E1 has 32 slots of 8 bits, 8000 frames a second, and keeps 2 slots for itself. Give the rate and the number of voices.

:::step{why="No extra bits outside the slots."}
256 × 8 kbps.
:::

:::step{why="Two slots carry no voice."}
32 − 2.
:::

:::answer
**2.048 Mbps, 30 voices.**
:::

:::machine{#fig-ex-t1-europe spec="cn-15-ex-e1" depth="quick"}
:::
::::

::::example{#ex-t1-small view="row" level="medium" title="A small frame" adds="framing bits count in every frame" depth="quick"}
Four slots of 8 bits and 2 framing bits, 1000 frames a second. Which rate?

:::step{why="32 bits of data and 2 more."}
34 × 1000.
:::

:::answer
**34 kbps**, of which 32 are data.
:::

:::machine{#fig-ex-t1-small spec="cn-15-ex-frame" depth="quick"}
:::
::::

::::example{#ex-t1-sync view="row" level="gate" title="From the sources to the line" adds="find the frames first, then add the framing" depth="quick"}
Ten sources of 2000 bps share a line. A slot has 4 bits, and each frame has one framing bit. Which line rate?

:::step{why="One slot of a source in each frame."}
2000 / 4 = 500 frames a second.
:::

:::step{why="Ten slots and one bit."}
41 bits.
:::

:::answer
41 × 500 = **20.5 kbps.**
:::
::::

:::practice{id="nx-cn-15-04-q03" view="row" title="Two framing bits" depth="quick"}
:::

:::practice{id="nx-cn-15-04-q04" view="row" title="Slots in an E1 frame" depth="quick"}
:::

:::summary{title="On one screen"}
- FDM: different frequencies at the same time. TDM: the same frequencies, one after another.
- FDM needs $nB + (n-1)G$: one guard less than bands.
- WDM is FDM with colours of light.
- Synchronous TDM needs the sum of all rates, and empty slots travel too.
- Statistical TDM saves slots and pays with addresses.
- With framing: $(nb + f) \times F$. T1 is 193 × 8000 = 1.544 Mbps.
:::

Next: [Wires, light and radio](lesson:transmission-media).
