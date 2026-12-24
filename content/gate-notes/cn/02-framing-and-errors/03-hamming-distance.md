---
id: hamming-distance
subject: cn
chapter: framing-and-errors
title: How far apart are the codewords?
order: 3
prerequisites: []
pyq_topics: [cn/datalink]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch02_lessons.py, ch02_practice.py and ch02_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch02_pyqs.py."
  - "Distance and its two conditions checked against Tanenbaum and Wetherall, Computer Networks, section 3.2, and Hamming, Error Detecting and Error Correcting Codes (1950)."
updated: "2026-12-23"
---

Noise turns a 1 into a 0, or a 0 into a 1. The receiver cannot see that. It can only see that a word is one nobody sends. So the sender
uses few words, far apart from each other. This lesson measures “far apart” and says how many errors it is good for. GATE 2027
names error detection, and asked for distance in 2017.

## Minimum distance of a code

**Spot it:** a list of codewords, and “how many errors can be detected” or “corrected”.

The **distance** of two words is the number of places where they differ. The distance $d$ of a code is the **smallest** one among all its
pairs.

:::machine{#fig-distance spec="cn-02-distance" depth="quick"}
:::

Walk from one codeword to the nearest other one, bit by bit. The walk shows what goes unnoticed and what can be repaired:

:::machine{#fig-balls spec="cn-02-balls" depth="quick"}
:::

:::note{#rule-distance title="Rule: what a distance is good for" depth="quick"}
$$\text{detect } d - 1 \text{ errors} \qquad\qquad \text{correct } \left\lfloor \frac{d-1}{2} \right\rfloor \text{ errors}$$

Correcting $d/2$ errors for an even $d$ is the usual mistake: the middle word is equally near to both.
:::

::::example{#ex-four level="medium" title="Four codewords" depth="quick"}
`00000`, `00111`, `11100`, `11011`. How many errors are detected, and how many corrected?


:::step{why="Compare every pair, six in all."}
3, 3, 4, 4, 3, 3
:::

:::step{why="The nearest pair decides, not the usual one."}
$d = 3$
:::

:::step{why="Put 3 into both formulas."}
detect $3 - 1 = 2$, correct $\lfloor 2/2 \rfloor = 1$
:::

:::answer
Detect **2**, correct **1**. Check: `00001` is 1 away from `00000` and at least 2 away from all others.
:::
::::

:::trick{#trick-same-parity title="All even, or all odd" depth="quick"}
If all codewords have an even number of 1s, every distance is even. So once you have found a pair at distance 2, stop.


- **Works when:** the counts of 1s are all even or all odd. An odd distance needs one word of each kind.
- **Fails when:** the counts are mixed. In `000`, `011`, `111` the nearest pair is only 1 apart.
- **Example:** `0000`, `0011`, `1111`: distances 2, 4, 2, so $d = 2$.
:::

:::trick{#trick-lightest title="Count 1s instead of comparing pairs" depth="quick"}
$d$ = the smallest number of 1s in a codeword other than all 0s.


- **Works when:** the XOR of any two codewords is again a codeword. Parity, Hamming and CRC codes are like that.
- **Fails when:** the list is not closed under XOR. `000`, `110`, `111`: the lightest has two 1s, but the last two are only 1 apart.
- **Example:** `000`, `011`, `101`, `110`: $d = 2$.
:::

::::example{#ex-two-words view="row" level="easy" title="Two words" adds="the distance is the number of 1s in the XOR" depth="quick"}
How far apart are `101101` and `110100`?


:::step{why="XOR marks the places that differ."}
`011001`
:::

:::step{why="Count its 1s."}
3
:::

:::answer
**3**. Three wrong bits, in just these places, turn one into the other.
:::

:::machine{#fig-x-two-words spec="cn-02-ex-two-words" depth="quick"}
:::
::::

::::example{#ex-parity-bit view="row" level="easy" title="One parity bit" adds="a single parity bit gives distance 2" depth="quick"}
Three data bits get an even parity bit. How many errors does the code detect and correct?


:::step{why="Change one data bit, and the parity bit changes too."}
The nearest words are 2 apart.
:::

:::step{why="Use $d = 2$."}
detect $1$, correct $\lfloor 1/2 \rfloor = 0$
:::

:::answer
Detect **1**, correct **0**. The receiver knows that something is wrong, but not where.
:::

:::machine{#fig-x-parity-bit spec="cn-02-ex-parity-bit" depth="quick"}
:::
::::

::::example{#ex-repeat view="row" level="medium" title="Send every bit five times" adds="a large distance has a price" depth="quick"}
Each bit is sent five times: `00000` or `11111`. What is it good for, and what does it cost?


:::step{why="The two words differ everywhere."}
$d = 5$
:::

:::step{why="Use both formulas."}
detect 4, correct 2: take the majority
:::

:::step{why="Only one bit of five is data."}
20% of the line
:::

:::answer
Detect **4** or correct **2**, for 80% of the line.
:::

:::machine{#fig-x-repeat spec="cn-02-ex-repeat" depth="quick"}
:::
::::

::::example{#ex-closed view="row" level="gate" title="A code closed under XOR" adds="the lightest word gives d at once" depth="quick"}
`000000`, `110100`, `011010`, `101110`. What is $d$?


:::step{why="The XOR of the second and the third is the fourth, and so on."}
The code is closed under XOR.
:::

:::step{why="Count the 1s of the words other than all 0s."}
3, 3, 4
:::

:::answer
$d = 3$, without comparing six pairs.
:::

:::machine{#fig-x-closed spec="cn-02-ex-closed" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="gate" title="Correct one and still detect two" adds="both jobs at the same time need more room" depth="quick"}
A receiver repairs every single error, and must also notice every double error. Which distance does the code need?


:::step{why="A word with two errors must not lie within 1 of another codeword, or it would be “repaired” to that."}
$d \ge 2 + 1 + 1$
:::

:::step{why="In general, to correct $t$ and detect $s \ge t$."}
$d \ge t + s + 1$
:::

:::answer
$d = 4$. With $d = 3$ you may correct one **or** detect two, not both.
:::

:::machine{#fig-x-both spec="cn-02-ex-both" depth="quick"}
:::
::::

:::pyq{id="cse-2017-2-cs-34" view="row" title="Distance and corrected bits" tests="ex-four" depth="quick"}
:::
:::pyq{id="it-2007-cs-43" view="row" title="Five words of eight bits" tests="trick-same-parity" depth="quick"}
:::
:::pyq{id="cse-1995-a-12" view="row" title="The distance of six words" tests="ex-four" depth="quick"}
:::
:::practice{id="nx-cn-02-03-q01" view="row" title="The distance of a short list" depth="quick"}
:::
:::practice{id="nx-cn-02-03-q02" view="row" title="From a distance to its uses" depth="quick"}
:::

## Parity checks

**Spot it:** “parity” with rows and columns, or a “parity check code”.

One **parity bit** makes the number of 1s even. It misses 2 wrong bits. **Two-way parity** gives a
parity bit to every row and every column of a block.

:::machine{#fig-two-way spec="cn-02-two-way" depth="quick"}
:::

A wrong bit makes its row and its column odd. They cross at it, so it can be **repaired**. The smallest unseen error:
four bits at the corners of a rectangle, so $d = 4$.

:::note{#rule-least title="Rule: the least number of wrong bits" depth="quick"}
If $r$ rows and $c$ columns are odd, at least $\max(r, c)$ bits are wrong, because one flip changes only one row and one column. Not $r + c$.
:::

::::example{#ex-cross level="medium" title="Find the wrong bit" depth="quick"}
Even parity in rows and columns. Received: `10111`, `01101`, `11101`, and the parity row `00011`. Which bit is wrong?


:::step{why="Count the 1s in each row."}
4, **3**, 4, 2
:::

:::step{why="And in each column."}
2, 2, **3**, 2, 4
:::

:::answer
Row 2, column 3. Flip it: `01001`. Now both counts are even.
:::
::::

:::trick{#trick-most title="Take the larger count" depth="quick"}
Count odd rows and odd columns. The larger number is the least number of wrong bits.


- **Works when:** the block has row and column parity, and you are asked for the minimum.
- **Fails when:** the question asks how many bits **are** wrong. More errors can hide: four at the corners of a rectangle leave no trace.
- **Example:** 2 odd rows, 4 odd columns: at least 4.
:::

:::trick{#trick-closed title="XOR the given codewords" depth="quick"}
In a parity check code the XOR of codewords is a codeword. To test a word, try to make it from the given ones.


- **Works when:** every check asks for an even number of 1s.
- **Fails when:** the checks ask for an odd number. Then the XOR of two codewords breaks every check.
- **Example:** `0110` and `1100` are codewords, so `1010` is one too.
:::

::::example{#ex-single view="row" level="easy" title="What one parity bit misses" adds="an even number of errors cancels" depth="quick"}
`1011001` is sent with an even parity bit. On the way 2 bits flip. Then, in another frame, 3 bits flip. What does the receiver notice?


:::step{why="Every flip turns even into odd, or odd into even."}
After 2 flips the count is even again.
:::

:::step{why="An odd number of flips leaves it odd."}
After 3 flips it is odd.
:::

:::answer
Only the **3** errors are noticed.
:::
::::

::::example{#ex-same-row view="row" level="medium" title="Two errors in one row" adds="the row stays even, but the columns tell" depth="quick"}
In a block with two-way parity, two bits of the same row flip. What does the receiver find?


:::step{why="The row lost and won in a pair."}
No odd row
:::

:::step{why="The two bits stand in different columns."}
2 odd columns
:::

:::answer
It notices the damage but cannot repair it: the columns do not say which row.
:::

:::machine{#fig-x-same-row spec="cn-02-ex-same-row" depth="quick"}
:::
::::

::::example{#ex-rectangle view="row" level="medium" title="Four errors, nobody notices" adds="the smallest pattern that slips through" depth="quick"}
Which four wrong bits stay unseen in two-way parity?


:::step{why="Each touched row needs an even number of flips, and each touched column too."}
2 rows and 2 columns
:::

:::answer
Four bits at the corners of a rectangle. So two-way parity detects all errors of up to **3** bits.
:::

:::machine{#fig-x-rectangle spec="cn-02-ex-rectangle" depth="quick"}
:::
::::

::::example{#ex-three-rows view="row" level="gate" title="Three odd rows, one odd column" adds="why the larger count is enough" depth="quick"}
The receiver finds 3 odd rows and 1 odd column. How many bits are wrong at least?


:::step{why="One flip can make only one row odd."}
At least 3 flips
:::

:::step{why="Put all three into the odd column. Three flips there keep it odd."}
3 rows odd, 1 column odd
:::

:::answer
**3**, not $3 + 1$. With 3 odd rows and 3 odd columns it is 3 as well.
:::

:::machine{#fig-x-three-rows spec="cn-02-ex-three-rows" depth="quick"}
:::
::::

::::example{#ex-span view="row" level="gate" title="Is this a codeword too?" adds="new codewords from old ones" depth="quick"}
`101100` and `011010` are words of a parity check code. Which other word must be in the code?


:::step{why="In every check both words have an even number of 1s. The XOR keeps it even."}
`101100` ⊕ `011010` = `110110`
:::

:::step{why="All 0s passes every check too."}
`000000`
:::

:::answer
`110110` and `000000`. Two words that do not depend on each other always give four.
:::

:::machine{#fig-x-span spec="cn-02-ex-span" depth="quick"}
:::
::::

:::pyq{id="it-2008-it-66" view="row" title="Fewest wrong bits in a table" tests="trick-most" depth="quick"}
:::
:::pyq{id="it-2004-it-84" view="row" title="Which words are codewords?" tests="trick-closed" depth="quick"}
:::
:::practice{id="nx-cn-02-03-q03" view="row" title="The least number of wrong bits" depth="quick"}
:::
:::practice{id="nx-cn-02-03-q04" view="row" title="What two-way parity can do" depth="quick"}
:::
:::practice{id="nx-cn-02-03-q05" view="row" title="A third codeword" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Distance of two words: the 1s in their XOR. Distance of a code: the smallest one.
- Detect $d - 1$. Correct $\lfloor (d-1)/2 \rfloor$.
- Correct $t$ and detect $s$ at the same time: $d \ge t + s + 1$.
- Closed under XOR: $d$ is the fewest 1s in a codeword other than all 0s.
- One parity bit: $d = 2$. Rows and columns: $d = 4$, and one error is repaired.
- Least number of wrong bits = the larger of odd rows and odd columns.
:::

Next: [The Hamming code](lesson:hamming-code).
