---
id: encapsulation
subject: cn
chapter: layers-and-switching
title: Wrapping, unwrapping and who opens what
order: 2
prerequisites: [layer-jobs]
pyq_topics: [cn/layering]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cn/layering); every key derived again in _checks/cn/ch01_pyqs.py."
  - "Field sizes checked against RFC 791, RFC 8200, RFC 768, RFC 9293 and IEEE 802.3."
updated: "2026-12-24"
---

You send a friend the two letters “hi”. More than 60 bytes leave your laptop. Who added the others, and who needs them?

You know the [five layers](lesson:layer-jobs) now. This lesson follows what they write on your data: who puts it on, who reads it, who takes it off, and how much of the wire it costs.

Scope: **GATE 2027** (principles of layering).

:::why{#why}
- **The problem:** Your two letters reach a router together with the packets of thousands of strangers. Nothing in the letters “hi” says where they want to go.
- **The obvious way:** One big label in front, with everything on it that anybody may need.
- **Where it hurts:** Every machine on the way must then understand all of it. And when a new kind of cable needs a new address, the label changes for the whole world.
- **The idea:** Each layer writes a small label of its own. Only the same layer on the other side reads it.
:::

:::terms{#terms}
- **Header:** The label a layer puts in front of the data.
- **Trailer:** A label behind the data. Ethernet has one: the check that finds damage.
- **Payload:** What a layer was given to carry. It does not look inside.
- **Encapsulation:** The wrapping itself, header after header.
- **MAC address:** The number of a network card. It leads as far as the next router.
- **IP address:** The number of a host. It is used on the whole way.
- **Port:** The number of a process on its host.
:::

## A letter does not travel alone

The post had the same problem long ago, and solved it with two labels.

:::machine{#fig-bag spec="cn-01-story-bag" depth="quick"}
:::

- The **envelope** has the address for the whole way. Nobody changes it.
- The **bag** has the label for one road. At each office the old bag comes off and a new one goes on.
- What was wrapped last is opened first.

## Wrap “hi” yourself

Start with the bare letters. Each time something fails, one more label comes in front.

1. **Only “hi”.** *Fails:* it reaches your friend’s laptop, where 20 programs run. Which one should get it?
2. **Add port numbers.** That is the work of the transport layer. *Fails:* the routers do not know which laptop is meant.
3. **Add the addresses of both hosts.** That is the network layer. *Fails:* several machines hear your Wi-Fi. Which of them should take it now?
4. **Add the address of the next machine**, and a check behind the data. That is the data link layer.
5. **At the first router** this last label has done its work. It comes off, and a new one for the next link goes on. The labels inside stay as they are.

:::intuition{#picture title="Keep this picture" depth="quick"}
An envelope in a bag. The bag is for one road, the envelope for the whole way, and the words inside are only for the reader.
:::

:::world{#world}
- **Wireshark:** This free program shows every packet of your machine unfolded: Ethernet, then IP, then TCP, then the data. It is the order of the wrapping.
- **At home:** A page comes to your router over glass fibre and goes on by Wi-Fi. The outer label is new, the IP packet inside goes on.
- **VPN:** It puts a whole IP packet inside another one. The outer addresses lead to the VPN server, and the inner ones to the real target.
:::

## What is the unit called here?

**Picture it:** a parcel in a shop is “the order”. In the lorry it is “the freight”. It is the same thing with another cover, and each trade has its own word for it.

- On the way down each layer puts its header before what it was given and **never looks inside**.
- With each header the unit gets a new name. So when somebody says “frame”, you know at which layer they are.

:::machine{#fig-sink spec="cn-01-sink" depth="quick"}
:::

**Rule:** message, segment, packet, frame, bits. UDP's unit is called a datagram, and so is IP's in many papers.

Read it from the inside to the outside: the program has a message, and each step down adds one label. Nothing is taken away until the other side.

::::example{#ex-unit level="easy" title="Name it at three places" depth="quick"}
What is the unit called when (1) TCP gives it to IP, (2) IP gives it to Ethernet, (3) it is on the cable?

:::step{why="It has a TCP header and nothing outside it."}
(1) A **segment**.
:::

:::step{why="Now an IP header is in front."}
(2) A **packet**.
:::

:::step{why="Ethernet put a header in front and a check behind."}
(3) A **frame**, sent as bits.
:::

:::answer
Segment, packet, frame.
:::
::::

**Spot it:** “PDU”, “protocol data unit”, or segment, datagram and frame as options.

:::trick{#trick-outer-header title="The outermost header gives the name" depth="quick"}
Look at the first header on the wire side. Its layer names the unit.

- **Works when:** the question says which headers are on.
- **Fails when:** you name the unit by what is deep inside. A frame that carries a TCP segment is still a frame.
- **Example:** outermost is IP: a packet. No header at all: a message.
:::

::::example{#ex-unit-size view="row" level="easy" title="100 bytes on their way down" adds="follow the size, not only the name" depth="quick"}
A program sends 100 bytes over UDP, IPv4 and Ethernet. How long are datagram, packet and frame?

:::step{why="UDP's header has 8 bytes, IP's 20."}
100 + 8 = 108, and 108 + 20 = 128.
:::

:::step{why="Ethernet has 14 bytes in front and 4 behind."}
128 + 18 = 146.
:::

:::answer
**108, 128 and 146 bytes.**
:::

:::machine{#fig-ex-unit-size spec="cn-01-ex-udp" depth="quick"}
:::
::::

::::example{#ex-unit-back view="row" level="medium" title="From the frame back to the data" adds="unwrapping backwards gives the size of the data" depth="quick"}
An Ethernet frame of 558 bytes, check included, carries TCP over IPv4 without options. How much data is inside?

:::step{why="The receiver takes the headers off, the outermost first."}
558 − 18 = 540, then 540 − 20 = 520, then 520 − 20 = 500.
:::

:::answer
**500 bytes.**
:::

:::machine{#fig-ex-unit-back spec="cn-01-ex-500" depth="quick"}
:::
::::

::::example{#ex-unit-true view="row" level="gate" title="Three statements on wrapping" adds="a layer never reads what is inside its own unit" depth="quick"}
Which are true? (i) IP carries a TCP segment and a UDP datagram in the same way. (ii) The physical layer adds a header.
(iii) TCP's header lies closer to the data than IP's.

:::step{why="IP does not look inside its load. It only names it in the protocol field."}
(i) is true.
:::

:::step{why="The physical layer sends bits."}
(ii) is false.
:::

:::step{why="TCP wrapped first."}
(iii) is true.
:::

:::answer
**(i) and (iii).**
:::
::::

:::pyq{id="cse-2012-cs-10" view="row" title="The unit of the application layer" tests="fig-sink,trick-outer-header" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q01" view="row" title="How long is the frame?" depth="quick"}
:::

## A router opens, a switch only looks

Now follow the wrapped data along the way. The frame is made for one link, like the bag. The packet inside is made for the whole way, like the envelope.

:::machine{#fig-wrap spec="cn-01-wrap" depth="quick"}
:::

So the **MAC addresses change** at every router and the **IP addresses stay** (only NAT changes them). A switch changes neither.

## How often is each layer visited?

**Picture it:** you travel from Delhi to Chennai and change twice. You get on three times and off three times: that belongs to the **roads**. Somebody looks at your ticket in Delhi, at both changes and in Chennai:
that belongs to the **places**.

- A router must open the frame, because the address of the host is inside. Then it wraps a new one.
- So each router handles the frame **twice**, in and out, and looks at the packet **once**. Walk along the path and count:

:::machine{#fig-visits spec="cn-01-visits" depth="quick"}
:::

**Rule:** with r routers, network **r + 2** times and data link **2(r + 1)** times.

The first number counts machines: r routers and the two hosts. The second counts ends of links: r routers cut the way into r + 1 links, and each link has two ends.

::::example{#ex-visits level="medium" title="Three routers" depth="quick"}
A packet goes from S through three routers to D. How often is each layer visited?

:::step{why="Each machine with a network layer uses it once."}
Network: S, three routers, D: 5.
:::

:::step{why="Each link has two ends, and there are 4 links."}
Data link: 2 × 4 = 8.
:::

:::answer
**5 and 8.**
:::
::::

:::trap{#trap-router-once title="A router is one machine with two links"}
In by one link, out by another: that is **two** visits to data link and **one** to network. Counting one each gives r + 2 for both.
:::

**Spot it:** “how many times does the packet visit the network layer and the data link layer?”

:::trick{#trick-link-ends title="Count link ends, not machines" depth="quick"}
Draw the path. Data link visits are the ends of the links: twice the number of links. Network visits are the machines that route or are hosts.

- **Works when:** every machine between the hosts is a router, a switch or a bridge.
- **Fails when:** you count a switch as a router. It adds a link, so 2 data link visits, but no network visit.
- **Example:** S, R, D: 2 links, so 4 and 3.
:::

::::example{#ex-visits-none view="row" level="easy" title="No router at all" adds="the smallest path already has two visits of each" depth="quick"}
Two hosts are joined by one cable. How often are network and data link visited?

:::step{why="Two machines, one link with two ends."}
Network 2, data link 2.
:::

:::answer
**2 and 2.** The rule with r = 0 says the same.
:::

:::machine{#fig-ex-visits-none spec="cn-01-ex-visits0" depth="quick"}
:::
::::

::::example{#ex-visits-switch view="row" level="medium" title="A switch on the way" adds="a switch adds data link visits only" depth="quick"}
The path is S, switch, R1, R2, D. How often is each layer visited?

:::step{why="The switch has no network layer for this packet."}
Network: S, R1, R2, D: 4.
:::

:::step{why="There are 4 links."}
Data link: 8.
:::

:::answer
**4 and 8.** Without the switch it was 4 and 6.
:::

:::machine{#fig-ex-visits-switch spec="cn-01-ex-visits-sw" depth="quick"}
:::
::::

::::example{#ex-visits-back view="row" level="gate" title="From the visits to the path" adds="the two counts together tell how many switches there are" depth="quick"}
A packet visited the network layer 5 times and the data link layer 12 times. How many routers and switches did it pass?

:::step{why="Network visits are routers and the two hosts."}
5 − 2 = 3 routers.
:::

:::step{why="Two link ends make one link; machines are one more than links."}
6 links, so 7 machines. 7 − 2 hosts − 3 routers = 2.
:::

:::answer
**3 routers and 2 switches.**
:::
::::

:::pyq{id="cse-2013-cs-14" view="row" title="Two routers on the way" tests="fig-visits,trick-link-ends" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q02" view="row" title="Visits with a switch in between" depth="quick"}
:::

## Which field, and how long?

**Picture it:** the makers of a form must decide how many boxes to print for a phone number. Too few, and some people cannot fill it in. Too many, and every form in the
world wastes paper.

- A header has the same problem. A field of $n$ bits can name $2^n$ things and no more.
- So a field is as long as what it must count or name. Learn it together with **the machine that reads it**.

:::machine{#fig-fields spec="cn-01-fields" depth="quick"}
:::

**Rule:** 48 MAC, 32 IPv4, 128 IPv6, 16 port, 32 TCP sequence number, 8 TTL and protocol.

One bit more doubles what a field can name. IPv4 has 32 bits for about 4.3 billion addresses, fewer than there are people. IPv6 took 128, so that this does not happen again.

::::example{#ex-field level="easy" title="How many ports are there?" depth="quick"}
How many different port numbers can a host use with TCP?

:::step{why="A field of n bits holds 2 to the power n values."}
The port field has 16 bits: $2^{16}$ = 65,536.
:::

:::answer
**65,536**, from 0 to 65,535.
:::
::::

**Spot it:** a table of fields and lengths in bits.

:::trick{#trick-odd-length title="The odd length settles it" depth="quick"}
Among the lengths in a matching question, 48 belongs only to a MAC address and 128 only to IPv6. Fix those first.

- **Works when:** 48 or 128 is in the list.
- **Fails when:** you stop there and 32 is asked twice: an IPv4 address and a TCP sequence number both have it.
- **Example:** 48 goes to MAC. Only options with that pair stay.
:::

::::example{#ex-field-addr view="row" level="easy" title="Three addresses in one frame" adds="each address belongs to one layer" depth="quick"}
Which three kinds of address are in a frame that carries TCP over IPv4, and how long is one of each?

:::step{why="One for the link, one for the host, one for the process."}
MAC 48, IPv4 32, port 16.
:::

:::answer
**48, 32 and 16 bits.** Each is there twice: source and destination.
:::

:::machine{#fig-ex-field-addr spec="cn-01-ex-addr" depth="quick"}
:::
::::

::::example{#ex-field-six view="row" level="medium" title="From IPv4 to IPv6" adds="a longer address does not make the other fields longer" depth="quick"}
The address grew from 32 to 128 bits. How long is Next Header, the field that took the place of Protocol?

:::step{why="It still only names what comes next, and 256 names are enough."}
8 bits, as before.
:::

:::answer
**8 bits.**
:::

:::machine{#fig-ex-field-six spec="cn-01-ex-six" depth="quick"}
:::
::::

::::example{#ex-field-sum view="row" level="gate" title="How many address bits?" adds="source and destination both count" depth="quick"}
How many bits of an Ethernet frame with UDP over IPv4 are MAC addresses, IP addresses and ports?

:::step{why="Each kind appears for the source and the destination."}
2 × 48 + 2 × 32 + 2 × 16 = 96 + 64 + 32.
:::

:::answer
**192 bits**, or 24 bytes.
:::
::::

:::pyq{id="cse-2018-cs-13" view="row" title="Match four fields with their lengths" tests="fig-fields,trick-odd-length" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q03" view="row" title="Who reads which field?" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q04" view="row" title="Two fields of the same length" depth="quick"}
:::

## How much of the wire is payload?

**Picture it:** somebody sends you a pen in a box the size of a shoe. The lorry is full, and most of what it carries is cardboard. Sending ten pens in the same box costs no more.

- Headers travel like data and take the same time on the wire.
- They are equally long for one byte and for a thousand. So small packets waste the most.
- The useful share is data over everything:

:::machine{#fig-share spec="cn-01-share" depth="quick"}
:::

**Rule:** share = D / (D + O), with O the sum of **all** headers and trailers.

For a large D the share comes close to 1. For D = O it is one half. It never gets to 1, because every packet pays for its headers.

::::example{#ex-share level="medium" title="Rate for the data" depth="quick"}
Packets carry 1000 bytes of data under TCP, IP and Ethernet (20, 20 and 18 bytes). How much data passes a 10 Mbps link each second?

:::step{why="Every packet costs 58 bytes more than its data."}
Share = 1000 / 1058 = 94.5%.
:::

:::step{why="This share of the rate is left for data."}
0.945 × 10 Mbps.
:::

:::answer
About **9.45 Mbps**.
:::
::::

:::trap{#trap-preamble title="The preamble is not in the 18 bytes"}
Before each frame Ethernet sends 8 bytes of preamble. Headers and check are 14 + 4 = 18. Count the 8 only if the question speaks of them.
:::

**Spot it:** “overhead”, “efficiency”, “percentage of the bandwidth used for data”.

:::trick{#trick-one-over title="Work with the waste" depth="quick"}
If the headers are small beside the data, the waste is about O / D. Subtract it from 1.

- **Works when:** O is below a tenth of D and the options are not close.
- **Fails when:** the packet is small. With D = O it says 0%, and the share is 50%.
- **Example:** 20 over 1000 is 2%, so about 98% (exactly 98.04%).
:::

::::example{#ex-share-key view="row" level="easy" title="One key press" adds="a tiny payload wastes almost everything" depth="quick"}
A terminal sends one byte in a TCP segment over IPv4 (20 + 20 bytes). What share of the packet is data?

:::step{why="The headers do not shrink with the data."}
1 / 41.
:::

:::answer
About **2.4%**.
:::

:::machine{#fig-ex-share-key spec="cn-01-ex-key" depth="quick"}
:::
::::

::::example{#ex-share-half view="row" level="medium" title="When is half of it data?" adds="asked backwards: from the share to the size" depth="quick"}
Headers are 40 bytes. How much data gives a share of at least 80%?

:::step{why="Four parts data need one part header."}
D / (D + 40) ≥ 0.8 gives 0.2 D ≥ 32.
:::

:::answer
**160 bytes.**
:::

:::machine{#fig-ex-share-half spec="cn-01-ex-160" depth="quick"}
:::
::::

::::example{#ex-share-layers view="row" level="gate" title="n layers, h bytes each" adds="overhead grows with the number of layers" depth="quick"}
A message of M bytes passes n layers and each adds a header of h bytes. What fraction of the link carries headers?

:::step{why="Every layer wraps everything above it, once."}
Headers: nh. All: M + nh.
:::

:::answer
**nh / (M + nh).** With M = 480, n = 6 and h = 20: 120 / 600 = 20%.
:::
::::

:::practice{id="nx-cn-01-02-q05" view="row" title="Overhead of a voice packet" depth="quick"}
:::

:::summary{title="On one screen"}
- Down: each layer adds its header in front and never looks inside. Up: last on, first off.
- Message, segment, packet, frame, bits. The outermost header gives the name.
- A router writes a new frame: MAC addresses change on each routed link, IP addresses stay.
- Visits with r routers: network r + 2, data link 2 × links.
- 48 MAC, 32 IPv4, 128 IPv6, 16 port, 32 sequence number, 8 TTL.
- Useful share = D / (D + O).
:::

Next: [The four delays](lesson:delay).
