---
id: channel-capacity
subject: cn
chapter: physical-layer
title: How fast can a channel be? Nyquist and Shannon
order: 2
prerequisites: [signals-and-bandwidth]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch02_lessons.py, ch02_tricks.py and ch02_practice.py, with the signals of _lib_signals.py."
  - "Facts checked against Tanenbaum and Wetherall, Computer Networks, section 2.1, Forouzan, Data Communications and Networking, section 3.5, and Shannon, A Mathematical Theory of Communication (1948)."
updated: "2026-12-24"
---

In a quiet library a whisper is understood. At a wedding, beside the loudspeaker, you shout one word at a time. The room has not become smaller. What decides how much can be said?

You know that a wire [lets only some frequencies pass](lesson:signals-and-bandwidth), and that noise joins in. Now both become one number: the highest rate a channel can ever have.

Scope: **GATE support**. The syllabus names no signals, but the data link, delay and Ethernet questions stand on them.

:::why{#why}
- **The problem:** A telephone line lets about 3000 Hz pass. You want to build the fastest modem for it. When can you stop trying?
- **The obvious way:** The line cannot change faster, so put more bits into each symbol: 4 levels, 16, 64, a million.
- **Where it hurts:** The levels move closer together. As soon as noise is larger than the gap, one level is read as its neighbour, and the new bits are wrong.
- **The idea:** Count both. The bandwidth says how many symbols fit into a second, the noise says how many levels can be told apart.
:::

:::terms{#terms}
- **Channel:** The way from sender to receiver, with its bandwidth and its noise.
- **Level:** One of the values a symbol may have.
- **Signal-to-noise ratio $S/N$:** How many times stronger the signal is than the noise.
- **Decibel (dB):** Another way to write a ratio: 10 dB is 10 times, 20 dB is 100 times, 30 dB is 1000 times.
- **Capacity $C$:** The highest bit rate that is possible without errors.
- **$\log_2 M$:** How many bits one of $M$ possibilities can say: $\log_2 8 = 3$.
:::

## Signs across a field

Forget cables for a moment. You have only your arm.

:::machine{#fig-arm spec="cn-02-story-arm" depth="quick"}
:::

- How **often** you can change is the bandwidth.
- How many heights can be **told apart** is a matter of the fog, the noise.
- A better eye or a cleverer code does not lift the fog.

## Three tries to go faster

1. **More symbols in a second.** *Fails:* the wire follows only up to its bandwidth. Two symbols for each hertz is the end.
2. **More levels in each symbol.** *Fails:* the gaps get smaller than the noise.
3. **A stronger signal**, so that the gaps grow. This helps, but slowly: for **one** more bit in each symbol the signal must be about four times as strong.

So there are two limits. **Nyquist** found the one without noise in 1928, and **Shannon** the one with noise in 1948.

:::intuition{#picture title="Keep this picture" depth="quick"}
Bandwidth is how fast you can wave. Noise is the fog. Capacity is what still gets across, and no trick gets more across.
:::

:::world{#world}
- **Walk away from the Wi-Fi router:** The rate shown by your laptop falls in steps. With each step it uses fewer levels, because the noise has come closer to the signal.
- **Old telephone modems:** They ended at 33.6 kbps on an ordinary line, close to what Shannon allows for its bandwidth and noise.
- **Fibre:** It has thousands of times more bandwidth than copper. That is the simple reason why it is faster.
:::

## No noise: Nyquist

**Picture it:** you watch a swing. To know how it moves, you must see it at least twice in each turn: once in front and once behind. Look more often, and you learn nothing new.

- A channel of $B$ hertz carries nothing that turns faster than $B$ times a second.
- So two looks for each turn of its fastest wave show everything that is in it.
- More symbols than that would only repeat what is known:

:::machine{#fig-nyquist spec="cn-02-nyquist" depth="quick"}
:::

**Rule:** $C = 2B \log_2 M$.

In words: twice the bandwidth is the number of symbols in a second, and each symbol holds $\log_2 M$ bits. Without noise you may take as many levels as you like, so there is no end.

::::example{#ex-nyq level="easy" title="A telephone line without noise" depth="quick"}
3 kHz, 4 levels, no noise. What is the highest bit rate?

:::step{why="Two symbols for each hertz."}
6000 symbols a second.
:::

:::step{why="Four levels hold 2 bits."}
6000 × 2.
:::

:::answer
**12 kbps.**
:::
::::

**Spot it:** “noiseless channel”, a bandwidth and a number of levels.

:::trick{#trick-two-a-hertz title="Two symbols for each hertz" depth="quick"}
Forget the formula. Double the bandwidth: that is the baud. Then multiply by the bits in a symbol.

- **Works when:** the channel has no noise and begins at 0 Hz.
- **Fails when:** a noise ratio is given. Then the other limit may be lower.
- **Example:** 5 kHz and 8 levels: 10,000 × 3 = 30 kbps.
:::

::::example{#ex-nyq-two view="row" level="easy" title="Two levels" adds="with two levels a symbol is a bit" depth="quick"}
What does a noiseless channel of 4 kHz carry with two levels?

:::step{why="One bit in each of 2B symbols."}
8000 × 1.
:::

:::answer
**8 kbps.**
:::

:::machine{#fig-ex-nyq-two spec="cn-02-ex-nyq2" depth="quick"}
:::
::::

::::example{#ex-nyq-sixteen view="row" level="medium" title="Sixteen levels" adds="levels count by their logarithm" depth="quick"}
5 kHz, no noise, 16 levels. Which rate?

:::step{why="10,000 symbols a second."}
4 bits in each.
:::

:::answer
**40 kbps**, not 160.
:::

:::machine{#fig-ex-nyq-sixteen spec="cn-02-ex-nyq16" depth="quick"}
:::
::::

::::example{#ex-nyq-back view="row" level="gate" title="The bandwidth is asked" adds="the same rule, solved for B" depth="quick"}
A noiseless channel must carry 56 kbps with 128 levels. How much bandwidth does it need?

:::step{why="128 levels hold 7 bits."}
56,000 / 7 = 8000 symbols a second.
:::

:::step{why="Two for each hertz."}
8000 / 2.
:::

:::answer
**4 kHz.**
:::
::::

:::practice{id="nx-cn-02-02-q01" view="row" title="Eight levels on six kilohertz" depth="quick"}
:::

## Noise: Shannon

**Picture it:** a ruler has a mark at every millimetre, but your hand shakes by a centimetre. The fine marks are of no use to you. Only marks that stand farther apart than the
shaking can be hit for sure.

- The marks are the levels, and the shaking is the noise.
- Two levels closer than the noise cannot be told apart.
- So the ratio of signal to noise decides how many levels make sense:

:::machine{#fig-shannon spec="cn-02-shannon" depth="quick"}
:::

**Rule:** $C = B \log_2 (1 + S/N)$, with $S/N$ as a plain ratio.

Read it as “hertz times bits for each hertz”. Twice the bandwidth doubles C. Twice the signal adds only about one bit for each hertz. No number of levels appears, and no
sender, however clever, passes this limit.

::::example{#ex-sha level="medium" title="The same line with noise" depth="quick"}
3 kHz and a signal-to-noise ratio of 30 dB. What is the limit?

:::step{why="Decibels first become a ratio."}
$10^{30/10}$ = 1000.
:::

:::step{why="The logarithm of 1001 to the base 2 is 9.97."}
3000 × 9.97.
:::

:::answer
About **29.9 kbps.**
:::
::::

**Spot it:** “signal-to-noise ratio”, “SNR”, “dB”, “maximum capacity”.

:::trick{#trick-third-db title="A third of the decibels" depth="quick"}
Each 3 dB is one doubling, so one bit for every hertz: $C \approx B \times \text{dB} / 3$.

- **Works when:** the ratio is 10 dB or more. The error stays below 5%.
- **Fails when:** the ratio is small. At 0 dB it says 0, and the truth is 1 bit for each hertz.
- **Example:** 30 dB on 3 kHz: 3000 × 10 = 30 kbps.
:::

:::trap{title="Decibels inside the logarithm"}
$\log_2 (1 + 30)$ is about 5, half of the right answer. Turn 30 dB into 1000 before anything else.
:::

::::example{#ex-sha-zero view="row" level="easy" title="As much noise as signal" adds="a channel works even when noise is as strong" depth="quick"}
4 kHz and 0 dB. Is anything possible?

:::step{why="0 dB means equal powers."}
S/N = 1.
:::

:::step{why="The logarithm of 2 is 1."}
4000 × 1.
:::

:::answer
**4 kbps.**
:::

:::machine{#fig-ex-sha-zero spec="cn-02-ex-sha0" depth="quick"}
:::
::::

::::example{#ex-sha-mega view="row" level="medium" title="20 dB on 1 MHz" adds="a hundred times the noise gives almost 7 bits" depth="quick"}
What is the limit of 1 MHz at 20 dB?

:::step{why="20 dB is a ratio of 100."}
$\log_2 101$ = 6.66.
:::

:::answer
**6.66 Mbps.**
:::

:::machine{#fig-ex-sha-mega spec="cn-02-ex-sha20" depth="quick"}
:::
::::

::::example{#ex-sha-back view="row" level="gate" title="How strong must the signal be?" adds="the rule solved for the ratio" depth="quick"}
8 Mbps shall pass a channel of 2 MHz. Which signal-to-noise ratio is needed at least?

:::step{why="Bits for each hertz."}
8 / 2 = 4.
:::

:::step{why="$1 + S/N$ must be $2^4$."}
S/N = 15.
:::

:::step{why="As decibels."}
$10 \log_{10} 15$ = 11.8.
:::

:::answer
**15**, or 11.8 dB.
:::
::::

:::practice{id="nx-cn-02-02-q02" view="row" title="A ratio of 63" depth="quick"}
:::

:::practice{id="nx-cn-02-02-q03" view="row" title="What doubles the limit?" depth="quick"}
:::

## Both at once: how many levels are worth it?

**Picture it:** a road has a speed limit, and your car has a top speed. You drive at the smaller of the two. A faster car does not help where the sign decides, and a new sign does not
help an old car.

- Nyquist is what your levels can do. It grows with them.
- Shannon is what the noise allows. It does not care about levels.
- They cross, and beyond the crossing more levels bring only errors:

:::machine{#fig-limits spec="cn-02-limits" depth="quick"}
:::

**Rule:** the rate is at most $\min\big(2B \log_2 M,\ B \log_2 (1 + S/N)\big)$.

Compute both, and take the smaller one. If Nyquist is smaller, more levels help. If Shannon is smaller, only more bandwidth or a better signal helps.

::::example{#ex-both level="gate" title="Choose the levels" depth="quick"}
1 MHz with 27 dB. What is the limit, and how many levels should be used?

:::step{why="27 dB is a ratio of 501."}
C = 8.97 Mbps.
:::

:::step{why="2 million symbols a second share it."}
8.97 / 2 = 4.49 bits in a symbol.
:::

:::step{why="Bits in a symbol are whole. Round down."}
4 bits, so 16 levels.
:::

:::answer
Limit **8.97 Mbps**. With **16 levels** the line runs at 8 Mbps.
:::
::::

**Spot it:** a bandwidth, a noise ratio **and** a number of levels in one question.

:::trick{#trick-root-levels title="The root of the ratio is the number of levels" depth="quick"}
Set both limits equal: $M = \sqrt{1 + S/N}$. Round down to a power of two.

- **Works when:** the question asks which M is worth using.
- **Fails when:** M is given. Then compute both limits and take the smaller one.
- **Example:** S/N = 255: the root of 256 is 16 levels.
:::

::::example{#ex-both-quiet view="row" level="easy" title="A quiet telephone line" adds="the levels can be the limit" depth="quick"}
3 kHz, 30 dB, 16 levels. Which rate is possible?

:::step{why="Nyquist with 4 bits."}
24 kbps.
:::

:::step{why="Shannon with 30 dB."}
29.9 kbps.
:::

:::answer
**24 kbps.** The levels hold it back, not the noise.
:::

:::machine{#fig-ex-both-quiet spec="cn-02-ex-lim2" depth="quick"}
:::
::::

::::example{#ex-both-noisy view="row" level="medium" title="A noisy channel" adds="the noise can be the limit" depth="quick"}
1 MHz, 4 dB, 2 levels. Which rate is possible?

:::step{why="Nyquist with one bit."}
2 Mbps.
:::

:::step{why="4 dB is a ratio of 2.51."}
$\log_2 3.51$ = 1.81.
:::

:::answer
**1.81 Mbps.** Even two levels are too many here.
:::

:::machine{#fig-ex-both-noisy spec="cn-02-ex-lim1" depth="quick"}
:::
::::

::::example{#ex-both-more view="row" level="gate" title="From 16 to 64 levels" adds="past the crossing more levels are useless" depth="quick"}
4 kHz with S/N = 255 runs with 16 levels. What do 64 levels gain?

:::step{why="Shannon: the logarithm of 256 is 8."}
32 kbps.
:::

:::step{why="Nyquist with 4 bits."}
32 kbps: already at the limit.
:::

:::answer
**Nothing.** 48 kbps would be asked, and 32 can pass.
:::
::::

:::practice{id="nx-cn-02-02-q04" view="row" title="Four levels on a good channel" depth="quick"}
:::

:::practice{id="nx-cn-02-02-q05" view="row" title="The largest useful number of levels" depth="quick"}
:::

:::summary{title="On one screen"}
- No noise: $C = 2B \log_2 M$. Two symbols for each hertz.
- Noise: $C = B \log_2 (1 + S/N)$, and $S/N$ is a ratio, never decibels.
- Each 3 dB more is one bit more for each hertz.
- Both given: the smaller limit holds.
- Useful levels: $\sqrt{1 + S/N}$, rounded down to a power of two.
- Doubling $B$ doubles both limits. Doubling the levels adds one bit.
:::

Next: [Bits on a carrier wave](lesson:modulation).
