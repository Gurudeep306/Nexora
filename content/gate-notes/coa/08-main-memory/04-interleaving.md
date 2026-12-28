---
id: interleaving
subject: coa
chapter: main-memory
title: Several banks at once
order: 4
prerequisites: [memory-from-chips]
pyq_topics: [coa/memory]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 5, and Patterson and Hennessy, Computer Organization and Design, chapter 5."
updated: "2026-12-28"
---

A chip needs 50 ns to find a word. The processor wants eight words in a row, and it gets them in about 100 ns, not in 400.
The chip did not become faster. So where did the time go?

You have built a memory out of many chips. Now you let them work **at the same time**.

Scope: **GATE 2027**. The time to move a block is asked again and again, with small changes that decide the answer.

:::why{#why}
- **The problem:** A memory needs a long time to find a word, and only a short time to send it.
- **The obvious way:** Ask for one word, wait, take it. Then ask for the next one.
- **Where it hurts:** The wires do nothing for most of the time. And programs nearly always want **neighbours**.
- **The idea:** Cut the memory into **banks** and deal the words out to them. All banks search at once, and their words use the wires one after another.
:::

:::terms{#terms}
- **Bank, module:** A part of the memory that can work by itself.
- **Interleaving:** To deal words out to the banks, like cards to players.
- **Low-order interleaving:** The **last** bits of the address choose the bank.
- **High-order interleaving:** The **first** bits choose the bank.
- **Latency:** The time until the first word is ready.
- **Bandwidth:** How many bytes arrive in a second, once it runs.
- **Bus:** The shared wires. It carries **one word at a time**.
- **Block:** A few neighbouring words that are moved together, usually into the cache.
:::

## Four loads of washing

Filling a machine takes 5 minutes of your time, washing takes 40 without you. You have four loads. Change the number of machines.

:::machine{#fig-washing spec="coa-08-washing" depth="quick"}
:::

- With one machine, everything waits for the washing.
- With four, the washing **overlaps**. Only the filling still goes one after another, because there is only one of you.

You are the bus. The machines are the banks.

## Words in four banks

Here is a memory of 16 words in four banks. First deal the words out by the **last** bits. Then choose the first bits, and look at what the same four reads do.

:::machine{#fig-deal spec="coa-08-deal" depth="quick"}
:::

| | Last bits choose the bank | First bits choose the bank |
|---|---|---|
| Name | low-order interleaving | high-order interleaving |
| Neighbours stand | in different banks | in the same bank |
| A block of neighbours | all banks help | one bank does it all |
| Good for | moving blocks | adding or removing a bank |

:::world{#world}
- **Two modules in a laptop:** “Dual channel” means that two of them work side by side. One large module alone is slower.
- **Every DRAM chip:** It has 16 or 32 banks inside, for the same reason.
- **Graphics cards:** They have many narrow chips around the processor, all of them working at once.
- **When it is not this simple:** Two programs may hit the same bank again and again. Then the controller changes the order of the requests.
:::

## Where does a word stand?

**Picture it:** you deal cards to eight players. Card 0 goes to player 0, card 8 comes back to player 0. The player is the **remainder** when you divide by 8.

:::machine{#fig-stride spec="coa-08-stride" depth="quick"}
:::

**Rule:** with $m$ banks and low-order interleaving:

$$\text{bank} = \text{word} \bmod m$$

$$\text{place in it} = \left\lfloor \frac{\text{word}}{m} \right\rfloor$$

If a program reads every $k$-th word, it meets only

$$\text{banks met} = \frac{m}{\gcd(k, m)}$$

::::example{#ex-word level="easy" title="Find word 77" depth="quick"}
A memory has 8 banks and low-order interleaving. Where does word 77 stand?

:::step{why="The remainder names the bank."}
$77 = 9 \times 8 + 5$: bank 5.
:::

:::step{why="The quotient is the place inside it."}
Place 9.
:::

:::answer
**Bank 5, place 9.** In binary, 77 is 1001101: the last three bits 101 are 5, the rest 1001 is 9.
:::
::::

**Spot it:** “consecutive words are stored in consecutive modules”, “every k-th element”, “which module holds address …”.

:::trick{#trick-low title="Low spreads, high gathers" depth="quick"}
Write 0, 1, 2, 3 in binary. The **last** bits change every time, so low-order means a new bank each time. The first bits stay, so high-order means the same bank.

- **Works when:** the question speaks of consecutive words.
- **Fails when:** it speaks of steps. Then use the greatest common divisor.
- **Example:** words 0, 8, 16 in 8 banks, low-order: all in bank 0.
:::

::::example{#ex-high view="row" level="easy" title="The other way round" adds="first bits choose the bank" depth="quick"}
16 words stand in 4 banks with **high-order** interleaving. Where is word 6, and how many banks does it take to read words 4 to 7?

:::step{why="6 is 0110. The first two bits are 01."}
Bank 1, place 2.
:::

:::answer
Words 4 to 7 all begin with 01, so **one** bank does all four reads, one after another.
:::

:::machine{#fig-ex-high spec="coa-08-ex-high" depth="quick"}
:::
::::

::::example{#ex-stride view="row" level="medium" title="Every sixth word" adds="a step that skips banks" depth="quick"}
A program reads the words 0, 6, 12, 18, … from 16 banks. How many banks does it use?

:::step{why="6 and 16 are both divisible by 2."}
$\gcd(6, 16) = 2$.
:::

:::answer
$16/2 = $ **8 banks**. The odd ones never get a request.
:::

:::machine{#fig-ex-stride spec="coa-08-ex-stride" depth="quick"}
:::
::::

::::example{#ex-column view="row" level="gate" title="Down a column" adds="a matrix makes the step" depth="quick"}
A matrix with 64 columns is stored row after row, one number in a word. The memory has 16 banks. A loop goes down one column. How many banks help? And with 65 columns?

:::step{why="From one row to the next it is a whole row of words."}
Step 64: $\gcd(64, 16) = 16$, so $16/16 = 1$ bank.
:::

:::step{why="65 is odd."}
$\gcd(65, 16) = 1$, so 16 banks.
:::

:::answer
**1 bank** with 64 columns, **16** with 65. That is why programmers sometimes add an unused column.
:::
::::

:::pyq{id="cse-1991-a-1-ii" view="row" title="Two kinds of interleaving" tests="fig-deal,trick-low" depth="quick"}
:::
:::practice{id="nx-coa-08-04-q01" view="row" title="Which bank, which place?" depth="quick"}
:::
:::practice{id="nx-coa-08-04-q02" view="row" title="Which steps use all banks?" depth="quick"}
:::

## Time to move a block

**Picture it:** eight people look for eight files at the same time, each in a room of their own. They come back together. But the counter has only one place, so the files are handed over one by one.

:::machine{#fig-burst spec="coa-08-burst" depth="quick"}
:::

**Rule:** ask of every piece of time: does it happen **once**, once for each **round**, or once for each **word**?

$$T = \text{address} + \text{rounds} \times \text{bank time} + \text{words} \times \text{bus time}$$

- $\text{rounds} = \lceil \text{words} / \text{banks} \rceil$. With as many banks as words it is 1.
- Bank time counts once in a round, because the banks overlap.
- The bus time counts for every word, because the bus does not.
- $\text{Bandwidth} = \text{bytes of the block} / T$.

This holds when a new round begins after the last word of the old one has left. If banks may start earlier, draw the picture.

::::example{#ex-block level="medium" title="Eight words, eight banks" depth="quick"}
Address: 1 cycle. A bank needs 4 cycles. The bus carries a word of 4 bytes in 1 cycle. The clock has 100 MHz. How long does a block of 8 words take, and what is the bandwidth?

:::step{why="Address once, banks once, bus eight times."}
$1 + 4 + 8 = 13$ cycles.
:::

:::step{why="100 MHz means 10 ns for a cycle."}
$130$ ns for $8 \times 4 = 32$ bytes.
:::

:::answer
**13 cycles**, and $32 / 130\ \text{ns} \approx$ **246 million bytes a second**. With one bank it would be $1 + 8 \times 5 = 41$ cycles.
:::
::::

:::machine{#fig-ex-block spec="coa-08-ex-block" depth="quick"}
:::

**Spot it:** “cycles to accept the address”, “fetch all words of the block”, “one word per cycle”, “banks can be accessed in parallel”, “stores that can be initiated”.

:::trick{#trick-once title="Once, per round, per word" depth="quick"}
Write the three words as heads of a small table and put each time under one of them. Then add up. Most wrong options come from one time in the wrong column.

- **Works when:** the question describes one block from start to end.
- **Fails when:** requests follow each other without end. Then only the **slowest** part counts, bus or banks.
- **Example:** 2 + 5 + 4 words of 1: 11 cycles, not $4 \times 8$.
:::

::::example{#ex-stream view="row" level="easy" title="Latency and bandwidth" adds="first word, then a stream" depth="quick"}
A memory has a latency of 40 ns and then sends 2 GB a second. How long does a line of 128 bytes take? (1 GB = 10⁹ bytes)

:::step{why="2 GB a second are 2 bytes in a nanosecond."}
$128 / 2 = 64$ ns.
:::

:::answer
$40 + 64 = $ **104 ns**. The latency is paid once, not for each byte.
:::
::::

::::example{#ex-rounds view="row" level="medium" title="More words than banks" adds="the bank time comes back" depth="quick"}
A block of 16 words comes from 4 banks. In a round the first word takes 60 ns, each further one 10 ns. The next round begins when the last one is over. How long does the block take?

:::step{why="Four words in each round."}
$16/4 = 4$ rounds.
:::

:::step{why="One round: 60 for the first word, 10 for each of the other three."}
$60 + 3 \times 10 = 90$ ns.
:::

:::answer
$4 \times 90 = $ **360 ns**. With one bank it would be $16 \times 60 = 960$ ns.
:::

:::machine{#fig-ex-rounds spec="coa-08-ex-rounds" depth="quick"}
:::
::::

::::example{#ex-store view="row" level="gate" title="How many banks are enough?" adds="who is the slowest?" depth="quick"}
A store takes the bus for 10 ns. The bank then works for 30 ns more. How many banks does it take so that a store can start every 10 ns?

:::step{why="A bank is busy from the start of its store until it is done."}
$10 + 30 = 40$ ns.
:::

:::step{why="Its next turn comes after all the other banks."}
$m \times 10 \ge 40$, so $m \ge 4$.
:::

:::answer
**4 banks.** More banks do not help then: the bus is full. With 2 banks, only two stores start in every 40 ns.
:::

:::machine{#fig-ex-store spec="coa-08-ex-store" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-41" view="row" title="24 banks, two rounds" tests="fig-ex-rounds,trick-once" depth="quick"}
:::
:::pyq{id="it-2006-cs-42" view="row" title="Latency and bandwidth" tests="trick-once" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-55" view="row" title="Stores in a millisecond" tests="fig-ex-store" depth="quick"}
:::
:::pyq{id="cse-2019-cs-45" view="row" title="Bandwidth for blocks of 8 words" tests="fig-burst,trick-once" depth="quick"}
:::
:::practice{id="nx-coa-08-04-q03" view="row" title="Time for one block" depth="quick"}
:::
:::practice{id="nx-coa-08-04-q04" view="row" title="Bandwidth of a memory" depth="quick"}
:::
:::practice{id="nx-coa-08-04-q05" view="row" title="Bus or banks?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-bus title="The bus is not doubled" depth="quick"}
Eight banks find eight words at the same time. They do **not** send them at the same time. The bus time is multiplied by the words.
:::

:::trap{#trap-round title="Round up the rounds" depth="quick"}
32 chunks from 24 banks are **two** rounds, although the second is short. It costs the full time of a bank.
:::

:::trap{#trap-tail title="The tail after the last word" depth="quick"}
“How many can be started?” asks for the bus only. “When is everything finished?” adds the time the last bank still works.
:::

:::summary{#summary}
- Banks work side by side, the bus carries one word at a time.
- Low-order: last bits choose the bank, neighbours are spread out.
- High-order: first bits choose the bank, neighbours stay together.
- Reading every $k$-th word meets $m/\gcd(k,m)$ banks.
- Block: address once, bank time once in a round, bus time for every word.
- In a long stream only the slowest part counts.
:::
