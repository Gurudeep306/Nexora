---
id: checksum
subject: cn
chapter: framing-and-errors
title: The Internet checksum
order: 6
prerequisites: [crc]
pyq_topics: [cn/datalink]
est_minutes: 22
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch03_lessons.py, ch03_practice.py and ch03_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch03_pyqs.py."
  - "RFC 1071, Computing the Internet Checksum; RFC 1141 for the change of a single field."
  - "Fields checked against RFC 791 (IPv4), RFC 768 (UDP), RFC 9293 (TCP) and IEEE 802.3."
updated: "2026-12-23"
---

Every link on the way tests its frames with a [CRC](lesson:crc). Yet a packet can still be damaged: inside a router, between two links, where no CRC watches. The two ends want a test of
their own, and they have only a program to do it.

:::why{#why}
- **The problem:** A router takes a packet out of one frame, keeps it in its memory, and puts it into a new frame with a new CRC. A bit that flips in the memory gets a perfect CRC.
- **The obvious way:** Let the two ends compute one more CRC, in software.
- **Where it hurts:** A program without special help goes through it bit by bit. A packet of 1500 bytes has 12,000 bits, and in the 1980s that took far too long.
- **The idea:** A processor adds two whole words in one step. So add the packet up, 750 words of 16 bits, and send the sum along.
:::

:::terms{#terms}
- **Word:** A group of $n$ bits that the processor handles in one step. For the Internet it is 16 bits.
- **Carry:** The 1 that falls out at the front when a sum needs one bit more than there is room for.
- **Complement:** Turn every bit round, 0 to 1 and 1 to 0.
- **Checksum:** The complement of the sum. It travels in the header.
- **Hexadecimal:** Four bits written as one digit, 0 to 9 and A to F. A word of 16 bits has four digits.
:::

## A bill with its total

:::machine{#fig-bill spec="cn-03-story-bill" depth="quick"}
:::

- One wrong price always shows.
- Prices in another order, or two mistakes that cancel, do not show.
- In return the test costs almost nothing.

## From a total to the Internet checksum

1. **Add all words and send the sum.** *Fails:* the sum of many words needs more than 16 bits, and the field has only 16.
2. **Throw the carry away.** *Fails:* the front bit of the words is watched badly now. If it flips in two words, the change falls out at the front unseen.
3. **Add the carry again at the end.** Nothing is thrown away any more, and every place in the word is watched equally well.
4. **Send the sum with all bits turned round.** Now the receiver adds everything, the checksum too, and good data gives only 1s. It needs no search for the field and no comparison.

:::intuition{#picture title="Keep this picture" depth="quick"}
A clock face. If you go past 12, you begin again at 1 and lose nothing. The carry that goes round to the end does the same with a 16-bit word.
:::

:::world{#world}
- **`ping`:** Every message it sends carries this checksum.
- **Wireshark:** This packet viewer shows the checksum of each IP, TCP and UDP header.
- **Your network card:** Today it often does the adding itself. So on the sending computer a viewer may show a checksum that is not filled in yet.
- **IPv6 has none:** Its designers left the test to the links below and to TCP and UDP above.
:::

GATE 2027 names error detection. The IP header carries this sum, so you will meet it again there.

## Add words, wrap the carry

**Picture it:** you are the program that gets a packet and must fill in its checksum. You see a row of words.

- Cut the data into words of $n$ bits and add them.
- A carry that falls out at the front is added again at the end.
- Then turn every bit round. That is the checksum:

:::machine{#fig-sum spec="cn-03-sum" depth="quick"}
:::

:::note{#rule-checksum title="Rule: the checksum" depth="quick"}
$$C = (2^n - 1) - S \qquad S = \text{sum of the words, each carry added at the end}$$

The receiver adds all words **and** $C$. It must get only 1s. Expecting 0 without turning the bits round is the usual mistake.
:::

In words: the checksum is what is missing to a word of only 1s. Add it, and nothing is missing any more. With 16 bits that word is `FFFF`.

::::example{#ex-three-words level="medium" title="Three words of 16 bits" depth="quick"}
Find the checksum of `8A3C 9512 4001`.


:::step{why="Add the first two. The result needs a 17th bit."}
`8A3C + 9512 = 1 1F4E`
:::

:::step{why="The carry goes round."}
`1F4E + 1 = 1F4F`
:::

:::step{why="Add the third word."}
`1F4F + 4001 = 5F50`
:::

:::step{why="Turn every bit round: take each digit from F."}
`FFFF − 5F50 = A0AF`
:::

:::answer
`A0AF`. Check: `5F50 + A0AF = FFFF`.
:::
::::

**Spot it:** “checksum” with words of 8 or 16 bits, “one's complement”, or hexadecimal words to add.

:::trick{#trick-late title="Wrap once, at the end" depth="quick"}
Add all words as ordinary numbers. Then cut off what stands before the last 16 bits and add it. Turn the bits round.


- **Works when:** you work by hand, with any number of words.
- **Fails when:** you forget that this addition can overflow too. `1FFFF` gives `FFFF + 1 = 10000`, and that wraps again to `0001`.
- **Example:** `8A3C + 9512 + 4001 = 15F4F`, then `5F4F + 1 = 5F50`.
:::

::::example{#ex-four-bits view="row" level="easy" title="Words of four bits" adds="the same rule in a size you can see" depth="quick"}
Find the 4-bit checksum of `1011 0110 1100`.


:::step{why="Add as numbers."}
$11 + 6 + 12 = 29$ = `1 1101`
:::

:::step{why="The carry goes round."}
`1101 + 1 = 1110`
:::

:::step{why="Turn the bits round."}
`0001`
:::

:::answer
`0001`.
:::

:::machine{#fig-x-four-bits spec="cn-03-ex-four-bits" depth="quick"}
:::
::::

::::example{#ex-receiver view="row" level="medium" title="At the receiver" adds="the checksum is added like any other word" depth="quick"}
`4500 0030 F21C` arrive with the checksum `C8B2`. Are they accepted?


:::step{why="Add the three words."}
`4500 + 0030 + F21C = 1374C`, wrapped `374D`
:::

:::step{why="Add the checksum."}
`374D + C8B2 = FFFF`
:::

:::answer
**Yes**: only 1s. Then the bits turned round are `0000`, and many programs test for that.
:::

:::machine{#fig-x-receiver spec="cn-03-ex-receiver" depth="quick"}
:::
::::

::::example{#ex-unseen view="row" level="medium" title="Two changes that cancel" adds="a sum cannot see everything" depth="quick"}
`3A01 1200` becomes `3A02 11FF` on the way. Does the checksum notice?


:::step{why="One word grew by 1, the other fell by 1."}
The sum is `4C01` both times.
:::

:::answer
**No**. Every change that leaves the sum alone slips through, words in another order as well.
:::

:::machine{#fig-x-unseen spec="cn-03-ex-unseen" depth="quick"}
:::
::::

::::example{#ex-ttl view="row" level="gate" title="One field changes" adds="the checksum moves against the word" depth="quick"}
A router lowers the TTL by 1. The word `4006` becomes `3F06`, the others stay. How does the checksum change?


:::step{why="The TTL is the first byte of its word, so the word falls by `0100`."}
The sum falls by `0100`.
:::

:::step{why="The checksum is $FFFF$ minus the sum."}
It grows by `0100`.
:::

:::answer
It grows by `0100`; a carry wraps round. In the figure `0E13` becomes `0F13`. The router need not add the whole header again.
:::

:::machine{#fig-x-ttl spec="cn-03-ex-ttl" depth="quick"}
:::
::::

::::example{#ex-all-ones view="row" level="gate" title="0000 against FFFF" adds="two words with the same value" depth="quick"}
In the data `0000 4A3B` a burst turns the first word into `FFFF`. Is it noticed?


:::step{why="Adding `FFFF` gives a carry, and the carry goes round."}
`FFFF + 4A3B = 1 4A3A`, wrapped `4A3B`
:::

:::step{why="Adding `0000` gives `4A3B` too."}
Both checksums are `B5C4`.
:::

:::answer
**No**. A burst of 16 bits can pass a checksum; a CRC with 16 bits catches all of them.
:::

:::machine{#fig-x-all-ones spec="cn-03-ex-all-ones" depth="quick"}
:::
::::

:::practice{id="nx-cn-03-06-q01" view="row" title="The checksum of two bytes" depth="quick"}
:::
:::practice{id="nx-cn-03-06-q02" view="row" title="Does the receiver accept?" depth="quick"}
:::
:::practice{id="nx-cn-03-06-q03" view="row" title="A header field changes" depth="quick"}
:::

## Checksum or CRC: who uses what?

**Picture it:** two inspectors. One stands at every road and looks closely at each truck, with a machine. The other sits at the destination and counts the boxes. Neither makes the other needless:

- The CRC works on one link, in hardware, and catches bursts.
- The checksum works from one end to the other, in software, and catches what happened in between.

The same damage, tested twice:

:::machine{#fig-both spec="cn-03-both" depth="quick"}
:::

| Unit | Check | It covers |
|---|---|---|
| Ethernet frame, HDLC, PPP | CRC | the whole frame |
| IPv4 packet | checksum | only the header |
| UDP, TCP segment | checksum | header, data, and some IP fields |
| IPv6 packet | none | left to the layers below and above |

**Rule:** a link uses a CRC in hardware. The Internet protocols use a checksum in software.

::::example{#ex-who level="medium" title="A damaged data byte" depth="quick"}
A bit of TCP data flips inside a router's memory, between two links. Which checks notice it?


:::step{why="The next link computes a new CRC."}
It fits.
:::

:::step{why="The IPv4 checksum covers only the header."}
It fits.
:::

:::step{why="The TCP checksum was made by the sender, over the data."}
It does not fit.
:::

:::answer
Only the **TCP checksum**, at the receiving host.
:::
::::

**Spot it:** “which field does an Ethernet frame have”, “which part of the packet does the checksum cover”.

:::trick{#trick-hardware title="Links divide, the Internet adds" depth="quick"}
Is it a frame on a link? CRC. Is it IPv4, UDP or TCP? Checksum.


- **Works when:** the question asks which check a unit carries.
- **Fails when:** it is an IPv6 packet, which has neither. Its frame and its TCP segment still have theirs.
- **Example:** Ethernet frame: CRC. IP packet inside: checksum.
:::

::::example{#ex-header-only view="row" level="easy" title="What IP protects" adds="the IPv4 checksum ignores the data" depth="quick"}
A bit in the data of an IPv4 packet is wrong. What does the IP checksum say?


:::step{why="It was made from the header words only."}
The header is unchanged.
:::

:::answer
It fits. IP hands the packet on, and the damage is left to TCP or UDP.
:::
::::

::::example{#ex-swap view="row" level="medium" title="Two words change places" adds="order matters to a division, not to a sum" depth="quick"}
Two 16-bit words of a segment are swapped. Which check notices it?


:::step{why="$a + b = b + a$, so the sum is the same."}
The checksum does not.
:::

:::step{why="In the division every bit has its place."}
The CRC does.
:::

:::answer
Only the **CRC**.
:::

:::machine{#fig-x-swap spec="cn-03-ex-swap" depth="quick"}
:::
::::

::::example{#ex-every-hop view="row" level="gate" title="Who computes what, and how often?" adds="some checks are made anew at every router" depth="quick"}
A TCP segment crosses 3 routers, none of them with NAT. How often is each check computed for sending: Ethernet CRC, IPv4 checksum, TCP checksum?


:::step{why="Every link gets a new frame: 4 links."}
CRC: 4 times
:::

:::step{why="Every router changes the TTL: the host and 3 routers."}
IPv4 checksum: 4 times
:::

:::step{why="Nobody on the way touches the segment."}
TCP checksum: once
:::

:::answer
**4, 4, 1**.
:::

:::machine{#fig-x-every-hop spec="cn-03-ex-every-hop" depth="quick"}
:::
::::

:::pyq{id="it-2006-cs-19" view="row" title="Ethernet frame and IP packet" tests="trick-hardware" depth="quick"}
:::
:::practice{id="nx-cn-03-06-q04" view="row" title="Statements about both checks" depth="quick"}
:::
:::practice{id="nx-cn-03-06-q05" view="row" title="Who notices the error?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Add the words. A carry goes round to the end. Turn all bits round.
- The receiver adds the checksum too and must get only 1s.
- A sum does not see words in another order, or changes that cancel.
- Ethernet, HDLC and PPP: CRC over the frame.
- IPv4: checksum over the header only. TCP and UDP: over data as well.
- IPv6 has no checksum of its own.
:::

Now the receiver knows when a frame is damaged. The next chapter gets it sent again: [Stop-and-Wait](lesson:stop-and-wait).
