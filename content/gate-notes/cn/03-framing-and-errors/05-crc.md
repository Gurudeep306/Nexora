---
id: crc
subject: cn
chapter: framing-and-errors
title: CRC
order: 5
prerequisites: [hamming-distance]
pyq_topics: [cn/datalink]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch03_lessons.py, ch03_practice.py and ch03_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch03_pyqs.py."
  - "Peterson and Brown, Cyclic Codes for Error Detection (1961); Tanenbaum and Wetherall, Computer Networks, section 3.2.2."
  - "The frame check sequence of Ethernet as in IEEE 802.3, clause 3.2.9."
updated: "2026-12-23"
---

Someone switches on a motor beside a network cable. A spark lasts a millionth of a second. On a line of 100 Mbps that is long enough to hit 100 bits in a row. How does the receiver notice
such a hole in the middle of a frame?

:::why{#why}
- **The problem:** Noise often damages a whole group of neighbouring bits, a **burst**. Hamming's code repairs a single bit and is lost here.
- **The obvious way:** Add a parity bit to the frame, and refuse frames with an odd number of 1s.
- **Where it hurts:** A burst flips many bits at random. About half of the time the count is even again, and every second damaged frame passes.
- **The idea:** Read the frame as one long number. Send it so that an agreed number divides it. After a burst the division almost never comes out even.
:::

:::terms{#terms}
- **Burst:** The stretch from the first wrong bit to the last. Bits between them may be right.
- **Generator $G$:** The agreed number, written as bits. $x^3 + x + 1$ is `1011`: a 1 for each power that is there.
- **Degree $r$:** The highest power in $G$. It is one less than its number of bits.
- **XOR ($\oplus$):** Two equal bits give 0, two different ones give 1.
- **CRC:** The remainder of the division, $r$ bits long. It goes behind the message.
:::

## A number that must divide by 7

:::machine{#fig-seven spec="cn-03-story-seven" depth="quick"}
:::

- The check digit makes the whole number divide by 7.
- The receiver needs no copy. It only divides and looks whether 0 is left.
- Damage passes only if it changes the number by a multiple of 7. A larger agreed number makes that rarer.

## From a check digit to a CRC

1. **One parity bit.** *Fails:* half of the bursts pass.
2. **Make the frame divisible by an agreed number.** *Fails:* a frame has 12,000 bits. Ordinary division carries and borrows across the whole number, and that is slow.
3. **Divide without carrying.** Each bit is taken for itself: subtracting is XOR. Now a few gates can divide while the bits run past, at the full speed of the line.
4. **Put the remainder behind the message.** Then the whole frame divides by $G$, and the receiver looks for 0.

That is the **cyclic redundancy check**, CRC. It finds errors and repairs none. The frame is thrown away and [sent again](lesson:stop-and-wait).

:::intuition{#picture title="Keep this picture" depth="quick"}
A key and a lock. The sender files the end of the key until it fits the lock $G$. The receiver tries the lock. A bent key does not fit, wherever it was bent, except by a rare accident.
:::

:::world{#world}
- **Ethernet and Wi-Fi:** Every frame ends with a CRC of 32 bits.
- **ZIP files:** Each file inside has a CRC. “CRC error” while unpacking means that the data was damaged.
- **PNG pictures:** Each part of the file carries its own CRC.
- **Not against a thief:** Whoever changes the data on purpose can work out a new CRC. For that you need the methods of the security chapter.
:::

GATE asked for a CRC in 2017, 2021 and 2026. First the division by hand, then the question which errors it finds.

## Compute the CRC bits

**Picture it:** you are the sender. The message is `1101`, the lock is `1011`. You look for the three bits that must go behind.

- $G$ has degree 3, so make room: put $r = 3$ zeros behind the message.
- Divide by $G$ as at school. Where the first bit is 1, take $G$ away. Where it is 0, move on.
- Taking away is XOR here: no borrow, no carry. What is left at the end is the check.

:::machine{#fig-divide spec="cn-03-divide" depth="quick"}
:::

Why does the receiver get 0? With $r$ zeros the message is $x^r M = Q \cdot G + R$. Adding $R$ again cancels it, because $R \oplus R = 0$.

:::note{#rule-crc title="Rule: what is sent" depth="quick"}
$$x^r M \oplus R = Q \cdot G$$

$R$ always has $r$ bits, leading zeros included. The receiver divides the whole frame by $G$ and accepts only remainder 0.
:::

In words: message, then remainder, and the whole divides by $G$. Forgetting a leading zero of $R$ shifts the frame, and nothing fits any more.

::::example{#ex-divide level="medium" title="Divide 1101 by 1011" depth="quick"}
$M$ = `1101`, $G = x^3 + x + 1$. What is transmitted?


:::step{why="The degree is 3, so three zeros go behind."}
`1101000`
:::

:::step{why="The first bit is 1: take $G$ away."}
`1101` ⊕ `1011` = `0110`, left: `0110000`
:::

:::step{why="$G$ moves one place and is taken away again."}
`1100` ⊕ `1011` = `0111`, left: `0011100`
:::

:::step{why="Once more, and again."}
`1110` ⊕ `1011` = `0101`, then `1010` ⊕ `1011` = `0001`
:::

:::answer
$R$ = `001`, so `1101001` goes out. Check: divided by `1011` it leaves 0.
:::
::::

**Spot it:** “generator polynomial $x^3 + x + 1$”, “CRC”, and “the transmitted message” or “the check bits”.

:::trick{#trick-add-rests title="XOR ready-made remainders" depth="quick"}
Write down what each single power leaves: for `1011`, $x^3$ leaves `011`, and each next one is shifted, minus $G$ if it overflows: `110`, `111`, `101`, `001`. XOR those of the message's 1s.


- **Works when:** the message has few 1s, or several messages share one $G$.
- **Fails when:** you add them as numbers. Two equal remainders cancel; they do not double.
- **Example:** `11000`: $x^7$ and $x^6$ leave `001` ⊕ `101` = `100`.
:::

:::trick{#trick-fold title="Fold for x³ + 1" depth="quick"}
If $G = x^r + 1$, cut message and zeros into groups of $r$ bits, from the end. XOR the groups.


- **Works when:** $G$ has only its first and its last term, as `1001`.
- **Fails when:** there is a term between them. With `1011`, folding `1101000` gives `100`, but the remainder is `001`.
- **Example:** `11001001` with `1001`: `011` ⊕ `001` ⊕ `001` ⊕ `000` = `011`.
:::

::::example{#ex-degree view="row" level="easy" title="How long is the frame?" adds="the number of check bits follows from the degree" depth="quick"}
A 7-bit message is protected with $G = x^4 + x + 1$. How many bits are sent, and which bits are $G$?


:::step{why="Write a 1 for each power that is there, from $x^4$ down to $x^0$."}
`10011`, 5 bits
:::

:::step{why="The degree is 4, so 4 check bits."}
$7 + 4 = 11$
:::

:::answer
**11** bits. Adding 5 zeros, one for each bit of $G$, is a common mistake.
:::

:::machine{#fig-x-degree spec="cn-03-ex-degree" depth="quick"}
:::
::::

::::example{#ex-zero view="row" level="medium" title="Nothing left" adds="a remainder of 0 is still sent" depth="quick"}
$M$ = `10110`, $G$ = `1011`. Which check bits go behind the message?


:::step{why="`10110` is `1011` moved by one place."}
One subtraction leaves only 0s.
:::

:::step{why="Three check bits are needed all the same."}
`000`
:::

:::answer
`10110000` is sent. The receiver always cuts off three bits.
:::

:::machine{#fig-x-zero spec="cn-03-ex-zero" depth="quick"}
:::
::::

::::example{#ex-receive view="row" level="medium" title="At the receiver" adds="the receiver divides what arrives, without adding zeros" depth="quick"}
`1101011` arrives, $G$ = `1011`. Is it accepted?


:::step{why="Divide the 7 bits as they are. The check bits are already there."}
The remainder is `010`.
:::

:::answer
It is not 0, so the frame is **thrown away**. Adding three zeros first would be wrong here.
:::

:::machine{#fig-x-receive spec="cn-03-ex-receive" depth="quick"}
:::
::::

::::example{#ex-options view="row" level="gate" title="Four finished frames" adds="test the options instead of dividing the message" depth="quick"}
$M$ = `1001`, $G$ = `1011`. Which is sent: `1001110`, `1001101`, `1001011` or `1001000`?


:::step{why="The right frame is a multiple of $G$. Start with the first."}
`1001110` ⊕ `1011000` = `0010110`
:::

:::step{why="`10110` is $G$ moved by one place."}
The remainder is 0.
:::

:::answer
`1001110`. The other three differ from it only in the last three bits, so they cannot be multiples too.
:::

:::machine{#fig-x-options spec="cn-03-ex-options" depth="quick"}
:::
::::

::::example{#ex-fold view="row" level="gate" title="Only two terms" adds="folding replaces the division" depth="quick"}
$M$ = `10111`, $G = x^3 + 1$. What are the check bits?


:::step{why="$x^3$ leaves 1, so moving a group by three places changes nothing."}
groups of three from the end
:::

:::step{why="Cut `10111000`."}
`010`, `111`, `000`
:::

:::step{why="XOR them."}
`101`
:::

:::answer
`101`.
:::

:::machine{#fig-x-fold spec="cn-03-ex-fold" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-33" view="row" title="The remainder for 1001" tests="trick-fold" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-34" view="row" title="Check bits of 11000" tests="trick-add-rests" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-32" view="row" title="The transmitted message" tests="trick-add-rests" depth="quick"}
:::
:::pyq{id="cse-2007-cs-68" view="row" title="A generator with two terms" tests="trick-fold" depth="quick"}
:::
:::pyq{id="it-2005-cs-78" view="row" title="A generator of degree 5" tests="ex-divide" depth="quick"}
:::
:::practice{id="nx-cn-03-05-q01" view="row" title="Check bits for 1011" depth="quick"}
:::
:::practice{id="nx-cn-03-05-q02" view="row" title="Accept or refuse?" depth="quick"}
:::

## Which errors does it catch?

**Picture it:** you choose the lock for a million computers. Which kinds of damage can never pass, and which can, by accident?

- Write the wrong bits as a word $E$: a 1 where a bit has flipped.
- What arrives is the sent frame $\oplus\ E$. The sent frame leaves no remainder, so all that counts is $E$:

:::machine{#fig-catches spec="cn-03-catches" depth="quick"}
:::

| Errors | $E$ | Caught when |
|---|---|---|
| one bit | $x^i$ | $G$ has two or more terms |
| two bits | $x^i(x^k + 1)$ | $G$ does not divide $x^k + 1$ |
| odd number | odd number of terms | $x + 1$ is a factor of $G$ |
| burst of at most $r$ bits | shorter than $G$ | $G$ ends in 1 |

:::note{#rule-burst title="Rule: longer bursts" depth="quick"}
$$\text{missed: } \frac{1}{2^{r-1}} \text{ of the bursts of } r + 1 \text{ bits,} \quad \frac{1}{2^{r}} \text{ of longer ones}$$
:::

In words: each extra bit in the check halves what is missed. With 32 bits a long burst passes once in about four thousand million times.

::::example{#ex-sixteen level="medium" title="A CRC with 16 bits" depth="quick"}
$G$ has degree 16 and ends in 1. Which bursts are always caught, and which share of the 17-bit bursts is missed?


:::step{why="Up to 16 bits it is shorter than $G$."}
Always caught.
:::

:::step{why="With 17 bits, the 15 between the two ends are free."}
$2^{15}$ patterns
:::

:::step{why="Only one of them is $G$ itself."}
$1/2^{15}$
:::

:::answer
All up to **16** bits. Missed: 1 in 32768.
:::
::::

**Spot it:** “detects all odd numbers of errors”, “burst of length”.

:::trick{#trick-put-one title="Put 1 for x" depth="quick"}
Count the terms of $G$. An even number: $x + 1$ is a factor, and every odd number of errors is caught.


- **Works when:** the question is about an odd number of wrong bits.
- **Fails when:** it is about two wrong bits. $x^3 + 1$ has two terms, yet misses two errors that are 3 apart.
- **Example:** $x^{16} + x^{12} + x^5 + 1$: four terms, so yes.
:::

:::trick{#trick-degree title="Compare the burst with the degree" depth="quick"}
Burst $\le r$: always caught. Burst $= r + 1$: one pattern is missed. Longer: 1 in $2^r$.


- **Works when:** $G$ ends in 1, and the wrong bits lie inside one burst.
- **Fails when:** the wrong bits are spread over the frame. Then use the rows of the table.
- **Example:** $G$ of degree 32: every burst of up to 32 bits is caught.
:::

::::example{#ex-terms view="row" level="easy" title="Count the terms" adds="an even number of terms catches every odd error" depth="quick"}
Does $G = x^4 + x^3 + x^2 + 1$ catch every odd number of wrong bits?


:::step{why="Put 1 for $x$."}
$1 + 1 + 1 + 1$ is even, so 0
:::

:::step{why="1 is then a zero of $G$, and $x + 1$ a factor."}
Every multiple of $G$ has an even number of terms.
:::

:::answer
**Yes**.
:::

:::machine{#fig-x-terms spec="cn-03-ex-terms" depth="quick"}
:::
::::

::::example{#ex-like-g view="row" level="medium" title="The error looks like G" adds="three wrong bits that pass" depth="quick"}
`1101001` was sent with $G$ = `1011`. Bits 2, 4 and 5 flip. Is it noticed?


:::step{why="Write the error word."}
$E$ = `0101100`
:::

:::step{why="It is `1011` moved by two places."}
$G$ divides $E$
:::

:::answer
**No**. The damaged frame `1000101` leaves remainder 0.
:::

:::machine{#fig-x-like-g spec="cn-03-ex-like-g" depth="quick"}
:::
::::

::::example{#ex-seven-apart view="row" level="medium" title="Two errors far apart" adds="the distance of two errors decides" depth="quick"}
$G = x^3 + x + 1$ divides $x^7 + 1$, and no $x^k + 1$ with a smaller $k$. Which double errors does it miss?


:::step{why="Two wrong bits, $k$ places apart, are $x^i(x^k + 1)$."}
$G$ must divide $x^k + 1$
:::

:::step{why="This happens first for $k = 7$."}
bits 1 and 8, for example
:::

:::answer
Those that are 7 apart, or 14, 21 … In frames of at most 7 bits every double error is caught.
:::

:::machine{#fig-x-seven-apart spec="cn-03-ex-seven-apart" depth="quick"}
:::
::::

::::example{#ex-share view="row" level="gate" title="Bursts of five bits" adds="count the free bits between the two ends" depth="quick"}
$G = x^4 + x + 1$. A burst has exactly 5 bits: the first and the last are wrong. Which share is missed?


:::step{why="The three bits between the ends are free."}
$2^3 = 8$ patterns
:::

:::step{why="Only `10011` is a multiple of $G$ with 5 bits."}
1 of 8
:::

:::answer
$1/8$, which is $1/2^{r-1}$ and not $1/2^r$. For longer bursts it is $1/16$.
:::

:::machine{#fig-x-share spec="cn-03-ex-share" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-48" view="row" title="Odd numbers of errors" tests="trick-put-one" depth="quick"}
:::
:::practice{id="nx-cn-03-05-q03" view="row" title="What a generator catches" depth="quick"}
:::
:::practice{id="nx-cn-03-05-q04" view="row" title="The share of missed bursts" depth="quick"}
:::
:::practice{id="nx-cn-03-05-q05" view="row" title="An error word that passes" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $G$ of degree $r$ has $r + 1$ bits and gives $r$ check bits.
- Put $r$ zeros behind the message, divide with XOR, and write the remainder in their place.
- The receiver divides the whole frame. Remainder 0: accept.
- An error passes exactly when $G$ divides the error word.
- An even number of terms in $G$: all odd errors are caught.
- Bursts of up to $r$ bits are always caught, if $G$ ends in 1.
:::

Next: [The Internet checksum](lesson:checksum).
