---
id: sharing-a-channel
subject: cn
chapter: medium-access
title: Divide the channel or compete for it
order: 1
prerequisites: [delay]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every time, rate and chip is worked out by _checks/cn/_ch05_01.py."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch05_01.py."
  - "Facts checked against Tanenbaum and Wetherall, Computer Networks, sections 2.4 and 4.1, and Kurose and Ross, Computer Networking, section 6.3."
updated: "2026-12-24"
---

In a full lecture hall the teacher asks something, and thirty students answer at once. Nobody understands a word. The next time they raise their hands, and all goes well. Machines that share one cable, or
one Wi-Fi, have exactly this trouble. But there is no teacher who could point at one of them.

**GATE 2027:** medium access control.

:::why{#why}
- **The problem:** Three phones and a TV use the same Wi-Fi. There is no wire of its own for each. All send through the same air.
- **The obvious way:** Whoever has something to send, sends.
- **Where it hurts:** If two send at the same moment, the signals mix, and the receiver can read neither. The more machines there are, the more often this happens.
- **The idea:** Agree on a rule before anybody sends. The simplest one: divide the channel, so that everybody owns a fixed part.
:::

:::terms{#terms}
- **Channel (medium):** What they share: a cable, or a radio frequency.
- **Host, station:** Any machine that wants to send. Both words mean the same here.
- **Collision:** Two signals overlap at a receiver, and neither can be read.
- **Medium access control (MAC):** The rule that says who may send, and when.
- **Throughput:** How many useful bits arrive in one second.
- **Propagation delay $T_p$:** The time that a bit needs from one end of the cable to the other.
:::

## Three devices in one room

:::machine{#fig-room spec="cn-05-real-room" depth="quick"}
:::

- One sender alone is no problem.
- Two at the same time lose **both** frames, and the time they took.
- Nobody did anything wrong. What is missing is a rule.

## One wire, many voices

The same happens on a cable. Three hosts hang on it, and send whenever they like.

:::machine{#fig-clash spec="cn-05-clash" depth="quick"}
:::

Where two signals meet, their voltages add up, and no receiver can read either frame. Both frames must be sent again.

## Three ways out

Think of a road with one lane that many people want to use. You can

1. **Divide** it: everybody gets a fixed time, or a strip of their own. *Weak point:* the part of somebody who is asleep stays empty.
2. **Compete** for it: go when you like, and repair the accidents. *Weak point:* on a busy day there are many accidents.
3. **Take turns:** nobody goes without being asked. *Weak point:* the asking takes time, even when only one wants to go.

No way is always the best. This chapter goes through all three, and each lesson repairs a weakness of the one before:

- this lesson **divides**,
- [ALOHA](lesson:aloha), [CSMA](lesson:csma), [Ethernet's CSMA/CD](lesson:csma-cd) with its [backoff](lesson:backoff-and-efficiency), and [Wi-Fi](lesson:wireless-csma-ca) **compete**,
- [polling and the token ring](lesson:polling-and-token-ring) **take turns**.

:::intuition{#picture title="Keep this picture" depth="quick"}
People in a room can speak one after the other in fixed minutes (**time**). They can speak in different pitches, bass and treble, at the same time (**frequency**). Or each pair can speak its own language, and
hear the others only as noise (**code**).
:::

:::world{#world}
- **FM radio:** All stations send at the same time, each on its own frequency. Your radio picks one band.
- **2G phones:** One frequency is cut into 8 time slots, so 8 calls share it.
- **GPS:** All satellites send on the same frequency at the same time, each with its own code. Your phone tells them apart by the code.
:::

## Fixed slots (TDM)

**Picture it:** the simplest way to share is a timetable. Everybody gets a **slot**, a short time in which nobody else may send. After the last one, the first has a turn again. This is **time division multiplexing**, TDM.

But how long must a slot be? As long as it takes to push the bits out? Watch the **last** bit: when the slot of A is over, it is still on the cable.

:::machine{#fig-slots spec="cn-05-slots" depth="quick"}
:::

A slot holds two things: the time to push the bits out, and the time for the last bit to leave the cable. In that second part nobody may send.

**Rule:** $\text{slot} = \frac{L}{R} + T_p$, and with $N$ hosts each one gets $\frac{L}{N \cdot \text{slot}}$ bits a second.

Read it as: a cycle has $N$ slots, and in the whole cycle one host sends $L$ bits. A longer cable makes the slots longer, but carries no bit more. Longer frames make the lost part smaller.

Here $L$ is the bits in one slot, $R$ the rate of the channel and $T_p$ the end-to-end propagation delay.

::::example{#ex-slots level="easy" title="What does one host get?" depth="quick"}
Eight stations share a 10 Mbps cable of 1 km. The signal travels at $2 \times 10^8$ m/s. Each slot carries 200 bits. What is the throughput of one station?

:::step{why="200 bits at 10 bits in each microsecond."}
$\frac{L}{R} = \frac{200}{10} = 20$ µs
:::

:::step{why="1000 m at 200 m in each microsecond. The slot must hold this too."}
$T_p = \frac{1000}{200} = 5$ µs, so the slot is **25 µs**.
:::

:::step{why="A station speaks once in a cycle of eight slots."}
$\frac{200 \text{ bits}}{8 \cdot 25 \text{ µs}} = \frac{200}{200} = 1$ bit in a microsecond
:::

:::answer
**1 Mbps.** Check: without the tails each would get $\frac{10}{8} = 1.25$ Mbps, so a little less is right.
:::
::::

**Spot it:** “each station is assigned one time slot per cycle”, “TDM”, “throughput of each station”.

:::trick{#trick-slot-share title="Fair share times 1/(1 + a)" depth="quick"}
Let $a = \frac{T_p}{T_t}$, where $T_t = \frac{L}{R}$. The used part of every slot is $\frac{1}{1 + a}$. So one host gets $\frac{R}{N} \cdot \frac{1}{1 + a}$.

- **Works when:** each slot is one burst plus one full $T_p$.
- **Fails when:** the question gives its own guard time. Then use the used part of the slot it describes.
- **Example:** $a = \frac{5}{20} = 0.25$, so $\frac{10}{8} \cdot 0.8 = 1$ Mbps.
:::

::::example{#ex-slots-cable view="row" level="easy" title="The same hosts, twice the cable" adds="a longer cable wastes more of every slot" depth="quick"}
The cable of the last example grows to 2 km. What does one station get now?

:::step{why="Only the tail changes: 2000 m at 200 m in each microsecond."}
The slot is $20 + 10 = 30$ µs and the cycle $8 \cdot 30 = 240$ µs.
:::

:::answer
$\frac{200}{240} =$ **0.833 Mbps**. The channel is used only $\frac{20}{30} = 66.7\%$ of the time.
:::

:::machine{#fig-ex-cable spec="cn-05-ex-cable" depth="quick"}
:::
::::

::::example{#ex-slots-burst view="row" level="medium" title="Longer bursts" adds="a longer burst pays the same tail once for more bits" depth="quick"}
Back at 1 km, each slot now carries 800 bits. What does one station get, and what does it pay for that?

:::step{why="The burst is four times as long. The tail is still 5 µs."}
The slot is $80 + 5 = 85$ µs and the cycle $680$ µs, so the rate is $\frac{800}{680} = 1.18$ Mbps.
:::

:::answer
**1.18 Mbps** instead of 1. The price is waiting: a station that has just missed its slot waits up to 595 µs, not 175 µs.
:::

:::machine{#fig-ex-burst spec="cn-05-ex-burst" depth="quick"}
:::
::::

::::example{#ex-slots-many view="row" level="gate" title="How many hosts fit?" adds="the number of hosts is asked, and it must be rounded down" depth="quick"}
A 2 km cable at 10 Mbps, signal speed $2 \times 10^8$ m/s. Each slot carries 500 bits. Every station needs at least 0.5 Mbps. How many stations can there be?

:::step{why="Burst plus tail."}
The slot is $50 + 10 = 60$ µs.
:::

:::step{why="A station must get its 500 bits often enough: 500 bits at 0.5 bits in a microsecond."}
The cycle may last at most $\frac{500}{0.5} = 1000$ µs, and $\frac{1000}{60} = 16.7$.
:::

:::answer
**16 stations.** A 17th would push everybody below 0.5 Mbps.
:::
::::

:::trap{#trap-tail title="The tail counts too" depth="quick"}
Without the tail, the question below seems to give 15 stations. The options do not hold 15, but a numerical question would not warn you.
:::

:::pyq{id="it-2005-cs-75" view="row" title="How many stations for 2/3 Mbps each?" tests="fig-slots,ex-slots" depth="quick"}
:::
:::practice{id="nx-cn-05-01-q01" view="row" title="Ten hosts on a 3 km cable" depth="quick"}
:::
:::practice{id="nx-cn-05-01-q02" view="row" title="What raises the used share?" depth="quick"}
:::

## Frequency bands (FDM)

**Picture it:** with slots, everybody has to wait for a turn, and all clocks must agree. Radio stations do it in another way: they all send at once, each on its own frequency. This is **frequency division multiplexing**, FDM.

A band is a thinner pipe. With $N$ equal bands, each host has $\frac{R}{N}$, all the time. Set the number of frames that wait at each host.

:::machine{#fig-bands spec="cn-05-bands" depth="quick"}
:::

**Rule:** in one of $N$ bands a frame of $L$ bits takes $\frac{N \cdot L}{R}$, even when all the other hosts are silent.

So a host that is alone gains nothing. It crawls through its thin pipe while the others stand empty.

Slots and bands waste the same thing: the share of a host that has nothing to say.

::::example{#ex-bands level="easy" title="Alone, and still slow" depth="quick"}
A 10 Mbps channel is divided into 5 equal bands. Only one host has something to send: a frame of 1000 bytes. How long does it need?

:::step{why="Bytes to bits first. Then the rate of one band."}
$8000$ bits, and $\frac{10}{5} = 2$ Mbps
:::

:::answer
$\frac{8000}{2} =$ **4000 µs = 4 ms**. The whole channel would need only 0.8 ms. Check: 5 bands, 5 times as long.
:::
::::

**Spot it:** “the bandwidth is divided into channels”, “FDM”, “guard band”.

:::trick{#trick-band-mean title="Slots finish earlier on average" depth="quick"}
Let $N$ hosts have one frame each. In bands all finish at $N \cdot T_t$. In slots they finish one after another, on average at $\frac{N + 1}{2} \cdot T_t$.

- **Works when:** all are ready when the cycle starts, and propagation is ignored.
- **Fails when:** a host has just missed its slot. It then finishes at $N \cdot T_t$ too.
- **Example:** 4 hosts: $2.5 \cdot T_t$ against $4 \cdot T_t$.
:::

::::example{#ex-bands-lone view="row" level="easy" title="One frame, four hosts" adds="in its own slot a lone frame gets the full rate" depth="quick"}
Four hosts share a channel on which a frame takes 1 ms at the full rate. Only A has a frame, and the first slot is A's. When is it out, with slots and with bands?

:::step{why="In its slot A has the full rate. In its band it has a quarter of it."}
Slots: 1 ms. Bands: $4 \cdot 1 = 4$ ms.
:::

:::answer
**1 ms against 4 ms.** The other three slots, or the other three bands, stay empty.
:::

:::machine{#fig-ex-lone spec="cn-05-ex-lone" depth="quick"}
:::
::::

::::example{#ex-bands-busy view="row" level="medium" title="Everybody has two frames" adds="when all are busy, both ways end at the same moment" depth="quick"}
Now all four hosts have two frames each. When does the last frame end, and when does A have both frames out?

:::step{why="Eight frames of 1 ms fill the channel without a gap, in both ways."}
The last frame ends at 8 ms, with slots and with bands.
:::

:::step{why="A owns slots 1 and 5."}
With slots, A is ready at 5 ms. In its band it needs $2 \cdot 4 = 8$ ms.
:::

:::answer
**8 ms** for the last frame both ways. **A: 5 ms or 8 ms.**
:::

:::machine{#fig-ex-busy spec="cn-05-ex-busy" depth="quick"}
:::
::::

::::example{#ex-bands-guard view="row" level="gate" title="Gaps between the bands" adds="N bands have only N − 1 guard bands between them" depth="quick"}
Ten users share a band of 4 MHz. Neighbouring channels are kept apart by a guard band of 40 kHz. There is none at the two ends. How wide is each channel?

:::step{why="Ten channels stand in a row, so there are nine gaps between them."}
$9 \cdot 40 = 360$ kHz are lost, and $4000 - 360 = 3640$ kHz are left.
:::

:::answer
$\frac{3640}{10} =$ **364 kHz**. With ten gaps you would find 360 kHz, the usual mistake.
:::
::::

:::practice{id="nx-cn-05-01-q03" view="row" title="Three frames from one host" depth="quick"}
:::

## Codes (CDMA)

**Picture it:** slots waste time, bands waste frequencies. Could all send **at the same time and on the same frequency**, and still be told apart? In a room with many languages you can: you follow yours, and the rest is noise.

Here each host has its own **chip pattern** of +1 and −1, its “language”. It sends the pattern for a 1 and the opposite for a 0. In the air, all signals add up.

:::machine{#fig-codes spec="cn-05-codes" depth="quick"}
:::

The patterns are **orthogonal**: multiplied place by place and added, two different ones give 0. So multiplying by A's pattern removes everybody but A.

**Rule:** multiply the signal by the pattern, add, and divide by the number of chips. $+1$ means bit 1, $-1$ means bit 0, and $0$ means silence.

The result can only be $+1$, $-1$ or $0$ if the patterns are orthogonal. Any other value tells you that something is wrong in your sum.

::::example{#ex-codes level="medium" title="Who sent what?" depth="quick"}
The patterns are A (+1 +1 +1 +1), B (+1 −1 +1 −1), C (+1 +1 −1 −1) and D (+1 −1 −1 +1). The received signal is (+1 −1 −1 −3).

:::step{why="Multiply by each pattern, place by place, and add."}
A: $1 - 1 - 1 - 3 = -4$. B: $1 + 1 - 1 + 3 = 4$. C: $1 - 1 + 1 + 3 = 4$. D: $1 + 1 + 1 - 3 = 0$.
:::

:::answer
Divide by 4: **A sent 0, B sent 1, C sent 1, D was silent.** Check the first chip: $-1 + 1 + 1 = +1$, as received.
:::
::::

**Spot it:** “chip sequence”, “orthogonal codes”, “the received signal is”.

:::trick{#trick-ortho title="Count the places that agree" depth="quick"}
Do not multiply. Two patterns are orthogonal exactly when they agree in **half** of their places.

- **Works when:** all chips are +1 or −1.
- **Fails when:** you decode a received signal. Its values are not only ±1, so it must be multiplied.
- **Example:** (+1 +1 −1 −1) and (+1 −1 −1 +1) agree in places 1 and 3: two of four, so they are orthogonal.
:::

::::example{#ex-codes-two view="row" level="easy" title="Two senders at once" adds="two signals share the air and both are read" depth="quick"}
A and B, with the patterns of the last example, both send 1. What is in the air, and what does the receiver of B find?

:::step{why="Add the patterns place by place."}
In the air: (+2 0 +2 0).
:::

:::step{why="Times B's pattern (+1 −1 +1 −1)."}
$2 + 0 + 2 + 0 = 4$, and $\frac{4}{4} = +1$
:::

:::answer
**Bit 1.** A's signal has added nothing to B's sum.
:::

:::machine{#fig-ex-two spec="cn-05-ex-two" depth="quick"}
:::
::::

::::example{#ex-codes-silent view="row" level="medium" title="Listening to a silent host" adds="a result of 0 is silence, not the bit 0" depth="quick"}
A sends 1, C sends 0, and B is silent. What does the receiver of B find?

:::step{why="A's pattern, minus C's pattern."}
In the air: (0 0 +2 +2).
:::

:::step{why="Times B's pattern."}
$0 + 0 + 2 - 2 = 0$
:::

:::answer
**0, so B was silent.** The bit 0 would have given −1.
:::

:::machine{#fig-ex-silent spec="cn-05-ex-silent" depth="quick"}
:::
::::

::::example{#ex-codes-late view="row" level="gate" title="One chip late" adds="the patterns keep apart only when all chips start together" depth="quick"}
D repeats the bit 1, but its chips arrive one place late: the receiver sees D's pattern turned by one chip. What does the receiver of C find, although C is silent?

:::step{why="D is (+1 −1 −1 +1). The last chip of the bit before comes first."}
Turned by one: (+1 +1 −1 −1). That is exactly C's pattern.
:::

:::answer
**+1: it reads a bit 1 that nobody sent.** So with these patterns the senders must start together.
:::
::::

:::practice{id="nx-cn-05-01-q04" view="row" title="Read four hosts from one signal" depth="quick"}
:::
:::practice{id="nx-cn-05-01-q05" view="row" title="Find the orthogonal pattern" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Two signals on one channel at once: both frames are lost.
- Slots: slot $= \frac{L}{R} + T_p$, and each host gets $\frac{L}{N \cdot \text{slot}}$.
- Bands: each host has $\frac{R}{N}$ all the time, also when it is alone.
- Codes: multiply by the pattern, add, divide. +1 is 1, −1 is 0, and 0 is silence.
- All three waste the share of a silent host.
:::

Next: [ALOHA](lesson:aloha), where nobody owns anything and everybody just sends.
