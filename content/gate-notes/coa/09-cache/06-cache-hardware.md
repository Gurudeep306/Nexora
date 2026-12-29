---
id: cache-hardware
subject: coa
chapter: cache
title: Inside the cache
order: 6
prerequisites: [set-associative, cache-writes]
pyq_topics: [coa/cache]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Tag lengths, sizes and delays are computed from the sizes, and checked by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 5, and the AMD Software Optimization Guide for processors of family 17h (prediction of the way)."
updated: "2026-12-28"
---

A shop sells you “a 64 KB cache”. Inside are far more than 64 KB of bits. Where do the others go?

And how can a cache compare four tags and pick one of four blocks in less than a nanosecond? In this lesson we open the box, wire by wire.

Scope: **GATE 2027**. Two kinds of questions: count the bits, and add up the delays.

:::why{#why}
- **The problem:** The address gives a set. Now the cache must find out which of its lines is the right one, and hand out the word.
- **The obvious way:** Read the tags of the set one after the other and compare.
- **Where it hurts:** With 8 ways the last tag is reached after eight steps. A hit would be slow, and hits are the normal case.
- **The idea:** Give **every way its own memory and its own comparator**, and let all of them work at the same moment. At the end one switch lets the right word through.
:::

:::terms{#terms}
- **Comparator:** A circuit that says 1 if two numbers are equal bit for bit.
- **Multiplexer:** A switch with several inputs and one output. Its control bits say which input passes.
- **Tag memory:** The part of the cache where the tags stand, with the extra bits of each line. Also called tag directory.
- **Valid bit:** 1 if the line holds a block at all.
- **Replacement bits:** What a line remembers about its last use, for LRU or something like it.
- **Hit time, hit latency:** From the address to the word, if it is a hit.
:::

## Two clerks at the counter

Every person has a parcel on the shelf with their number. There are two cupboards, so two parcels have the number 2.

:::machine{#fig-clerks spec="coa-09-clerks" depth="quick"}
:::

- Both clerks look **at the same time**, so two cupboards take no longer than one.
- Each clerk compares one name. Each needs a parcel **with a name on it**.
- The last step is new: somebody has to pick the right one of the two.

## The circuit

The clerks are **comparators**, the names are **tags**, and the counter is a **multiplexer**. Send an address through and follow the wires.

:::machine{#fig-circuit spec="coa-09-circuit" depth="quick"}
:::

1. The **index** opens the same row in both ways.
2. Each way gives out its tag and its data.
3. Each comparator checks its tag against the tag of the address.
4. One says yes: a **hit**. That same yes also steers the multiplexer.

The data was read **before** anybody knew whether it is right. This saves time: the comparison only decides which word may leave.

:::world{#world}
- **The label on the box:** “64 KB” counts only the data. The tags come on top, usually some 5 to 10 percent.
- **Guessing the way:** Some AMD processors guess the way from a short code and read only that one. A right guess saves power.
- **Caches of today:** Large ones read the tags first and then only the one right way. That is slower, but saves a lot of power.
- **Not in a direct mapped cache:** One way has nothing to choose from. The word can leave at once, while the tag is still being compared.
:::

## How large is the tag memory?

**Picture it:** a warehouse with 2048 boxes. Each box needs a label. How much paper is it? One label times the number of boxes, no matter how the boxes stand in rows.

:::machine{#fig-entry spec="coa-09-entry" depth="quick"}
:::

**Rule:**

$$\text{tag memory} = \text{lines} \times (\text{tag} + \text{extra bits of one line})$$

- Extra bits: valid, dirty, replacement. The question says which of them count.
- Every **line** has an entry. The ways only change the length of the tag.
- For $k$ ways there are **$k$ comparators**, each as wide as the tag.

::::example{#ex-entry level="medium" title="64 KB, 4 ways" depth="quick"}
Addresses have 32 bits, a block has 32 bytes. Each line stores valid, dirty and 2 replacement bits. How large is the tag memory?

:::step{why="Tag: one way has 16 KB, that is 14 bits."}
$32 - 14 = 18$ bits.
:::

:::step{why="Add the extra bits of one line."}
$18 + 1 + 1 + 2 = 22$ bits.
:::

:::step{why="One entry for each line."}
$2^{16}/2^5 = 2048$ lines, $2048 \times 22 = 45056$ bits.
:::

:::answer
**44 Kbits** = 5.5 KB, about 9% on top of the data.
:::
::::

**Spot it:** “total size of the tags in the cache directory”, “memory needed to store meta-data”, “number and size of comparators”.

:::trick{#trick-lines-entry title="K lines, so the answer in Kbits" depth="quick"}
Write the lines as so many K. Then multiply by the bits of one entry, and the answer is in Kbits already.

- **Works when:** there are 1024 lines or more, and the options are in Kbits.
- **Fails when:** the options are in bytes. Then divide by 8 at the end.
- **Example:** 8 K lines, $16 + 4$ bits: **160 Kbits**.
:::

::::example{#ex-only-tags view="row" level="easy" title="Tags alone" adds="direct mapped, no extra bits" depth="quick"}
Addresses have 24 bits. A direct mapped cache of 8 KB has blocks of 16 bytes. How many bits do all tags take?

:::step{why="Direct mapped: memory divided by cache."}
$24 - 13 = 11$ bits.
:::

:::step{why="Count the lines."}
$2^{13}/2^4 = 512$.
:::

:::answer
$512 \times 11 =$ **5632 bits**.
:::

:::machine{#fig-ex-only-tags spec="coa-09-ex-only-tags" depth="quick"}
:::
::::

::::example{#ex-valid-dirty view="row" level="medium" title="Tag, valid and dirty" adds="two ways and write back" depth="quick"}
Addresses have 32 bits. A 2-way write back cache of 16 KB has blocks of 64 bytes, with a valid and a dirty bit for each line. How many bits lie beside the data?

:::step{why="One way has 8 KB: 13 bits."}
Tag $32 - 13 = 19$ bits, entry 21 bits.
:::

:::step{why="Lines, not sets."}
$2^{14}/2^6 = 256$.
:::

:::answer
$256 \times 21 =$ **5376 bits**. With 128 sets instead of 256 lines you would get half of it.
:::

:::machine{#fig-ex-valid-dirty spec="coa-09-ex-valid-dirty" depth="quick"}
:::
::::

::::example{#ex-directory view="row" level="gate" title="A full directory" adds="LRU bits, and the answer in KB" depth="quick"}
Addresses have 36 bits. An 8-way cache of 128 KB has blocks of 32 bytes. Each line has valid, dirty and 3 LRU bits. How large is the tag memory in KB? How many comparators are there?

:::step{why="One way has 16 KB."}
Tag $36 - 14 = 22$ bits, entry $22 + 5 = 27$ bits.
:::

:::step{why="There are 4 K lines."}
$4\text{ K} \times 27 = 108$ Kbits.
:::

:::answer
$108/8 =$ **13.5 KB**, and **8 comparators of 22 bits**.
:::

:::machine{#fig-ex-directory spec="coa-09-ex-directory" depth="quick"}
:::
::::

:::pyq{id="cse-2001-b-57-a" view="row" title="The number of sets" tests="ex-entry" depth="quick"}
:::
:::pyq{id="cse-2001-b-57-c" view="row" title="Number and size of comparators" tests="fig-circuit,ex-directory" depth="quick"}
:::
:::pyq{id="cse-2001-b-57-e" view="row" title="Extra memory for the tags" tests="trick-lines-entry,ex-only-tags" depth="quick"}
:::
:::pyq{id="cse-2008-cs-71" view="row" title="All tags of a 64 KB cache" tests="trick-lines-entry" depth="quick"}
:::
:::pyq{id="cse-2011-cs-43" view="row" title="Tags with valid and modified bit" tests="fig-entry,ex-valid-dirty" depth="quick"}
:::
:::pyq{id="cse-2012-cs-55" view="row" title="The tag directory of 256 KB" tests="trick-lines-entry" depth="quick"}
:::
:::pyq{id="cse-2023-cs-54" view="row" title="Tag bits of an 8-way cache" tests="ex-entry" depth="quick"}
:::
:::practice{id="nx-coa-09-06-q01" view="row" title="Tag memory in Kbits" depth="quick"}
:::
:::practice{id="nx-coa-09-06-q02" view="row" title="How many comparators?" depth="quick"}
:::
:::practice{id="nx-coa-09-06-q03" view="row" title="From the tag memory to the ways" depth="quick"}
:::

## How long does a hit take?

**Picture it:** three runners in a relay. The second starts when the first arrives. But if four relay teams run side by side, the time is that of **one** team.

:::machine{#fig-delay spec="coa-09-delay" depth="quick"}
:::

**Rule:** add what comes **one after the other**, count once what happens **side by side**.

$$\text{hit time} = \text{read the tags} + \text{compare one tag} + \text{choose the way}$$

- Reading is left out if the question gives no time for it.
- $k$ comparators work together, so only one counts.
- A direct mapped cache has no multiplexer.

::::example{#ex-delay level="medium" title="Two ways against one" depth="quick"}
A 16 KB cache has blocks of 32 bytes and 32 bit addresses. Reading takes 0.8 ns, comparing $k$ bits takes $k/10$ ns, a multiplexer 0.5 ns. How long is a hit with 2 ways, and direct mapped?

:::step{why="2 ways: one way has 8 KB, so the tag has 19 bits."}
$0.8 + 1.9 + 0.5 = 3.2$ ns.
:::

:::step{why="Direct mapped: tag 18 bits, nothing to choose."}
$0.8 + 1.8 = 2.6$ ns.
:::

:::answer
**3.2 ns and 2.6 ns.** More ways miss less, but every hit gets slower.
:::
::::

**Spot it:** a delay “$k/10$ ns for a $k$-bit comparator” and one for a multiplexer. The tag length is hidden in it.

:::trick{#trick-delay title="Find the tag, then add the switch" depth="quick"}
Two ways instead of one: the tag gets one bit longer **and** a multiplexer is added.

- **Works when:** the tags are compared first, and then a way is chosen.
- **Fails when:** the question says that reading or choosing runs side by side with comparing. Then take the longer of the two.
- **Example:** tag 17 against 18 bits, switch 0.6: 1.7 against $1.8 + 0.6 = 2.4$ ns.
:::

::::example{#ex-direct-delay view="row" level="easy" title="One comparator, no choice" adds="the direct mapped case alone" depth="quick"}
A direct mapped cache of 64 KB, 32 bit addresses. Reading takes 1 ns, comparing 0.05 ns for each bit. How long is a hit?

:::step{why="Memory divided by cache."}
Tag $32 - 16 = 16$ bits.
:::

:::answer
$1 + 16 \times 0.05 =$ **1.8 ns**.
:::

:::machine{#fig-ex-direct-delay spec="coa-09-ex-direct-delay" depth="quick"}
:::
::::

::::example{#ex-four-delay view="row" level="medium" title="Four ways, two stages" adds="a tree of small multiplexers" depth="quick"}
The same cache with 4 ways. Only multiplexers with 2 inputs exist, each 0.4 ns. How long is a hit?

:::step{why="Four ways add 2 bits to the tag."}
$18 \times 0.05 = 0.9$ ns.
:::

:::step{why="Four into two, two into one: two stages."}
$2 \times 0.4 = 0.8$ ns.
:::

:::answer
$1 + 0.9 + 0.8 =$ **2.7 ns**, half as much again as direct mapped.
:::

:::machine{#fig-ex-four-delay spec="coa-09-ex-four-delay" depth="quick"}
:::
::::

::::example{#ex-worth-it view="row" level="gate" title="Is the second way worth it?" adds="slower hits against fewer misses" depth="quick"}
Direct mapped: hit 2.6 ns, miss rate 5%. With 2 ways: hit 3.2 ns, miss rate 3%. A miss costs 40 ns more. Which cache is quicker on average?

:::step{why="Hit time plus miss rate times penalty."}
$2.6 + 0.05 \times 40 = 4.6$ ns.
:::

:::step{why="The same for 2 ways."}
$3.2 + 0.03 \times 40 = 4.4$ ns.
:::

:::answer
**Two ways**, by 0.2 ns. With a penalty of 20 ns, the direct mapped one would win.
:::
::::

:::pyq{id="cse-2006-cs-74" view="row" title="Hit latency with 2 ways" tests="trick-delay,ex-delay" depth="quick"}
:::
:::pyq{id="cse-2006-cs-75" view="row" title="Hit latency, direct mapped" tests="ex-direct-delay" depth="quick"}
:::
:::practice{id="nx-coa-09-06-q04" view="row" title="Hit time of an 8-way cache" depth="quick"}
:::
:::practice{id="nx-coa-09-06-q05" view="row" title="Reading and comparing side by side" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-sets-lines title="Entries: lines, not sets" depth="quick"}
A 4-way set has four blocks, so four tags. Multiply by the number of lines. Multiplying by sets gives only the tags of one way.
:::

:::trap{#trap-field-entry title="Tag field or entry?" depth="quick"}
The tag **field** is part of the address. The **entry** in the directory is the tag plus valid, dirty and replacement bits. Read which one is asked.
:::

:::summary{#summary}
- The index opens a set, every way compares its tag, and a multiplexer lets one word out.
- Tag memory = lines × (tag + extra bits). It comes on top of the size of the cache.
- $k$ ways: $k$ comparators, each as wide as the tag.
- Hit time: read, compare, choose. Side by side counts once.
- Direct mapped needs no multiplexer, and has the shortest tag.
- More ways: fewer misses, slower hits.
:::
