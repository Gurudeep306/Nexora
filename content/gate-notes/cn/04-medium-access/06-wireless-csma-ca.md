---
id: wireless-csma-ca
subject: cn
chapter: medium-access
title: When you cannot hear the collision
order: 6
prerequisites: [backoff-and-efficiency]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Who hears whom, every counter and every time is worked out by _checks/cn/_ch04_06.py."
  - "PYQs: src/gate/questions.json (cn/datalink); the key derived again in _checks/cn/_ch04_06.py."
  - "Facts checked against IEEE 802.11, clause 10, and Tanenbaum and Wetherall, Computer Networks, sections 4.2.5 and 4.4."
updated: "2026-12-24"
---

Your laptop and your friend's phone use the same Wi-Fi, but a thick wall stands between you. Your laptop listens, and hears nothing. It sends, and the frame is lost, because the phone was sending too. Listening was right, but it
listened in the wrong place.

**GATE 2027:** medium access control, wireless LAN.

:::why{#why}
- **The problem:** Many devices share one radio channel, just as hosts once shared a cable.
- **The obvious way:** Take [CSMA/CD](lesson:csma-cd): listen while you send, and stop when you hear a collision.
- **Where it hurts:** A radio is deaf while it sends. Its own signal is many thousand times stronger than any other. And the collision may happen at the receiver, where the sender cannot hear it at all.
- **The idea:** If you cannot notice a collision, **avoid** it: wait a random time before you send. And let the receiver confirm each frame.
:::

:::terms{#terms}
- **Access point (AP):** The box that joins the radio devices to the cable.
- **Range:** How far a signal can be heard. Outside of it, there is silence.
- **CSMA/CA:** CSMA with collision **avoidance**.
- **ACK:** A very short frame from the receiver: “arrived whole”.
- **DIFS and SIFS:** Two fixed waiting times. SIFS is the shorter one, for answers. DIFS is for new frames.
- **RTS and CTS:** “Request to send” and “clear to send”, two short frames that book the air.
:::

## Two rooms and one desk

:::machine{#fig-desk spec="cn-04-real-desk" depth="quick"}
:::

- Each speaker hears only one room, but the listener hears both.
- So “it is quiet here” does not mean “it is quiet **there**”.
- The one in the middle can warn everybody.

## From the cable to the air

1. **Take CSMA/CD as it is.** *Fails:* a radio cannot hear a collision while it sends.
2. **Then let the receiver answer.** Every good frame gets an **ACK**. No ACK means: send again. *Fails:* a collision now costs the **whole** frame, because nobody stops early.
3. **So avoid collisions in advance.** Throw the die **before** the first try, not after a failure. *Fails:* the station behind the wall still hears nothing.
4. **Let the receiver warn it.** It says aloud: “I am getting a frame, for so long.” Now also the hidden one keeps quiet.

Points 1 to 3 are the normal way of Wi-Fi. Point 4 is an extra that can be switched on.

:::intuition{#picture title="Keep this picture" depth="quick"}
On a cable, all sit in one room. In the air, everyone stands in a circle of light and sees only what is inside. Two circles can overlap at the access point, without seeing each other.
:::

:::world{#world}
- **Your Wi-Fi router:** Its settings may show an “RTS threshold”. Only frames longer than this are booked with RTS and CTS.
- **A slow evening:** In a block of flats many networks share one channel. All count down, and wait for each other. That is why another channel can help.
- **Speed on the box and speed in life:** Waiting times, ACKs and headers take a good part of the air. So a “300 Mbps” Wi-Fi never copies a file at 300 Mbps.
:::

## Hidden and exposed stations

**Picture it:** four stations stand in a row, and each one hears only its neighbours. There are two mistakes that a careful listener can make:

- It hears silence and sends, but at the **receiver** there is noise.
- It hears noise and waits, although its frame would disturb nobody.

Watch the first mistake.

:::machine{#fig-hidden spec="cn-04-hidden" depth="quick"}
:::

That was the **hidden** station: silence where it stands, noise at the receiver. The opposite also happens.

:::machine{#fig-exposed spec="cn-04-exposed" depth="quick"}
:::

**Rule:** a collision happens at a **receiver**. Two frames may fly at once if neither receiver hears the other sender.

So never ask “does the sender hear something?”. Ask at each receiver: how many senders are in **your** range? One is good, two are a collision.

::::example{#ex-hidden level="medium" title="Four stations in a row" depth="quick"}
A, B, C, D stand in a row, and each hears only its direct neighbours. A sends to B. Which stations are hidden from A, and which of them would spoil the frame?

:::step{why="Hidden means: A cannot hear it. Dangerous means: B can."}
A hears neither C nor D. B hears A and C.
:::

:::answer
C and D are out of A's hearing, but only **C** spoils the frame at B.
:::
::::

**Spot it:** “stations in a row, each hears only its neighbours”, “hidden terminal”, “may both transmit at the same time?”.

:::trick{#trick-receivers title="Ask the two receivers" depth="quick"}
For two talks $S_1 \to R_1$ and $S_2 \to R_2$ ask only this: does $R_1$ hear $S_2$? Does $R_2$ hear $S_1$? Two times no: both may send.

- **Works when:** only the data frames count, as in most questions.
- **Fails when:** the ACK counts too. Then the receivers also send, and the senders must hear them alone.
- **Example:** in a row A, B, C, D: B to A and C to D work together.
:::

::::example{#ex-hidden-far view="row" level="easy" title="Two talks far apart" adds="no receiver hears the other sender, so both frames arrive" depth="quick"}
P, Q, R, S, T stand in a row, and each hears its direct neighbours. P sends to Q. May S send to T at the same time?

:::step{why="Does Q hear S? Does T hear P?"}
Both are two or more steps away.
:::

:::answer
**Yes.** One channel carries two frames at once here.
:::

:::machine{#fig-ex-far-apart spec="cn-04-ex-far-apart" depth="quick"}
:::
::::

::::example{#ex-hidden-other view="row" level="medium" title="The hidden station talks to another" adds="a hidden station does harm even with a frame for somebody else" depth="quick"}
A, B, C, D in a row, direct neighbours only. A sends to B, and C wants to send to D. What happens?

:::step{why="C does not hear A, so it starts. Now ask B and D."}
B hears C. D does not hear A.
:::

:::answer
C's frame arrives at D, and **A's frame is destroyed** at B.
:::

:::machine{#fig-ex-other spec="cn-04-ex-other" depth="quick"}
:::
::::

::::example{#ex-hidden-range view="row" level="gate" title="More range is not always better" adds="with a larger range the exposed station has to wait after all" depth="quick"}
A, B, C, D in a row. B sends to A, and C wants to send to D. With range 1 both may send. What changes if every radio reaches two steps?

:::step{why="Ask the receivers again."}
A now hears C, and D now hears B.
:::

:::answer
**Only one may send.** Both frames would be destroyed. More range means more machines that share one channel.
:::

:::machine{#fig-ex-range spec="cn-04-ex-range" depth="quick"}
:::
::::

:::practice{id="nx-cn-04-06-q01" view="row" title="Which pairs may send together?" depth="quick"}
:::

## The 802.11 cycle

**Picture it:** A is sending, and B and C wait. When A stops, both would start at the same moment. On a cable they would notice it, here nobody would. So in Wi-Fi every host throws the die **before** it sends.

The one with the smaller number starts first. The other hears it, **stops** counting, and goes on later from where it was. So it does not lose its place in the queue.

:::machine{#fig-wifi spec="cn-04-wifi" depth="quick"}
:::

**Rule:** quiet for one DIFS, count down the slots, send, wait a SIFS, get the ACK. A counter **stops** while the air is busy. If no ACK comes, the window doubles.

Every step has a reason: DIFS gives answers the first right, the count avoids the common start, the ACK tells what the radio cannot hear.

::::example{#ex-wifi level="medium" title="One whole cycle" depth="quick"}
DIFS 34 µs, slot 9 µs, SIFS 16 µs, ACK 24 µs. A frame lasts 200 µs, and the counter shows 3. When is the ACK received, counted from the moment the air falls silent?

:::step{why="Go through the cycle in order."}
$34 + 3 \cdot 9 + 200 + 16 + 24$
:::

:::answer
**301 µs.** For 200 µs of data, 101 µs go to the rules.
:::
::::

**Spot it:** “DIFS”, “SIFS”, “contention window”, “backoff counter”, “unicast frames are ACKed”.

:::trick{#trick-subtract title="Subtract the smallest" depth="quick"}
Write down all counters. The smallest one sends. Subtract it from all the others, and go on.

- **Works when:** all hosts hear each other, and nobody joins in between.
- **Fails when:** two share the smallest number. They collide, and both pick again from a window twice as large.
- **Example:** 2, 5, 3 becomes 3 and 1 after the first frame.
:::

::::example{#ex-wifi-freeze view="row" level="easy" title="A counter that stops" adds="the slots already counted are not lost" depth="quick"}
A has drawn 2 and B has drawn 5. How many slots does B still have to wait after A's ACK?

:::step{why="B has counted two slots before A started. Then its counter stood still."}
$5 - 2 = 3$
:::

:::answer
One DIFS and then **3 slots**. B draws no new number.
:::

:::machine{#fig-ex-freeze spec="cn-04-ex-freeze" depth="quick"}
:::
::::

::::example{#ex-wifi-same view="row" level="medium" title="The same number twice" adds="a collision is seen only from the missing ACK" depth="quick"}
A and B both draw 3 from a window of 16 slots. How do they notice the collision, and what do they do?

:::step{why="Both send their frames to the end. The access point can read neither."}
No ACK comes after the SIFS.
:::

:::answer
Each picks again, now from **32 slots**: 0 to 31. The whole frame time is lost, unlike with CSMA/CD.
:::

:::machine{#fig-ex-same-count spec="cn-04-ex-same-count" depth="quick"}
:::
::::

::::example{#ex-wifi-rate view="row" level="gate" title="60 Mbps on the box, 35 in the hand" adds="the fixed times limit the throughput" depth="quick"}
One host sends frames of 12000 bits at 60 Mbps, with the times from above. It draws from 0 to 15, so 7.5 slots on average. What throughput is left?

:::step{why="The frame lasts 200 µs."}
$34 + 7.5 \cdot 9 + 200 + 16 + 24 = 341.5$ µs for each frame
:::

:::answer
$\frac{12000}{341.5} \approx$ **35.1 Mbps**.
:::
::::

:::trap{#trap-order title="SIFS before DIFS" depth="quick"}
SIFS is the **shorter** one. That is why an ACK gets the air before any new frame. Broadcast frames get no ACK.
:::

:::practice{id="nx-cn-04-06-q02" view="row" title="Three counters" depth="quick"}
:::
:::practice{id="nx-cn-04-06-q03" view="row" title="The time of one cycle" depth="quick"}
:::

## RTS and CTS

**Picture it:** a long frame is on the air for a long time, and the station behind the wall can destroy it at any moment. It cannot hear the sender. But it can hear the **receiver**.

So first a very short question: “May I send?” Then the receiver answers, and **everybody around it** hears that a frame is coming.

:::machine{#fig-reserve spec="cn-04-reserve" depth="quick"}
:::

**Rule:** RTS, CTS, frame, ACK, with a SIFS between them. Whoever hears the RTS or the CTS keeps silent for the time written in it (its NAV).

A collision can still happen, but now it hits only the short RTS. A small loss instead of a large one.

::::example{#ex-reserve level="medium" title="What does the RTS announce?" depth="quick"}
SIFS 16 µs, CTS 24 µs, ACK 24 µs, frame 200 µs. For how long must others keep silent after the RTS?

:::step{why="What follows the RTS: three gaps, CTS, frame, ACK."}
$3 \cdot 16 + 24 + 200 + 24$
:::

:::answer
**296 µs.** The CTS announces less: one gap and itself are over by then.
:::
::::

**Spot it:** “RTS/CTS”, “network allocation vector”, “solves the hidden terminal problem”.

:::trick{#trick-remaining title="Announce only what is left" depth="quick"}
The time in a frame counts from the **end of that frame** to the end of the ACK. So list what is still to come, and add.

- **Works when:** you count one SIFS before each frame that follows.
- **Fails when:** you add the DIFS. It comes after the reservation.
- **Example:** after the CTS: $2 \cdot 16 + 200 + 24 = 256$ µs.
:::

::::example{#ex-reserve-short view="row" level="easy" title="A very short frame" adds="the reservation costs the same for a short frame" depth="quick"}
In the units of the figure, RTS and CTS cost 6.6 units before each frame. Is that worth it for a frame of 4 units?

:::step{why="Without the reservation a collision would destroy only the frame itself."}
6.6 units protect 4.
:::

:::answer
**No.** That is why Wi-Fi uses RTS and CTS only above a chosen frame size.
:::

:::machine{#fig-ex-short spec="cn-04-ex-short" depth="quick"}
:::
::::

::::example{#ex-reserve-collide view="row" level="medium" title="Can an RTS collide?" adds="collisions still happen, but they are short" depth="quick"}
A and C cannot hear each other. Both send an RTS to the access point at the same time. What is lost?

:::step{why="The access point can read neither RTS, so it sends no CTS."}
Both back off and try again.
:::

:::answer
**Only the time of an RTS**, not of a long frame of 20 units. RTS and CTS make collisions cheap. They do not detect them.
:::

:::machine{#fig-ex-long-frame spec="cn-04-ex-long-frame" depth="quick"}
:::
::::

::::example{#ex-reserve-worth view="row" level="gate" title="When does it pay?" adds="compares the cost of asking with the cost of losing" depth="quick"}
RTS and CTS together cost 80 µs for each frame. A frame lasts 2000 µs, and a hidden station destroys 1 frame in 10. Suppose RTS and CTS prevent all of these losses. Do they pay?

:::step{why="Look at ten frames."}
Asking: $10 \cdot 80 = 800$ µs. Losing: at least 2000 µs.
:::

:::answer
**Yes.** They pay as soon as more than 1 frame in 25 is lost.
:::
::::

:::pyq{id="cse-2016-2-cs-54" view="row" title="Three statements on IEEE 802.11" tests="ex-reserve-collide,trap-order" depth="quick"}
:::
:::practice{id="nx-cn-04-06-q04" view="row" title="The NAV in the CTS" depth="quick"}
:::
:::practice{id="nx-cn-04-06-q05" view="row" title="What does the CTS do?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A collision happens at the receiver. Hidden: the sender hears nothing. Exposed: it waits for nothing.
- Two talks fit together if neither receiver hears the other sender.
- DIFS, counter to zero, frame, SIFS, ACK. Counters stop while the air is busy.
- No ACK means trouble: the window doubles.
- The CTS reaches the hidden station. The NAV says how long to keep silent.
- RTS and CTS avoid collisions. They do not detect them.
:::

Next: [taking turns](lesson:polling-and-token-ring).
