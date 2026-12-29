---
id: faster-carry
subject: coa
chapter: alu-design
title: Faster than the ripple
order: 3
prerequisites: [whole-alu]
pyq_topics: [coa/datapath]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every circuit is computed bit by bit, and checked by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 3 and appendix A, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 6."
updated: "2026-12-28"
---

Adding 1 to 999 999 is quick to write but slow to think: every nine turns over, one after the other. An adder has the same trouble, and it has it in every clock cycle.

How long does a sum take, and who is it waiting for?

Scope: **GATE 2027**. Questions on this give you gate times and ask for the time of the whole adder.

:::why{#why}
- **The problem:** The highest slice needs its carry. That carry may come all the way from the lowest slice.
- **The obvious way:** Hand it on from slice to slice.
- **Where it hurts:** With 64 bits, the last slice waits for 63 others. The clock of the whole processor has to wait with it.
- **The idea:** Each place can say in advance what it **would** do with a carry: make one, hand one on, or stop it. From these answers alone all carries can be worked out at once.
:::

:::terms{#terms}
- **Gate delay:** The time from a change at the input of a gate to the right output.
- **Ripple carry adder:** Slices in a row. Each hands its carry to the next.
- **Generate, g:** This place makes a carry by itself: both bits are 1.
- **Propagate, p:** This place hands a carry on: exactly one bit is 1.
- **Carry look-ahead adder:** Works out the carries from all g and p at once.
- **Barrel shifter:** Shifts by any distance in one go.
:::

## From ear to ear

A message goes along a queue. Each one listens to the end and then tells the next. Now compare: someone calls it out once, for all.

:::machine{#fig-pass spec="coa-05-pass" depth="quick"}
:::

## The same with adders

Each gate counts 1. The upper bar is the adder that hands its carry on, the lower one looks ahead. Pull the width up.

:::machine{#fig-race spec="coa-05-race" depth="quick"}
:::

At 4 bits the difference is small. At 64 it decides how fast the processor can run.

:::world{#world}
- **Every clock cycle:** The time of the adder is a large part of the shortest possible cycle.
- **Adding addresses:** `a[i]` needs a sum before memory can even be asked.
- **Encryption:** Many methods turn words round by fixed distances, thousands of times for each web page.
- **When it is not this simple:** Real adders use trees of g and p, and wires cost time too. Chips for small devices keep the ripple, because it is small and saves power.
:::

## How long does the sum take?

**Picture it:** a row of dominoes. The first falls at once. The last falls only after all the others, though nobody is slow.

- $a \oplus b$ needs no carry. All slices do it at the start, together.
- Then the carry goes through an **AND** and an **OR** in every slice.

:::machine{#fig-ripple spec="coa-05-ripple" depth="quick"}
:::

**Rule:** follow the longest way. With $t_x$ for an XOR and $t_g$ for an AND or OR,

$$T_{\text{carry}} = t_x + n \cdot 2t_g \qquad T_{\text{sum}} = t_x + (n-1) \cdot 2t_g + t_x$$

The last sum bit waits for the carry **into** its slice, so it counts $n - 1$ slices. The adder is ready when the later one of the two is.

::::example{#ex-eight level="easy" title="Eight bits" depth="quick"}
XOR takes 3 ns, AND and OR take 1 ns. When is the 8-bit sum complete?

:::step{why="The carry out goes through all 8 slices."}
$3 + 8 \times 2 = 19$ ns.
:::

:::step{why="The last sum bit: 7 slices, and an XOR at the end."}
$3 + 7 \times 2 + 3 = 20$ ns.
:::

:::answer
**20 ns.** Here the last sum bit is later than the last carry. Always work out both.
:::
::::

**Spot it:** “ripple carry adder”, gate times, “overall propagation delay” or “maximum clock frequency”.

:::trick{#trick-blocks title="Given the times of a full adder" depth="quick"}
Often you get no gates but $t_c$ (carry) and $t_s$ (sum) of one full adder. Then $T = (n-1)\,t_c + \max(t_c, t_s)$.

- **Works when:** all bits arrive together, and every full adder is alike.
- **Fails when:** gates are given. All first XORs work at the same time, so $n$ times a full adder is too much.
- **Example:** $t_c = 2$, $t_s = 3$, 8 bits: $7 \times 2 + 3 = 17$.
:::

::::example{#ex-ratio view="row" level="easy" title="XOR twice as slow" adds="both ends come out equal" depth="quick"}
XOR takes 3 ns, AND and OR 1.5 ns. When is a 4-bit sum complete?

:::step{why="The last carry."}
$3 + 4 \times 3 = 15$ ns.
:::

:::step{why="The last sum bit."}
$3 + 3 \times 3 + 3 = 15$ ns.
:::

:::answer
**15 ns.** The figure shows it in units of 1.5 ns: ten of them.
:::

:::machine{#fig-ex-ratio spec="coa-05-ex-ratio" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="medium" title="When does slice 5 know?" adds="inside the row, not at its end" depth="quick"}
All gates take 1 ns. When is the sum bit $s_5$ of a 32-bit ripple adder right?

:::step{why="The carry into slice 5 has gone through slices 0 to 4."}
$1 + 5 \times 2 = 11$ ns.
:::

:::step{why="One XOR makes the sum bit."}
$11 + 1 = 12$ ns.
:::

:::answer
**12 ns.** The width of the whole adder does not matter: nothing comes from above.
:::

:::machine{#fig-ex-late spec="coa-05-ex-late" depth="quick"}
:::
::::

::::example{#ex-clock view="row" level="gate" title="The fastest clock" adds="from the adder to the frequency" depth="quick"}
A full adder needs 100 ps for its carry and 150 ps for its sum. 32 of them stand in a row between two registers that cost 250 ps in all. What is the highest clock frequency?

:::step{why="31 carries, then the sum of the last one."}
$31 \times 100 + 150 = 3250$ ps.
:::

:::step{why="The registers are part of the cycle."}
$3250 + 250 = 3500$ ps, and $1 / 3.5\,\text{ns} = 0.2857$ GHz.
:::

:::answer
About **286 MHz**. The adder takes more than nine tenths of the cycle.
:::
::::

:::practice{id="nx-coa-05-03-q01" view="row" title="Time of a 16-bit sum" depth="quick"}
:::
:::practice{id="nx-coa-05-03-q02" view="row" title="With times of a full adder" depth="quick"}
:::

## Look ahead

**Picture it:** a road with traffic lights in a row. If you can see all of them from the start, you know at once how far you will get. No need to drive to each one.

Each place answers two questions without knowing any carry:

$$g_i = a_i b_i \qquad p_i = a_i \oplus b_i$$

:::machine{#fig-ahead spec="coa-05-ahead" depth="quick"}
:::

**Derive it:** a place gives a carry if it makes one, or gets one and hands it on: $c_{i+1} = g_i + p_i c_i$. Put the line for $c_1$ into the line for $c_2$, and so on. The carries vanish on the right:

$$c_4 = g_3 + p_3 g_2 + p_3 p_2 g_1 + p_3 p_2 p_1 g_0 + p_3 p_2 p_1 p_0 c_0$$

**Rule:** one gate for $g, p$, two for all carries, one for the sums. With $m$ groups in a row, each further group adds 2:

$$T_{\text{sum}} = 1 + 2(m-1) + 2 + 1 = 2m + 2 \ \text{gates}$$

::::example{#ex-carries level="medium" title="All carries of 1011 + 0101" depth="quick"}
The first carry is 0. Which places make a carry, and which carries are 1?

:::step{why="g is 1 where both bits are 1, p where exactly one is."}
$g = 0001$, $p = 1110$.
:::

:::step{why="Place 0 makes a carry. Places 1, 2 and 3 hand it on."}
$c_1 = c_2 = c_3 = c_4 = 1$.
:::

:::answer
**All four are 1**, from a single $g$. The sum is 1 0000: $11 + 5 = 16$.
:::
::::

**Spot it:** “carry look-ahead”, “generate and propagate”, or a wish for $c_3$ in terms of $g$, $p$ and $c_0$.

:::trick{#trick-levels title="Two for each group, two more" depth="quick"}
Count levels, not gates. For $n$ bits in groups of $k$: $m = n/k$, and the sum needs $2m + 2$ levels.

- **Works when:** groups hand their carry on, and every gate counts 1.
- **Fails when:** a second unit looks ahead **over** the groups too. Then 16 bits need 8 levels, not 10.
- **Example:** 32 bits in groups of 4: $2 \times 8 + 2 = 18$.
:::

::::example{#ex-far view="row" level="easy" title="The carry that goes furthest" adds="look-ahead does not mind the distance" depth="quick"}
Add 1111 and 0001. How far does the carry of place 0 go, and how long does that take?

:::step{why="Place 0 makes it, and all others have exactly one 1."}
$g = 0001$, $p = 1110$: it goes through to $c_4$.
:::

:::answer
All the way, in **3 gate delays**. $c_1$ takes just as long as $c_4$.
:::

:::machine{#fig-ex-far spec="coa-05-ex-far" depth="quick"}
:::
::::

::::example{#ex-gates view="row" level="medium" title="What does it cost?" adds="the price grows with the square" depth="quick"}
Every product in $c_1$ to $c_4$ gets its own AND gate. How many ANDs do the four equations need, and how many inputs has the largest?

:::step{why="c_i is one g alone, and i products."}
$1 + 2 + 3 + 4 = 10$ AND gates.
:::

:::step{why="The longest product in c4 has four p and the first carry."}
5 inputs.
:::

:::answer
**10 ANDs, up to 5 inputs.** For 64 bits it would be 2080, so groups are kept small.
:::
::::

::::example{#ex-wide view="row" level="gate" title="64 bits, both ways" adds="groups in a row" depth="quick"}
All gates count 1. Compare a 64-bit ripple adder with one made of look-ahead groups of 4.

:::step{why="Ripple: one XOR, 63 slices, one XOR."}
$1 + 126 + 1 = 128$.
:::

:::step{why="16 groups."}
$2 \times 16 + 2 = 34$.
:::

:::answer
**128 against 34**, nearly four times as fast. The carry still walks, but in steps of four.
:::

:::machine{#fig-ex-wide spec="coa-05-ex-wide" depth="quick"}
:::
::::

:::practice{id="nx-coa-05-03-q03" view="row" title="Which equation is right?" depth="quick"}
:::
:::practice{id="nx-coa-05-03-q04" view="row" title="Groups of four" depth="quick"}
:::

## Shift by any number

**Picture it:** you have weights of 1, 2 and 4 kilograms. With them you can make every weight from 0 to 7. For each one you decide only: on the scale, or not.

A distance is a sum of 1, 2 and 4 in the same way. So three rows of multiplexers are enough for 8 bits.

:::machine{#fig-shift spec="coa-05-shift" depth="quick"}
:::

**Rule:** $n$ bits need $\log_2 n$ rows with $n$ multiplexers of 2 inputs each:

$$\text{multiplexers} = n \log_2 n \qquad \text{delay} = \log_2 n \ \text{multiplexers}$$

What a shift does to the number:

- **Left by k:** times $2^k$, if nothing important falls out.
- **Right by k, fill with 0:** divided by $2^k$, rounded down, for numbers without a sign.
- **Right by k, keep the sign:** the same for numbers with a sign.

::::example{#ex-by-five level="easy" title="Right by five" depth="quick"}
The word is 1011 0010, that is 178. Shift it to the right by 5 and fill with zeros. Which rows shift?

:::step{why="Write the distance in binary."}
$5 = 101$: the rows “by 1” and “by 4”.
:::

:::step{why="By 1, then by 4."}
$0101\,1001$, then $0000\,0101$.
:::

:::answer
**0000 0101**, which is 5. Check: $178 / 32 = 5.56$, rounded down 5.
:::
::::

**Spot it:** “barrel shifter”, “number of 2-to-1 multiplexers”, or a shift by a number in a register.

:::trick{#trick-turn title="Round to the right is round to the left" depth="quick"}
With $n$ bits, turning round to the right by $k$ is turning to the left by $n - k$.

- **Works when:** the bits go round and none is lost.
- **Fails when:** zeros or signs are filled in. What has fallen out cannot come back.
- **Example:** 8 bits, right by 3 is left by 5.
:::

::::example{#ex-minus view="row" level="easy" title="A number below zero" adds="keep the sign" depth="quick"}
1111 0011 is −13. Shift right by 2 and keep the sign. Which number is it?

:::step{why="The empty places get copies of the highest bit."}
$1111\,1100 = -4$.
:::

:::answer
**−4.** $-13 / 4 = -3.25$, and rounding **down** gives −4. The division of C gives −3, because it rounds towards 0.
:::

:::machine{#fig-ex-minus spec="coa-05-ex-minus" depth="quick"}
:::
::::

::::example{#ex-round view="row" level="medium" title="Round and round" adds="nothing is lost" depth="quick"}
Turn 1001 0110 round to the right by 3. Which turn to the left gives the same?

:::step{why="The three lowest bits, 110, come in at the left end."}
$110\,10010$, that is $1101\,0010$.
:::

:::answer
**1101 0010**, and left by $8 - 3 = 5$ does the same. So one direction is enough in hardware.
:::

:::machine{#fig-ex-round spec="coa-05-ex-round" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="gate" title="A 32-bit shifter" adds="count parts and time" depth="quick"}
A 2-to-1 multiplexer takes 40 ps. How many does a 32-bit barrel shifter need, and how long does a shift by 31 take?

:::step{why="32 = 2 to the power 5."}
5 rows of 32: 160 multiplexers.
:::

:::step{why="A bit passes one in every row, whether the row shifts or not."}
$5 \times 40 = 200$ ps.
:::

:::answer
**160 and 200 ps.** A shift by 0 takes 200 ps too. A register that shifts by 1 in each clock cycle would need 31 cycles.
:::
::::

:::practice{id="nx-coa-05-03-q05" view="row" title="Which rows shift?" depth="quick"}
:::
:::practice{id="nx-coa-05-03-q06" view="row" title="Count the multiplexers" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-last title="The last sum bit has its own way" depth="quick"}
It goes through $n - 1$ slices and one XOR more. Whether it or the last carry is later depends on the gates. Work out both, take the larger.
:::

:::trap{#trap-levels title="Levels, not gates" depth="quick"}
Ten AND gates side by side take the time of **one**. Only gates that stand one behind the other add up.
:::

:::summary{#summary}
- Ripple: carry $t_x + n \cdot 2t_g$, last sum $t_x + (n-1)2t_g + t_x$. The later one counts.
- With full-adder times: $(n-1)t_c + \max(t_c, t_s)$.
- $g = ab$ makes a carry, $p = a \oplus b$ hands it on: $c_{i+1} = g_i + p_i c_i$.
- Look-ahead with $m$ groups in a row: $2m + 2$ levels.
- A shift by any distance: $\log_2 n$ rows, $n \log_2 n$ multiplexers.
- Right shifts that keep the sign round down, also below zero.
:::
