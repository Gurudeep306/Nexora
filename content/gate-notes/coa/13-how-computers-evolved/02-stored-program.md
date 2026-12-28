---
id: stored-program
subject: coa
chapter: how-computers-evolved
title: The program moves into memory
order: 2
prerequisites: [instruction-cycle]
pyq_topics: []
scope: beyond
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The machine of 1948 is simulated from its published instructions, and checked by a second program."
  - "ENIAC: Penn Engineering, engineering.upenn.edu/about/history-heritage/eniac. Manchester Baby: University of Manchester, Computer 50; program listing: Edinburgh HASE, models/mu_baby."
  - "The six programmers of ENIAC: IEEE Spectrum, spectrum.ieee.org/eniac-woman-programmers."
updated: "2026-12-28"
---

You close a game and open a map. In a second your phone is a different machine, and nobody opened it with a screwdriver.
In 1946 the same change could take **days**, and people did it by hand, with cables.

One idea lies between the two. It is perhaps the most important one in the history of computers, and a machine with only 32 words of memory was the first to prove it.

Scope: **extra, not asked in GATE**. It shows where the cycle of [fetch, decode and execute](lesson:instruction-cycle) comes from.

:::why{#why}
- **The problem:** ENIAC, the fast machine of 1945, adds 5,000 times a second. Then somebody brings the next problem.
- **The obvious way:** Build the program into the machine: a cable for each path of a number, a switch for each choice.
- **Where it hurts:** The calculation takes seconds. Setting the next one up can take days, and the fast machine stands still.
- **The idea:** Write the program as numbers and keep it in the same **memory** as the data. A new program is then only a new list of numbers.
:::

:::terms{#terms}
- **Program:** The list of steps a machine follows.
- **Valve (vacuum tube):** A glass bulb that works as an electric switch. ENIAC had about 18,000.
- **Accumulator:** A place that holds one number and adds to it, or takes away from it.
- **Word:** The bits that stand at one address of the memory.
- **Stored program:** A program that stands in memory as words, beside its data.
- **Loop:** The same steps, used again and again.
:::

## A program made of cables

ENIAC could do many different jobs, but it had to be **set up** for each one. Here is the idea in small, with four of its units:

:::machine{#fig-cables spec="coa-13-cables" depth="quick"}
:::

- The path of the cables **is** the program. There is no list that the machine reads.
- Six women worked out how to set ENIAC up, and did it: Kathleen McNulty, Jean Jennings, Betty Snyder, Marlyn Wescoff, Frances Bilas and Ruth Lichterman.
- They were handed the wiring diagrams and told to work it out.

## What if the program were numbers?

Build the way out yourself. Each step repairs what the one before could not do.

1. **Set cables and switches.** *Fails:* a new program means days of work with your hands.
2. **Punch the steps on a paper tape**, and let the machine read them. Machines such as the Z3 did this. *Fails:* a tape is read at the speed of paper, and going back to an earlier step is hard.
3. **Copy the steps into the fast memory first.** Now each step is there at once, in any order. *Works,* if a step can be written the way memory writes everything: as a number.
4. **So give each operation a number.** “Add word 6” becomes a code for “add”, and then the 6.

That is the whole idea. Try it:

:::machine{#fig-words spec="coa-13-words" depth="quick"}
:::

The group that built ENIAC worked this out for their next machine. A report of 1945 described it, and it carried only the name of John **von Neumann**.
So the design is called the **von Neumann architecture**, although it was the work of several people.

:::intuition{#picture title="Keep this picture" depth="quick"}
A music box plays the tune that is cut into its metal. A pianist plays any sheet you put in front of them.

ENIAC was a very fast music box: a new tune meant a new drum. A computer with a stored program is the pianist, and memory is the sheet.
:::

:::world{#world}
- **Opening an app:** Its instructions are copied from storage into memory. Then the processor is sent to the first one. No part of the phone changes.
- **An update overnight:** The maker sends you new words. The machine does something new in the morning.
- **A compiler:** It is a program that writes another program. It can do so only because a program is data.
- **An attack:** If a stranger gets their data run as instructions, they own the machine. So today's memory is marked: these words may be run, those may not.
:::

## The first machine that did it

**Picture it:** Manchester, 21 June 1948. In a room full of valves, one small screen shows rows of dots. The machine was built to test a new kind of memory, and its team calls it the **Baby**.

It has just run a program that stood in its own electronic memory, beside its data. It is counted as the first machine to do so.

- Its memory was the **screen of a tube**: a bright dot is a 1, held as electric charge and written again all the time.
- It had 32 words of 32 bits. That is 128 bytes for the program **and** its data.
- It knew seven instructions, and it could not even add.

| Instruction | What it does |
|---|---|
| `LDN S` | Fetch word S with its sign changed |
| `SUB S` | Take word S away from the accumulator |
| `STO S` | Store the accumulator in word S |
| `CMP` | If the accumulator is below zero, skip the next line |
| `JMP S` | Go on after the line that word S names |
| `JRP S` | Jump as many lines as word S says |
| `STP` | Stop |

**Rule:** subtracting is enough to add, because $a + b = -(-a - b)$. A question and a jump are enough to repeat.

So a machine does not need many instructions. It needs memory, a way to calculate, and a way to **decide where to go on**.

::::example{#ex-add level="easy" title="Add without an ADD" depth="quick"}
Word 20 holds 25 and word 21 holds 17. How does the Baby get 42?

:::step{why="LDN changes the sign."}
`LDN 20` gives $-25$.
:::

:::step{why="Taking 17 away makes it more negative."}
`SUB 21` gives $-42$.
:::

:::step{why="The sign is still wrong. Store, and fetch it with the sign changed."}
`STO 22`, then `LDN 22` gives $42$.
:::

:::answer
**Four instructions** for one addition. Few instructions make a simple machine and a longer program.
:::
::::

## The first program, one divisor at a time

**Picture it:** you want the largest number that divides 12, other than 12 itself, and all you can do is subtract. A child with 12 sweets would try groups: take 5 away, take 5
away again, and 2 are left. So 5 does not fit. Next, try 4.

- The program begins with the divisor just below the number and goes **down** by one each time.
- The first divisor that leaves nothing is the answer: the **highest factor**.

These are lines 5 to 9 of the real program, in plain words:

:::machine{#fig-divide spec="coa-13-divide" depth="quick"}
:::

**Rule:** take the divisor away until the result is below zero, then put it back once. What stands there is the remainder.

Read it slowly, because it is all that a program can do: calculate, ask, and go back. A loop of three lines does the work of thousands.

::::example{#ex-prime level="medium" title="What does it answer for 7?" depth="quick"}
The program is given 7. Which divisors does it try, and where does it stop?

:::step{why="It begins just below the number and goes down."}
6, 5, 4, 3 and 2 all leave a remainder.
:::

:::step{why="1 divides everything."}
It stops at 1.
:::

:::answer
**1.** So the answer 1 means that the number is **prime**.
:::
::::

## Now run it yourself

This is the Baby with its real program. Each row of dots is one word, as it stood on the screen. The words beside it are only there for you: the machine sees nothing but the dots.

:::lab{lab="first-program"}
:::

Try this, in this order:

1. **Step** through the first lines for 12. Find the lines 5 to 8 that you have just seen. Then run it.
2. Choose **13**. Why does it need so many more instructions than 12?
3. Choose 12 again and **tap line 21**, the number 1. Turn on its bit 1, so that it says 3. Now the program answers **2**. Which line took the wrong step?
4. Start the **big run of 1948**. The number is $2^{18} = 262{,}144$, and the program tests every number from 262,143 down to 131,072.

The team chose that number because it takes long: more than two million instructions without one mistake. The real run took **52 minutes**. The figure
counts about 1.2 thousandths of a second for each instruction, so its clock shows a little less.

## One word, two meanings

**Picture it:** in the figure you could flip a dot in the program just like a dot in a number. To the memory there is no difference. Then how does the machine know which words are instructions?

- It does not know. The word that is **fetched as the next line** is obeyed.
- The word that an instruction **asks for** is calculated with.

**Rule:** in the Baby, the lowest 5 bits name a line, and bits 13 to 15 name the operation:
$$\text{word} = \text{line} + \text{operation} \times 2^{13}$$

::::example{#ex-word level="medium" title="Is 16,411 a number or an instruction?" depth="quick"}
A word of the Baby holds 16,411. `LDN` has the code 2. What does the word mean?

:::step{why="Divide by 2 to the power 13, which is 8192."}
$16{,}411 = 2 \times 8192 + 27$.
:::

:::step{why="Read as an instruction: operation 2, line 27."}
`LDN 27`: fetch word 27 with its sign changed.
:::

:::answer
**Both.** As a number it is 16,411, as an instruction it is `LDN 27`. Only the moment of reading decides.
:::
::::

This has a price too. Program and data now come over the **same way** from memory, one word after the other. The processor often waits there. This is the **von Neumann bottleneck**, and
caches exist because of it.

## The next wall

The idea was right, and soon new machines were built this way. But they were still made of valves: thousands of hot glass bulbs, and any one of them could fail.

Programs could now grow. The machine could not. For that, the switch itself had to change.

:::practice{id="nx-coa-13-02-q01" view="row" title="What made ENIAC slow?" depth="quick"}
:::
:::practice{id="nx-coa-13-02-q02" view="row" title="What does a stored program allow?" depth="quick"}
:::
:::practice{id="nx-coa-13-02-q03" view="row" title="Follow three lines" depth="quick"}
:::
:::practice{id="nx-coa-13-02-q04" view="row" title="Read a word as an instruction" depth="quick"}
:::
:::practice{id="nx-coa-13-02-q05" view="row" title="The answer for 15" depth="quick"}
:::

:::summary{title="On one screen"}
- ENIAC calculated fast, but its program was cables and switches. A new one could take days.
- **Stored program:** instructions are numbers in the same memory as the data. A new program is only a write.
- The Manchester Baby ran the first one on 21 June 1948, with 32 words and seven instructions.
- Calculate, ask, jump: that is enough for any program.
- A word is an instruction when it is fetched as the next line, and a number when an instruction asks for it.
- The price: program and data share one way to memory.
:::
