---
id: ethernet-frame
subject: cn
chapter: ethernet-and-switches
title: What travels on the wire
order: 1
prerequisites: [csma-cd]
pyq_topics: [cn/datalink]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every size and time is counted byte by byte by _checks/cn/_ch05_01.py."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch05_01.py."
  - "Facts checked against IEEE 802.3, RFC 894, and Tanenbaum and Wetherall, Computer Networks, section 4.3."
updated: "2026-12-24"
---

You know how machines take turns on a cable. Now one of them has its turn. What exactly does it put on the wire, and why does it look like that? By the end you can
name every byte, and say how many frames a second a cable can carry.

**GATE 2027:** Ethernet.

## Why bits need an envelope

Imagine that you leave some things on the street and hope they reach Ravi. Nobody would know what to do with them. A parcel works because of what is written **around** the things.

:::machine{#fig-parcel spec="cn-05-real-parcel" depth="quick"}
:::

A cable has the same problem. Many machines hang on it, and all it carries is a stream of 0s and 1s. So whoever receives the bits asks four questions:

- **Is this for me?**
- **Who sent it**, so that I can answer?
- **What is inside**, so that I know which program should have it?
- **Did it arrive whole?**

The answers travel with the data, in a fixed order. Data plus answers is called a **frame**.

**Ethernet** is the set of rules for one such frame. It was born in 1973 to join the computers of one office, and the cable in your college lab still uses it.

## The fields of a frame

Each question gets its own place in the frame, called a **field**. Watch them being added one after the other.

:::machine{#fig-fields spec="cn-05-fields" depth="quick"}
:::

| Question | Field | Bytes |
|---|---|---|
| For whom? | destination address | 6 |
| From whom? | source address | 6 |
| What is inside? | type | 2 |
| The things themselves | data | 46 to 1500 |
| Arrived whole? | [CRC](lesson:crc) | 4 |

Before all this come 8 bytes that only wake the receiver, the **preamble**. They are not part of the frame.

**Rule:** $\text{frame} = \text{data} + 18$ bytes: 14 in front, 4 behind.

**Spot it:** “Ethernet frame”, “header and CRC”, “maximum frame size”.

::::example{#ex-fields level="easy" title="From packet to frame" depth="quick"}
An IP packet of 400 bytes goes into an Ethernet frame. How long is the frame?

:::step{why="Two addresses, the type and the CRC."}
$6 + 6 + 2 + 4 = 18$
:::

:::answer
$400 + 18 =$ **418 bytes**.
:::
::::

:::trick{#trick-18-38 title="18 in the frame, 38 on the wire" depth="quick"}
Add 18 for the size of the frame. Add 38 for the time on the wire: 18, then 8 of preamble and 12 of gap.

- **Works when:** there are at least 46 bytes of data.
- **Fails when:** there is less. Then the frame is always 64 bytes, and 84 on the wire.
- **Example:** 1000 bytes of data: a frame of 1018, time for 1038.
:::

::::example{#ex-fields-largest view="row" level="easy" title="The largest frame" adds="the upper limit of the data" depth="quick"}
How long is the largest frame, and how long does it occupy the wire?

:::step{why="At most 1500 bytes of data."}
$1500 + 18$ and $1500 + 38$
:::

:::answer
**1518 bytes**, and the time of **1538 bytes**.
:::

:::machine{#fig-ex-largest spec="cn-05-ex-largest" depth="quick"}
:::
::::

::::example{#ex-fields-share view="row" level="medium" title="How much is really data?" adds="the useful share of the wire" depth="quick"}
Every frame carries 1000 bytes of data. Which part of the time does the wire carry data?

:::step{why="Preamble and gap take time as well."}
$\frac{1000}{1038}$
:::

:::answer
**96.3 %.** Large frames waste little.
:::

:::machine{#fig-ex-share spec="cn-05-ex-share" depth="quick"}
:::
::::

::::example{#ex-fields-file view="row" level="gate" title="Sending a file" adds="many frames, and headers of the layers above" depth="quick"}
A file of 1,460,000 bytes is sent in full frames. Each carries 20 bytes of IP and 20 bytes of TCP header inside the data. How long does the wire need at 100 Mbps?

:::step{why="The data field holds 1500 bytes, 40 of them headers."}
$1500 - 40 = 1460$ bytes of the file in each frame, so 1000 frames
:::

:::step{why="1538 bytes of time for each."}
$1000 \cdot 1538 \cdot 8 = 12{,}304{,}000$ bits
:::

:::answer
At 100 bits in a µs: 123,040 µs, about **0.123 s**.
:::
::::

:::practice{id="nx-cn-05-01-q01" view="row" title="Room for the application" depth="quick"}
:::

## Padding: why a frame may not be too short

Sometimes there is very little to send. You press one key in a remote session, and 1 byte has to travel. Why not send a tiny frame?

Remember the [short word and the long sentence](lesson:csma-cd): a sender notices a collision only **while it is still sending**. A tiny frame would be over too early. So Ethernet demands
at least 64 bytes, and fills short data up with zeros. This is **padding**.

:::machine{#fig-padding spec="cn-05-padding" depth="quick"}
:::

- 64 bytes less 18 leave 46. So the data field has **at least 46 bytes**.
- The receiver must throw the zeros away. Ethernet does not say how many there are, but the IP packet inside knows its own length.

**Rule:** $\text{padding} = \max(0,\ 46 - \text{data})$.

**Spot it:** “minimum frame size of 64 bytes”, “padding”, “small message over Ethernet”.

::::example{#ex-padding level="easy" title="A short message" depth="quick"}
An ARP message has 28 bytes. How much padding does it get, and how long is the frame?

:::step{why="The data field needs 46 bytes."}
$46 - 28 = 18$ bytes of padding
:::

:::answer
**18 bytes**, and a frame of $46 + 18 =$ **64 bytes**.
:::
::::

:::trick{#trick-46 title="Below 46 everything is equal" depth="quick"}
Compare the data with 46 first. Below it, stop computing: the frame has 64 bytes and takes the time of 84.

- **Works when:** you know everything that is inside the data field, IP and TCP headers too.
- **Fails when:** you compare the bytes of the application with 46. Add their headers first.
- **Example:** 10 bytes over TCP: $10 + 40 = 50$, so no padding.
:::

::::example{#ex-padding-none view="row" level="easy" title="Just enough" adds="at 46 bytes the padding ends" depth="quick"}
How much padding do 46 bytes of data get?

:::step{why="The limit itself is allowed."}
$46 - 46 = 0$
:::

:::answer
**None.** The frame has 64 bytes. With 47 bytes of data it has 65.
:::

:::machine{#fig-ex-46 spec="cn-05-ex-46" depth="quick"}
:::
::::

::::example{#ex-padding-key view="row" level="medium" title="One key press" adds="headers of the layers above count as data" depth="quick"}
One byte travels over TCP and IP, with 20 bytes of header each. How much padding, and which share of the wire time is your byte?

:::step{why="For Ethernet, the whole IP packet is data."}
$1 + 20 + 20 = 41$ bytes, so $46 - 41 = 5$ of padding
:::

:::answer
**5 bytes.** Your byte is **1 of 84**, about 1.2 %.
:::

:::machine{#fig-ex-key spec="cn-05-ex-key" depth="quick"}
:::
::::

::::example{#ex-padding-receiver view="row" level="gate" title="What does the receiver throw away?" adds="reading backwards: from the frame to the packet" depth="quick"}
A frame of 64 bytes arrives. The IP header inside says: total length 30. What is in the data field?

:::step{why="Take away header and CRC."}
$64 - 18 = 46$ bytes of data field
:::

:::answer
30 bytes of packet and **16 bytes of padding**. Only the length field of IP can tell them apart.
:::
::::

:::practice{id="nx-cn-05-01-q02" view="row" title="A small UDP message" depth="quick"}
:::

## MAC addresses

A name like “Asha's laptop” does not help a network card. It has to decide within a moment whether a frame is for it. So every card gets a **number**, already in the factory.

- It has **48 bits**, written as six bytes: `00:1a:2b:3c:4d:5e`.
- It is called the **MAC address**, or hardware address, or Ethernet address.
- No two cards should have the same one. How can thousands of makers agree on that? Each buys its own first half, and numbers its cards with the second.

:::machine{#fig-address spec="cn-05-address" depth="quick"}
:::

**Rule:** look at the lowest bit of the **first byte**. 0 means one card, 1 means a group. All 48 bits 1 is **broadcast**: everybody.

**Spot it:** “hardware address”, “unique”, “broadcast address”, “multicast”.

::::example{#ex-address level="medium" title="One or many?" depth="quick"}
Who takes a frame that is sent to `01:00:5e:00:00:fb`?

:::step{why="The first byte is 01."}
$01 = 0000\,0001$. The lowest bit is 1, so it is a group.
:::

:::answer
All cards that have **joined this group**. It is not a broadcast, because the bits are not all 1.
:::
::::

:::trick{#trick-second-digit title="Odd second digit: a group" depth="quick"}
Look only at the second hex digit. Odd (1, 3, 5, 7, 9, b, d, f) means a group, even means one card.

- **Works when:** the address is written in the usual way, `00:1a:…`.
- **Fails when:** you see the bits in the order of the wire. The lowest bit of each byte goes first, so look at the very first bit.
- **Example:** `33:33:…` is a group, `5e:10:…` is one card.
:::

::::example{#ex-address-maker view="row" level="easy" title="How many cards can a maker number?" adds="the size of the second half" depth="quick"}
A maker has bought one first half. How many cards can it number?

:::step{why="Three of the six bytes are free."}
$2^{24}$
:::

:::answer
**16,777,216.** A large maker buys more than one first half.
:::

:::machine{#fig-ex-maker spec="cn-05-ex-maker" depth="quick"}
:::
::::

::::example{#ex-address-local view="row" level="medium" title="An address that no maker gave" adds="the second lowest bit: set by hand" depth="quick"}
Your phone uses `da:4f:10:22:9c:01` on the Wi-Fi of a café. Has a maker given out this address?

:::step{why="The second digit is a, in bits 1010."}
The lowest bit is 0: one card. The next bit is 1: set locally.
:::

:::answer
**No.** The phone has made it up, so that nobody can follow it from one café to the next.
:::

:::machine{#fig-ex-local spec="cn-05-ex-local" depth="quick"}
:::
::::

::::example{#ex-address-move view="row" level="gate" title="A laptop moves" adds="unique does not mean: tells the place" depth="quick"}
A laptop moves from the network of a hostel to one in another city. Which of its addresses changes: MAC, IP, or both?

:::step{why="One comes from the factory, the other from the network."}
The MAC address belongs to the card. The IP address belongs to the place.
:::

:::answer
Only the **IP address**. That is why routers use it: a MAC address says **who**, but not **where**.
:::
::::

:::pyq{id="it-2004-it-27" view="row" title="How far is the address unique?" tests="fig-address" depth="quick"}
:::
:::practice{id="nx-cn-05-01-q03" view="row" title="Who can be a sender?" depth="quick"}
:::

## How many frames fit in a second?

You buy a box that must handle a 100 Mbps cable. How many frames a second can come at worst? The box has to decide something for **every** frame, so small frames are the hard case.

Think of cars that pass a gate. What counts is not only the length of a car, but also the distance to the next one. Ethernet has such a distance: 12 byte times of silence, the **gap**.

:::machine{#fig-rate spec="cn-05-rate" depth="quick"}
:::

**Rule:** $\text{frames per second} = \frac{R}{8 \, (8 + \text{frame} + 12)}$.

**Spot it:** “wire speed”, “inter-packet gap”, “packets per second”.

::::example{#ex-rate level="gate" title="The worst case at 100 Mbps" depth="quick"}
How many of the smallest frames can arrive in one second at 100 Mbps?

:::step{why="Preamble, frame, gap."}
$8 + 64 + 12 = 84$ bytes $= 672$ bits
:::

:::step{why="100 bits in each microsecond."}
$\frac{672}{100} = 6.72$ µs for each frame
:::

:::answer
$\frac{10^6}{6.72} \approx$ **148,809 frames a second**.
:::
::::

:::trick{#trick-share-time title="Share the time of one frame" depth="quick"}
Take the time of one smallest frame on one cable. Divide it by the number of cables that deliver at the same time.

- **Works when:** all of them receive at full speed, and one processor does all the work.
- **Fails when:** you also count the sending direction. A frame needs one decision, on its way in.
- **Example:** two cables at 100 Mbps: $\frac{6.72}{2} = 3.36$ µs.
:::

::::example{#ex-rate-large view="row" level="easy" title="With the largest frames" adds="long frames are easy for the box" depth="quick"}
How many frames with 1500 bytes of data arrive in a second at 100 Mbps?

:::step{why="1538 bytes of time for each."}
$\frac{1538 \cdot 8}{100} = 123.04$ µs
:::

:::answer
About **8,127**, 18 times fewer than with the smallest.
:::

:::machine{#fig-ex-rate-large spec="cn-05-ex-rate-large" depth="quick"}
:::
::::

::::example{#ex-rate-giga view="row" level="medium" title="At 1 Gbps" adds="the same frame, ten times faster" depth="quick"}
The cable now has 1 Gbps. How much time is there for each of the smallest frames?

:::step{why="Still 672 bits, but 1000 in each microsecond."}
$\frac{672}{1000} = 0.672$ µs
:::

:::answer
**0.672 µs**, or about 1.488 million frames a second.
:::

:::machine{#fig-ex-rate-giga spec="cn-05-ex-rate-giga" depth="quick"}
:::
::::

::::example{#ex-rate-ports view="row" level="gate" title="A switch with eight ports" adds="many cables, one processor" depth="quick"}
Eight full-duplex ports at 1 Gbps deliver the smallest frames without a pause. One processor looks at all of them. How long may it take for one frame?

:::step{why="Every 0.672 µs, eight frames come in."}
$\frac{0.672}{8}$
:::

:::answer
**0.084 µs**, that is 84 ns. The sending direction adds no decisions.
:::
::::

:::pyq{id="it-2006-cs-66" view="row" title="A router at wire speed" tests="trick-share-time" depth="quick"}
:::
:::practice{id="nx-cn-05-01-q04" view="row" title="Frames of middle size" depth="quick"}
:::
:::practice{id="nx-cn-05-01-q05" view="row" title="Many small messages" depth="quick"}
:::

## The whole picture

You press a key in a remote session. One byte sets out:

- TCP and IP add 40 bytes, because they have questions of their own. Now it is a packet of 41 bytes.
- Ethernet puts the **addresses** and the **type** in front, 5 bytes of **padding** and the **CRC** behind.
- On the wire, 8 bytes wake the receiver, then the frame follows, then a **gap**.
- The receiving card compares the address, checks the CRC, looks at the type, and hands the packet to IP.

84 byte times for one key. At 100 Mbps this is over in 6.72 µs.

:::summary{#summary title="On one screen" depth="quick"}
- A frame answers four questions: for whom, from whom, what is inside, arrived whole?
- Frame = data + 18 bytes. Data: 46 to 1500, so frames of 64 to 1518.
- Too little data is filled up to 46, so that collisions are noticed.
- On the wire add 8 of preamble and 12 of gap: 84 to 1538.
- A MAC address says who, not where. Second digit odd: a group. All ones: everybody.
- Frames a second = rate / bits on the wire. The smallest frames are the hard case.
:::

Next: [who sees the frame](lesson:hubs-and-switches).
