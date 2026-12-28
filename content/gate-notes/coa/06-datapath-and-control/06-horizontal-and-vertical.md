---
id: horizontal-and-vertical
subject: coa
chapter: datapath-and-control
title: Wide or coded microinstructions
order: 6
prerequisites: [microprogrammed-control]
pyq_topics: [coa/datapath]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every step of the machine N16 is computed from its control signals, and checked against its instruction set."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 7, and Mano, Computer System Architecture, chapters 4, 5 and 7."
updated: "2026-12-28"
---

A processor with 125 control signals needs microinstructions of 125 bits. In most of them nearly every bit is 0. What a waste of memory.

Can we say the same with fewer bits? Yes, if we know which signals are never on together.

Scope: **GATE 2027**. Four past questions ask for the number of bits, and they differ in one small word.

:::why{#why}
- **The problem:** Control memory is fast and expensive. Wide words make it large.
- **The obvious way:** Number all signals from 0 to 124 and store the number. That takes 7 bits.
- **Where it hurts:** A step needs several signals at once, and one number can name only one of them.
- **The idea:** Many signals exclude each other anyway: only one register may drive the bus. Put such signals into a **group**, and give each group a code of its own.
:::

:::terms{#terms}
- **Horizontal:** One bit for each signal. Long words, no decoder.
- **Vertical:** Signals are coded. Short words, decoders behind them.
- **Mutually exclusive:** Never on at the same time.
- **Field:** The bits of a word that belong to one group.
- **Decoder:** Turns a code into one line that is on.
- **None:** The code for “no signal of this group in this step”.
:::

## Four buttons or a dial

A washing machine could have a button for each programme. Then somebody could press two at once. A dial cannot do that, and needs less room.

:::machine{#fig-dial spec="coa-06-dial" depth="quick"}
:::

## The same for the sources of the bus

PC, MDR and Z may each drive the bus, but never two at once. Three signals and “none” fit into two bits.

:::machine{#fig-decode spec="coa-06-decode" depth="quick"}
:::

The code makes a collision impossible. That is a second advantage, beside the smaller word.

:::world{#world}
- **A remote control:** It has 40 keys, but sends a short code. You press only one at a time.
- **Instructions themselves:** The opcode is a code too, and the instruction decoder is its decoder.
- **Real microcode:** Most machines mix both: fields for groups, and single bits for signals that go with everything.
- **When it is not this simple:** Two signals may exclude each other today and be needed together in the next version. A tight code leaves no room for that.
:::

## How many control bits?

**Picture it:** you pack a suitcase for a group of people. Those who never travel at the same time can share one coat.

:::machine{#fig-groups spec="coa-06-groups" depth="quick"}
:::

**Rule:** work out each group alone, then add.

$$\text{horizontal} = \text{number of signals} \qquad \text{vertical} = \sum_i \lceil \log_2 n_i \rceil$$

If it can happen that **no** signal of a group is on, this needs a code as well:

$$\lceil \log_2 (n_i + 1) \rceil$$

And if any number of a group may be on together, there is nothing to code: one bit for each.

| The question says | Bits for n signals |
|---|---|
| exactly one of them | $\lceil \log_2 n \rceil$ |
| none or one | $\lceil \log_2 (n+1) \rceil$ |
| any of them, up to all | $n$ |
| at most two of them | two fields of $\lceil \log_2 (n+1) \rceil$ |

::::example{#ex-save level="easy" title="How much is saved?" depth="quick"}
Groups of 12, 5, 8 and 30 signals. In each group exactly one is on. How many bits are saved in a word?

:::step{why="Horizontal: one bit each."}
$12 + 5 + 8 + 30 = 55$.
:::

:::step{why="Vertical: a code for each group."}
$4 + 3 + 3 + 5 = 15$.
:::

:::answer
$55 - 15 = $ **40 bits** in every word.
:::
::::

**Spot it:** “mutually exclusive”, “at most two are active”, “none or one”, “none or up to six”.

:::trick{#trick-none title="Read for “none”" depth="quick"}
Underline how many may be on. Only when “none” is possible do you add 1 before taking the logarithm.

- **Works when:** the question says it: “none or one”, “at most”.
- **Fails when:** it says only “mutually exclusive groups”. Older questions then mean the plain $\log_2 n$. Look whether your result is among the options.
- **Example:** 8 signals: 3 bits, with “none” 4.
:::

:::trick{#trick-power title="Largest power below" depth="quick"}
Bits for $n$ codes: find the first power of 2 that is not smaller than $n$.

- **Works when:** each code names one signal.
- **Fails when:** you code the whole word instead of each group. The groups are independent, so their bits are added.
- **Example:** 70 signals: 64 is too few, 128 is enough, so 7 bits.
:::

::::example{#ex-two view="row" level="easy" title="With one code for “none”" adds="the extra code can cost a bit" depth="quick"}
Groups of 8, 7 and 3 signals, each with none or one on. How many bits?

:::step{why="Add 1 to each group first."}
9, 8 and 4 codes.
:::

:::step{why="Then the powers of two."}
$4 + 3 + 2 = 9$ bits.
:::

:::answer
**9 bits.** Without “none” it would be $3 + 3 + 2 = 8$. Only the group of 8 pays for it.
:::

:::machine{#fig-ex-two spec="coa-06-ex-two" depth="quick"}
:::
::::

::::example{#ex-field view="row" level="medium" title="Codes that are left over" adds="a field can grow for free" depth="quick"}
The ALU knows five operations: add, subtract, AND, OR, compare. Or it does nothing. How many bits, and how many operations can be added without a wider word?

:::step{why="5 operations and none."}
6 codes: 3 bits.
:::

:::answer
**3 bits, and room for 2 more** operations. Tap the bits: two codes do nothing yet.
:::

:::machine{#fig-ex-field spec="coa-06-ex-field" depth="quick"}
:::
::::

::::example{#ex-most view="row" level="gate" title="At most three at once" adds="one field for each that may be on" depth="quick"}
40 signals, and in any step at most three are on. How many control bits are enough? And if every signal has its own bit?

:::step{why="Three fields, each names one of 40 signals or none."}
$\lceil \log_2 41 \rceil = 6$ bits each.
:::

:::answer
$3 \times 6 = $ **18 bits** instead of 40. All three fields have a decoder for all 40 signals, and an OR joins them.
:::
::::

:::pyq{id="cse-1996-a-50" view="row" title="At most two of 25 signals" tests="ex-most,trick-none" depth="quick"}
:::
:::pyq{id="cse-1997-a-38" view="row" title="None or one, none or up to six" tests="fig-groups,trick-none" depth="quick"}
:::
:::pyq{id="it-2005-cs-49" view="row" title="Bits saved with five groups" tests="fig-groups,trick-power" depth="quick"}
:::
:::practice{id="nx-coa-06-06-q01" view="row" title="Width of a coded word" depth="quick"}
:::
:::practice{id="nx-coa-06-06-q02" view="row" title="Bits saved" depth="quick"}
:::
:::practice{id="nx-coa-06-06-q03" view="row" title="Three kinds of groups" depth="quick"}
:::

## What is the price?

**Picture it:** a telegram costs money for each word, so people write in abbreviations. It becomes shorter. But the reader needs time to work them out, and some things can no longer be said in one telegram.

:::machine{#fig-price spec="coa-06-price" depth="quick"}
:::

**Rule:** the two forms are opposites in everything.

| | Horizontal | Vertical |
|---|---|---|
| Word | long | short |
| Decoders | none | one for each field |
| Signals at the same time | any | one from each group |
| Speed | faster | slower |
| Words for a program | fewer | often more |

::::example{#ex-total level="medium" title="Shorter words, more of them" depth="quick"}
A microprogram has 200 words of 60 bits. In coded form a word has 20 bits, but 300 words are needed. Which one is smaller, which one is faster?

:::step{why="Bits: words times width."}
$200 \times 60 = 12\,000$ and $300 \times 20 = 6000$.
:::

:::step{why="Every word is a cycle, and coded words also need a decoder."}
1.5 times as many cycles, each a little longer.
:::

:::answer
The coded form needs **half the memory**, and is **more than 1.5 times slower**.
:::
::::

**Spot it:** “horizontal microprogramming” followed by statements on size, decoders and parallel work.

:::trick{#trick-opposite title="Horizontal is long and quick" depth="quick"}
Think of the word lying flat on the table: long, and everything is seen at once. From this all properties follow.

- **Works when:** the question compares the pure forms.
- **Fails when:** fields and single bits are mixed. Then look at each part alone.
- **Example:** “needs decoders” is vertical, “one bit for each signal” is horizontal.
:::

::::example{#ex-pair view="row" level="easy" title="Two of one group" adds="a group can be cut wrongly" depth="quick"}
MARin and Yin are in the same group. A step wants `Zout, MARin, Yin`. What happens?

:::step{why="One field can name only one of them."}
Two words, one after the other.
:::

:::answer
**A cycle more.** So look at the steps before you build the groups: signals that are wanted together go into different ones.
:::

:::machine{#fig-ex-pair spec="coa-06-ex-pair" depth="quick"}
:::
::::

::::example{#ex-clash view="row" level="medium" title="Which signals make a good group?" adds="find signals that exclude each other" depth="quick"}
Which group is safe in every step: (a) `PCout, MDRout, Zout`, (b) `Add, Sub, And`, (c) `MARin, Read, Zin`?

:::step{why="Can two of them be wanted in one step?"}
(a) No, one bus. (b) No, one ALU. (c) Yes, all three are on in the first step of the fetch.
:::

:::answer
**(a) and (b).** In the figure above, compare the words: groups cost no cycle, one single code costs many.
:::

:::machine{#fig-ex-clash spec="coa-06-ex-clash" depth="quick"}
:::
::::

::::example{#ex-even view="row" level="gate" title="When is coding worth it?" adds="find the turning point" depth="quick"}
A wide word has 48 bits, a coded one 16. The wide microprogram has 500 words. Up to how many coded words is the memory still smaller?

:::step{why="Size of the wide one."}
$500 \times 48 = 24\,000$ bits.
:::

:::step{why="The coded one must stay below."}
$24\,000 / 16 = 1500$.
:::

:::answer
**Fewer than 1500 words**, three times as many. The next address may then need a bit more, so in truth a little less.
:::
::::

:::pyq{id="cse-2002-a-32" view="row" title="What is true of horizontal control?" tests="fig-price,trick-opposite" depth="quick"}
:::
:::practice{id="nx-coa-06-06-q04" view="row" title="Horizontal against vertical" depth="quick"}
:::
:::practice{id="nx-coa-06-06-q05" view="row" title="Size of two microprograms" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-together title="Add the bits, not the signals" depth="quick"}
Groups of 20 and 70 signals need $5 + 7 = 12$ bits. $\lceil \log_2 90 \rceil = 7$ would be one code for both, and then only one of all 90 could be on.
:::

:::trap{#trap-one title="A group of one" depth="quick"}
A signal that is sometimes on and sometimes off needs **1 bit**: on or none. With the plain formula $\log_2 1 = 0$ it would be on for ever.
:::

:::summary{#summary}
- Horizontal: one bit for each signal, no decoder, everything at once, long words.
- Vertical: a code for each group, short words, decoders, slower.
- Exactly one of n: $\lceil \log_2 n \rceil$. None or one: $\lceil \log_2 (n+1) \rceil$. Any: n.
- At most k of n: k fields.
- Add the bits of the groups. Never code all signals together.
- A group is good when no step wants two of its signals.
:::
