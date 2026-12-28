---
id: average-access-time
subject: coa
chapter: cache
title: What a miss costs on average
order: 8
prerequisites: [why-a-cache]
pyq_topics: [coa/cache]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every average is worked out twice, by the formula and by adding up single accesses."
  - "Facts checked against Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix B, and U. Drepper, What Every Programmer Should Know About Memory (2007)."
updated: "2026-12-28"
---

“98% of all accesses hit.” Sounds nearly perfect. Yet if a hit takes 1 ns and a miss 100 ns more, the average is 3 ns. The 2% that miss cost **twice as much** as all the hits together.

A hit rate alone says little. This lesson turns it into time.

Scope: **GATE 2027**. Short questions, one or two marks, and one trap in the words “miss time” and “miss penalty”.

:::why{#why}
- **The problem:** Two caches: one hits more often, the other hits faster. Which one makes the program quicker?
- **The obvious way:** Compare the hit rates, or compare the hit times.
- **Where it hurts:** Each number tells half of the story. A better hit rate can still lose if every hit gets slower.
- **The idea:** Take a hundred accesses, add up all the time, and divide by a hundred. One number, and it can be compared.
:::

:::terms{#terms}
- **Hit time:** The time of an access that hits.
- **Miss penalty:** The **extra** time that a miss needs, on top of the look into the cache.
- **Miss time:** The **whole** time of an access that misses. Questions call it “access time on a miss”.
- **AMAT, average memory access time:** All the time divided by the number of accesses.
- **CPI:** Clock cycles per instruction, on average.
:::

## Milk from the corner shop

The corner shop is 5 minutes away. On 2 of 10 days it has no milk. Then you go **on** to the market, which takes 30 minutes more.

:::machine{#fig-milk spec="coa-09-milk" depth="quick"}
:::

- You always walk to the shop first. Those 5 minutes are spent on bad days as well.
- Only two days in ten add 30 minutes. Spread over all days, that is 6 minutes a day.
- $5 + 6 = 11$ minutes on average, although no single day takes 11 minutes.

## Twenty accesses on one clock

Here are 20 accesses, one after the other. Change the hit rate. Then use the switch: is the number for a miss the **extra** time, or the **whole** time?

:::machine{#fig-average spec="coa-09-average" depth="quick"}
:::

:::world{#world}
- **Your laptop:** A hit in the first cache takes 4 or 5 cycles. A trip to main memory takes a few hundred.
- **Websites:** They keep finished pages near the visitor. A page from there takes a few milliseconds, one from the far server perhaps 200.
- **Medicine in a pharmacy:** Most are in the drawer. The others come from the wholesaler in the afternoon.
- **When the average misleads:** A fast processor does other work during a miss. Then the program loses less time than the average says.
:::

## From hit rate to time

**Picture it:** a toll road where 9 cars of 10 pass in 2 seconds and one has to stop for a minute. Ask how long it takes for ten cars together, then divide.

**Rule:** first find out what the question gives.

| The question says | Formula |
|---|---|
| “miss penalty”, “to bring the block”, “extra” | $T = t_{\text{hit}} + (1-h) \cdot \text{penalty}$ |
| “takes … on a miss”, the whole time | $T = h \cdot t_{\text{hit}} + (1-h) \cdot t_{\text{miss}}$ |

Both are the same formula, because $t_{\text{miss}} = t_{\text{hit}} + \text{penalty}$.

:::machine{#fig-both spec="coa-09-both" depth="quick"}
:::

If a block is brought word by word:

$$\text{penalty} = \text{first word} + (\text{words} - 1) \times \text{each further word}$$

::::example{#ex-average level="easy" title="90% hits, 60 ns more on a miss" depth="quick"}
A hit takes 2 ns. A miss takes 60 ns more. What is the average?

:::step{why="Every access looks into the cache."}
2 ns.
:::

:::step{why="One in ten pays the extra time."}
$0.1 \times 60 = 6$ ns.
:::

:::answer
**8 ns.** Check with 20 accesses: $20 \times 2 + 2 \times 60 = 160$ ns, and $160/20 = 8$.
:::
::::

**Spot it:** a hit rate and two times. Underline the word beside the larger one: “penalty” or “access time on a miss”?

:::trick{#trick-look-first title="Hit time once, then only the misses" depth="quick"}
$T = $ hit time $ + $ miss rate $ \times $ extra time. If the whole miss time is given, the extra time is the difference.

- **Works when:** the cache is always looked at first. That is so unless the question says something else.
- **Fails when:** cache and memory are asked at the same moment. Then a miss takes only the time of memory.
- **Example:** 5 ns, 50 ns whole, 80% hits: $5 + 0.2 \times 45 = 14$ ns.
:::

::::example{#ex-extra view="row" level="easy" title="The penalty comes on top" adds="a small miss rate, a large part" depth="quick"}
A hit takes 4 ns, the miss penalty is 80 ns, the hit rate 95%. What is the average?

:::step{why="Penalty means extra."}
$4 + 0.05 \times 80$
:::

:::answer
**8 ns.** Half of it comes from one access in twenty.
:::

:::machine{#fig-ex-extra spec="coa-09-ex-extra" depth="quick"}
:::
::::

::::example{#ex-whole view="row" level="easy" title="The whole miss is given" adds="nothing is added twice" depth="quick"}
A read takes 10 ns if it hits and 90 ns if it misses. 75% hit. What is the average?

:::step{why="90 ns is the whole time, so weigh the two."}
$0.75 \times 10 + 0.25 \times 90 = 7.5 + 22.5$
:::

:::answer
**30 ns.** With $10 + 0.25 \times 90$ you would count the look into the cache twice.
:::

:::machine{#fig-ex-whole spec="coa-09-ex-whole" depth="quick"}
:::
::::

::::example{#ex-first-word view="row" level="medium" title="The first word is slow" adds="the penalty has to be built first" depth="quick"}
A hit takes 2 ns, and 90% hit. A block has 64 bytes, a word 8 bytes. The first word comes after 30 ns, each further one after 4 ns. What is the average?

:::step{why="Words in a block."}
$64/8 = 8$: one first word and 7 further ones.
:::

:::step{why="Build the penalty."}
$30 + 7 \times 4 = 58$ ns.
:::

:::answer
$2 + 0.1 \times 58 =$ **7.8 ns**.
:::
::::

::::example{#ex-cpi view="row" level="gate" title="From misses to CPI" adds="fetches and data accesses of each instruction" depth="quick"}
Without misses a processor has CPI 1. 30% of the instructions are loads or stores. 1% of the fetches and 5% of the data accesses miss, and each miss costs 100 cycles. What is the CPI?

:::step{why="Every instruction is fetched once."}
$1 \times 0.01 \times 100 = 1$ cycle.
:::

:::step{why="Only 30% also go for data."}
$0.3 \times 0.05 \times 100 = 1.5$ cycles.
:::

:::answer
$1 + 1 + 1.5 =$ **3.5**. The processor waits more than two thirds of its time.
:::
::::

:::pyq{id="cse-1998-b-70" view="row" title="A loop of n blocks, 100 times" tests="ex-average" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-24" view="row" title="80% hits, 5 ns and 50 ns" tests="trick-look-first,ex-whole" depth="quick"}
:::
:::pyq{id="cse-2020-cs-21" view="row" title="First word 20 ns, others 5 ns" tests="ex-first-word" depth="quick"}
:::
:::practice{id="nx-coa-09-08-q01" view="row" title="Penalty or whole time?" depth="quick"}
:::
:::practice{id="nx-coa-09-08-q02" view="row" title="A block word by word" depth="quick"}
:::
:::practice{id="nx-coa-09-08-q03" view="row" title="Cycles lost by misses" depth="quick"}
:::

## What must the hit rate be?

Now the average is given, and the hit rate is missing.

**Picture it:** you have 15 minutes a day for milk, on average. The new shop is 8 minutes away. So 7 minutes a day are left for trips to the market. How many such trips can you afford?

:::machine{#fig-target spec="coa-09-target" depth="quick"}
:::

**Rule:** take the hit time away from the wished average. What is left may be spent on misses.

$$1 - h \le \frac{T_{\text{wish}} - t_{\text{hit}}}{\text{penalty}}$$

::::example{#ex-target level="medium" title="A slower but larger cache" depth="quick"}
Old cache: hit 5 ns, hit rate 0.9. New cache: hit 8 ns. The penalty is 100 ns for both. Which hit rate must the new one reach so that the average does not rise?

:::step{why="The old average is the limit."}
$5 + 0.1 \times 100 = 15$ ns.
:::

:::step{why="What the hits leave over is for misses."}
$15 - 8 = 7$ ns, and $7/100 = 0.07$.
:::

:::answer
At least **0.93**. Check: $8 + 0.07 \times 100 = 15$.
:::
::::

**Spot it:** “minimum hit rate needed”, “such that the average access time does not increase”.

:::trick{#trick-budget title="Slower hits must be paid by misses" depth="quick"}
If only the hit time changes, by $d$, the miss rate must fall by $d / \text{penalty}$.

- **Works when:** the penalty is the same before and after, and is given as extra time.
- **Fails when:** the whole miss time is fixed instead. Then set up both averages.
- **Example:** 3 ns more, penalty 100 ns: 0.03. So 0.90 becomes 0.93.
:::

::::example{#ex-wish view="row" level="easy" title="A wished average" adds="only one cache, and a limit" depth="quick"}
A hit takes 2 ns, the penalty is 40 ns. The average shall be at most 6 ns. What is the smallest hit rate?

:::step{why="4 ns are left for misses."}
$4/40 = 0.1$.
:::

:::answer
**0.9.**
:::

:::machine{#fig-ex-wish spec="coa-09-ex-wish" depth="quick"}
:::
::::

::::example{#ex-slower view="row" level="medium" title="Round in the right direction" adds="a smallest hit rate is rounded up" depth="quick"}
Old: hit 4 ns, hit rate 0.75, penalty 60 ns. New: hit 9 ns, same penalty. Which hit rate, with two decimal places, is enough?

:::step{why="5 ns more for each hit."}
$5/60 = 0.0833$, so $h \ge 0.8333$.
:::

:::step{why="0.83 would be a little too low."}
$9 + 0.17 \times 60 = 19.2$, but the limit is 19.
:::

:::answer
**0.84** is enough. If a question says “rounded”, look at the range that is accepted.
:::

:::machine{#fig-ex-slower spec="coa-09-ex-slower" depth="quick"}
:::
::::

::::example{#ex-max-penalty view="row" level="gate" title="How slow may memory be?" adds="solve for the penalty instead" depth="quick"}
A hit takes 1 ns, and 96% hit. A program may need 5 ns for an access on average. How large may the penalty be? What if 98% hit?

:::step{why="4 ns are left, spread over 4% of the accesses."}
$4/0.04 = 100$ ns.
:::

:::step{why="Half of the misses, twice the time for each."}
$4/0.02 = 200$ ns.
:::

:::answer
**100 ns**, and 200 ns with 98%. Going from 96 to 98% sounds small, but it halves the misses.
:::
::::

:::pyq{id="cse-2022-cs-23" view="row" title="Hit rate after the optimization" tests="trick-budget,ex-target" depth="quick"}
:::
:::practice{id="nx-coa-09-08-q04" view="row" title="Smallest hit rate" depth="quick"}
:::
:::practice{id="nx-coa-09-08-q05" view="row" title="Which change helps more?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-twice title="The look counted twice" depth="quick"}
“50 ns on a miss” is the whole time. Then $5 + 0.2 \times 50$ is wrong: the 5 ns are in the 50 already.
:::

:::trap{#trap-first title="31 further words, not 32" depth="quick"}
In a block of 32 words, the first one has its own time. Only 31 follow.
:::

:::summary{#summary}
- Average = hit time + miss rate × penalty.
- Penalty is extra time. “Time on a miss” is the whole time.
- A block word by word: first word + (words − 1) × the others.
- Hit rate wanted: (wished average − hit time) ÷ penalty is the miss rate allowed.
- Compare miss rates: from 96% to 98% hits halves the misses.
- For CPI, count fetches and data accesses of an instruction.
:::
