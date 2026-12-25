---
id: register-allocation
subject: cd
chapter: registers
title: Registers for a block of code
order: 2
prerequisites: [liveness]
pyq_topics: [cd/icg, cd/optimization]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every live range, colouring and count is worked out by _checks/cd/ch13_lessons.py, ch13_tricks.py and ch13_practice.py."
  - "PYQs: src/gate/questions.json (cd/icg, cd/optimization); every key derived again in _checks/cd/ch13_pyqs.py."
  - "Facts checked against Appel, Modern Compiler Implementation, chapter 11, and Cooper and Torczon, Engineering a Compiler, chapter 13."
updated: "2026-12-24"
---

A small hotel has 3 rooms and 30 guests in one month. Is that possible? It depends only on who is there **on the same night**. Guests who never meet can have the same room, one after the other.

A program has fifty variables and a few registers. Liveness told you when each value arrives and when it leaves. Now you give out the rooms.

:::why{#why-register-allocation}
- **The problem:** all variables of a function want to be in registers, and there are far more variables than registers.
- **The obvious way:** give the first few variables a register each, and leave the rest in memory.
- **Where it hurts:** a variable that is used only in the first two lines would block its register until the end. The one in the inner loop, read a million times, lies in slow memory.
- **The idea:** a register belongs to a **value for as long as it is needed**, not to a variable forever. Two values that are never needed together share one.
:::

:::viz{#story-hotel-viz spec="cd-story-hotel" mode="animate"}
:::

:::terms{#terms-register-allocation}
- **Live range:** the lines from the write of a value to its last read. We draw it as a bar.
- **Overlap (interfere):** two values are needed at the same moment.
- **Interference graph:** a point for each value, and a line between two that overlap.
- **Colouring:** giving each point a colour so that joined points differ. Here a colour is a register.
- **Spill:** putting a value into memory for a while, since no register is free.
:::

## Give out the rooms by hand

```
1  t = a + b
2  u = t * 2
3  v = a - 1
4  w = u + v
```

At the start a and b are in registers. At the end only w is needed.

1. **When does each value leave?** b is read last in line 1, t in line 2, a in line 3, u and v in line 4.
2. **Line 1:** a and b hold two registers. b leaves here, so t can take its place.
3. **Line 2:** t leaves, u takes its place.
4. **Line 3:** a leaves, v takes its place.
5. **Line 4:** u and v leave, w takes one of the places.

Six names, and **two registers** were enough. At no moment were more than two values needed.

Notice what made the exchange possible. A line first reads its operands and then writes its result. So the new value can move into the room that becomes free on the same line.

:::world{#world-register-allocation}
- **Gregory Chaitin and colleagues at IBM:** built a compiler around 1980 that gave out registers by colouring a graph. The idea is still taught and used.
- **Exam timetables:** two exams with a common student cannot be at the same time. The times are the colours. It is the same problem.
- **Mobile networks:** neighbouring masts should not disturb each other on one channel. Channels are given out like colours.
:::

## A value lives from its write to its last read

Look for the last line that reads each value. After that line its register is free again.

:::machine{#fig-first spec="cd-13-lives" depth="quick"}
:::

The bar of t ends at the line where the bar of p begins. So p may take the very register of t: a line
**reads its operands first** and writes its result after that.

## Fewest registers without spilling

**Picture it:** how many chairs does a waiting room need? Not one for each patient of the day. As many as there are people at the fullest minute. Find the fullest line, and you have the answer.

**Spot it:** a few lines of code, “minimum number of registers”, “without any spill”.

Walk from the last line to the first and keep one set: what is still needed. Going up past a line,
**remove** the name it writes, then **add** the names it reads.

:::machine{#fig-bars spec="cd-13-bars" depth="quick"}
:::

**Rule:** for code without branches, the answer is the **largest number of values held at one moment**.

::::example{#ex-held level="easy" title="One set, walked upwards" depth="quick"}
How many registers does this code need?
`a = 1` · `b = a + 2` · `c = a * b` · `d = b + c` · `return d`

:::step{why="Start from the end, where nothing is needed any more."}
Before `return d`: {d}. Before `d = b + c`: {b, c}.
:::

:::step{why="c is written here, and a and b are read."}
Before `c = a * b`: {a, b}. Before `b = a + 2`: {a}.
:::

:::answer
Never more than two names: **2 registers**.
:::
::::

:::machine{#fig-held-task spec="cd-13-held-task" depth="quick"}
:::

:::trick{#trick-plus-minus title="Plus one, minus the dead" depth="quick"}
Go down the code with one number. At each line subtract the operands read for the **last** time, then add 1 for the result. The largest number is the answer.

- **Works when:** there are no branches. Start with the number of values that arrive from outside.
- **Fails when:** a result is never read. Add its 1 on that line, then take it off again.
- **Example:** `a = 1`, `b = 2`, `c = a + b`: 1, 2, then $2 - 2 + 1 = 1$.
:::

:::trick{#trick-reuse title="The result takes a dying register" depth="quick"}
If an operand is read for the last time, the result may go into its register. Such a line never raises the count.

- **Works when:** an instruction may write to the register of its own operand, as in `ADD R1, R1, R2`.
- **Fails when:** the operand is read again later. Then the result needs a register of its own.
- **Example:** in `x = c * c`, c dies, so x replaces c.
:::

::::example{#ex-held-chain view="row" level="easy" title="Five names, one register" adds="names cost nothing, only values that overlap do" depth="quick"}
How many registers? `a = 1` · `b = a + 2` · `c = b * 3` · `d = c - 4` · `return d`

:::step{why="Each line reads the only value there is, for the last time."}
Every result takes the register of its operand.
:::

:::answer
**1 register** for four names.
:::

:::machine{#fig-ex-held-chain spec="cd-13-ex-held-chain" depth="quick"}
:::
::::

::::example{#ex-held-twice view="row" level="medium" title="One name, two values" adds="a name that is written again starts a new bar" depth="quick"}
How many registers? `x = 1` · `y = x + 2` · `x = y * y` · `z = x + 3` · `return x + z`

:::step{why="The second write makes a new value. The old one was read for the last time in line 2."}
x has **two bars**, with a gap after line 2.
:::

:::step{why="In the gap only y is held. At the end x and z are held together."}
The numbers are 1, 1, 1, 2.
:::

:::answer
**2 registers.** The two values of x may even sit in different ones.
:::

:::machine{#fig-ex-held-twice spec="cd-13-ex-held-twice" depth="quick"}
:::
::::

::::example{#ex-held-dead view="row" level="medium" title="A result nobody reads" adds="a value that is never read still needs a register to be written into" depth="quick"}
No line may be removed. How many registers? `a = 1` · `b = 2` · `c = a * b` · `return a + b`

:::step{why="c is dead at once, but the instruction must put its result somewhere."}
At line 3, a and b are still needed, so c cannot use their registers.
:::

:::answer
**3 registers**, although at most 2 names are ever live. If the compiler may delete dead code, 2 are enough.
:::

:::machine{#fig-ex-held-dead spec="cd-13-ex-held-dead" depth="quick"}
:::
::::

::::example{#ex-held-branch view="row" level="gate" title="Two branches" adds="the two sides of an if are never held together" depth="quick"}
All values are dead at the end. How many registers?
`p = a + b` · `if p > a` then `q = a * p` · `q = q * q` else `r = b * p` · `s = b + p` · `r = r * s`

:::step{why="Only one side runs, so take the names needed by either side at the test."}
At the test a, b and p are needed: **3**.
:::

:::step{why="Then side: q takes over a dying register. Else side: r and s."}
Then: {a, p}, {q}. Else: {b, p}, then {b, p, r}, then {r, s}.
:::

:::answer
**3 registers.** Never add the two sides together.
:::
::::

:::pyq{id="cse-2013-cs-49" view="row" title="Code with an if at the end" tests="fig-bars,ex-held-branch" depth="quick"}
:::
:::pyq{id="cse-2010-cs-37" view="row" title="Six temporaries" tests="fig-bars,trick-plus-minus" depth="quick"}
:::
:::practice{id="nx-cd-13-02-q01" view="row" title="Seven lines, how many registers?" depth="quick"}
:::
:::practice{id="nx-cd-13-02-q02" view="row" title="Who can share with whom?" depth="quick"}
:::

## Moving code to save registers

**Picture it:** a guest who arrives three days before the wedding needs a room for three nights more. Ask that guest to come on the day before, and the room is free for others. A value should be made just before it is needed.

**Spot it:** “code motion is allowed”, “only two registers”, “minimum number of spills”.

A value that is written early and read late blocks a register in between. Move its line **down**, to just
before the first line that reads it.

:::machine{#fig-move spec="cd-13-move" depth="quick"}
:::

**Rule:** a line may pass another only if neither one writes a name that the other reads or writes.

::::example{#ex-move level="medium" title="A line whose operand lives on" depth="quick"}
Two registers. Save one in `p = 3` · `x = p * 2` · `a = p + 1` · `b = a * p` · `return b + x`.

:::step{why="x is held from line 2, but only the last line reads it."}
After line 3 the values p, x and a are held: **3**.
:::

:::step{why="Line 2 reads only p, and p is needed until line 4 in any case."}
Move `x = p * 2` to just before the return.
:::

:::answer
The numbers become 1, 2, 2, 2: **2 registers** are enough.
:::
::::

:::trick{#trick-late title="Write late, read early" depth="quick"}
Move a line that **reads nothing** (a constant, a load) down to its first reader. Its bar shrinks and no other bar grows.

- **Works when:** the line has no operands, or its operands are needed later anyway.
- **Fails when:** the line reads two values for the last time. Moving it down keeps **both** alive in order to save one.
- **Example:** `b = 2` with its only reader at the end: move it to the end.
:::

::::example{#ex-move-blocked view="row" level="easy" title="A line that is stuck" adds="a line cannot pass a line that reads its result" depth="quick"}
In `a = 4` · `b = 5` · `c = a * a` · `d = b + c` · `return d`, may line 1 move to place 4? May line 2 move to place 3?

:::step{why="Line 3 reads a."}
`a = 4` cannot pass line 3.
:::

:::step{why="Line 3 neither reads nor writes b, and b = 5 reads nothing."}
`b = 5` may pass line 3.
:::

:::answer
**No, and yes.** After the second move one register fewer is held after line 2.
:::

:::machine{#fig-ex-blocked spec="cd-13-ex-blocked" depth="quick"}
:::
::::

::::example{#ex-move-worse view="row" level="medium" title="A move that makes it worse" adds="moving a line down can lengthen the bars of its operands" depth="quick"}
Should `c = a + b` move down past `d = 3` in `a = 1` · `b = 2` · `c = a + b` · `d = 3` · `return c + d`?

:::step{why="c = a + b is the last reader of both a and b."}
Below `d = 3`, the values a, b and d are all held: **3**. Before the move it was 2.
:::

:::answer
**No.** A line that ends two bars should stay early.
:::

:::machine{#fig-ex-worse spec="cd-13-ex-worse" depth="quick"}
:::
::::

::::example{#ex-move-branch view="row" level="gate" title="Into the branch that needs it" adds="a line can move into the only branch that reads its result" depth="quick"}
Two registers, everything dead at the end. Avoid a spill:
`c = a + b` · `d = a * a` · `if c > a` then `y = a * c` else `z = d * d`

:::step{why="At the test, a, c and d are all held."}
As written 3 values are needed.
:::

:::step{why="Only the else side reads d, and a is still there."}
Move `d = a * a` into the else side. At the test only a and c are held.
:::

:::answer
**No spill.** Then: {a, c}, {y}. Else: {a}, {d}, {z}.
:::
::::

:::pyq{id="cse-2013-cs-48" view="row" title="Two registers and code motion" tests="ex-move-branch,trick-late" depth="quick"}
:::
:::practice{id="nx-cd-13-02-q03" view="row" title="The best order of five lines" depth="quick"}
:::

## Colour the interference graph

**Picture it:** you seat people at a few tables, and some pairs must not sit together. Someone with few enemies is easy, there will always be a table. So set the easy ones aside and think about the difficult ones first.

**Spot it:** “interference graph”, “graph colouring”, or code with branches and many overlaps.

Join two variables when one is **written while the other is still needed**. A register is a colour, and
joined nodes must differ.

:::machine{#fig-graph spec="cd-13-graph" depth="quick"}
:::

With $k$ registers, a node with fewer than $k$ neighbours is no problem, so take it off
first and colour it last.

:::machine{#fig-colour spec="cd-13-colour" depth="quick"}
:::

**Rule:** the fewest registers is the fewest colours. A group that is joined all to all needs one colour each.

::::example{#ex-colour level="medium" title="Read the graph from the code" depth="quick"}
`a = 1` · `b = 2` · `c = a + b` · `d = a * c` · `return c - d`. Draw the graph and colour it.

:::step{why="After line 2: a, b. After line 3: a, c. After line 4: c, d."}
Edges: a–b, a–c, c–d.
:::

:::step{why="b and c are never held together, and neither are a and d."}
R1 for a and d, R2 for b and c.
:::

:::answer
**2 registers.**
:::
::::

:::trick{#trick-strike title="Strike out the easy nodes" depth="quick"}
Cross out any node with fewer than $k$ neighbours, then look again. If every node goes, $k$ registers are enough and you never colour anything.

- **Works when:** the question asks “are k enough?”
- **Fails when:** you get stuck and answer “no”. A ring of four with $k = 2$ is stuck at once, yet 2 colours are enough.
- **Example:** a triangle with a tail and $k = 3$: every node goes.
:::

:::trick{#trick-odd-ring title="Triangle, then odd ring" depth="quick"}
Look for a triangle: at least 3 registers. No triangle? Look for a ring with an **odd** number of nodes: still at least 3. With neither, 2 are enough.

- **Works when:** you must decide between 2 and 3.
- **Fails when:** you take 3 as the final answer. Four nodes all joined need 4.
- **Example:** a ring of five needs 3, although no three nodes are joined to each other.
:::

::::example{#ex-colour-square view="row" level="easy" title="Four in a ring" adds="being stuck does not prove that a spill is needed" depth="quick"}
Edges a–b, b–c, c–d, d–a. Are 2 registers enough?

:::step{why="Every node has 2 neighbours, so none has fewer than 2."}
No node is easy. Take one off anyway and go on.
:::

:::answer
**Yes.** a and c get one register, b and d the other.
:::

:::machine{#fig-ex-square spec="cd-13-ex-square" depth="quick"}
:::
::::

::::example{#ex-colour-five view="row" level="medium" title="Five in a ring" adds="an odd ring needs one more colour than its largest group" depth="quick"}
Edges a–b, b–c, c–d, d–e, e–a. How many registers?

:::step{why="Go round the ring and change the colour at every step."}
R1, R2, R1, R2, and the fifth node touches both.
:::

:::answer
**3**, although no more than 2 are joined to each other. Straight code that writes each name once never gives such a graph; code with a loop can.
:::

:::machine{#fig-ex-five spec="cd-13-ex-five" depth="quick"}
:::
::::

::::example{#ex-colour-spill view="row" level="gate" title="The fewest spills" adds="the best node to spill is one that sits in every full group" depth="quick"}
Edges a–b, a–c, b–c, c–d, c–e, d–e, and 2 registers. How many variables must live in memory?

:::step{why="Each triangle needs 3 registers, so each must lose a node."}
The triangles are a, b, c and c, d, e.
:::

:::step{why="c is in both of them."}
Without c only a–b and d–e are left.
:::

:::answer
**1**: put c in memory. Any other choice needs two.
:::

:::machine{#fig-ex-spill spec="cd-13-ex-spill" depth="quick"}
:::
::::

:::practice{id="nx-cd-13-02-q04" view="row" title="Colour six variables" depth="quick"}
:::
:::practice{id="nx-cd-13-02-q05" view="row" title="Four claims about colouring" depth="quick"}
:::

:::proof{#why-most of="the largest number held is enough" depth="deep"}
Go through straight code from the first line and give each new value a free register. Let $m$ be the largest number
held at one moment. When a value begins, at most $m - 1$ others are held at that moment, so one of $m$ registers is free.
A register is given back where its bar ends. So $m$ are enough, and at the fullest moment fewer cannot work.

With branches and loops the bars no longer lie on one line, and the argument breaks: see the ring of five.
:::

:::summary{#summary title="On one screen" depth="quick"}
- A value lives from its write to its last read. Two values share a register if they never overlap.
- From the last line up: remove the name written, add the names read.
- Without branches: registers = the most values held at one moment.
- A result may take the register of an operand that dies on that line.
- With an if, count each side alone.
- Fewer registers: write a value just before its first reader.
- Graph: joined means different. Triangle or odd ring: at least 3.
:::

Next: [the whole subject on one page](lesson:cd-revision), with the tests.
