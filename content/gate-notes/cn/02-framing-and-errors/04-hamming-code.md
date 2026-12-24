---
id: hamming-code
subject: cn
chapter: framing-and-errors
title: The Hamming code
order: 4
prerequisites: [hamming-distance]
pyq_topics: [cn/datalink]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch02_lessons.py, ch02_practice.py and ch02_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch02_pyqs.py."
  - "Hamming, Error Detecting and Error Correcting Codes, Bell System Technical Journal 29 (1950)."
  - "Tanenbaum and Wetherall, Computer Networks, section 3.2.1."
updated: "2026-12-23"
---

In 1947 Richard Hamming let his programs run at weekends, when nobody watched the computer. It could notice a wrong bit, and then it dropped his work and went on with the next job. He asked: if the machine can
see **that** a bit is wrong, why can it not see **which** one?

:::why{#why}
- **The problem:** A bit in a memory or on a line has flipped. A parity bit tells you that. It does not tell you where, so you cannot repair it.
- **The obvious way:** Keep three copies of every bit and let the majority decide.
- **Where it hurts:** 4 data bits become 12. Two thirds of the memory hold nothing but copies.
- **The idea:** Use several parity bits, each for a different group of places. Which of them fail tells you the place. 4 data bits need only 3 more.
:::

:::terms{#terms}
- **Data bits:** The $m$ bits you want to keep.
- **Check bits:** The $r$ extra bits. Each is a parity bit for its own group.
- **Place:** The number of a bit in the word, counted from 1.
- **A check fails:** The number of 1s in its group is odd, although it was made even.
- **Even parity:** The check bit is chosen so that the number of 1s in the group is even.
:::

## Three guards for seven places

:::machine{#fig-guards spec="cn-02-story-guards" depth="quick"}
:::

- One guard for all places says only “something is wrong”.
- Guards with **different, overlapping** groups say more, because you also hear who is silent.
- Three guards give eight answers: seven places, and “all is well”.

## From one parity bit to a place

1. **One parity bit for everything.** *Fails:* you learn that a bit is wrong, but not which one.
2. **Two parity bits, one for each half.** Now you know the half. *Fails:* to find the place you would halve again and again, and each part needs its own bits.
3. **Let the groups overlap.** Two checks have four answers: none fails, only A, only B, both. That is three places and “good”.
4. **Number the places in binary.** Check 1 watches all places with a 1 in the last binary digit, check 2 those with a 1 in the digit before, check 4 the next. Then the failed checks **spell the number of the place**.

That is the **Hamming code**. Its distance is 3, the smallest that can [repair one error](lesson:hamming-distance).

:::intuition{#picture title="Keep this picture" depth="quick"}
Think of a number from 1 to 7. I ask three questions with yes or no, and I know it: is it one of 4, 5, 6, 7? One of 2, 3, 6, 7? One of 1, 3, 5, 7? Add up the first numbers of the
groups where you said yes.
:::

:::world{#world}
- **Memory in servers:** “ECC” memory keeps 8 check bits for every 64 data bits. It repairs one wrong bit while the program runs on.
- **Space probes:** Asking for a repeat can take hours. So the data carries enough check bits to be repaired on arrival, with stronger relatives of this code.
- **Not on Ethernet:** Errors are rare there, and sending a frame again is cheaper than carrying repair bits in every frame.
:::

GATE 2027 names error detection, and asked for this code in 2021. Three steps are asked: count the check bits, compute them, repair a word.

## How many check bits?

**Picture it:** you build a memory for words of 16 bits and must say how wide it gets. Each check bit costs money, so you want as few as possible.

- Each check says yes or no. With $r$ checks there are $2^r$ answers.
- One answer must mean “no error”.
- Each place needs an answer of its own, the check bits too, because they can flip as well:

:::machine{#fig-count spec="cn-02-count" depth="quick"}
:::

:::note{#rule-bits title="Rule: number of check bits" depth="quick"}
$$2^r \ge m + r + 1$$

Take the smallest $r$ that fits. $2^r \ge m + 1$ forgets that a check bit can be damaged as well.
:::

In words: enough answers for all $m + r$ places and one for “good”. Each new check doubles the answers, so long words are cheap: 57 data bits need 6 checks.

::::example{#ex-sixteen level="medium" title="Sixteen data bits" depth="quick"}
How many check bits does a Hamming code need for 16 data bits?


:::step{why="Try $r = 4$."}
$2^4 = 16$, but $16 + 4 + 1 = 21$ answers are needed.
:::

:::step{why="Try $r = 5$."}
$2^5 = 32 \ge 16 + 5 + 1 = 22$
:::

:::answer
**5** check bits, 21 bits in all. Check: $2^5 = 32$ answers name 21 places and “no error”, and 10 are left over.
:::
::::

**Spot it:** “$m$ data bits, single-bit error correction, how many parity bits”.

:::trick{#trick-limits title="1, 4, 11, 26, 57" depth="quick"}
$r$ check bits serve at most $2^r - r - 1$ data bits: 1, 4, 11, 26, 57 for $r = 2, 3, 4, 5, 6$. Take the first number that is large enough.


- **Works when:** the code must repair one error, with $d = 3$.
- **Fails when:** it must also notice every double error. Then one more parity bit is needed.
- **Example:** 12 data bits: 11 is too small, 26 is enough, so $r = 5$.
:::

::::example{#ex-four-data view="row" level="easy" title="Four data bits" adds="the case that fits without waste" depth="quick"}
How many check bits do 4 data bits need?


:::step{why="$r = 2$ gives 4 answers for 7 needs."}
$4 < 4 + 2 + 1$
:::

:::step{why="$r = 3$ gives 8."}
$8 = 4 + 3 + 1$
:::

:::answer
**3**. No answer is left over, so this code is called perfect.
:::

:::machine{#fig-x-four-data spec="cn-02-ex-four-data" depth="quick"}
:::
::::

::::example{#ex-byte view="row" level="medium" title="One byte" adds="doubling the data does not double the checks" depth="quick"}
How many check bits does a byte need?


:::step{why="$r = 3$ serves only 4 data bits."}
$8 < 8 + 3 + 1$
:::

:::step{why="$r = 4$ is enough."}
$16 \ge 8 + 4 + 1 = 13$
:::

:::answer
**4**. The codeword has 12 bits.
:::

:::machine{#fig-x-byte spec="cn-02-ex-byte" depth="quick"}
:::
::::

::::example{#ex-total view="row" level="medium" title="From the length back to the data" adds="the total length is given, not the data" depth="quick"}
A Hamming codeword has 15 bits. How many of them are data?


:::step{why="Every place and “no error” need an answer."}
$2^r \ge 15 + 1$, so $r = 4$
:::

:::step{why="The rest is data."}
$15 - 4 = 11$
:::

:::answer
**11**. If the total is given, compare $2^r$ with it directly; $r$ is already inside.
:::
::::

::::example{#ex-double view="row" level="gate" title="One more bit" adds="from distance 3 to distance 4" depth="quick"}
A Hamming code for 4 data bits gets one parity bit over the whole word. How many bits are added in all, and what is the distance?


:::step{why="Hamming needs 3 check bits and has $d = 3$."}
7 bits
:::

:::step{why="Two words that are 3 apart have different parity, so the new bit differs too."}
$d = 4$
:::

:::answer
**4** bits, $d = 4$. It can repair one error and notice two. Or, if it repairs nothing, notice three.
:::
::::

:::pyq{id="cse-1992-a-1-ii" view="row" title="Check bits and distance" tests="ex-double" depth="quick"}
:::
:::practice{id="nx-cn-02-04-q01" view="row" title="Check bits for 32 bits" depth="quick"}
:::

## Compute a check bit

**Picture it:** the memory writes a word. It must fill in the check bits so that every guard is content.

- Count the places from 1. The places 1, 2, 4, 8 … hold the check bits. The data fills the others in order.
- Why there? Each of these places is watched by just one guard, so each check bit can be set without disturbing the others.
- Write each place as a sum of powers of 2: $7 = 4 + 2 + 1$. So place 7 is watched by the check bits 4, 2 and 1.

:::machine{#fig-place spec="cn-02-place" depth="quick"}
:::

**Rule:** check bit $c$ looks after all places whose sum contains $c$, and makes their number of 1s even.

::::example{#ex-encode level="medium" title="Encode 1011" depth="quick"}
Encode the data `1011`, with even parity. The data goes to the places 3, 5, 6, 7 in this order.


:::step{why="Fill the places."}
3 = 1, 5 = 0, 6 = 1, 7 = 1
:::

:::step{why="Check 1 watches 3, 5, 7. They hold 1, 0, 1."}
check 1 = 0
:::

:::step{why="Check 2 watches 3, 6, 7. They hold 1, 1, 1."}
check 2 = 1
:::

:::step{why="Check 4 watches 5, 6, 7. They hold 0, 1, 1."}
check 4 = 0
:::

:::answer
From place 1 on: `0110011`. Printed with place 7 first, it is `1100110`.
:::
::::

**Spot it:** data bits are given, and “the codeword” or an unknown check bit is asked.

:::trick{#trick-xor-places title="XOR the places of the 1s" depth="quick"}
Take the places of all data bits that are 1, and XOR their numbers. The result, in binary, is the check bits.


- **Works when:** parity is even and places are counted from 1.
- **Fails when:** parity is odd. Then turn every check bit round.
- **Example:** data 1s at 3, 6, 7: $3 \oplus 6 \oplus 7 = 2$. So check 2 is 1, checks 1 and 4 are 0.
:::

:::trick{#trick-one-unknown title="Begin where only one bit is unknown" depth="quick"}
With unknown bits in the word, write down the places of each check. Solve a check with a single unknown first.


- **Works when:** the word has no error.
- **Fails when:** every check holds two unknowns. Then try the values, two for each unknown, and keep what fits all checks.
- **Example:** check 4 watches 4, 5, 6, 7 with values 0, 0, $x$, 1: so $x = 1$.
:::

::::example{#ex-who view="row" level="easy" title="Who watches place 11?" adds="from a place to its check bits" depth="quick"}
Which check bits change when the data bit at place 11 changes?


:::step{why="Write 11 as a sum of powers of 2."}
$11 = 8 + 2 + 1$
:::

:::answer
The check bits **8, 2 and 1**. Check bit 4 stays as it is.
:::
::::

::::example{#ex-eight view="row" level="medium" title="A whole byte" adds="four checks, twelve places" depth="quick"}
Encode the byte `10110101` with even parity, first bit at place 3.


:::step{why="The places 3, 5, 6, 7, 9, 10, 11, 12 get 1, 0, 1, 1, 0, 1, 0, 1."}
1s at 3, 6, 7, 10, 12
:::

:::step{why="XOR these numbers."}
$3 \oplus 6 \oplus 7 \oplus 10 \oplus 12 = 4$
:::

:::step{why="Only check bit 4 is 1."}
checks 1, 2, 8 are 0
:::

:::answer
`001101100101` from place 1 on.
:::

:::machine{#fig-x-eight spec="cn-02-ex-eight" depth="quick"}
:::
::::

::::example{#ex-reversed view="row" level="medium" title="Highest place first" adds="the order in which a paper prints the word" depth="quick"}
A paper writes codewords as $d_4 d_3 d_2 c_4 d_1 c_2 c_1$. What does it print for the data $d_4 d_3 d_2 d_1 = 0110$?


:::step{why="$c_1$ stands at the end, so the last bit is place 1."}
$d_1 = 0$ at 3, $d_2 = 1$ at 5, $d_3 = 1$ at 6, $d_4 = 0$ at 7
:::

:::step{why="XOR the places of the 1s."}
$5 \oplus 6 = 3$: $c_1 = c_2 = 1$, $c_4 = 0$
:::

:::answer
`0110011`.
:::

:::machine{#fig-x-reversed spec="cn-02-ex-reversed" depth="quick"}
:::
::::

::::example{#ex-unknown view="row" level="gate" title="One data bit and one check bit missing" adds="two unknowns, solved one after the other" depth="quick"}
A correct codeword $d_4 d_3 d_2 c_4 d_1 c_2 c_1$ reads `1 x 0 0 1 1 y`. Find $x$ and $y$.


:::step{why="Check 4 watches places 4, 5, 6, 7, and only $x$ is unknown."}
$0 + 0 + x + 1$ is even, so $x = 1$
:::

:::step{why="Check 1 watches 1, 3, 5, 7."}
$y + 1 + 0 + 1$ is even, so $y = 0$
:::

:::step{why="Check 2 is free for a test."}
places 2, 3, 6, 7 hold 1, 1, 1, 1: even
:::

:::answer
$x = 1$, $y = 0$.
:::

:::machine{#fig-x-unknown spec="cn-02-ex-unknown" depth="quick"}
:::
::::

:::pyq{id="cse-2021-1-cs-29" view="row" title="A data bit and a check bit unknown" tests="trick-one-unknown" depth="quick"}
:::
:::practice{id="nx-cn-02-04-q02" view="row" title="Encode four bits" depth="quick"}
:::
:::practice{id="nx-cn-02-04-q03" view="row" title="Which check bits change?" depth="quick"}
:::

## Find and repair the wrong bit

**Picture it:** the word is read again after a year. One bit may have flipped. Nobody remembers the old word, but the guards can still count.

- The receiver counts every group again. A group that is odd **fails**.
- A wrong bit makes just those groups fail that watch it, and their numbers add up to its place.
- Repairing is easy then: a wrong 1 can only be a 0.

:::machine{#fig-repair spec="cn-02-repair" depth="quick"}
:::

**Rule:** place of the wrong bit = sum of the numbers of the failed checks. A sum of 0 means that the word is good.

::::example{#ex-repair level="medium" title="Repair a word" depth="quick"}
`0110111` arrives, place 1 first, even parity. At most one bit is wrong. What was sent?


:::step{why="Check 1: places 1, 3, 5, 7 hold 0, 1, 1, 1."}
odd, fails
:::

:::step{why="Check 2: places 2, 3, 6, 7 hold 1, 1, 1, 1."}
even
:::

:::step{why="Check 4: places 4, 5, 6, 7 hold 0, 1, 1, 1."}
odd, fails
:::

:::step{why="Add the failed ones."}
$1 + 4 = 5$
:::

:::answer
Place 5 is wrong. Sent was `0110011`.
:::
::::

**Spot it:** a received word, “at most one bit is in error”, “give the correct message”.

:::trick{#trick-xor-all title="XOR the places of all 1s" depth="quick"}
Now with the check bits. The result is 0 for a good word, else the place of the wrong bit.


- **Works when:** parity is even and at most one bit is wrong.
- **Fails when:** two bits are wrong. The result is the XOR of the two places, and there stands an innocent bit.
- **Example:** 1s at 2, 3, 5, 6, 7: $2 \oplus 3 \oplus 5 \oplus 6 \oplus 7 = 5$.
:::

::::example{#ex-check-bit view="row" level="easy" title="The check bit itself is wrong" adds="a single failed check points at a check bit" depth="quick"}
Only check 4 fails. Which bit is wrong?


:::step{why="Add the failed checks."}
4
:::

:::step{why="A wrong data bit is always watched by two checks or more."}
Place 4 holds a check bit.
:::

:::answer
The check bit at place **4**. The data is good as it is.
:::

:::machine{#fig-x-check-bit spec="cn-02-ex-check-bit" depth="quick"}
:::
::::

::::example{#ex-from-behind view="row" level="medium" title="Printed from the other end" adds="count the places before you XOR" depth="quick"}
`0010011` arrives, written with place 7 first. Repair it.


:::step{why="Read from the end: place 1 is the last bit."}
1s at 1, 2, 5
:::

:::step{why="XOR."}
$1 \oplus 2 \oplus 5 = 6$
:::

:::step{why="Place 6 is the second bit from the front."}
flip it
:::

:::answer
`0110011`. Counted from the wrong end you would flip another bit.
:::

:::machine{#fig-x-from-behind spec="cn-02-ex-from-behind" depth="quick"}
:::
::::

::::example{#ex-innocent view="row" level="gate" title="Two errors" adds="the code repairs the wrong bit without a warning" depth="quick"}
Places 3 and 5 of a codeword are wrong. What does the receiver do?


:::step{why="The checks point to the XOR of the two places."}
$3 \oplus 5 = 6$
:::

:::step{why="It flips place 6."}
Now three bits are wrong.
:::

:::answer
It “repairs” place **6** and hands wrong data up. With $d = 3$ a double error looks like a single one.
:::

:::machine{#fig-x-innocent spec="cn-02-ex-innocent" depth="quick"}
:::
::::

::::example{#ex-nowhere view="row" level="gate" title="A place that does not exist" adds="sometimes a double error shows itself" depth="quick"}
In a word of 12 bits the checks 1, 4 and 8 fail. What does this mean?


:::step{why="Add them."}
$1 + 4 + 8 = 13$
:::

:::step{why="The word has only 12 places."}
No single wrong bit gives 13.
:::

:::answer
At least **two** bits are wrong, such as places 5 and 8. The word must be thrown away.
:::

:::machine{#fig-x-nowhere spec="cn-02-ex-nowhere" depth="quick"}
:::
::::

:::pyq{id="cse-1994-b-32" view="row" title="Is the received word correct?" tests="trick-xor-all" depth="quick"}
:::
:::practice{id="nx-cn-02-04-q04" view="row" title="Repair a word of seven bits" depth="quick"}
:::
:::practice{id="nx-cn-02-04-q05" view="row" title="Statements about the Hamming code" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Check bits: the smallest $r$ with $2^r \ge m + r + 1$.
- At most 1, 4, 11, 26, 57 data bits for $r = 2$ to 6.
- Check bits stand at the places 1, 2, 4, 8 …, counted from 1.
- A place is watched by the powers of 2 in its sum.
- XOR the places of the data 1s: the check bits. XOR the places of all 1s: the wrong place.
- Look first which end of the printed word is place 1.
- One more parity bit gives $d = 4$: repair one, notice two.
:::

Next: [CRC](lesson:crc).
