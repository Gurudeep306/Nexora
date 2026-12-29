---
id: bit-from-a-switch
subject: coa
chapter: from-a-switch
title: A bit is a switch
order: 1
prerequisites: []
pyq_topics: [coa/isa]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out again by _checks/coa/ch01_bit_from_a_switch.py."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, appendix A, and Patterson and Hennessy, Computer Organization and Design, appendix A."
  - "Number of transistors: Intel, The Story of the Intel 4004; Apple Newsroom, Apple introduces M4 chip, May 2024."
updated: "2026-12-28"
---

Your phone plays films, finds the way and recognises your face. Open it, and you find metal, plastic and a few flat black chips. Nothing in there can think, or even count.
So where does it all come from?

It comes from one very simple part, used billions of times: **a switch that is pressed by a wire**. This lesson opens the whole subject with that part.

:::why{#why}
- **The problem:** A machine shall work with numbers. But inside a wire there are no numbers, only a voltage: more of it, or less.
- **The obvious way:** Let the voltage be the digit. With a supply of 1 volt, 0.7 volts mean 7, and 0.3 volts mean 3.
- **Where it hurts:** Between 6 and 7 lies only a tenth of a volt. A little warmth or a neighbouring wire shifts it, and your 6 has become a 7. With a million steps, one will always go wrong.
- **The idea:** Use only **two** values, far apart: low and high. A small disturbance changes nothing, and the simplest part of all can tell them apart, a switch.
:::

:::terms{#terms}
- **Voltage:** The push that makes a current run. A wire can be at a high voltage or at a low one.
- **Current:** What runs through a closed ring of metal, and lights a lamp.
- **Power and ground:** The two ends of the supply: the high voltage and the low one.
- **Transistor:** A switch without a button. A wire opens and closes it.
- **Gate of a transistor:** The end at the side, where that wire arrives.
- **Bit:** One choice between two values, written 0 and 1.
:::

## From a finger to a wire

You know a light switch: press it and the ring is closed, the current runs. Now take the finger away and let something faster press.

:::machine{#fig-finger spec="coa-01-finger" depth="quick"}
:::

- A switch only **closes a way or opens it**.
- In a transistor, a voltage at the gate does the pressing.
- That voltage may come from another transistor. So switches can work switches, and nobody has to press anything.

## Where this course goes

Every part of a computer is built from the part before it. This is the way we take, one floor at a time.

:::machine{#fig-tower spec="coa-01-tower" depth="quick"}
:::

1. **This chapter** goes from the switch to a small memory.
2. **Chapter 2** puts the parts together, and a real program runs on them.
3. **Chapter 3** asks how fast that is.
4. **All later chapters** look at one part of this machine more closely: its instructions, the ALU, control, pipeline, memory, cache, disk and devices.

:::intuition{#picture title="Keep this picture" depth="quick"}
A computer is a very large number of lamps and switches in which the lamps press the switches. There is no further secret at the bottom. All the rest is **how they are connected**.
:::

:::world{#world}
- **The first processor on one chip:** The Intel 4004 of 1971 had 2,300 transistors.
- **A tablet of 2024:** Apple's M4 chip has 28 billion. It is the same kind of switch, only far smaller and far more of them.
- **When it is not two values:** Flash memory in a phone keeps several levels in one cell to save room. It is slower to read, and needs extra bits to repair errors.
:::

## A switch worked by a wire

**Picture it:** a garden gate with a spring. While someone holds the rope, the gate is shut and the path across it is complete. Let go, and it swings open.

- The rope is the wire at the gate of the transistor.
- The path is the way for the current.
- Pulling the rope does not move anybody along the path. It only decides whether the path is there.

Now do it yourself. Put a 1 or a 0 on the wire.

:::machine{#fig-transistor spec="coa-01-transistor" depth="quick"}
:::

**Rule:** a transistor without a ring is closed when its gate is 1. One **with a ring** is closed when its gate is 0.

We call the high voltage 1 and the low one 0. The transistor knows nothing of this. People agreed on it, and all circuits keep to it.

::::example{#ex-lamp level="easy" title="Lit or dark?" depth="quick"}
Power, a lamp, one transistor without a ring, and the ground form a ring. The wire at the gate is at the low voltage. Is the lamp lit?

:::step{why="We agreed that low means 0."}
The gate is at 0.
:::

:::step{why="Without a ring, only a 1 closes the way."}
The transistor is open, so the ring is broken.
:::

:::answer
**Dark.** Check with the figure: A = 0 leaves the lamp at 0.
:::
::::

**Spot it:** a drawing with transistors, and the words “conducts”, “is on”, “for which inputs is the output connected to …”.

:::trick{#trick-ring title="Write down which bit closes it" depth="quick"}
Write a small 1 beside every transistor without a ring, and a small 0 beside every one with a ring. Then compare with the inputs: equal means closed.

- **Works when:** a transistor is used as a switch, fully open or fully closed.
- **Fails when:** the wire at the gate is connected to nothing. Then it is neither 0 nor 1, and nobody can say.
- **Example:** ring, input 1: the small 0 differs, so it is open.
:::

::::example{#ex-levels view="row" level="easy" title="When is it a 1?" adds="a range of voltages counts as one bit" depth="quick"}
A chip runs on 1 volt. Everything below 0.3 volts counts as 0, everything above 0.7 volts as 1. What do wires at 0.12, 0.88 and 0.5 volts say?

:::step{why="Compare each one with the two limits."}
0.12 is below 0.3, and 0.88 is above 0.7.
:::

:::answer
**0, 1, and nothing valid.** The gap in the middle is there on purpose: a 0 must be disturbed by a lot before it is taken for a 1.
:::
::::

::::example{#ex-ring view="row" level="medium" title="The switch with the ring" adds="the ring turns the condition round" depth="quick"}
The transistor in the ring is exchanged for one with a small ring at its gate. For which input is the lamp lit now?

:::step{why="The ring means: closed at 0."}
With A = 0 the way is closed, with A = 1 it is open.
:::

:::answer
**For A = 0.** This kind lets a wire switch something on by going low.
:::

:::machine{#fig-ex-ring spec="coa-01-ex-ring" depth="quick"}
:::
::::

::::example{#ex-row view="row" level="gate" title="Two switches in a row" adds="two conditions at once" depth="quick"}
Two transistors without a ring stand one below the other between the lamp and the ground. Their gates are A and B. For how many of the four settings is the lamp lit?

:::step{why="The current has to pass the first and then the second."}
Both ways must be closed.
:::

:::step{why="Neither has a ring."}
So A = 1 and B = 1.
:::

:::answer
**For one**, (1, 1). The switches have answered a question: are both 1? The next lesson makes gates out of this.
:::

:::machine{#fig-ex-row spec="coa-01-ex-row" depth="quick"}
:::
::::

::::example{#ex-side view="row" level="gate" title="Two switches side by side" adds="one closed way is enough" depth="quick"}
Now the same two stand beside each other. For how many settings is the lamp lit?

:::step{why="The current may take either way."}
It is dark only when both are open: A = 0 and B = 0.
:::

:::answer
**For three.** In a row means “both”, side by side means “at least one”.
:::

:::machine{#fig-ex-side spec="coa-01-ex-side" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-01-q01" view="row" title="One with a ring, one without" depth="quick"}
:::
:::practice{id="nx-coa-01-01-q02" view="row" title="What the gate does" depth="quick"}
:::

## How many things can n bits name?

One switch says yes or no. A phone must tell thousands of letters and millions of colours apart. So we take several switches and read them **together**.

**Picture it:** a hotel gives each room a code of lamps beside the door. With one lamp there are two codes: dark and lit. Add a lamp, and each old code can be used twice: with the new lamp dark, and with it lit.

:::machine{#fig-names spec="coa-01-names" depth="quick"}
:::

**Rule:** $n$ bits have $2^n$ different patterns, so they can name $2^n$ things.

Read it aloud: every bit **doubles**. With 10 bits it is 1024, with 20 bits already over a million.

The patterns can also be read as numbers. Each place is worth twice as much as the one to its right. Tap the switches:

:::machine{#fig-switches spec="coa-01-switches" depth="quick"}
:::

Reading starts at 0. So the largest number is **one less** than the number of patterns: $2^n - 1$. More about number systems stands in the course on Digital Logic, in the lesson on place value.

::::example{#ex-codes level="easy" title="A code for each letter" depth="quick"}
A machine shall tell apart 26 letters, 10 digits and a space. How many bits does each sign need?

:::step{why="Count the things first."}
$26 + 10 + 1 = 37$ signs.
:::

:::step{why="Double until there are enough."}
2, 4, 8, 16, 32, 64. Five bits give 32, which is too few. Six give 64.
:::

:::answer
**6 bits.** 27 patterns stay free. Check: with one bit less, 5 signs would have no code.
:::
::::

**Spot it:** “how many bits are needed to”, “at least … bits”, “how many different”, “the largest value”.

:::trick{#trick-doubling title="Jump by 1024" depth="quick"}
$2^{10} = 1024$ is about a thousand. So take 10 bits for every factor of a thousand, and double for the rest.

- **Works when:** you need the size, or the number is a power of two written with K, M or G.
- **Fails when:** the count lies just above a decimal thousand of thousands. A million things fit into 20 bits, but 1,050,000 do not: $2^{20}$ is 1,048,576.
- **Example:** 64 K things: 6 + 10 = 16 bits.
:::

::::example{#ex-days view="row" level="easy" title="The days of the week" adds="not every pattern has to be used" depth="quick"}
How many bits does a weekday need, and how many patterns stay free?

:::step{why="Two bits give 4 patterns, three give 8."}
$4 < 7 \le 8$, so 3 bits.
:::

:::answer
**3 bits**, and **1 pattern** stays free.
:::

:::machine{#fig-ex-days spec="coa-01-ex-days" depth="quick"}
:::
::::

::::example{#ex-largest view="row" level="medium" title="The largest number of five bits" adds="patterns are counted from 0" depth="quick"}
Five switches are read as a number. What is the largest one, and how many numbers are there?

:::step{why="All places count when all switches are 1."}
$16 + 8 + 4 + 2 + 1 = 31$.
:::

:::answer
The largest is **31**, but there are **32** numbers, because 0 is one of them.
:::

:::machine{#fig-ex-five spec="coa-01-ex-five" depth="quick"}
:::
::::

::::example{#ex-fields view="row" level="gate" title="Three fields in one word" adds="each field is rounded up by itself" depth="quick"}
A word holds one of 100 operations, one of 20 registers and one of 12 modes, each in a field of its own. How many bits must the word have?

:::step{why="Round up each field by itself: a field has whole bits."}
$100 \le 2^7$, $20 \le 2^5$, $12 \le 2^4$.
:::

:::step{why="The fields stand beside each other."}
$7 + 5 + 4 = 16$.
:::

:::answer
**16 bits.** One code for all combinations would need only 15, because $100 \times 20 \times 12 = 24000 \le 2^{15}$. But then no field could be read by itself. Chapter 4 cuts instructions in this way.
:::
::::

:::practice{id="nx-coa-01-01-q03" view="row" title="A code for every product" depth="quick"}
:::
:::practice{id="nx-coa-01-01-q04" view="row" title="The largest number of 12 bits" depth="quick"}
:::
:::practice{id="nx-coa-01-01-q05" view="row" title="Bits of a ticket" depth="quick"}
:::
:::practice{id="nx-coa-01-01-q06" view="row" title="One bit more" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-last title="Patterns and the largest number" depth="quick"}
$n$ bits have $2^n$ patterns, but the largest number is $2^n - 1$. Whoever forgets the 0 is wrong by one.
:::

:::trap{#trap-know title="The switch does not know numbers" depth="quick"}
A transistor is open or closed. That this means 0 or 1, a letter or a colour, is only how **we** read it. The same eight bits can be 65 and the letter A.
:::

:::summary{#summary}
- A computer is made of one part: a switch that a wire opens and closes, the **transistor**.
- Two voltages far apart are safe from small disturbances. We call them 0 and 1.
- Without a ring: closed at 1. With a ring: closed at 0.
- In a row, all must be closed. Side by side, one is enough.
- $n$ bits have $2^n$ patterns. Read as numbers they go from 0 to $2^n - 1$.
- For $N$ things take the smallest $n$ with $2^n \ge N$, and round up each field by itself.
:::
