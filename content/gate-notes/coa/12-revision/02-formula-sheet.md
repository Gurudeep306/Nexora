---
id: formula-sheet
subject: coa
chapter: revision
title: "Every formula, with its picture"
order: 2
prerequisites: [whole-machine]
pyq_topics: []
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Written from the formula ledger, docs/gate/coa/formulas. A program proves that each entry has its derivation and its worked example."
updated: "2026-12-28"
---

In the hall you are sure of one thing: there was a “minus 1” somewhere. Was it $k + n - 1$, or $k + n$?
A formula learnt by heart fails exactly here. Who remembers the **picture** can count it again in ten seconds.

Here they all stand together, chapter by chapter. For each one:

- **when** it holds, under its name,
- the **wrong one** that lies nearest, and what it forgets,
- **how it is derived**: the figure plays right here,
- its **worked example**, with every step.

First look something up. Then press **Test me**: the formulas are covered, and you say them before you uncover them.

Scope: **GATE 2027**, all of Computer Organisation and Architecture.

## All formulas

:::formulas{#sheet}
:::

## When you are not sure of a formula

**Picture it:** two people quarrel about how many posts a fence needs. Nobody looks into a book. They draw two fields and count: three posts.

Do the same with a formula. Take a case so small that you can count it:

:::machine{#fig-doubt spec="coa-12-doubt" depth="quick"}
:::

**Rule:** draw the smallest case, count it, and keep the version that gives this number.

Good small cases:

1. **Two of everything:** two instructions, two ways, two levels.
2. **The end of the scale:** hit rate 0, or an improved share of 1.
3. **Units:** bits where bits are asked.

::::example{#ex-minus level="medium" title="Where does the 1 belong?" depth="quick"}
A count register has $b$ bits. Is the largest block $2^b$ or $2^b - 1$ units?

:::step{why="The smallest register: one bit. It holds 0 or 1."}
The largest number is 1.
:::

:::step{why="Put b = 1 into both."}
$2^1 = 2$ and $2^1 - 1 = 1$.
:::

:::answer
**$2^b - 1$.** There are $2^b$ patterns, but the first of them is 0.
:::
::::

**Spot it:** two options of a question differ by 1, by a factor of 8, or by the ways of a cache.

:::trick{#trick-differ title="Test where they differ" depth="quick"}
Put one easy number into both versions. Keep it only if the results differ. Then draw that case.

- **Works when:** the case is small enough to count by hand.
- **Fails when:** the small case is a special one. With a single way, lines × ways and lines / ways agree.
- **Example:** 8 lines and 2 ways: 16 sets or 4? Eight lines cannot fill 16 sets.
:::

::::example{#ex-sets view="row" level="easy" title="Divide by the ways, or multiply?" adds="a table with two lines in a row" depth="quick"}
A cache has 8 lines in 2 ways. How many sets has it?

:::step{why="Write the lines down, two in each row. A row is a set."}
4 rows.
:::

:::answer
**4**: lines divided by ways.
:::

:::machine{#fig-ex-sets spec="coa-12-ex-sets" depth="quick"}
:::
::::

::::example{#ex-average view="row" level="medium" title="What does a miss cost?" adds="the end of the scale: nothing is found" depth="quick"}
The cache takes 1 ns, memory 4 ns, and memory is asked only after the cache. Is it $h\,t_c + (1-h)\,t_m$ or $t_c + (1-h)\,t_m$?

:::step{why="Take h = 0. Every access asks the cache in vain, then memory."}
$1 + 4 = 5$ ns.
:::

:::step{why="Put h = 0 into both."}
4 and 5.
:::

:::answer
**$t_c + (1-h)\,t_m$.** The other one is right when both are asked at the same time.
:::

:::machine{#fig-ex-average spec="coa-12-ex-average" depth="quick"}
:::
::::

::::example{#ex-sign view="row" level="gate" title="Target minus what?" adds="a jump to the next line needs no offset" depth="quick"}
Is the offset of a branch “target − branch” or “target − (branch + length)”? PC already points to the next instruction when the offset is added.

:::step{why="The smallest case: a branch to the very next instruction."}
PC is already right, so 0 must be added.
:::

:::step{why="Instructions of 4 bytes, branch at 100, target 104."}
$104 - 100 = 4$, and $104 - (100 + 4) = 0$.
:::

:::answer
**Target − (branch + length).**
:::
::::

:::practice{id="nx-coa-12-02-q01" view="row" title="Which version fits?" depth="quick"}
:::
:::practice{id="nx-coa-12-02-q02" view="row" title="Units decide" depth="quick"}
:::
:::practice{id="nx-coa-12-02-q03" view="row" title="A formula read backwards" depth="quick"}
:::
:::practice{id="nx-coa-12-02-q04" view="row" title="The end of the scale" depth="quick"}
:::
:::practice{id="nx-coa-12-02-q05" view="row" title="The empty loop" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Remember the picture. The formula is the picture written short.
- Read the condition under the name before you put numbers in.
- Two versions in your head? Draw the smallest case and count.
- A case in which both versions agree decides nothing.
- Learn the wrong neighbour too: GATE offers it as an option.
:::

Next: [Every trick, and when it fails](lesson:trick-sheet).
