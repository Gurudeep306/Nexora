---
id: bits-on-the-wire
subject: cn
chapter: framing-and-errors
title: Bits, baud and start bits
order: 1
prerequisites: []
pyq_topics: [cn/datalink]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch03_lessons.py, ch03_practice.py and ch03_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch03_pyqs.py."
  - "Asynchronous characters and line codes checked against Forouzan, Data Communications and Networking, chapters 4 and 5, and Tanenbaum and Wetherall, Computer Networks, section 2.5."
  - "Manchester polarity as in IEEE 802.3, clause 7."
updated: "2026-12-23"
---

You press A on a keyboard, and at the other end of a cable an A appears. But copper cannot carry a letter. It has only a voltage, high or low. How does
the A get across, and how does the other side know where one bit ends and the next begins?

:::why{#why}
- **The problem:** An A is the eight bits `01000001`. The cable knows no bits. All it has is a level that can change.
- **The obvious way:** High for a 1, low for a 0, each for the same short time.
- **Where it hurts:** Each side has its own clock. If they differ by 1%, then after 50 bits the receiver is half a bit off and reads the neighbour. And a long row of 0s looks like a dead cable.
- **The idea:** Let the level change often. Each change is an **edge** that shows the receiver where a bit begins, and it sets its clock right.
:::

:::terms{#terms}
- **Level:** The voltage on the cable, high or low.
- **Edge:** The moment when the level changes.
- **Bit rate $R$:** Bits per second. One bit takes $1/R$ seconds.
- **Baud:** Signals per second. One signal is not always one bit, as you will see.
- **Asynchronous:** Each character is sent by itself, whenever it is ready, without a common clock.
- **Parity bit:** One extra bit that makes the number of 1s even (or odd), so that a single wrong bit shows.
:::

## A letter crosses a cable

:::machine{#fig-letter spec="cn-03-story-letter" depth="quick"}
:::

- The level carries the bits. The **changes** of the level carry the time.
- A row of equal bits has no changes. There the receiver has only its own clock, and that clock is never exact.

## From a voltage to a line that keeps time

1. **High is 1, low is 0.** *Fails:* the cable rests between two characters. Is that a row of 1s, or nothing at all?
2. **Rest at high, and begin each character with a low bit.** This **start bit** is an edge that says “now”. *Fails:* if the character ends low, the next start bit makes no edge.
3. **End each character with a high bit.** With this **stop bit** the next edge is certain. It works for slow lines. *Fails:* two of ten bits carry no data, too much for fast ones.
4. **Build the edges into the bits themselves.** That is a **line code**, such as Manchester. It needs no start and no stop bits.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two people clap the same beat in two rooms. After a minute they are apart, however good they are. If one taps on the wall now and then, the other finds the beat again. An edge
is the tap on the wall.
:::

:::world{#world}
- **Small boards such as Arduino:** They talk to your computer over a serial line. Choose the wrong baud rate in the program, and you see nonsense letters.
- **USB:** Its older speeds use NRZ-I, one of the codes below: the level changes for a 0 and stays for a 1.
- **Ethernet at 10 Mbps:** It used Manchester. Faster Ethernet has codes that waste less.
- **TV remotes:** Many send their flashes of infrared light in Manchester code.
:::

This lesson also opens the chapter. First bits get onto the wire. Then we find where [a frame](lesson:framing) begins and ends, how the receiver
[notices damage](lesson:hamming-distance), how it can [repair](lesson:hamming-code) a bit, and which checks [real links](lesson:crc) and [the Internet](lesson:checksum) use.

## Characters per second on a serial line

**Picture it:** a cash machine prints your receipt over a serial line. The line is sold as 9600 bits per second. Will it print $9600/8 = 1200$ letters in a second? It will not, because each letter travels in a wrapping.

- An asynchronous line sends each character by itself.
- Around the data go a **start bit** (0), maybe a **parity bit**, and one or two **stop bits** (1).
- They take time on the line like any other bit.

:::machine{#fig-serial spec="cn-03-serial" depth="quick"}
:::

One bit takes $1/R$ seconds at $R$ bits per second. A character of $N$ bits takes $N/R$, so $R/N$ of them fit into a second.

:::note{#rule-characters title="Rule: characters per second" depth="quick"}
$$\text{characters per second} = \frac{R}{\text{start} + \text{data} + \text{parity} + \text{stop}}$$

Dividing by the data bits alone, $R/8$, is the usual wrong answer.
:::

In words: how many whole wrappings fit into a second. The receipt printer with start, 8 data bits and stop gets $9600/10 = 960$ letters, not 1200.

::::example{#ex-characters level="medium" title="Twelve bits for eight" depth="quick"}
8 data bits, odd parity, two stop bits, 3600 baud. How many characters per second, and what share of the line is data?


:::step{why="The start bit is there although nobody names it."}
$1 + 8 + 1 + 2 = 12$ bits for each character.
:::

:::step{why="Each character uses 12 of the 3600 bits in a second."}
$3600 / 12 = 300$
:::

:::step{why="Only 8 of the 12 bits are data."}
$8/12 = 66.7\%$
:::

:::answer
**300** characters per second, 66.7% data.
:::
::::

**Spot it:** “asynchronous”, “baud”, “one stop bit”, and a number of characters or bytes per second.

:::trick{#trick-start-bit title="Add the start bit yourself" depth="quick"}
Write 1 for the start bit first. Then add data, parity and stop bits, and divide.


- **Works when:** the line is asynchronous: every character has its own start bit.
- **Fails when:** the line is synchronous. There, no character has a start bit; a few sync characters go before a whole block.
- **Example:** “8 bits, two stop bits, 2200 baud”: $1 + 8 + 2 = 11$, so 200 characters per second.
:::

:::trick{#trick-share title="Multiply by the useful share" depth="quick"}
Characters per second = $\dfrac{R}{\text{bits of one character}} \times \dfrac{\text{data characters}}{\text{all characters}}$.


- **Works when:** a synchronous block has sync characters in front.
- **Fails when:** you add start bits too. For 3 sync and 30 data characters of 8 bits, dividing by 10 instead of 8 is wrong.
- **Example:** 1200 bits per second: $150 \times 30/33 = 136$.
:::

::::example{#ex-seven view="row" level="easy" title="Seven data bits" adds="the data can have fewer than 8 bits" depth="quick"}
7 data bits, no parity, one stop bit, 1800 baud. How many characters per second?


:::step{why="Start, seven data bits, stop."}
$1 + 7 + 1 = 9$
:::

:::step{why="Divide the baud by the bits of one character."}
$1800/9 = 200$
:::

:::answer
**200**.
:::

:::machine{#fig-x-seven spec="cn-03-ex-seven" depth="quick"}
:::
::::

::::example{#ex-baud-back view="row" level="medium" title="Which baud is needed?" adds="the same rule, turned round" depth="quick"}
600 characters per second are needed, with 8 data bits, no parity and one stop bit. Which baud?


:::step{why="One character has a start and a stop bit."}
$1 + 8 + 1 = 10$ bits
:::

:::step{why="Now multiply instead of dividing."}
$600 \times 10 = 6000$
:::

:::answer
**6000** baud.
:::

:::machine{#fig-x-baud-back spec="cn-03-ex-baud-back" depth="quick"}
:::
::::

::::example{#ex-file view="row" level="medium" title="How long for a file?" adds="from characters per second to a time" depth="quick"}
A file of 1200 bytes goes over a 2400 baud line with 8 data bits, no parity and one stop bit. How long does it take?


:::step{why="Every byte becomes 10 bits on the line."}
$1200 \times 10 = 12000$ bits
:::

:::step{why="The line carries 2400 bits in a second."}
$12000/2400 = 5$
:::

:::answer
**5** seconds. With $8 \times 1200$ bits you would get 4, which is too short.
:::
::::

::::example{#ex-sync view="row" level="gate" title="Synchronous against asynchronous" adds="overhead per block and overhead per character compared" depth="quick"}
Both lines run at 2400 bits per second. One sends 10 bits for each byte. The other sends 2 sync bytes and then 48 data bytes, without start and stop bits. How many data bytes per second has each?


:::step{why="The first pays 2 bits for each byte."}
$2400/10 = 240$
:::

:::step{why="The second pays 2 bytes for each block of 50."}
$2400/8 = 300$ bytes per second, of which $48/50$ are data.
:::

:::step{why="Take the share."}
$300 \times 0.96 = 288$
:::

:::answer
**240** and **288**. A longer block makes the second one better still.
:::
::::

:::pyq{id="it-2008-it-18" view="row" title="Bytes in 15 seconds" tests="trick-start-bit" depth="quick"}
:::
:::pyq{id="cse-2004-cs-22" view="row" title="9600 baud with parity" tests="trick-start-bit" depth="quick"}
:::
:::pyq{id="it-2004-it-45" view="row" title="A serial and a synchronous line" tests="trick-share" depth="quick"}
:::
:::pyq{id="cse-1995-b-65-a-ii" view="row" title="Strings per second" tests="trick-start-bit" depth="quick"}
:::
:::pyq{id="cse-1993-ii-a-6-4" view="row" title="2400 baud, two stop bits" tests="trick-start-bit" depth="quick"}
:::
:::practice{id="nx-cn-03-01-q01" view="row" title="Bytes on a parity line" depth="quick"}
:::
:::practice{id="nx-cn-03-01-q02" view="row" title="Sync characters before a block" depth="quick"}
:::

## What are start and stop bits for?

**Picture it:** you pay for ten bits and get eight. What do the other two buy?

- Sender and receiver have two separate clocks, and no wire between them carries the time.
- The start bit is a fall from the resting level 1 to 0. The receiver sets its clock at this edge, for **every character** anew.
- So the clock's error can only grow over one character, not over the whole text.

:::machine{#fig-clock spec="cn-03-clock" depth="quick"}
:::

**Rule:** start and stop bits only keep the receiver in step. They carry no data and do not find or repair errors.

::::example{#ex-drift level="medium" title="How far may the clock be off?" depth="quick"}
A character has 1 start bit, 8 data bits and 1 stop bit. How large may the clock's error be, if every bit must be read rightly?


:::step{why="The receiver looks in the middle of each bit. The last look comes 9.5 bit times after the edge."}
The error has grown to $9.5\,e$ bit times.
:::

:::step{why="The middle is half a bit away from the neighbour."}
$9.5\,e < 0.5$
:::

:::answer
$e < 5.26\%$. The parity bit is another matter: it is there for errors.
:::
::::

**Spot it:** “the purpose of a start bit”, “padded with a 0 and a 1”, or “write the complete bit stream”.

:::trick{#trick-edges title="0 in front, 1 at the end" depth="quick"}
Write 0, the data, the parity bit, then the stop bits as 1s.


- **Works when:** the question asks for the stream of one asynchronous character. The line rests at 1.
- **Fails when:** parity is counted over the whole stream. The start and stop bits do not belong to it.
- **Example:** data `1011001`, even parity, two stop bits: `0 1011001 0 11`.
:::

:::trick{#trick-half-bit title="Half a bit, shared by all bits" depth="quick"}
With $N$ bits in a character the clock may be off by less than $\dfrac{0.5}{N - 0.5}$.


- **Works when:** the clock is set once, at the start edge.
- **Fails when:** the signal has an edge in every bit, as Manchester has. Then the receiver sets its clock again and again, and no error grows.
- **Example:** 10 bits: $0.5/9.5 = 5.26\%$.
:::

::::example{#ex-stream view="row" level="easy" title="Write the whole stream" adds="the parity bit looks at the data only" depth="quick"}
Data `1011001`, even parity, two stop bits. What goes over the line?


:::step{why="The data has four 1s, which is even already."}
The parity bit is 0.
:::

:::step{why="Start with 0, end with two 1s."}
`0 1011001 0 11`
:::

:::answer
`01011001011`, 11 bits.
:::

:::machine{#fig-x-stream spec="cn-03-ex-stream" depth="quick"}
:::
::::

::::example{#ex-short view="row" level="medium" title="Shorter characters forgive more" adds="the number of bits decides the tolerance" depth="quick"}
Now a character has only 5 data bits, with one start and one stop bit. How far may the clock be off?


:::step{why="There are $1 + 5 + 1 = 7$ bits, so the last look comes after 6.5 bit times."}
$6.5\,e < 0.5$
:::

:::answer
$e < 7.7\%$. In the figure 7% still works, and 8% does not.
:::

:::machine{#fig-x-short spec="cn-03-ex-short" depth="quick"}
:::
::::

::::example{#ex-framing-error view="row" level="medium" title="A 0 where the stop bit should be" adds="what the stop bit can still tell" depth="quick"}
The receiver reads a 0 at the place of the stop bit. What does it know?


:::step{why="The stop bit is always 1."}
Its clock or the start edge must be wrong, or the bit was damaged.
:::

:::step{why="A damaged data bit does not touch the stop bit."}
Most errors in the data stay unseen.
:::

:::answer
It is out of step. This is called a framing error. It is not a check of the data; parity is.
:::
::::

::::example{#ex-longest view="row" level="gate" title="The longest character for a clock" adds="the tolerance rule turned round" depth="quick"}
Two clocks differ by 3%. How many data bits may a character have at most, with one start and one stop bit?


:::step{why="All $N$ bits must be read in their middle half a bit from the edge."}
$(N - 0.5) \times 0.03 < 0.5$, so $N < 17.2$
:::

:::step{why="One start and one stop bit are among them."}
$17 - 2 = 15$
:::

:::answer
**15** data bits.
:::
::::

:::pyq{id="cse-2002-a-11" view="row" title="Why pad with 0 and 1?" tests="trick-half-bit" depth="quick"}
:::
:::pyq{id="cse-1997-a-13" view="row" title="The purpose of the start bit" tests="trick-half-bit" depth="quick"}
:::
:::pyq{id="cse-1995-b-65-a-i" view="row" title="The complete bit stream" tests="trick-edges" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-v" view="row" title="What start and stop bits do" tests="trick-half-bit" depth="quick"}
:::
:::practice{id="nx-cn-03-01-q03" view="row" title="True about start and stop bits" depth="quick"}
:::

## Read a line code

**Picture it:** a fast cable. Two extra bits for every letter would waste a fifth of it. So the edges must come out of the bits themselves.

- A **line code** says how bits become levels.
- A good one gives the receiver enough edges to keep its clock.
- It also keeps the average at zero, because a steady level cannot pass a transformer, and network cables have one at each end.

First, three codes with one level per bit:

:::machine{#fig-flat spec="cn-03-flat" depth="quick"}
:::

The other three pay with a second signal and get an edge in every bit:

:::machine{#fig-edges spec="cn-03-edges" depth="quick"}
:::

:::note{#rule-baud title="Rule: baud and bit rate" depth="quick"}
Baud = signals per second. An edge in the middle of every bit needs two signals per bit:

$$\text{baud} = 2 \times \text{bit rate} \quad \text{(Manchester, differential Manchester, RZ)}$$
:::

In words: Manchester buys a sure edge in every bit with twice as many signals. The cable must be able to change that fast.

::::example{#ex-read level="medium" title="Read four cells" depth="quick"}
Four bit cells are low-high, high-low, high-low, low-high. Which bits are they in Ethernet's Manchester code?


:::step{why="Only the move in the middle of a cell counts. Ethernet takes a rise for 1."}
1, 0, 0, 1
:::

:::answer
`1001`. In the other convention the same wave means `0110`, so look for the convention first.
:::
::::

**Spot it:** a waveform, “Manchester”, “NRZ”, “4B/5B”, or “bit rate and baud rate”.

:::trick{#trick-boundary title="A missing edge means a change" depth="quick"}
In Manchester code, look between two cells. An edge there: the two bits are equal. No edge: they differ. So one known bit gives all others.


- **Works when:** the code is Manchester, in either convention.
- **Fails when:** it is differential Manchester. There, no edge between the cells means 1, whatever the bit before was.
- **Example:** first bit 1; edge, none, edge between the cells: `1 1 0 0`.
:::

:::trick{#trick-turned title="Two readings are complements" depth="quick"}
If you do not know the convention, read the wave once and flip every bit for the other. Take the reading that is offered.


- **Works when:** the options hold only one of the two readings.
- **Fails when:** both are offered. Then the question must name the convention, as `1` = high to low.
- **Example:** you read `1001`; only `0110` is offered: the other convention is meant.
:::

::::example{#ex-baud view="row" level="easy" title="The classic Ethernet cable" adds="baud and bit rate are different numbers" depth="quick"}
10 Mbps Ethernet uses Manchester code. How many signals per second go over the cable?


:::step{why="Every bit has a first and a second half with different levels."}
2 signals for each bit
:::

:::step{why="Count them for 10 million bits."}
$2 \times 10 = 20$ million
:::

:::answer
**20** Mbaud. The bit rate is half the baud.
:::

:::machine{#fig-x-baud spec="cn-03-ex-baud" depth="quick"}
:::
::::

::::example{#ex-nrzi view="row" level="medium" title="Read NRZ-I" adds="the level alone says nothing, only a change does" depth="quick"}
An NRZ-I line rests low. The levels of six bits are high, high, low, low, low, high. Which bits?


:::step{why="A change at the start of a bit is a 1."}
Bits 1, 3 and 6 start with a change.
:::

:::step{why="No change is a 0."}
Bits 2, 4 and 5
:::

:::answer
`101001`.
:::

:::machine{#fig-x-nrzi spec="cn-03-ex-nrzi" depth="quick"}
:::
::::

::::example{#ex-ami view="row" level="medium" title="Write AMI" adds="the 1s take turns, so the average is zero" depth="quick"}
Send `10110` in AMI. The first 1 is positive. What are the levels?


:::step{why="A 0 has no voltage, a 1 has the opposite sign of the 1 before it."}
+, 0, −, +, 0
:::

:::answer
+, 0, −, +, 0. Two 1s in a row with the same sign would show an error.
:::

:::machine{#fig-x-ami spec="cn-03-ex-ami" depth="quick"}
:::
::::

::::example{#ex-four-five view="row" level="gate" title="4B/5B: words without long rests" adds="the words are chosen, so the runs of 0s stay short" depth="quick"}
NRZ-I is flat during 0s. So 4 data bits are sent as a 5-bit word with at most one 0 in front and at most two behind. How many words may be used, and which baud do 100 Mbps need?


:::step{why="8 words start with 00, 4 end with 000, and 00000 does both."}
$32 - 8 - 4 + 1 = 21$, enough for 16
:::

:::step{why="5 bits go out for 4, one signal each."}
$100 \times 5/4 = 125$
:::

:::answer
**21** words, **125** Mbaud. Manchester would need 200.
:::

:::machine{#fig-x-four-five spec="cn-03-ex-four-five" depth="quick"}
:::
::::

::::example{#ex-swapped view="row" level="gate" title="The two wires are swapped" adds="differential codes survive a swap" depth="quick"}
Someone swaps the two wires of a pair, so every high becomes low. What does the receiver read for `1011` in Manchester, and in differential Manchester?


:::step{why="In Manchester every rise becomes a fall."}
`0100`
:::

:::step{why="In the differential code only edge or no edge counts, and a swap leaves edges where they are."}
`1011`
:::

:::answer
`0100` and `1011`.
:::

:::machine{#fig-x-swapped spec="cn-03-ex-swapped" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-61" view="row" title="Name the code of a waveform" tests="trick-turned" depth="quick"}
:::
:::pyq{id="cse-2007-cs-19" view="row" title="Bit rate against baud rate" tests="ex-baud" depth="quick"}
:::
:::pyq{id="it-2006-cs-65" view="row" title="Codewords for 4B/5B" tests="ex-four-five" depth="quick"}
:::
:::practice{id="nx-cn-03-01-q04" view="row" title="Read a differential wave" depth="quick"}
:::
:::practice{id="nx-cn-03-01-q05" view="row" title="The baud of 4B/5B" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One asynchronous character: start 0, data, parity, stop 1. The start bit always counts.
- Characters per second = bit rate / all bits of one character.
- Start and stop bits keep the receiver in step. They find no errors.
- NRZ: level. NRZ-I: a change is a 1. AMI: the 1s take turns.
- Manchester: the move in the middle is the bit. Differential: an edge at the start is a 0.
- Manchester has twice as many signals as bits; 4B/5B has 5 for 4.
:::

Next: [Where does a frame end?](lesson:framing).
