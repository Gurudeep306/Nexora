---
id: tcp-segment
subject: cn
chapter: tcp-and-udp
title: The TCP segment
order: 3
prerequisites: [encapsulation]
pyq_topics: [cn/transport]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/bytes.ts and worked out again by _checks/cn/_ch10_segment.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 9293, Transmission Control Protocol, sections 3.1, 3.4, 3.7 and 3.10.7.4."
updated: "2026-12-24"
---

You download a photo of 3 MB. It crosses the Internet in about 2,000 pieces. Some take another way, some come twice, one is lost. Still not one dot of the photo is wrong. How are the pieces put together again?

**In the GATE 2027 syllabus.** The numbers of this lesson are used in all the others of the chapter.

:::why{#why}
- **The problem:** A program wants to write 3 MB and read the same 3 MB at the other end. The network carries only small packets, and promises nothing about order or loss.
- **The obvious way:** Cut the data into packets and count them: 1, 2, 3.
- **Where it hurts:** When a packet is repeated, TCP may cut it differently: smaller, or together with new data. Then packet number 7 is no longer the same packet.
- **The idea:** Number the **bytes**. However they are packed, byte 5000 is always byte 5000.
:::

:::terms{#terms}
- **Byte stream:** What the program sees: one long row of bytes without any borders, as in a file.
- **Segment:** A piece of the stream with a TCP header in front.
- **Sequence number (SEQ):** The number of the first byte in this segment.
- **ACK number:** The number of the next byte the receiver wants.
- **MTU:** The largest packet a link takes. Ethernet: 1500 bytes.
- **MSS:** The largest amount of data in one segment.
:::

## A book sent in envelopes

You want to send a friend 300 pages, and no envelope holds more than 100.

:::machine{#fig-pages spec="cn-10-story-pages" depth="quick"}
:::

- Without numbers neither the order nor a gap can be seen.
- Numbers on the **envelopes** break as soon as you pack differently.
- Numbers on the **pages** always fit.

## What a header must contain

Now write on the envelope what the other side needs, and ask what would go wrong without it:

1. **Two ports.** Without them: the right machine, but the wrong program.
2. **SEQ.** Without it: no order and no gap to see.
3. **ACK number.** Without it the sender never learns what has arrived.
4. **Window.** Without it a fast sender floods a slow receiver.
5. **Flags** such as SYN and FIN. Without them nobody knows where the conversation begins and ends.
6. **Checksum.** Without it damaged bytes look like good ones.

Every field is there because something fails without it. Together they are 20 bytes.

:::intuition{#picture title="Keep this picture" depth="quick"}
A long tape measure with one byte at each mark. A segment is a snippet that says where on the tape it begins. The ACK is a finger on the tape: “complete up to here, go on from this mark”.
:::

:::world{#world}
- **See it yourself:** The free program Wireshark shows every segment of your computer with `Seq`, `Ack` and `Len`. By default it begins to count at 0, to make reading easier.
- **1460:** This length appears again and again there. It is 1500 − 20 − 20, a full segment on Ethernet with no options.
- **Resuming a download:** A browser can go on from the middle for the same reason: bytes have fixed places.
:::

## What can the application hand over?

**Picture it:** your program writes 10 bytes, then 5,000, then 1. How many segments is that? You cannot say, and that is the point.

A program writes into a stream, as into a file. TCP decides where to cut it.

:::machine{#fig-pieces spec="cn-10-pieces" depth="quick"}
:::

The largest piece is called MSS, the maximum segment size. It is what a frame leaves for data.

:::machine{#fig-mss spec="cn-10-mss" depth="quick"}
:::

**Rule:** $\text{MSS} = \text{MTU} - 20 - 20$, for IPv4 and TCP without options. A write may have any size.

::::example{#ex-mss level="medium" title="From MTU to segments" depth="quick"}
An Ethernet link has an MTU of 1500 bytes. A program writes 5000 bytes at once. How many segments carry them, and how large is the last one?

:::step{why="Both headers travel inside the 1500 bytes."}
MSS = 1500 − 20 − 20 = 1460 bytes.
:::

:::step{why="Three full segments take 3 × 1460 = 4380 bytes."}
5000 − 4380 = 620 bytes are left.
:::

:::answer
**4 segments**, the last with **620 bytes**. Check: 3 × 1460 + 620 = 5000.
:::
::::

**Spot it:** “maximum size of data”, “MSS”, “byte stream”, “message boundaries”.

:::trick{#trick-any-size title="Whose limit is it?" depth="quick"}
Name the layer that the question asks about. 1500 belongs to Ethernet, 65535 to an IP packet, MSS to a segment. The program has **no** limit.

- **Works when:** the program uses TCP.
- **Fails when:** it uses UDP. There a write is one datagram, and it must fit: at most 65507 bytes with IPv4.
- **Example:** “largest data that the application can pass to TCP”: any size.
:::

::::example{#ex-pieces-tiny view="row" level="easy" title="Many small writes" adds="several writes can share a segment" depth="quick"}
A program writes 100 bytes, eight times in a row, faster than TCP can send. MSS is 1460. How many segments are needed?

:::step{why="The writes run together into one stream of 800 bytes."}
800 is less than 1460.
:::

:::answer
**One** is enough. The number of writes does not count.
:::

:::machine{#mv-pieces-tiny spec="cn-10-ex-pieces-tiny" depth="quick"}
:::
::::

::::example{#ex-pieces-big view="row" level="medium" title="Two writes, four segments" adds="a segment can hold the end of one write and the start of the next" depth="quick"}
Writes of 1500 and 3500 bytes, MSS 1460. In which segment does the second write begin?

:::step{why="The first segment takes 1460 bytes."}
40 bytes of the first write are left.
:::

:::step{why="They open the second segment."}
The other 1420 bytes there belong to the second write.
:::

:::answer
In the **second** one, after 40 bytes. The receiver cannot see this border.
:::

:::machine{#mv-pieces-big spec="cn-10-ex-pieces-big" depth="quick"}
:::
::::

::::example{#ex-mss-share view="row" level="gate" title="What share is data?" adds="the price of the headers" depth="quick"}
MSS is 1460. Each packet also has 40 bytes of IP and TCP headers and 18 bytes of Ethernet header and trailer. Which part of the bytes sent is
data, for full segments and for segments with 1 byte of data?

:::step{why="Everything that travels: data, 40, 18."}
1460 / 1518 = 0.962.
:::

:::step{why="Ethernet fills a payload under 46 bytes up to 46."}
1 byte of data makes 41 bytes, padded to 46: 1 / 64 = 0.016.
:::

:::answer
**96.2 %** against **1.6 %**. That is why TCP likes full segments.
:::
::::

:::pyq{id="cse-2008-cs-14" view="row" title="The largest write" tests="trick-any-size" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q01" view="row" title="Writes, reads and segments" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q02" view="row" title="Segments for a file" depth="quick"}
:::

## Numbers count bytes

**Picture it:** you see two segments of one download, one after the other, and want to know how much data the first one carried. The header has no field for this. But it has something as good.

Every **byte** has a number, not every segment. The header names only the number of its first byte.

:::machine{#fig-count spec="cn-10-count" depth="quick"}
:::

**Rule:** $\text{ACK} = \text{SEQ} + \text{data}$, the next byte wanted.

**Rule:** $\text{data} = \text{SEQ}_{\text{next}} - \text{SEQ}$, for two segments sent one after the other.

Both rules say the same: where one piece ends, the next begins. If 500 bytes begin at 1000, their last is 1499, and 1500 is next.

::::example{#ex-count level="medium" title="Both directions of the rule" depth="quick"}
A segment has SEQ 2400 and carries 600 bytes. The one after it has SEQ 3000, the one after that SEQ 3250. Find the ACK for the first one, and the
size of the second.

:::step{why="Bytes 2400 to 2999 have arrived."}
ACK = 2400 + 600 = 3000.
:::

:::step{why="Between two SEQ numbers lies the data of the first."}
data = 3250 − 3000 = 250 bytes.
:::

:::answer
**ACK 3000**; **250 bytes**. Check: the ACK is the SEQ of the next segment.
:::
::::

**Spot it:** a sequence number with a size, or two sequence numbers in a row.

:::trick{#trick-subtract title="Subtract two SEQ numbers" depth="quick"}
The data of a segment is the SEQ after it minus its own SEQ. Do not add or take away 1.

- **Works when:** the second segment follows the first directly, in the same direction.
- **Fails when:** the first one has SYN or FIN: it uses one more number. Then the difference is data + 1.
- **Example:** 230 and 290: the first has 60 bytes, numbers 230 to 289.
:::

::::example{#ex-count-back view="row" level="easy" title="Three segments from 5000" adds="one ACK for several segments" depth="quick"}
Segments of 1000, 1000 and 500 bytes start at SEQ 5000. The receiver sends a single ACK at the end. Which number?

:::step{why="All 2500 bytes are here, without a gap."}
5000 + 2500 = 7500.
:::

:::answer
**7500**. ACKs are cumulative: this one covers all three.
:::

:::machine{#mv-count-back spec="cn-10-ex-count-back" depth="quick"}
:::
::::

::::example{#ex-count-zero view="row" level="medium" title="The first byte is number 0" adds="the last byte is one less than the ACK" depth="quick"}
Data starts at number 0, in segments of 536, 536 and 100 bytes. Which numbers have the bytes of the last segment?

:::step{why="Two segments lie before it."}
It starts at 1072.
:::

:::step{why="100 bytes, the first one included."}
It ends at 1072 + 100 − 1 = 1171.
:::

:::answer
**1072 to 1171**. The ACK after it is 1172.
:::

:::machine{#mv-count-zero spec="cn-10-ex-count-zero" depth="quick"}
:::
::::

::::example{#ex-count-two-way view="row" level="gate" title="Two streams in one connection" adds="each side counts its own bytes" depth="quick"}
A sends a segment with SEQ 800, ACK 4000 and 120 bytes. B answers with 50 bytes in one segment, and A confirms with a bare ACK. Give SEQ and ACK of both.

:::step{why="B sends the byte that A wants next, and confirms A's 120 bytes."}
B: SEQ 4000, ACK 920.
:::

:::step{why="A's next own byte is 920. It has received 50 bytes from 4000 on."}
A: SEQ 920, ACK 4050.
:::

:::answer
B: **4000, 920**. A: **920, 4050**. The ACK of one side is the SEQ of the other.
:::
::::

:::pyq{id="it-2004-it-28" view="row" title="What gets a number?" tests="trick-subtract" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q03" view="row" title="The ACK for the answer" depth="quick"}
:::

## What does the ACK say after a hole?

**Picture it:** five pieces were sent and the second is lost. The other four are fine. What shall the receiver answer to the third: “got the third”? Then the sender would need a list of all that is still open.

ACK n is a promise: **everything** before n is here. So it cannot move past a hole, even when later bytes have arrived.

:::machine{#fig-hole spec="cn-10-hole" depth="quick"}
:::

**Rule:** the ACK number is the first byte that is missing. Segments behind the hole are kept, and each of them brings the same ACK again.

::::example{#ex-hole level="medium" title="Four ACKs" depth="quick"}
Segments of 500 bytes with SEQ 1001, 1501, 2001 and 2501 are sent. The second is lost and sent again at the end. Which ACKs does the receiver send?

:::step{why="Bytes 1001 to 1500 are here."}
ACK 1501.
:::

:::step{why="Byte 1501 is still the first one missing, each time."}
ACK 1501, ACK 1501.
:::

:::step{why="The hole is closed. The two kept segments count at once."}
ACK 3001.
:::

:::answer
**1501, 1501, 1501, 3001**.
:::
::::

**Spot it:** “the first segment was lost, the second one received”, or segments out of order.

:::trick{#trick-hole title="Point at the first empty place" depth="quick"}
Draw the segments that arrived as boxes on a line. Put a finger on the first empty place: its number is the ACK.

- **Works when:** the receiver sends plain ACKs, as in every GATE question so far.
- **Fails when:** the question asks what is **stored**. That includes the boxes behind the hole.
- **Example:** 230 lost, 290 received: the finger stands at 230.
:::

::::example{#ex-hole-first view="row" level="easy" title="The very first one is lost" adds="the ACK repeats what was said before" depth="quick"}
Two segments of 60 bytes have SEQ 230 and 290. The first is lost. Which ACK follows the second?

:::step{why="Byte 230 is still missing."}
The receiver says again what it wants.
:::

:::answer
**230**. When the lost one comes, the answer is 350.
:::

:::machine{#mv-hole-first spec="cn-10-ex-hole-first" depth="quick"}
:::
::::

::::example{#ex-hole-mid view="row" level="medium" title="Two kept behind the hole" adds="how far the ACK jumps" depth="quick"}
Five segments of 1000 bytes start at 3000. The third is lost, then sent again. By how much does the last ACK grow?

:::step{why="Bytes 3000 to 4999 are here; 5000 is missing."}
The ACK stands at 5000.
:::

:::step{why="Segments 4 and 5 are kept. The third one closes the hole."}
The ACK is now 8000.
:::

:::answer
By **3000**, although only 1000 bytes arrived just now.
:::

:::machine{#mv-hole-mid spec="cn-10-ex-hole-mid" depth="quick"}
:::
::::

::::example{#ex-hole-two view="row" level="gate" title="Two holes" adds="the ACK stops at each hole" depth="quick"}
Six segments of 100 bytes start at 0. Numbers 2 and 5 are lost, and come again in this order after all the others. List all six ACKs.

:::step{why="1, 3, 4, 6 arrive. Byte 100 is missing from the second one on."}
100, 100, 100, 100.
:::

:::step{why="Segment 2 fills the first hole; 3 and 4 were kept. Next missing: 400."}
400.
:::

:::step{why="Segment 5 fills the last hole."}
600.
:::

:::answer
**100, 100, 100, 100, 400, 600**.
:::

:::machine{#mv-hole-two spec="cn-10-ex-hole-two" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-14" view="row" title="Data and ACK after a loss" tests="trick-hole" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q04" view="row" title="ACKs with two losses" depth="quick"}
:::

## Reading a header

**Picture it:** a program shows you a captured packet as a row of hex digits. Somewhere in it is the port, somewhere the ACK number. No labels, no commas. How does the machine find its way?

The header has 20 bytes and up to 40 bytes of options. Each field has a fixed place, so you count bytes.

:::machine{#fig-dump spec="cn-10-dump" depth="quick"}
:::

**Rule:** $\text{header} = 4 \times \text{HLEN}$ bytes. HLEN has 4 bits, so the header has 20 to 60 bytes.

Read HLEN as “how many rows of 4 bytes”. The smallest is 5 rows, the largest 15. Data begins right after them.

::::example{#ex-dump level="medium" title="Where does the data begin?" depth="quick"}
Bytes 12 and 13 of a TCP header are `80 10`. How long is the header, how many bytes are options, and which flags are set?

:::step{why="The first digit is the length, in words of 4 bytes."}
8 × 4 = 32 bytes.
:::

:::step{why="20 bytes are fixed."}
32 − 20 = 12 bytes of options.
:::

:::step{why="Hex 10 is 01 0000 in the last six bits: URG ACK PSH RST SYN FIN."}
Only ACK.
:::

:::answer
**32 bytes**, **12** of them options, flag **ACK**. The data begins at byte 32.
:::
::::

**Spot it:** a row of hex digits, “header length field”, or a question about flags.

:::trick{#trick-byte-13 title="Byte 13 in one look" depth="quick"}
Learn four values: 02 is SYN, 12 is SYN+ACK, 10 is ACK, 11 is FIN+ACK. PSH adds 8, RST is 04.

- **Works when:** you count the bytes of the **TCP** header from 0.
- **Fails when:** the dump begins with the IP header. Then skip its length first: 20 bytes if it begins with 45.
- **Example:** `50 18`: 20 bytes of header, ACK and PSH.
:::

::::example{#ex-dump-syn view="row" level="easy" title="Which segment is this?" adds="options in a SYN" depth="quick"}
`D431 01BB 00002710 00000000 7002 FAF0 …` What kind of segment is it, and to which port does it go?

:::step{why="Byte 13 is 02."}
SYN alone: a request for a connection.
:::

:::step{why="Bytes 2 and 3 are 01BB."}
1 × 256 + 187 = 443.
:::

:::answer
A **SYN to port 443**, with first number 10000 and 8 bytes of options.
:::

:::machine{#mv-dump-syn spec="cn-10-ex-dump-syn" depth="quick"}
:::
::::

::::example{#ex-dump-synack view="row" level="medium" title="The answer to it" adds="the ports change places" depth="quick"}
The answer has bytes 8 to 13 `00 00 27 11 60 12`. Does it accept the SYN with number 10000?

:::step{why="Hex 2711 is 10001."}
It wants the number after the SYN.
:::

:::step{why="Byte 13 is 12, that is SYN and ACK."}
The other side shows its own number too.
:::

:::answer
**Yes**, SYN+ACK with ack 10001. Its header has 6 × 4 = 24 bytes.
:::

:::machine{#mv-dump-synack spec="cn-10-ex-dump-synack" depth="quick"}
:::
::::

::::example{#ex-dump-ip view="row" level="gate" title="How much data is in the packet?" adds="TCP has no field for its data length" depth="quick"}
An IPv4 packet has total length 1052 and header length field 5. In the TCP header, the length field is 8. How many bytes of data does the segment carry?

:::step{why="Both length fields count words of 4 bytes."}
IP header 20 bytes, TCP header 32 bytes.
:::

:::step{why="The rest of the packet is data."}
1052 − 20 − 32 = 1000.
:::

:::answer
**1000 bytes**. TCP gets this from the IP layer: its own header does not say it.
:::
::::

:::practice{id="nx-cn-10-03-q05" view="row" title="From total length to ACK" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q06" view="row" title="Read the flags" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- TCP carries a stream of bytes. Writes may have any size, and their borders are lost.
- MSS = MTU − 40: data only, without options. Each side names it in its SYN.
- Numbers count bytes. ACK = SEQ + data; data = next SEQ − SEQ. SYN and FIN use one number each.
- ACK n: everything before n is here. It stays at the first hole and jumps when the hole is closed.
- Header: 4 × HLEN bytes, from 20 to 60. Byte 13 has the flags: 02 SYN, 12 SYN+ACK, 10 ACK, 11 FIN+ACK.
:::

Next: [Opening and closing a connection](lesson:tcp-connection).
