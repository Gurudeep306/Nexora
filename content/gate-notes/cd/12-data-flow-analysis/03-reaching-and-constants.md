---
id: reaching-and-constants
subject: cd
chapter: data-flow-analysis
title: Reaching definitions and constants
order: 3
prerequisites: [available-expressions]
pyq_topics: [cd/optimization]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every set, value and answer is worked out by _checks/cd/ch12_lessons.py, ch12_tricks.py and ch12_practice.py."
  - "No past question asks this yet; constant propagation is named in the GATE CSE syllabus."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, sections 9.2 to 9.4, and Cooper and Torczon, Engineering a Compiler, chapters 8 to 10."
updated: "2026-12-24"
---

The total on a report is wrong. Who wrote this number? You go back through the versions until you find the last person who changed it. If two departments could have done it, you must suspect both.

A line that reads x has the same question: **which assignment gave x its value?** And if there is only one, and it says `x = 5`, why should the program look x up at all?

:::why{#why-reaching}
- **The problem:** we want to know where a value comes from, and whether it is always the same number.
- **The obvious way:** look for the last line above that writes x.
- **Where it hurts:** “above in the text” is not “before in time”. Through branches and loops the last write may stand in several places, even further down.
- **The idea:** let every assignment send a messenger along the arrows. The messenger stops only where the same variable is written again. Whoever arrives at a line is a possible source.
:::

:::viz{#story-report-viz spec="cd-story-report" mode="animate"}
:::

:::terms{#terms-reaching}
- **Definition:** here it means a line that writes a variable.
- **Reach:** a definition reaches a place if some way leads there without another write of the same variable.
- **Join:** a place where several ways come together.
- **Forward and backward:** facts that travel with the arrows, or against them.
- **Meet:** how the facts of several ways are combined, by ∪ or by ∩.
- **Very busy:** an expression that will be calculated on every way from here.
:::

## Follow two messengers

```
B1: x = 1        (d1)
B2: x = 2        (d2)   only if a test is true
B3: y = x + 3
```

From B1 the program goes to B2 or straight to B3. From B2 it goes to B3.

1. Messenger d1 leaves B1. On the straight way it arrives at B3.
2. On the way through B2 it is stopped, because B2 writes x. There messenger d2 sets out and arrives at B3.
3. So at B3 **two** definitions may be the source of x: d1 and d2.

Is x a constant in B3? One messenger says 1, the other says 2. They disagree, so no.

Now change B2 to `x = 1`. Still two messengers arrive, but both say 1. So x is 1 in B3, whichever way the program came. The compiler may write `y = 4` at once.

You see how the second analysis grows out of the first. **Reaching definitions says who may have written it. Constant propagation asks whether they all wrote the same number.**

:::world{#world-reaching}
- **“Find where this value was set”:** some code editors and security tools follow a value back through the program in this way.
- **Feature switches:** with `DEBUG = 0` known everywhere, the compiler sees that `if (DEBUG)` is never true, and removes the whole part.
- **Security checks:** “can text typed by a user reach this database command?” is a question of reaching.
:::

## A write travels until the next write

Give each line that writes a variable a number: d1, d2, and so on. A definition **reaches** a place if some
path leads there and the variable is **not written again** on the way.

:::machine{#fig-first spec="cd-12-reach-first" depth="quick"}
:::

At B4 two definitions of x arrive, d1 and d3. The reader in B4 may see either of them.

## Which definitions reach here?

**Picture it:** a letter chain. A letter about x is passed on until someone writes a new letter about x. Then the old one ends. A new letter about y does not disturb it at all.

**Spot it:** “reaching definitions”, “which assignments can supply the value of x in this line?”.

A definition of x is stopped only by another definition of **x**. At a join everything comes together.

:::machine{#fig-reach spec="cd-12-reach" depth="quick"}
:::

**Rule:** `IN[B]` is the **union** of the OUTs before B, and `OUT[B] = GEN[B] ∪ (IN[B] − KILL[B])`. Start with
empty sets.

::::example{#ex-reach level="easy" title="One side writes x again" depth="quick"}
B1: d1 `x = 1`, leads to B2 and B3. B2: d2 `x = 2`. B3: d3 `y = x`. Both lead to B4: d4 `z = x`.

:::step{why="d2 writes x again, so d1 ends in B2."}
`OUT[B2]` = {d2} and `OUT[B3]` = {d1, d3}.
:::

:::step{why="Any path is enough, so take the union."}
`IN[B4]` = {d1, d2, d3}.
:::

:::answer
x in d4 can come from **d1 or d2**. In d3 it can only come from d1.
:::
::::

Your turn. Number the six writes d1 to d6 from the top:

```
B1: x = 1; y = 2     → B2 B3
B2: x = y            → B4
B3: y = x; y = y + 1 → B4
B4: z = x + y
```

:::machine{#fig-reach-task spec="cd-12-reach-task" depth="quick"}
:::

:::trick{#trick-last-write title="The last write of a block wins" depth="quick"}
For each block and each variable only the **last** write leaves the block. All other definitions of that variable stop there, also those from other blocks.

- **Works when:** you want GEN and KILL without going line by line.
- **Fails when:** you ask for a place **inside** the block. Then take the last write before that place.
- **Example:** `a = 1` · `b = a` · `a = b + 1`: d2 and d3 leave, d1 does not.
:::

::::example{#ex-reach-block view="row" level="easy" title="Four writes in one block" adds="only the last write of each variable leaves a block" depth="quick"}
d1 `a = 1` · d2 `b = a` · d3 `a = b + 1` · d4 `a = a * 2`. What is GEN?

:::step{why="a is written three times, the last time by d4."}
d1 and d3 end inside the block.
:::

:::answer
GEN = {d2, d4}.
:::

:::machine{#fig-ex-reach-block spec="cd-12-ex-reach-block" depth="quick"}
:::
::::

::::example{#ex-reach-join view="row" level="medium" title="Two definitions, one value" adds="reaching definitions tell where a value comes from, not what it is" depth="quick"}
B1: `x = 4`. B2: `y = 1`. B3: `x = 4` · `y = 2`. B4: `z = x + y`. How many definitions of x reach B4? Is x a constant there?

:::step{why="Through B2 comes the x of B1, through B3 its own."}
**Two** definitions of x arrive.
:::

:::step{why="Both write the same number."}
x is 4 on every path.
:::

:::answer
Two definitions, and x is still the constant 4. y is not: it is 1 or 2.
:::

:::machine{#fig-ex-reach-join spec="cd-12-ex-reach-join" depth="quick"}
:::
::::

::::example{#ex-reach-loop view="row" level="gate" title="Back to the head of the loop" adds="the arrow back brings definitions that stand later in the text" depth="quick"}
B1: d1 `i = 1` · d2 `j = 2`. B2: d3 `k = i + j`, leads to B3 and B4. B3: d4 `i = k`, leads back to B2. B4: d5 `j = i`.
How many definitions reach the start of B2?

:::step{why="The arrow from B1."}
d1 and d2.
:::

:::step{why="The arrow from B3. Here d1 has been replaced by d4."}
d2, d3 and d4.
:::

:::answer
**4**: {d1, d2, d3, d4}.
:::

:::machine{#fig-ex-reach-loop spec="cd-12-ex-reach-loop" depth="quick"}
:::
::::

:::practice{id="nx-cd-12-03-q01" view="row" title="Definitions at the join" depth="quick"}
:::
:::practice{id="nx-cd-12-03-q02" view="row" title="Which line can supply x?" depth="quick"}
:::

## Constant propagation

**Picture it:** two witnesses come into a room. If both say “it was 5 o'clock”, you write down 5. If one says 5 and the other 6, you write “not sure”. And once you are not sure, a third witness cannot change that.

**Spot it:** “constant propagation”, “which variables are constant at this point?”.

**Folding** computes `3 + 4` while compiling. **Propagation** carries the 7 to the lines that read it, which
allows more folding. For each variable keep one of three things: `?` (no path yet), a **number**, or `✕` (not a constant).

:::machine{#fig-values spec="cd-12-values" depth="quick"}
:::

**Rule:** at a join, equal numbers stay and different numbers become ✕. A `?` gives way to anything. ✕ stays ✕.

::::example{#ex-const level="medium" title="Three variables at a join" depth="quick"}
B1: `a = 3` · `b = 4`, leads to B2 and B3. B2: `b = a + 1`. B3: `a = b`. Both lead to B4: `c = a + b`.

:::step{why="B2 computes 3 + 1."}
After B2: a = 3, b = 4.
:::

:::step{why="B3 copies the 4."}
After B3: a = 4, b = 4.
:::

:::step{why="a is 3 on one path and 4 on the other. b is 4 on both."}
Before B4: a = ✕, b = 4.
:::

:::answer
b may be replaced by 4. a and c are not constants.
:::
::::

Your turn:

```
B1: a = 2; b = 5       → B2, B3
B2: b = a + 3; c = 1   → B4
B3: a = 2; c = 2       → B4
B4: d = a + b
```

:::machine{#fig-const-task spec="cd-12-const-task" depth="quick"}
:::

:::trick{#trick-meet-first title="Meet first, compute after" depth="quick"}
At a join settle each variable **alone**, then run the lines of the block. Never carry a sum over the join in your head.

- **Works when:** you follow the standard analysis, as exams do.
- **Fails when:** you are asked what is true in a real run. There a sum can be constant although its parts are not.
- **Example:** x is 2 or 3 and y is 3 or 2: both become ✕, and so does x + y.
:::

::::example{#ex-const-line view="row" level="easy" title="Line by line" adds="one unknown operand is enough to lose the result" depth="quick"}
`n = 4` · `m = n * 2` · `k = m + u` · `p = m - n`, and nothing is known about u. Which variables are constants?

:::step{why="Each number is put in where the name is read."}
n = 4, m = 8, p = 4.
:::

:::step{why="u is ✕ from the start."}
k = ✕.
:::

:::answer
n, m and p.
:::

:::machine{#fig-ex-const-line spec="cd-12-ex-const-line" depth="quick"}
:::
::::

::::example{#ex-const-branch view="row" level="medium" title="A branch that never runs" adds="the plain analysis believes that both sides of an if can run" depth="quick"}
`flag = 0` · `x = 1` · `if flag > 0` then `x = 2`. After the if, does the plain analysis say that x is 1?

:::step{why="It follows both arrows, although flag > 0 is false for sure."}
1 meets 2.
:::

:::answer
**No, it says ✕.** That is safe, only less sharp: x is 1 in every run. *Conditional* constant propagation skips the arrow that cannot be taken, and finds the 1.
:::
::::

::::example{#ex-const-sum view="row" level="medium" title="The sum is the same, but …" adds="the analysis can miss a value that is constant in every run" depth="quick"}
B2: `a = 2` · `b = 3`. B3: `a = 3` · `b = 2`. Both lead to B4: `s = a + b`. Is s a constant for the analysis?

:::step{why="Each variable meets alone: 2 with 3, and 3 with 2."}
a = ✕ and b = ✕.
:::

:::answer
**No**, although s is 5 in every run. The answer is safe but not complete.
:::

:::machine{#fig-ex-const-sum spec="cd-12-ex-const-sum" depth="quick"}
:::
::::

::::example{#ex-const-loop view="row" level="gate" title="A loop that keeps its value" adds="starting from ? finds constants that survive a loop" depth="quick"}
B1: `x = 1` · `i = 0`. B2: `x = 2 - x` · `i = i + 1`, leads to B2 and B3. B3: `y = x`. Which are constants in B3?

:::step{why="In the first round the arrow back still says ?, so x = 1 enters B2."}
`2 - 1` is 1 again. Round 2: 1 meets 1.
:::

:::step{why="i enters with 0 and comes back with 1."}
i = ✕.
:::

:::answer
x = 1 and y = 1. If the arrow back had started with ✕, x would have been lost.
:::

:::machine{#fig-ex-const-loop spec="cd-12-ex-const-loop" depth="quick"}
:::
::::

:::practice{id="nx-cd-12-03-q03" view="row" title="The value after the join" depth="quick"}
:::
:::practice{id="nx-cd-12-03-q04" view="row" title="What stays constant in the loop?" depth="quick"}
:::

## Which way, and which meet?

**Picture it:** “Has everybody eaten?” and “Will somebody still eat?” are two different questions. One looks back, the other ahead. One needs all, the other only one. These two choices make four questions, and each has its own analysis.

**Spot it:** “forward or backward?”, “union or intersection?”, “match the analysis”.

Two choices make four analyses. Choose them here and watch the arrows turn.

:::machine{#fig-four spec="cd-12-four" depth="quick"}
:::

| | **some path** (∪, start empty) | **every path** (∩, start full) |
|---|---|---|
| **forward** | reaching definitions | available expressions |
| **backward** | live variables | very busy expressions |

An expression is **very busy** if every path will compute it before an operand is written.

**Rule:** a question about the **past** runs forward. A question about the **future** runs backward.

::::example{#ex-four level="easy" title="Place a new analysis" depth="quick"}
“Has x been written on every path to this line?” Direction, and meet?

:::step{why="“Has been” speaks about what lies behind."}
Forward.
:::

:::step{why="“On every path” leaves no exception."}
Intersection, and the sets start full.
:::

:::answer
Forward with ∩, like available expressions.
:::
::::

:::trick{#trick-two-words title="Two words place the analysis" depth="quick"}
Look for the **tense** and for **some or every**. “Will be read” is the future: backward. “Was computed” is the past: forward. “May” means ∪, “must” means ∩.

- **Works when:** the analysis is described, also one you have never seen.
- **Fails when:** you go by the arrow you follow with your finger. Liveness asks forward but its sets flow backward.
- **Example:** “may be read later”: backward, ∪, so live variables.
:::

::::example{#ex-four-match view="row" level="easy" title="Match four descriptions" adds="the name of the analysis follows from two words of its description" depth="quick"}
(1) may still be read, (2) every path has computed it, (3) may have come from this line, (4) every path will compute it.

:::step{why="1 and 4 speak about the future, 2 and 3 about the past."}
Backward: 1, 4. Forward: 2, 3.
:::

:::answer
1 live, 2 available, 3 reaching, 4 very busy.
:::
::::

::::example{#ex-four-busy view="row" level="medium" title="Every path will compute it" adds="a very busy expression can be computed once, before the branch" depth="quick"}
B1: `x = 1`, leads to B2 (`y = a * b`) and B3 (`z = a * b` · `a = 2`). Is `a * b` very busy after B1?

:::step{why="B3 writes a only after it has computed a * b."}
Both branches compute it with the present a and b.
:::

:::answer
**Yes.** Compute it once in B1: the code gets **shorter**, though no run gets faster.
:::

:::machine{#fig-ex-four-busy spec="cd-12-ex-four-busy" depth="quick"}
:::
::::

::::example{#ex-four-start view="row" level="gate" title="Full or empty at the start?" adds="the meet decides the start value: union empty, intersection full" depth="quick"}
B2 (`x = x + 1`) leads to itself and to B3 (`y = a * b`). Is `a * b` very busy after B2? What happens with an empty start?

:::step{why="OUT[B2] = IN[B2] ∩ IN[B3], and B2 leaves a and b alone."}
Empty start: ∅ ∩ {a*b} = ∅ for ever.
:::

:::answer
**Yes**: every path that leaves the loop computes it. Only the **full** start finds it.
:::

:::machine{#fig-ex-four-start spec="cd-12-ex-four-start" depth="quick"}
:::
::::

:::practice{id="nx-cd-12-03-q05" view="row" title="Match direction and meet" depth="quick"}
:::
:::practice{id="nx-cd-12-03-q06" view="row" title="Three analyses on one graph" depth="quick"}
:::

:::proof{#why-safe of="the constants that are found are really constant" depth="deep"}
A value only falls: from `?` to a number, from a number to `✕`. Each variable falls at most twice in
each block, so the rounds end.

Now take a real run that arrives at a place, and suppose the analysis gives x the number $c$ there. The last line that wrote x
read operands which, by the same argument on a shorter run, had the numbers the analysis gave them. So it wrote the
number that the analysis computed. Meets on the way can only keep that number or fall to ✕. So x is $c$.

The other direction is false, as `a + b` with 2 + 3 and 3 + 2 shows.
:::

:::summary{#summary title="On one screen" depth="quick"}
- A definition reaches a place if some path leads there without another write of the same variable.
- Reaching: forward, ∪, start empty. Only the last write leaves a block.
- Constants: ? then a number then ✕. Equal numbers stay, different ones become ✕.
- Meet each variable alone, then compute.
- Past: forward. Future: backward. Some path: ∪, empty. Every path: ∩, full.
- Live, reaching: some. Available, very busy: every.
:::

Next: [registers for one expression](lesson:expression-registers).
