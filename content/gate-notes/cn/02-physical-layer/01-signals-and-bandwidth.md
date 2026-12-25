---
id: signals-and-bandwidth
subject: cn
chapter: physical-layer
title: Signals, bandwidth and what a wire does to them
order: 1
prerequisites: [layer-jobs]
pyq_topics: [cn/datalink]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch02_lessons.py, ch02_tricks.py and ch02_practice.py, with the signals of _lib_signals.py."
  - "Facts checked against Forouzan, Data Communications and Networking, chapter 3, and Tanenbaum and Wetherall, Computer Networks, section 2.1."
updated: "2026-12-24"
---

Music plays in the flat next door. Through the wall you hear only the bass, never the voice. The wall lets slow waves pass and stops the fast ones. A cable does the same to your bits.

Up to here a bit was simply “sent”. But a cable knows no bits. It carries a voltage, a fibre carries light, the air carries radio waves. This chapter shows how a bit
becomes such a **signal**, and what happens to it on the way.

Scope: **GATE support**. The syllabus names no signals, but the data link, delay and Ethernet questions stand on them.

:::why{#why}
- **The problem:** The layers above hand over 10110010. A copper wire cannot hold a digit. It can only have a voltage.
- **The obvious way:** A high voltage for 1, a low one for 0, and change it as fast as you like.
- **Where it hurts:** On a short, slow wire this works. Go faster or farther, and the sharp steps become round, the voltage gets small, and noise joins in. Then a 1 is read as a 0.
- **The idea:** Find out what a wire lets through. From that you can count how fast it can be used.
:::

:::terms{#terms}
- **Signal:** Something that changes in time and can be measured at the other end: a voltage, light, a radio wave.
- **Frequency:** How many times in a second a wave repeats. The unit is hertz (Hz).
- **Bandwidth $B$:** The range of frequencies that a medium lets through, in hertz.
- **Symbol:** One state of the line, held for a moment. It can stand for one bit or for several.
- **Attenuation:** The signal gets weaker on the way.
- **Noise:** A signal that nobody sent and everybody receives.
:::

## A torch on a roof

You need no cable to meet all the troubles of this chapter. A torch at night is enough.

:::machine{#fig-torch spec="cn-02-story-torch" depth="quick"}
:::

- **Too fast**, and the receiver sees one grey glow.
- **Too far**, and hardly anything of the light arrives.
- **Too much other light**, and a 0 looks like a 1.

## What this chapter builds

Each lesson takes one of these troubles and finds out how much is still possible.

1. **Signals and bandwidth** (this lesson). What does a wire do to a bit?
2. **[The limit](lesson:channel-capacity).** How many bits can pass in a second, at the very best?
3. **[A carrier wave](lesson:modulation).** Air does not carry plain voltages. How do bits get onto a radio wave?
4. **[Many on one line](lesson:multiplexing).** A strong line is expensive. How do many signals share it?
5. **[Wires, light and radio](lesson:transmission-media).** Which medium for which place, and what helps when it ends?

:::intuition{#picture title="Keep this picture" depth="quick"}
A wire is a wall between two flats. Slow changes come through, fast ones stay behind. So the sharp corners of a bit disappear first, and its rough shape last.
:::

:::world{#world}
- **Wi-Fi bars:** They show how strong the signal still is after the walls. Fewer bars mean slower Wi-Fi, because the sender must then use safer, slower symbols.
- **Old telephones:** They let only 300 to 3400 Hz pass. That is enough to understand a voice, and it is why music sounds poor while you wait on hold.
- **DSL:** Internet over the old telephone wire. The farther your house is from the exchange, the lower the rate.
:::

## One byte on its way

Now the real thing. Follow the byte 10110010 through the whole chapter. You need not understand every part yet: each one is explained afterwards.

:::machine{#fig-byte spec="cn-02-scene" depth="quick"}
:::

## Period, frequency and phase

**Picture it:** look at one light on the edge of a turning wheel from the side. It goes up and down, softly, again and again. Draw its height over time, and you have a **sine wave**, the
simplest signal there is.

- How long one turn takes is the **period**. How many turns fit into a second is the **frequency**.
- The greatest height is the **amplitude**. The **phase** says where in its turn the wheel starts.

:::machine{#fig-wave spec="cn-02-wave" depth="quick"}
:::

**Rule:** $f = 1 / T$. The period $T$ is in seconds, the frequency $f$ in hertz (Hz).

The two say the same thing from two sides: a short turn means many turns. Half the period is twice the frequency.

::::example{#ex-wave level="easy" title="From the period to the frequency" depth="quick"}
A wave repeats every 2 ms. What is its frequency, and how far does a phase of 90° shift it?

:::step{why="How many times do 2 ms fit into a second?"}
$f$ = 1 / 0.002 = 500 Hz.
:::

:::step{why="90° is a quarter of a turn."}
2 ms / 4 = 0.5 ms.
:::

:::answer
**500 Hz, shifted by 0.5 ms.**
:::
::::

**Spot it:** a time for one repetition, a number of repetitions in a second, or two waves that are shifted.

:::trick{#trick-ms-khz title="Milliseconds give kilohertz" depth="quick"}
One over ms is kHz, one over µs is MHz, one over ns is GHz. No powers of ten are needed.

- **Works when:** you take one over a time or one over a frequency.
- **Fails when:** the time given is that of several turns. Divide by their number first.
- **Example:** T = 0.25 µs: 1 / 0.25 = 4 MHz.
:::

::::example{#ex-wave-five view="row" level="easy" title="Five turns in a second" adds="the period is a share of the second" depth="quick"}
A wave makes 5 turns in a second. How long is one turn?

:::step{why="The turns share the second equally."}
1 / 5.
:::

:::answer
**0.2 s.**
:::

:::machine{#fig-ex-wave-five spec="cn-02-ex-wave5" depth="quick"}
:::
::::

::::example{#ex-wave-quarter view="row" level="medium" title="It begins at the top" adds="a phase is a time once the period is known" depth="quick"}
Two waves of 2 Hz differ by a phase of 90°. How far apart are their tops?

:::step{why="One turn takes half a second."}
$T$ = 0.5 s.
:::

:::step{why="90 of 360 degrees is a quarter."}
0.5 / 4.
:::

:::answer
**0.125 s.**
:::

:::machine{#fig-ex-wave-quarter spec="cn-02-ex-wave90" depth="quick"}
:::
::::

::::example{#ex-wave-length view="row" level="gate" title="How long is a wave?" adds="speed over frequency is a length" depth="quick"}
A radio station sends at 100 MHz, and radio waves travel at $3 \times 10^8$ m/s. How long is one wave in the air?

:::step{why="One turn takes 10 ns."}
$T = 1 / 10^8$ s.
:::

:::step{why="In that time the wave moves on."}
$3 \times 10^8 \times 10^{-8}$.
:::

:::answer
**3 m.** Antennas are built to a quarter or a half of it.
:::
::::

:::practice{id="nx-cn-02-01-q01" view="row" title="Eight turns in four milliseconds" depth="quick"}
:::

## A square wave is made of sine waves

**Picture it:** a chord on a piano is several notes at once. Your ear hears one sound, and still it is made of single notes. Every signal that repeats is such a chord, of sine
waves. Even the hard steps of 1010 are.

- A medium lets only some of these notes pass. The width of that range is its **bandwidth** $B$, in Hz.
- What arrives is the sum of the notes that came through. Add them one by one:

:::machine{#fig-harmonics spec="cn-02-harmonics" depth="quick"}
:::

**Rule:** if the pattern repeats after $k$ bits, its slowest sine has $f_1 = R / k$.

In words: how many times in a second does the whole pattern come round? The other sines are whole multiples of it. Fast sines make sharp corners, slow ones make the shape.

::::example{#ex-harm level="medium" title="Which sines pass?" depth="quick"}
1010… is sent at 1000 bps over a wire that passes 0 to 2 kHz. Which sines arrive?

:::step{why="The pattern repeats after 2 bits."}
$f_1$ = 1000 / 2 = 500 Hz.
:::

:::step{why="A square wave with equal halves holds only odd multiples."}
500, 1500, 2500, 3500 Hz, and so on.
:::

:::answer
**500 and 1500 Hz.** The bits arrive with round corners, and can be read.
:::
::::

**Spot it:** “harmonics”, or bits that must pass a channel of a given bandwidth.

:::trick{#trick-worst-pattern title="The hardest pattern is 1010" depth="quick"}
No pattern of two levels changes faster. If its slowest sine passes, ones and zeros can still be told apart: $B \ge R / 2$.

- **Works when:** the signal has two levels and there is no noise.
- **Fails when:** a symbol carries more than one bit. Then count symbols, not bits.
- **Example:** 10 Mbps needs at least 5 MHz.
:::

::::example{#ex-harm-2m view="row" level="easy" title="Two megabits on one megahertz" adds="one sine alone can be enough" depth="quick"}
1010… at 2 Mbps meets a wire of 1 MHz. What arrives?

:::step{why="Two bits make one turn."}
$f_1$ = 1 MHz. The next one has 3 MHz.
:::

:::answer
**One sine of 1 MHz.** It is high at each 1 and low at each 0, so the bits survive.
:::

:::machine{#fig-ex-harm-2m spec="cn-02-ex-harm2m" depth="quick"}
:::
::::

::::example{#ex-harm-pairs view="row" level="medium" title="Pairs of equal bits" adds="a slower pattern needs less bandwidth" depth="quick"}
11001100 is sent at 1000 bps over 800 Hz. Which sines pass?

:::step{why="The pattern repeats after 4 bits."}
$f_1$ = 250 Hz.
:::

:::step{why="Odd multiples again: 250, 750, 1250."}
Only two are below 800 Hz.
:::

:::answer
**250 and 750 Hz.**
:::

:::machine{#fig-ex-harm-pairs spec="cn-02-ex-harm1100" depth="quick"}
:::
::::

::::example{#ex-harm-lost view="row" level="gate" title="Nothing arrives" adds="below half the bit rate the fastest pattern is lost" depth="quick"}
1010… at 10 kbps meets a wire of 4 kHz. What arrives, and which rate would just pass?

:::step{why="$f_1$ = 5 kHz."}
That is above 4 kHz, so not even the slowest sine passes.
:::

:::step{why="Turn the rule round: R = 2B."}
2 × 4000.
:::

:::answer
**Nothing. 8 kbps** would just pass.
:::

:::machine{#fig-ex-harm-lost spec="cn-02-ex-harmlost" depth="quick"}
:::
::::

:::practice{id="nx-cn-02-01-q02" view="row" title="The slowest sine of the fastest bits" depth="quick"}
:::

:::practice{id="nx-cn-02-01-q05" view="row" title="A pattern of eight bits" depth="quick"}
:::

## Bandwidth, bit rate and baud

**Picture it:** a traffic light can show red, yellow or green. A flag that is only up or down says less with each change. So there are two ways to say more in a second: change more
often, or have more states to choose from.

- A wire limits how **often** you can change. Each state it holds for a moment is a **symbol**.
- The **baud rate** $S$ counts symbols in a second, the **bit rate** $R$ counts bits.
- With four states one symbol says two bits:

:::machine{#fig-baud spec="cn-02-baud" depth="quick"}
:::

**Rule:** $R = S \log_2 M$ for $M$ different symbols.

The logarithm asks: how many yes-or-no questions does one symbol answer? 2 states answer one, 4 states two, 8 states three.

::::example{#ex-baud level="easy" title="Sixteen levels" depth="quick"}
A line changes 2400 times a second and uses 16 levels. What is the bit rate?

:::step{why="2 to the power 4 is 16."}
4 bits in each symbol.
:::

:::step{why="Symbols times bits."}
2400 × 4.
:::

:::answer
**9600 bps**, at 2400 baud.
:::
::::

**Spot it:** “baud”, “signal elements”, “levels”, “symbols per second”.

:::trick{#trick-double-levels title="Twice the levels, one bit more" depth="quick"}
Never multiply the baud by M. Each doubling of the levels adds one bit to a symbol, not a factor of two to the rate.

- **Works when:** all symbols can be used freely.
- **Fails when:** some symbols are kept for control. Count only those that carry data.
- **Example:** from 4 to 16 levels: 2 bits become 4.
:::

:::trap{title="Two things are called bandwidth"}
In **hertz** it is the width of a range of frequencies. In **bits per second** it is a rate. The next lesson joins them.
:::

::::example{#ex-baud-two view="row" level="easy" title="Two and eight levels" adds="the baud stays while the bits grow" depth="quick"}
1000 baud with 2 levels, then with 8. Give both bit rates.

:::step{why="One bit, then three."}
1000 × 1 and 1000 × 3.
:::

:::answer
**1000 bps and 3000 bps.**
:::

:::machine{#fig-ex-baud-two spec="cn-02-ex-baud2" depth="quick"}
:::
::::

::::example{#ex-baud-back view="row" level="medium" title="From bits to baud" adds="divide by the bits of a symbol" depth="quick"}
48 kbps are sent with 64 levels. How many symbols a second?

:::step{why="2 to the power 6 is 64."}
6 bits in each symbol.
:::

:::step{why="Bits over bits in a symbol."}
48,000 / 6.
:::

:::answer
**8000 baud.**
:::

:::machine{#fig-ex-baud-back spec="cn-02-ex-baud64" depth="quick"}
:::
::::

::::example{#ex-baud-levels view="row" level="gate" title="How many levels?" adds="the number of levels is a power of two" depth="quick"}
A modem sends 28.8 kbps at 3200 baud. How many different symbols does it need at least?

:::step{why="Bits in one symbol."}
28,800 / 3200 = 9.
:::

:::step{why="Nine bits name one of M."}
$2^9$.
:::

:::answer
**512.**
:::
::::

:::practice{id="nx-cn-02-01-q03" view="row" title="From both rates to the levels" depth="quick"}
:::

## Loss, distortion and noise

**Picture it:** you call across a valley. Your voice is weaker on the other side. The echo smears the words into each other. And a tractor drives by. These are the three things that
spoil every signal.

- **Attenuation** makes it weaker.
- **Distortion** smears its edges, because some sines suffer more than others.
- **Noise** adds a voltage nobody sent.

:::machine{#fig-wear spec="cn-02-wear" depth="quick"}
:::

How weak is it after three cables and an amplifier? Loss is a factor: half of it, then a tenth of that. Factors multiply, and that is awkward. **Decibels** turn them into a sum.

:::machine{#fig-decibel spec="cn-02-decibel" depth="quick"}
:::

**Rule:** $\text{dB} = 10 \log_{10} (P_2 / P_1)$. Along a path, add the decibels.

Below zero means weaker, above zero means stronger, and 0 dB means nothing changed. It says nothing about watts: it only compares two powers.

::::example{#ex-db level="medium" title="A cable, an amplifier, a cable" depth="quick"}
100 mW enter. The parts have −7 dB, +10 dB and −13 dB. What comes out?

:::step{why="Decibels add."}
−7 + 10 − 13 = −10 dB.
:::

:::step{why="−10 dB is a tenth."}
100 / 10.
:::

:::answer
**10 mW.**
:::
::::

**Spot it:** “attenuation”, “dB”, “amplifier gain”, powers in mW.

:::trick{#trick-three-ten title="Three is double, ten is ten times" depth="quick"}
Build the number from 10s and 3s. Each 10 dB is a factor of 10, each 3 dB a factor of 2. Minus divides.

- **Works when:** the number is a sum of 10s and 3s, plus or minus.
- **Fails when:** the exact value matters: 3 dB is 1.995, so many threes drift. Then take the power of ten.
- **Example:** 17 dB = 10 + 10 − 3: 100 / 2 = 50.
:::

::::example{#ex-db-half view="row" level="easy" title="Half, and half again" adds="two losses of 3 dB leave a quarter" depth="quick"}
80 mW pass two parts of −3 dB each. What is left?

:::step{why="Each one halves the power."}
80, then 40, then 20.
:::

:::answer
**20 mW.**
:::

:::machine{#fig-ex-db-half spec="cn-02-ex-db3" depth="quick"}
:::
::::

::::example{#ex-db-fibre view="row" level="medium" title="Along a fibre" adds="gains and losses are one sum" depth="quick"}
1 mW enters. The path has −10, −2, +20 and −12 dB. What comes out?

:::step{why="One sum."}
−4 dB.
:::

:::step{why="Back to a factor."}
$10^{-0.4}$ = 0.4.
:::

:::answer
About **0.4 mW.**
:::

:::machine{#fig-ex-db-fibre spec="cn-02-ex-dbfibre" depth="quick"}
:::
::::

::::example{#ex-wear-reach view="row" level="gate" title="How far may the fibre go?" adds="a budget of decibels over the loss of a kilometre" depth="quick"}
A sender gives 1 mW, the receiver needs 0.01 mW, and the fibre loses 0.2 dB in each km. How long may it be?

:::step{why="The power may fall to a hundredth."}
20 dB may be lost.
:::

:::step{why="Decibels grow with the distance."}
20 / 0.2.
:::

:::answer
**100 km.** A stronger signal over the same noise is read rightly, as the figure shows.
:::

:::machine{#fig-ex-wear-reach spec="cn-02-ex-wearok" depth="quick"}
:::
::::

:::practice{id="nx-cn-02-01-q04" view="row" title="Three parts of a path" depth="quick"}
:::

:::summary{title="On one screen"}
- $f = 1/T$: ms give kHz. Phase is a share of a turn.
- Bits are sums of sines. A pattern that repeats after $k$ bits begins at $R/k$ Hz.
- The hardest pattern is 1010. Two levels need $B \ge R/2$.
- Baud counts symbols, and $R = S \log_2 M$.
- Decibels add where factors multiply: 3 dB is 2, 10 dB is 10.
- Attenuation weakens, distortion smears, noise adds. Only noise is random.
:::

Next: [How fast can a channel be?](lesson:channel-capacity).
