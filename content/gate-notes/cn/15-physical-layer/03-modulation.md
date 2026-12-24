---
id: modulation
subject: cn
chapter: physical-layer
title: Bits on a carrier wave
order: 3
prerequisites: [signals-and-bandwidth]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch15_lessons.py, ch15_tricks.py and ch15_practice.py, with the signals of _lib_signals.py."
  - "Facts checked against Tanenbaum and Wetherall, Computer Networks, section 2.5, and Forouzan, Data Communications and Networking, sections 4.2 and 5.1."
updated: "2026-12-24"
---

Radio, telephone lines and cable television carry only a band of high frequencies. Plain high and low voltages do not
fit. So the sender takes a wave that fits, and changes it with every bit.

Scope: **GATE support**. The syllabus names no signals, but the data link, delay and Ethernet questions stand on them.

## Amplitude, frequency or phase?

**Spot it:** “ASK”, “FSK”, “PSK”, or a picture of a wave with bits over it.

A wave has three things you can change: its height, its speed and its starting point.

:::machine{#fig-keys spec="cn-15-keys" depth="quick"}
:::

**Rule:** ASK changes the amplitude, FSK the frequency, PSK the phase. QPSK has four phases and carries two bits in each symbol.

A **modem** does this at the sender, and undoes it at the receiver.

::::example{#ex-keys level="easy" title="Four phases" depth="quick"}
A modem changes only the phase, to one of 0°, 90°, 180° and 270°, and does so 1200 times a second. Name it and give the bit rate.

:::step{why="Only the phase changes, and it has four values."}
QPSK.
:::

:::step{why="Four values hold 2 bits."}
1200 × 2.
:::

:::answer
**QPSK, 2400 bps.**
:::
::::

:::trick{#trick-at-the-join title="Look at the join" depth="quick"}
Look where two bits meet. A new height is ASK, a new crowding of the turns is FSK, a break in the curve at equal height and speed is PSK.

- **Works when:** one property changes at a time.
- **Fails when:** height and phase both change. That is QAM.
- **Example:** equal heights, some turns twice as crowded: FSK.
:::

::::example{#ex-keys-which view="row" level="easy" title="Which keying is it?" adds="equal height and two speeds" depth="quick"}
1011 arrives as strong turns only. In the second bit there are half as many. Which keying?

:::step{why="The height never changes, the number of turns does."}
Two frequencies.
:::

:::answer
**FSK.**
:::

:::machine{#fig-ex-keys-which spec="cn-15-ex-keysfsk" depth="quick"}
:::
::::

::::example{#ex-keys-two view="row" level="medium" title="Four bits, two symbols" adds="four phases halve the symbols" depth="quick"}
How many symbols carry 1100 with PSK of two phases, and with QPSK?

:::step{why="Two phases hold one bit."}
4 symbols.
:::

:::step{why="Four phases hold two."}
2 symbols.
:::

:::answer
**4 and 2.** At the same bit rate QPSK needs half the baud.
:::

:::machine{#fig-ex-keys-two spec="cn-15-ex-keysq" depth="quick"}
:::
::::

::::example{#ex-keys-fade view="row" level="gate" title="The signal fades" adds="noise and loss change heights first" depth="quick"}
A phone walks behind a wall and its signal falls to half the height. Which of ASK, FSK and PSK still reads its bits without a new setting?

:::step{why="ASK reads the height itself."}
A weak 1 looks like a 0.
:::

:::step{why="Speed and start do not depend on the height."}
FSK and PSK are not touched.
:::

:::answer
**FSK and PSK.**
:::
::::

:::practice{id="nx-cn-15-03-q01" view="row" title="What stays the same in QPSK?" depth="quick"}
:::

## QAM and the constellation

**Spot it:** “constellation”, “16-QAM”, a picture of points around a cross.

Change height **and** phase together, and each wave becomes a point: its distance from the middle is the height, its angle is the phase.

:::machine{#fig-points spec="cn-15-points" depth="quick"}
:::

**Rule:** $R = S \log_2 M$, where $M$ is the number of points.

More points stand closer together. The noise that 16 points survive throws a symbol of 64 points over.

::::example{#ex-points level="easy" title="Sixteen points" depth="quick"}
16-QAM at 2400 baud. What is the bit rate?

:::step{why="16 points hold 4 bits."}
2400 × 4.
:::

:::answer
**9600 bps.**
:::
::::

:::trick{#trick-shape-name title="Read the shape" depth="quick"}
All points on one circle: PSK, only the phase differs. All on one line from the middle: ASK. A grid: QAM. Then count the points and take the logarithm.

- **Works when:** the picture shows all points.
- **Fails when:** points of two circles are drawn. Height and phase both differ, so that is QAM too.
- **Example:** 8 points on a circle: 8-PSK, 3 bits.
:::

:::trick{#trick-square-points title="Double the bits, square the points" depth="quick"}
For twice the rate at the same baud you need $M^2$ points, not $2M$.

- **Works when:** the symbol rate stays.
- **Fails when:** more bandwidth is offered instead. Then twice the baud does it with the same points.
- **Example:** from 16-QAM to twice the rate: 256-QAM.
:::

::::example{#ex-points-eight view="row" level="easy" title="Eight phases" adds="points on a circle count like any others" depth="quick"}
8-PSK at 3000 baud. Which rate?

:::step{why="8 is 2 to the power 3."}
3000 × 3.
:::

:::answer
**9 kbps.**
:::

:::machine{#fig-ex-points-eight spec="cn-15-ex-pts8" depth="quick"}
:::
::::

::::example{#ex-points-sixtyfour view="row" level="medium" title="64 points in noise" adds="a point falls when noise passes half the distance" depth="quick"}
5 million symbols a second with 64-QAM. Which rate, and what happens with noise of 0.2 when neighbours are 0.29 apart?

:::step{why="64 points hold 6 bits."}
30 Mbps.
:::

:::step{why="Half the distance is 0.14."}
0.2 is more.
:::

:::answer
**30 Mbps**, but such noise makes the receiver take the neighbour.
:::

:::machine{#fig-ex-points-sixtyfour spec="cn-15-ex-pts64" depth="quick"}
:::
::::

::::example{#ex-points-table view="row" level="gate" title="Four heights, eight phases" adds="heights and phases multiply before the logarithm" depth="quick"}
A modem uses 4 amplitudes and 8 phases in all combinations, at 4000 baud. Which bit rate?

:::step{why="Every height with every phase."}
4 × 8 = 32 points.
:::

:::step{why="32 is 2 to the power 5."}
4000 × 5.
:::

:::answer
**20 kbps.**
:::
::::

:::practice{id="nx-cn-15-03-q02" view="row" title="The baud of a fast link" depth="quick"}
:::

:::practice{id="nx-cn-15-03-q03" view="row" title="Name the constellation" depth="quick"}
:::

:::practice{id="nx-cn-15-03-q05" view="row" title="From 16 to 64 points" depth="quick"}
:::

## From sound to bits: PCM

**Spot it:** “samples per second”, “quantisation levels”, “digitise a voice”.

Here the source is a smooth curve and the line carries bits. **Pulse code modulation** looks, rounds and writes.

:::machine{#fig-pcm spec="cn-15-pcm" depth="quick"}
:::

**Rule:** $R = 2 f_{\max} \times n$ for samples of $n$ bits.

::::example{#ex-pcm level="easy" title="One telephone call" depth="quick"}
A voice reaches up to 4000 Hz, and a sample has 8 bits. Which bit rate?

:::step{why="Two samples for each turn of the fastest part."}
8000 a second.
:::

:::step{why="Bits in each."}
8000 × 8.
:::

:::answer
**64 kbps.** This number returns in every telephone line.
:::
::::

:::trick{#trick-levels-up title="Levels round up to bits" depth="quick"}
Given the number of levels, take the next power of two. Its exponent is $n$.

- **Works when:** every level needs its own code of equal length.
- **Fails when:** bits are given. Then the levels are exactly $2^n$.
- **Example:** 100 levels: 128 is next, so 7 bits.
:::

::::example{#ex-pcm-few view="row" level="easy" title="Fewer levels" adds="both factors shrink the rate" depth="quick"}
A voice up to 3 kHz is sampled at the lowest rate with 6 bits. Which rate?

:::step{why="6000 samples a second."}
6000 × 6.
:::

:::answer
**36 kbps**, with more rounding noise.
:::

:::machine{#fig-ex-pcm-few spec="cn-15-ex-pcm6" depth="quick"}
:::
::::

::::example{#ex-pcm-disc view="row" level="medium" title="Music on a CD" adds="a real sampling rate lies a little above twice the highest frequency" depth="quick"}
44,100 samples a second, 16 bits, two channels. Which rate?

:::step{why="Left and right are sampled separately."}
44,100 × 16 × 2.
:::

:::answer
**1.4112 Mbps.**
:::

:::machine{#fig-ex-pcm-disc spec="cn-15-ex-pcmcd" depth="quick"}
:::
::::

::::example{#ex-pcm-levels view="row" level="gate" title="A thousand levels" adds="levels first become whole bits" depth="quick"}
A signal up to 5 kHz is sampled at the lowest rate and rounded to 1000 levels. Which bit rate?

:::step{why="1000 lies between 512 and 1024."}
10 bits.
:::

:::step{why="10,000 samples a second."}
10,000 × 10.
:::

:::answer
**100 kbps.**
:::
::::

:::practice{id="nx-cn-15-03-q04" view="row" title="Five hundred levels" depth="quick"}
:::

:::summary{title="On one screen"}
- ASK changes the height, FSK the speed, PSK the start, QAM height and start.
- A point of a constellation is one wave: distance is height, angle is phase.
- $M$ points hold $\log_2 M$ bits, and $R = S \log_2 M$.
- Noise wins when it passes half the distance between two points.
- PCM: $2 f_{\max}$ samples a second, $n$ bits in each. A voice is 64 kbps.
- Levels round up to a power of two.
:::

Next: [Many signals on one line](lesson:multiplexing).
