---
id: amdahls-law
subject: coa
chapter: performance
title: Amdahl's law
order: 2
prerequisites: [clock-and-cpi]
pyq_topics: [coa/perf]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every bar and curve is worked out from the numbers you set."
  - "G. M. Amdahl, Validity of the single processor approach to achieving large scale computing capabilities, AFIPS 1967."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 1."
  - "Past questions: GATE CSE 2024, GATE IT 2004 and 2007, with their official keys where one exists."
updated: "2026-12-28"
---

A company sells you a graphics chip that is ten times as fast. You put it in, and the game runs only 1.4 times as fast. Were you cheated? No. **Only one part of the work got faster**, and the rest did not even notice.

:::why{#why}
- **The problem:** Money for one improvement. Which part of the machine should get it?
- **The obvious way:** Take the part that can be improved most. Ten times sounds better than two times.
- **Where it hurts:** If that part is at work only 5 % of the time, ten times as fast is hardly felt.
- **The idea:** Draw the time as a bar. Shrink only the piece that really gets faster, then measure the bar again.
:::

:::terms{#terms}
- **Speedup:** Old time ÷ new time. 2 means twice as fast.
- **Share:** The piece of the **old** time in which the improved part was at work.
- **Amdahl's law:** The rule for the whole when only one piece gets faster.
- **Core:** One processor of several on the same chip.
- **Parallel:** At the same time, on several cores.
- **Serial:** One after the other, on a single core.
- **Overhead:** Work that only arises from sharing.
:::

## A faster plane

:::machine{#fig-trip spec="coa-03-trip" depth="quick"}
:::

With a plane that needs no time at all, 4 hours would still be left. More than 1.5 times as fast is impossible, whatever the plane costs.

:::intuition{#picture title="Keep this picture" depth="quick"}
A bar of two colours. The improvement presses on one colour only. Press as hard as you like: the other colour keeps its length, and the bar never gets shorter than that.
:::

:::world{#world}
- **Loading a web page:** If most of the time goes to waiting for the network, a new laptop changes little.
- **A film studio:** Every picture of a film can be computed by itself. There is hardly anything serial, so thousands of machines help.
- **Phones:** They have a few fast cores and several economical ones. The fast ones are for what cannot be shared.
- **When it is not so gloomy:** With more cores, people often take on **bigger** jobs. Then the serial piece becomes a smaller share, and more cores pay off after all.
:::

## Speed up one part

**Picture it:** old time above, new time below, on the same ruler.

:::machine{#fig-part spec="coa-03-part" depth="quick"}
:::

**Rule:** with share $p$ of the old time and this part $s$ times as fast: $\text{speedup} = \dfrac{1}{(1 - p) + \frac{p}{s}}$

What happens if you keep on improving the same part?

:::machine{#fig-limit spec="coa-03-limit" depth="quick"}
:::

- The curve gets flat. The wall stands at $\dfrac{1}{1 - p}$.
- Only a larger share moves the wall. So **make the common case fast**.

::::example{#ex-sixty level="easy" title="60 % of the time, 3 times as fast" depth="quick"}
A part is at work 60 % of the time and gets 3 times as fast. How much faster is the whole?

:::step{why="Old time 100: 40 stay."}
40
:::

:::step{why="60 shrink to a third."}
$60 \div 3 = 20$
:::

:::answer
$100 \div (40 + 20) = 1.67$ times as fast. The wall stands at $100 \div 40 = 2.5$.
:::
::::

**Spot it:** “… % of the execution time”, “the unit is made … times as fast”, “overall speedup”, “fraction enhanced”.

:::trick{#trick-hundred-old title="Old time 100" depth="quick"}
Set the old time to 100. Write down what stays and what the rest shrinks to. The answer is 100 ÷ new time.

- **Works when:** the share is a share of the **old** time.
- **Fails when:** the question counts **operations**. Then multiply each count by its time first, and the old time is that sum.
- **Example:** 80 % twice as fast: $20 + 40 = 60$, so $100 \div 60 = 1.67$.
:::

::::example{#ex-disk view="row" level="easy" title="A faster disk" adds="the wall beside the answer" depth="quick"}
A program waits for the disk 40 % of the time. The new disk is 4 times as fast. How much does the program gain, and how much could any disk bring?

:::step{why="60 stay, 40 become 10."}
$100 \div 70 = 1.43$
:::

:::step{why="Without any time for the disk 60 are left."}
$100 \div 60 = 1.67$
:::

:::answer
**1.43 times**, and never more than 1.67.
:::

:::machine{#fig-ex-part spec="coa-03-ex-part" depth="quick"}
:::
::::

::::example{#ex-designs view="row" level="medium" title="The frequent part or the long one?" adds="operations with different times" depth="quick"}
70 additions of 1 cycle, 30 multiplications of 4. X makes adding 20 % shorter. Y makes multiplying 25 % shorter, but adding 10 % longer. Which one wins?

:::step{why="Weight first: count · cycles."}
old: $70 + 120 = 190$
:::

:::step{why="Change each piece by its own percentage."}
X: $56 + 120 = 176$. Y: $77 + 90 = 167$
:::

:::answer
**Y.** Multiplying is rare, but it takes most of the time.
:::

:::machine{#fig-ex-designs spec="coa-03-ex-designs" depth="quick"}
:::
::::

::::example{#ex-needed view="row" level="gate" title="How fast must the part become?" adds="solve backwards" depth="quick"}
A part takes 80 % of the time. The whole is to become 3 times as fast. How many times as fast must the part be? Can the whole become 5 times as fast?

:::step{why="The new time must be 100 ÷ 3."}
$33.33 = 20 + 80 \div s$, so $80 \div s = 13.33$
:::

:::step{why="Turn it round."}
$s = 80 \div 13.33 = 6$
:::

:::answer
**6 times.** For 5 the new time would be 20, and those 20 are the rest alone: **impossible**.
:::
::::

:::pyq{id="it-2004-it-50" view="row" title="Two units, two improvements" tests="fig-part,trick-hundred-old" depth="quick"}
:::

:::note{#note-it-2004 title="About GATE IT 2004" depth="quick"}
The question says “fixed point operations is 2:3” and does not say what the 3 belongs to. Read as fixed to floating = 2 to 3, the answer is 1.173, and no option fits. With **floating to fixed = 2 to 3** it is 1.155, option A, which is the key.
:::

:::pyq{id="it-2007-cs-36" view="row" title="Three designs in order" tests="fig-part,trick-hundred-old" depth="quick"}
:::
:::practice{id="nx-coa-03-02-q01" view="row" title="The gain of the whole" depth="quick"}
:::
:::practice{id="nx-coa-03-02-q02" view="row" title="The wall" depth="quick"}
:::
:::practice{id="nx-coa-03-02-q03" view="row" title="Which improvement is better?" depth="quick"}
:::
:::practice{id="nx-coa-03-02-q04" view="row" title="Operations, not shares" depth="quick"}
:::

## Many cores

**Picture it:** four people paint a room four times as fast. But one of them must buy the paint first, and all others wait. And with twenty people in the room they stand in each other's way.

:::machine{#fig-cores spec="coa-03-cores" depth="quick"}
:::

- The serial piece runs on one core. The others do nothing.
- The parallel piece is divided by the number of cores.
- If each additional core costs overhead, there is a **best number**. Beyond it the time grows again.

**Rule:** $T(n) = \text{serial} + \dfrac{\text{parallel}}{n} + (n - 1) \cdot \text{overhead}$

::::example{#ex-four level="easy" title="Four cores with overhead" depth="quick"}
Serial 20 ns, parallel 160 ns, 10 ns for each additional core. How long with 4 cores, and how much faster than with one?

:::step{why="Add the three pieces."}
$20 + 160 \div 4 + 3 \cdot 10 = 90$ ns
:::

:::step{why="One core has nothing to organise."}
$20 + 160 = 180$ ns
:::

:::answer
**90 ns**, twice as fast with four times the cores.
:::
::::

**Spot it:** “can be fully parallelized”, “overhead for an additional core”, “the number of cores that minimizes the time”.

:::trick{#trick-root title="The best number is a square root" depth="quick"}
The time is lowest where parallel ÷ n and overhead · n are equal: $n = \sqrt{\text{parallel} \div \text{overhead}}$.

- **Works when:** the overhead grows by the same amount with each core.
- **Fails when:** the root is not a whole number. Then compute the two whole numbers beside it and compare.
- **Example:** 160 and 10: $\sqrt{16} = 4$ cores. The serial piece plays no part.
:::

::::example{#ex-eight view="row" level="easy" title="Eight cores, no overhead" adds="Amdahl's law with n in place of s" depth="quick"}
80 % of a program can be shared, 20 % cannot. Nothing is lost by sharing. How much faster is it with 4 cores, and with 8?

:::step{why="Old time 100."}
4 cores: $20 + 20 = 40$. 8 cores: $20 + 10 = 30$
:::

:::answer
**2.5 times** and **3.33 times**. Double the cores, a third more speed. The wall stands at 5.
:::

:::machine{#fig-ex-cores spec="coa-03-ex-cores" depth="quick"}
:::
::::

::::example{#ex-best view="row" level="medium" title="Find the best number" adds="the lowest point" depth="quick"}
Serial 20 ns, parallel 125 ns, 5 ns for each additional core. Which number of cores is best, and how long does it take?

:::step{why="Both changing pieces equal."}
$n = \sqrt{125 \div 5} = 5$
:::

:::step{why="Put it in."}
$20 + 25 + 4 \cdot 5 = 65$ ns
:::

:::answer
**5 cores, 65 ns.** With 4 it is 66.25 ns, with 6 it is 65.83 ns.
:::

:::machine{#fig-ex-best spec="coa-03-ex-best" depth="quick"}
:::
::::

::::example{#ex-share-back view="row" level="gate" title="How much of it is parallel?" adds="from the measurement to the share" depth="quick"}
A program is 5 times as fast on 10 cores as on one. There is no overhead. Which share of it is parallel?

:::step{why="Old time 100, new time 20, parallel piece P."}
$(100 - P) + P \div 10 = 20$
:::

:::step{why="Take together: 0.9 P = 80."}
$P = 88.9$
:::

:::answer
About **88.9 %**. So even with endless cores it would be at most 9 times as fast.
:::
::::

:::pyq{id="cse-2024-1-cs-45" view="row" title="The best number of cores" tests="fig-cores,trick-root" depth="quick"}
:::
:::practice{id="nx-coa-03-02-q05" view="row" title="How many cores are enough?" depth="quick"}
:::
:::practice{id="nx-coa-03-02-q06" view="row" title="The shortest time" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-new-share title="The share belongs to the old time" depth="quick"}
After the improvement the piece is shorter, so its share is smaller. The formula wants the share **before**.
:::

:::trap{#trap-add title="Speedups are not added" depth="quick"}
One half twice as fast and the other half 3 times as fast is not 2.5. It is $100 \div (25 + 16.67) = 2.4$.
:::

:::trap{#trap-first-core title="The first core is not additional" depth="quick"}
With n cores there are n − 1 additional ones. Check with n = 1: the old time must come out.
:::

:::summary{#summary}
- Speedup = old time ÷ new time.
- Only the improved piece shrinks: $1 \div ((1 - p) + p \div s)$.
- The wall: $1 \div (1 - p)$, whatever you pay.
- Operations: count · time first, then compare.
- Cores: serial + parallel ÷ n + (n − 1) · overhead.
- The best number: $\sqrt{\text{parallel} \div \text{overhead}}$.
:::
