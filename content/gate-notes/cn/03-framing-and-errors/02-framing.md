---
id: framing
subject: cn
chapter: framing-and-errors
title: Where does a frame end?
order: 2
prerequisites: [bits-on-the-wire]
pyq_topics: [cn/datalink]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch03_lessons.py, ch03_practice.py and ch03_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch03_pyqs.py."
  - "Byte stuffing and PPP checked against RFC 1661 and RFC 1662; HDLC against ISO/IEC 13239 as described in Tanenbaum and Wetherall, Computer Networks, section 3.1, and Forouzan, chapter 11."
updated: "2026-12-23"
---

MEETMEATTENBRINGFOOD. You can read this, because you know the words. A receiver knows none. It gets one endless row of bits in which a photo, a mail and a
web page follow each other. Where does one end and the next begin?

:::why{#why}
- **The problem:** The wire delivers bits without gaps. The receiver must cut the row at the right places, or everything it reads is nonsense.
- **The obvious way:** Say the length first: “the next 500 bytes belong together”.
- **Where it hurts:** One flipped bit makes 244 out of 500. The receiver cuts too early, takes data for the next length, and never finds the right place again.
- **The idea:** Mark both ends with a pattern, and change the data a little, so that the pattern can never appear inside it.
:::

:::terms{#terms}
- **Frame:** The piece of the row that belongs together.
- **Flag:** The pattern that marks both ends of a frame.
- **Stuffing:** The sender puts extra bits or bytes into the data so that it never looks like a flag. The receiver takes them out.
- **Escape byte (ESC):** A byte that says: take the next byte as data, whatever it looks like.
:::

## Three messages in one row

:::machine{#fig-row spec="cn-03-story-row" depth="quick"}
:::

- A length works only while no length is ever damaged.
- A mark works after any damage: wait for the next one, and you are back in step.
- A mark needs one promise: it never appears in the data.

## How to keep that promise

1. **Leave a pause between frames.** *Fails:* on a line that sends bits without rest there is no pause to see.
2. **Send the length first.** *Fails:* one damaged length loses all frames behind it.
3. **Mark the ends with a flag.** *Fails:* a photo can hold any row of bits, the flag too.
4. **Forbid the flag in the data.** *Fails:* the photo cannot be sent any more.
5. **Break it up.** The sender adds something wherever the data starts to look like a flag, and the receiver removes it. That is **stuffing**: bits on a bit line, bytes on a byte line.

:::intuition{#picture title="Keep this picture" depth="quick"}
A quote inside a quote. In a program you write `"He said \"hi\""`. The backslash says: this sign belongs to the text and does not end it. The computer reads it and leaves it out.
:::

:::world{#world}
- **USB:** After six 1s in a row the sender puts in a 0. It also makes sure that the level changes in time.
- **Cars:** The CAN bus between brakes, engine and display puts in an opposite bit after five equal ones.
- **PPP:** Links from home routers to the provider have used it for decades. It stuffs bytes.
- **Ethernet does without:** It starts each frame with a fixed pattern and leaves a short silence after it.
:::

GATE asked for bit stuffing in 2004 and 2014. It is also a nice exercise in thinking as the receiver.

## Bit stuffing

**Picture it:** the flag is `01111110`, with six 1s in a row. If the data never shows six 1s in a row, it can never look like the flag.

- So the sender counts 1s. After every **five** 1s it puts in a 0, and a sixth can never follow directly.
- It does this whatever comes next. The receiver cannot ask, so the rule must be the same every time.

:::machine{#fig-stuff spec="cn-03-stuff" depth="quick"}
:::

The receiver counts too. After five 1s it takes the next 0 out, without asking why it is there.

:::machine{#fig-unstuff spec="cn-03-unstuff" depth="quick"}
:::

:::note{#rule-stuffing title="Rule: where the 0 goes" depth="quick"}
A flag with $k$ ones in a row: after every $k - 1$ ones of the data comes a 0, and the count starts again. $n$ data bits grow by at most
$\lfloor n/(k-1) \rfloor$ bits. Waiting to see whether the next bit is a 1 is the usual mistake.
:::

In words: one place before the flag would be complete, break the row. For the flag `01111110` that means at most one bit more for every five.

::::example{#ex-stuff level="medium" title="Even before a 0" depth="quick"}
Stuff `0111110111110` for the flag `01111110`.


:::step{why="After the first five 1s a 0 goes in, although the next bit is a 0. The receiver could not tell the two cases apart."}
`011111 0 0`
:::

:::step{why="The next five 1s are full too, and the last bit follows."}
`11111 0 0`
:::

:::answer
`011111001111100`: 13 bits became 15.
:::
::::

**Spot it:** “bit stuffing”, a delimiter such as `01111110`, and “the output string” or “the input string”.

:::trick{#trick-limit title="One fewer than the flag" depth="quick"}
Count the 1s in a row in the flag. Your limit is one fewer. Mark every full run, put a 0 behind it, and start counting again.


- **Works when:** the flag is a 0 with a run of 1s behind it.
- **Fails when:** you keep the five of `01111110` for another flag. For `0111` the limit is two.
- **Example:** flag `0111`, data `0110`: `01100`.
:::

:::trick{#trick-strike title="Strike the bit after each full run" depth="quick"}
To go back, find five 1s, strike the next bit, and count again from there.


- **Works when:** you have the bits between two flags.
- **Fails when:** the next bit is a 1. Six 1s are a flag or a damaged frame, so nothing is struck.
- **Example:** `01111100101`: strike the seventh bit, `0111110101`.
:::

::::example{#ex-eight-ones view="row" level="easy" title="Eight 1s" adds="the count starts again after the added 0" depth="quick"}
Stuff `11111111` for the flag `01111110`.


:::step{why="Five 1s are full."}
`11111 0`
:::

:::step{why="The other three start a new count."}
`111`
:::

:::answer
`111110111`. One bit was added, not two.
:::

:::machine{#fig-x-eight-ones spec="cn-03-ex-eight-ones" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="medium" title="Take the 0s out" adds="the receiver's side, with a full run at the end" depth="quick"}
The receiver finds `1111100111110` between two flags. What was the data?


:::step{why="After five 1s one bit goes."}
`11111` and then `0111110` is left
:::

:::step{why="The second 0 is data. Five 1s follow, and the last 0 goes too."}
`0 11111`
:::

:::answer
`11111011111`: 11 bits.
:::

:::machine{#fig-x-back spec="cn-03-ex-back" depth="quick"}
:::
::::

::::example{#ex-other-flag view="row" level="medium" title="Another flag" adds="the limit follows the flag" depth="quick"}
The flag is `01110`. What does the sender make of `110111`?


:::step{why="The flag has three 1s in a row."}
The limit is two.
:::

:::step{why="After each two 1s comes a 0."}
`11 0`, `0`, `11 0`, `1`
:::

:::answer
`11001101`.
:::

:::machine{#fig-x-other-flag spec="cn-03-ex-other-flag" depth="quick"}
:::
::::

::::example{#ex-flag-inside view="row" level="gate" title="The flag itself as data" adds="the length of the whole frame" depth="quick"}
The data is `01111110`. How many bits go over the line, with a flag at each end?


:::step{why="Five 1s, then a 0 goes in, then the sixth 1."}
`011111010`: 9 bits
:::

:::step{why="Two flags of 8 bits stand around it."}
$8 + 9 + 8 = 25$
:::

:::answer
**25** bits. Inside, the flag is nowhere to be seen.
:::

:::machine{#fig-x-flag-inside spec="cn-03-ex-flag-inside" depth="quick"}
:::
::::

::::example{#ex-worst view="row" level="gate" title="The worst data" adds="the most that stuffing can cost" depth="quick"}
A frame holds 1500 bytes. How many bits can stuffing add at most?


:::step{why="Each added 0 needs five fresh 1s."}
$1500 \times 8 = 12000$ bits, all of them 1
:::

:::step{why="Divide by five."}
$12000/5 = 2400$
:::

:::answer
**2400** bits, 20%. With ordinary data it is far less.
:::
::::

:::pyq{id="cse-2014-3-cs-24" view="row" title="From the output back to the input" tests="trick-strike" depth="quick"}
:::
:::pyq{id="it-2004-it-80" view="row" title="A short flag, 0111" tests="trick-limit" depth="quick"}
:::
:::practice{id="nx-cn-03-02-q01" view="row" title="Stuff for a flag with four 1s" depth="quick"}
:::
:::practice{id="nx-cn-03-02-q02" view="row" title="How long is the stuffed string?" depth="quick"}
:::

## Byte stuffing and byte count

**Picture it:** a link that works with whole bytes, as programs do. Counting single 1s would be slow and would shift all bytes behind it.

Look at the simplest frame once more, the one that says its own length. One damaged length cuts every later frame in the wrong place:

:::machine{#fig-lengths spec="cn-03-lengths" depth="quick"}
:::

So real links use a **flag byte**. If the data holds a byte that looks like it, an **escape byte** goes in front:

:::machine{#fig-bytes spec="cn-03-bytes" depth="quick"}
:::

**Rule:** put one ESC before every FLAG and every ESC in the data. The receiver drops each ESC and keeps the byte behind it. At worst the data doubles.

::::example{#ex-bytes level="medium" title="Escape the escape" depth="quick"}
F is the flag and E the escape byte. What is sent for the data `A F E B`?


:::step{why="A and B are ordinary. F and E get an E in front."}
`A E F E E B`
:::

:::step{why="A flag goes to both ends."}
`F A E F E E B F`
:::

:::answer
8 bytes for 4. Without the E before E, the receiver would take the data byte E for a warning.
:::
::::

**Spot it:** “flag byte”, “ESC”, “character stuffing”, or a length field in front of each frame.

:::trick{#trick-count-special title="Count the special bytes" depth="quick"}
Bytes on the line = 2 + data bytes + how many of them are FLAG or ESC.


- **Works when:** one ESC goes before each special byte, and flags stand at both ends.
- **Fails when:** the link stuffs bits. There the added bits depend on runs of 1s, not on byte values.
- **Example:** `A F E B`: $2 + 4 + 2 = 8$.
:::

:::trick{#trick-next-flag title="Damage ends at the next flag" depth="quick"}
Ask what the receiver holds on to. With flags, a damaged frame is lost and the next flag starts a new one.


- **Works when:** the ends are marked by a pattern.
- **Fails when:** each frame only gives its length. Then nothing marks a beginning, and all later frames are lost.
- **Example:** frame 2 of 9 is damaged: flags save frames 3 to 9.
:::

::::example{#ex-two-flags view="row" level="easy" title="Only flags in the data" adds="every byte is special" depth="quick"}
What is sent for the data `F F`?


:::step{why="Each F needs an E in front."}
`E F E F`
:::

:::step{why="Add the two ends."}
`F E F E F F`
:::

:::answer
6 bytes for 2.
:::

:::machine{#fig-x-two-flags spec="cn-03-ex-two-flags" depth="quick"}
:::
::::

::::example{#ex-unescape view="row" level="medium" title="Read it back" adds="the byte after an E is taken without a look" depth="quick"}
The line shows `F E E E F A F`. What is the data?


:::step{why="The first and the last F are the ends."}
`E E E F A`
:::

:::step{why="Drop an E, keep the byte behind it. Then go on."}
E, then F, then A
:::

:::answer
`E F A`.
:::

:::machine{#fig-x-unescape spec="cn-03-ex-unescape" depth="quick"}
:::
::::

::::example{#ex-lost-length view="row" level="medium" title="One length is wrong" adds="an error spreads when only a number marks the end" depth="quick"}
Frames of 5, 3, 4 and 4 bytes are sent, each with its length in front, the length counted too. The second length arrives as 4. Which frames are read rightly?


:::step{why="Frame 1 is whole."}
The receiver finds the second length where it should be.
:::

:::step{why="It now takes 4 bytes instead of 3, and reads a data byte as the next length."}
Frames 3 and 4 are cut wrongly.
:::

:::answer
Only frame 1.
:::

:::machine{#fig-x-lost-length spec="cn-03-ex-lost-length" depth="quick"}
:::
::::

::::example{#ex-average view="row" level="gate" title="Random bytes" adds="the average cost of byte stuffing" depth="quick"}
A frame holds 1024 random bytes. How many ESC bytes are added on average?


:::step{why="2 of the 256 byte values are special."}
The chance is $2/256$ for each byte.
:::

:::step{why="Add the chances of all bytes."}
$1024 \times 2/256 = 8$
:::

:::answer
**8** bytes. The worst case would be 1024.
:::
::::

:::practice{id="nx-cn-03-02-q03" view="row" title="Bytes on the line" depth="quick"}
:::
:::practice{id="nx-cn-03-02-q04" view="row" title="After a damaged frame" depth="quick"}
:::

## The two classic links: HDLC and PPP

**Picture it:** two companies in the same city rent a line between their offices. That is a job for HDLC. You connect one router at home to your provider. That is a job for PPP.

- Both use the flag `01111110`, `7E` in hexadecimal.
- HDLC works on bits, numbers its frames and can repeat lost ones.
- PPP works on bytes and names what it carries. It repeats nothing and leaves that to TCP.

:::machine{#fig-links spec="cn-03-links" depth="quick"}
:::

| HDLC frame | Its control field starts with | It does |
|---|---|---|
| I | 0 | carries data, with N(S) and N(R) |
| S | 10 | says “ready”, “not ready” or “send again” |
| U | 11 | sets the link up and ends it |

N(S) numbers this frame. N(R) is the frame **expected** next.

::::example{#ex-nr level="medium" title="What does N(R) = 5 say?" depth="quick"}
B sends an I-frame with N(S) = 2 and N(R) = 5. What does A learn?


:::step{why="N(S) belongs to B's own data."}
This is B's frame 2.
:::

:::answer
N(R) says that B has A's frames up to 4 and waits for 5.
:::
::::

**Spot it:** “HDLC”, “PPP”, “I-frame, S-frame, U-frame”, or “which protocol stuffs bytes”.

:::trick{#trick-bits-or-bytes title="HDLC repeats, PPP forgets" depth="quick"}
HDLC: bit stuffing, numbers, repeats. PPP: byte stuffing, a protocol field, no repeats.


- **Works when:** the question asks for the usual form of both protocols.
- **Fails when:** PPP runs over a line that sends single bits in step. There RFC 1662 lets it stuff bits, as HDLC does.
- **Example:** “Which one has a protocol field?” PPP.
:::

:::trick{#trick-flip-20 title="7D, then change by 20" depth="quick"}
In PPP a special byte becomes `7D` and the byte with hexadecimal 20 added by XOR.


- **Works when:** the bytes are `7E` or `7D`: they become `7D 5E` and `7D 5D`.
- **Fails when:** the question describes a general ESC scheme. There the byte behind the ESC stays as it is.
- **Example:** `7E 41` goes out as `7D 5E 41`.
:::

::::example{#ex-all-stations view="row" level="easy" title="The address for everyone" adds="HDLC stuffs the address and the CRC too" depth="quick"}
HDLC's address for all stations is `11111111`. What goes over the line for it?


:::step{why="Everything between the flags is stuffed, not only the data."}
Five 1s, then a 0
:::

:::step{why="Three 1s are left."}
`111`
:::

:::answer
`111110111`.
:::

:::machine{#fig-x-all-stations spec="cn-03-ex-all-stations" depth="quick"}
:::
::::

::::example{#ex-ppp-bytes view="row" level="medium" title="Escape in PPP" adds="the escaped byte itself changes" depth="quick"}
A PPP frame carries the bytes `7E 41 7D`. Which bytes stand for them on the line?


:::step{why="`7E` is the flag."}
`7D 5E`
:::

:::step{why="`41` is ordinary, `7D` is the escape byte."}
`41`, then `7D 5D`
:::

:::answer
`7D 5E 41 7D 5D`. In the figure F stands for `7E` and E for `7D`; it leaves the byte unchanged to keep the picture simple.
:::

:::machine{#fig-x-ppp-bytes spec="cn-03-ex-ppp-bytes" depth="quick"}
:::
::::

::::example{#ex-overhead view="row" level="medium" title="The share of data in a frame" adds="the fields as a price" depth="quick"}
A PPP frame carries 1500 bytes, with a 2-byte protocol field and a 2-byte FCS. Nothing is escaped. How much of the line is data?


:::step{why="Flag, address, control, protocol, FCS, flag."}
$1 + 1 + 1 + 2 + 2 + 1 = 8$ bytes
:::

:::step{why="Divide."}
$1500/1508 = 99.5\%$
:::

:::answer
**99.5%**. For 40 bytes of data it would be 83.3%.
:::
::::

::::example{#ex-both-ways view="row" level="gate" title="Number and answer in one frame" adds="N(R) saves a frame of its own" depth="quick"}
A sends frames 0, 1, 2. B then has data of its own. Which N(R) does B's next I-frame carry, and what if B has no data?


:::step{why="Frames 0 to 2 have arrived."}
B waits for 3, so N(R) = 3.
:::

:::step{why="Without data there is no I-frame to ride on."}
An S-frame “ready” carries N(R) = 3.
:::

:::answer
N(R) = **3** both times. The next chapter calls the first way piggybacking.
:::

:::machine{#fig-x-both-ways spec="cn-03-ex-both-ways" depth="quick"}
:::
::::

:::practice{id="nx-cn-03-02-q05" view="row" title="HDLC or PPP?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A frame needs marked ends, or one error loses all frames behind it.
- Flag with $k$ ones: a 0 goes in after every $k - 1$ ones, whatever comes next.
- The receiver strikes the bit after each full run.
- Byte stuffing: ESC before every FLAG and every ESC. At worst the data doubles.
- HDLC: bits, three kinds of frame, repeats. PPP: bytes, a protocol field, no repeats.
- N(R) is the number of the frame that is expected next.
:::

Next: [How far apart are the codewords?](lesson:hamming-distance).
