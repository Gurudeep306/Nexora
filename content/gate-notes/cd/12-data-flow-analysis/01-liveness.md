---
id: liveness
subject: cd
chapter: data-flow-analysis
title: Live variables
order: 1
prerequisites: [basic-blocks]
pyq_topics: [cd/optimization]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every set, path and answer is worked out by _checks/cd/ch12_lessons.py, ch12_tricks.py and ch12_practice.py."
  - "PYQs: src/gate/questions.json (cd/optimization); every key derived again in _checks/cd/ch12_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 9.2, and Cooper and Torczon, Engineering a Compiler, chapters 8 and 9."
updated: "2026-12-24"
---

You clear your desk. A note says “call Asha at 5”. It is 4, so you keep it. Another says “buy milk”, and the milk is in the fridge already. Into the bin. For each note you asked one thing: **will I still need it?**

A compiler asks this about every value, at every line. In one block that is easy. But programs have branches and loops, and the answer lies further on, behind crossings. This chapter is about questions whose answer must **travel along the arrows**.

:::why{#why-liveness}
- **The problem:** a processor has few registers. A value that nobody reads again should give its place free, and one that is still needed must stay.
- **The obvious way:** follow every possible way from this line onward and look for a read.
- **Where it hurts:** with 20 branches in a row there are more than a million ways, and with a loop there is no end to them.
- **The idea:** let each block ask only its **neighbours**. “What do you still need when you start?” If the blocks pass these answers on until nothing changes, everybody knows, without following a single whole way.
:::

:::viz{#story-desk-viz spec="cd-story-desk" mode="animate"}
:::

:::terms{#terms-liveness}
- **Read and write:** `x = y + 1` reads y and writes x.
- **Live:** somebody may still read this value. **Dead:** nobody will.
- **Path:** one possible way along the arrows of the flow graph.
- **IN and OUT:** what is true at the entrance of a block, and at its exit.
- **Union (∪):** everything that is in at least one of the sets.
- **Data-flow analysis:** working out facts by passing sets along the arrows until they stay the same.
:::

## Walk backwards through three lines

```
1  t = a + b
2  u = t * 2
3  return u + a
```

The question looks at the future. So the last line is the best place to begin, because there the future is short.

1. **After line 3** nothing is needed. The set is empty.
2. **Before line 3:** it reads u and a. Needed: `{u, a}`.
3. **Before line 2:** it writes u. So the u of before is worthless: take u out. It reads t: put t in. Needed: `{a, t}`.
4. **Before line 1:** it writes t, take it out. It reads a and b, put them in. Needed: `{a, b}`.

One small step per line: **take out what is written, put in what is read.** You never looked further than one line.

What about a branch? Suppose two blocks come after this one. The left one needs x, the right one y.

You do not know which way the program takes. So keep both: `{x, y}`. You would rather keep a note too long than throw away one you need.

:::world{#world-liveness}
- **Editor warnings:** “the value assigned to `x` is never used” is the answer of a liveness analysis. Often it points to a real mistake.
- **Register allocation:** every compiler that keeps variables in registers needs to know when a register becomes free. That is Chapter 13.
- **Garbage collectors:** can free an object earlier if the variable that pointed to it is dead.
:::

## A value is live while somebody may still read it

A variable x is **live** at a place if some path from there **reads x before it writes x**. Otherwise x
is dead there.

:::machine{#fig-first spec="cd-12-first" depth="quick"}
:::

Two things to notice. The question looks **forward**, to what comes later. And **one** path with a read
is enough, whatever the other paths do.

## Is this variable live here?

**Picture it:** you stand in a corridor with a full water bottle and wonder whether to carry it on.

If on **some** way somebody will drink before it is refilled, keep it. If on every way it is refilled first or nobody drinks, pour it out.

**Spot it:** “live at the end of B2”, “live at statement S”, a few variables and one or two places.

Stand at the place and walk along every arrow. On each path stop at the first line that touches x.

:::machine{#fig-walk spec="cd-12-walk" depth="quick"}
:::

**Rule:** the first touch is a **read**: live. It is a **write**, or the program ends: this path says
nothing. No path with a read: dead.

::::example{#ex-live level="easy" title="Three places, one variable" depth="quick"}
`a = 5` · `b = a + 1` · `a = b * 2` · `print a`. Is a live after line 1, after line 2, after line 3?

:::step{why="Line 2 is the first to touch a, and it reads it."}
After line 1: **live**.
:::

:::step{why="Line 3 is the next to touch a, and it writes it without reading it."}
After line 2: **dead**. The 5 is never needed again.
:::

:::answer
After line 3, `print a` reads it: **live**. So: yes, no, yes.
:::
::::

:::trick{#trick-first-touch title="Only the first touch counts" depth="quick"}
For each path, look for the **first** line with x in it and forget the rest. A line such as `x = x + 1` counts as a read, because its operands are read first.

- **Works when:** the question names a variable and a place.
- **Fails when:** you stop after one path that says dead. Try every arrow, also the one that leads back.
- **Example:** before `x = x + 1` x is live. Before `x = y + 1` it is dead.
:::

::::example{#ex-live-same view="row" level="easy" title="A line that reads and writes x" adds="the read of a line comes before its write" depth="quick"}
B2 is `x = x + 1` · `y = x`, and B3 is `print y`. Is x live before B2? After B2?

:::step{why="The operands are read before the result is written."}
Before B2 the first touch of x is a read.
:::

:::step{why="B3 only reads y."}
After B2 nobody touches x.
:::

:::answer
**Live before, dead after.**
:::

:::machine{#fig-ex-live-same spec="cd-12-ex-live-same" depth="quick"}
:::
::::

::::example{#ex-live-paths view="row" level="medium" title="One path writes, one goes past" adds="a write on one path does not protect the other path" depth="quick"}
After B1 the program goes to B2 (`x = 0`) or to B3 (`y = 4`). Both lead to B4 (`z = x + y`). Is x live after B1?

:::step{why="B2 writes x first."}
The path through B2 says nothing.
:::

:::step{why="B3 does not touch x, and then B4 reads it."}
The path through B3 has a read.
:::

:::answer
**Live.** One path is enough.
:::

:::machine{#fig-ex-live-paths spec="cd-12-ex-live-paths" depth="quick"}
:::
::::

::::example{#ex-live-loop view="row" level="gate" title="The read lies behind you" adds="in a loop the reader can stand earlier in the text" depth="quick"}
B2 is `a = k + 2` · `k = a * 3` and leads to B2 and B3. B3 is `print a`. Which of a and k are live after B2? Which before it?

:::step{why="The arrow back to B2 meets a = k + 2, which reads k. B3 reads a."}
After B2: **a and k**.
:::

:::step{why="B2 writes a before anyone reads it, and it reads k in the same line."}
Before B2: only **k**.
:::

:::answer
After: {a, k}. Before: {k}. No line **below** B2 reads k, and still k is live.
:::

:::machine{#fig-ex-live-loop spec="cd-12-ex-live-loop" depth="quick"}
:::
::::

:::pyq{id="cse-2015-1-cs-50" view="row" title="Live at two statements at once" tests="fig-walk,trick-first-touch" depth="quick"}
:::
:::practice{id="nx-cd-12-01-q01" view="row" title="Which are live after the loop body?" depth="quick"}
:::

## Compute IN and OUT for every block

**Picture it:** a rumour runs through a village, from house to house. After a few evenings nobody hears anything new. Then you can stop, for one more evening would change nothing. The sets of the blocks settle in the same way.

**Spot it:** a flow graph and a table of `IN[B]` and `OUT[B]`, or “live at the exit of every block”.

`USE[B]` holds the names that B reads **before** it writes them. `DEF[B]` holds the names it writes.
Then

$$OUT[B] = \bigcup_{S \text{ after } B} IN[S] \qquad IN[B] = USE[B] \cup (OUT[B] - DEF[B])$$

Begin with empty sets and take the blocks **from the last to the first**.

:::machine{#fig-rounds spec="cd-12-rounds" depth="quick"}
:::

**Rule:** repeat until a whole round changes nothing. OUT collects from the blocks **after** B, never from those before it.

::::example{#ex-rounds level="medium" title="A block that leads to itself" depth="quick"}
B1: `p = 1` · `q = 2`. B2: `r = p + q` · `p = r`, leads to B2 and B3. B3: `print p`.

:::step{why="B2 reads p and q before it writes anything to them. It writes r and p."}
USE = {p, q} and DEF = {p, r} for B2.
:::

:::step{why="At first only B3 sends something: IN[B3] = {p}."}
`OUT[B2]` = {p}, so `IN[B2]` = {p, q} ∪ ({p} − {p, r}) = {p, q}.
:::

:::step{why="B2 comes after itself, so its new IN flows into its own OUT."}
Second round: `OUT[B2]` = {p, q}. `IN[B2]` stays {p, q}.
:::

:::answer
`OUT[B1]` = `OUT[B2]` = {p, q} and `IN[B1]` = ∅.
:::
::::

Now this one, with your own hands:

```
B1: a = b + c      → B2, B3
B2: d = a + 1      → B4
B3: d = c; b = 2   → B4
B4: e = b * d
```

:::machine{#fig-live-task spec="cd-12-live-task" depth="quick"}
:::

:::trick{#trick-one-name title="Test one name, not whole sets" depth="quick"}
With four options, find a name on which they **differ**, and ask only for that name: is it live there? Each answer strikes out options.

- **Works when:** the options are full tables.
- **Fails when:** the question asks for a number or for your own sets. Then compute them.
- **Example:** two options differ in j after B2. Follow j from B2: a read comes first, so strike the option without j.
:::

:::trick{#trick-use-inside title="USE is always inside IN" depth="quick"}
Whatever comes later, every name of `USE[B]` is in `IN[B]`. So it is also in the OUT of **every block before B**. Strike options without computing.

- **Works when:** you can read USE from the code.
- **Fails when:** the block writes the name before it reads it. Such a name is not in USE.
- **Example:** B4 reads d and e. Then d and e are in OUT of every block that leads to B4.
:::

::::example{#ex-rounds-block view="row" level="easy" title="USE and DEF of one block" adds="a name can be read in a block and still not be in USE" depth="quick"}
B is `a = b + c` · `d = a * e` · `b = 2`, and after it {a, b} is needed. Find `IN[B]`.

:::step{why="a is read in line 2, but line 1 has written it."}
USE = {b, c, e}, DEF = {a, b, d}.
:::

:::step{why="Both names of OUT are written in B."}
OUT − DEF = ∅.
:::

:::answer
IN = {b, c, e}. Here b is in USE **and** in DEF.
:::

:::machine{#fig-ex-rounds-block spec="cd-12-ex-rounds-block" depth="quick"}
:::
::::

::::example{#ex-rounds-diamond view="row" level="medium" title="Two branches meet" adds="without a loop, one round from the end is enough" depth="quick"}
B1: `a = 1` · `b = 2`. B2: `c = a`. B3: `c = b` · `b = 3`. Both lead to B4: `d = b + c`.

:::step{why="B4 reads b and c, so both are needed after B2 and B3."}
`IN[B2]` = {a, b} and `IN[B3]` = {b}.
:::

:::step{why="OUT is the union over the two branches."}
`OUT[B1]` = {a, b}.
:::

:::answer
`IN[B1]` = ∅: the program reads nothing that it did not write.
:::

:::machine{#fig-ex-rounds-diamond spec="cd-12-ex-rounds-diamond" depth="quick"}
:::
::::

::::example{#ex-rounds-loop view="row" level="gate" title="The loop needs a second round" adds="a set computed before the loop is closed may still grow" depth="quick"}
B1: `x = u + v`, leads to B2 and B3. B2: `u = x + w`, leads back to B1. B3: `y = x`. Find `OUT[B2]` and `OUT[B1]`.

:::step{why="In the first round IN[B1] is still empty when B2 is visited."}
Round 1: `IN[B2]` = {w, x}, `OUT[B1]` = {w, x}, `IN[B1]` = {u, v, w}.
:::

:::step{why="Now B2 hears that B1 needs u, v and w."}
Round 2: `OUT[B2]` = {u, v, w}, so `IN[B2]` = {v, w, x}.
:::

:::answer
`OUT[B2]` = {u, v, w} and `OUT[B1]` = {v, w, x}. After one round v would be missing.
:::

:::machine{#fig-ex-rounds-loop spec="cd-12-ex-rounds-loop" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-35" view="row" title="Four blocks with a loop" tests="fig-rounds,trick-use-inside" depth="quick"}
:::
:::pyq{id="cse-2023-cs-27" view="row" title="Live at the exit of every block" tests="fig-rounds,trick-one-name" depth="quick"}
:::
:::practice{id="nx-cd-12-01-q02" view="row" title="How many are live at the exit?" depth="quick"}
:::
:::practice{id="nx-cd-12-01-q03" view="row" title="Which sets are right?" depth="quick"}
:::

## The equations themselves

**Picture it:** you hand a bag to someone at the door. What leaves your hand is what arrives in theirs, no more and no less. Between two lines that follow each other there is only such a door.

**Spot it:** no numbers, only “which relation holds between IN and OUT?”.

Inside a block no other statement runs between S1 and S2. The place after S1 **is** the place before S2.

:::machine{#fig-two spec="cd-12-two" depth="quick"}
:::

**Rule:** `OUT(S1) = IN(S2)`. For one statement, `IN(S) = USE(S) ∪ (OUT(S) − DEF(S))`: **remove first, then add**.

::::example{#ex-eq level="medium" title="The order of remove and add" depth="quick"}
S is `x = x + y` and OUT(S) = {x, z}. Compare the right equation with (OUT ∪ USE) − DEF.

:::step{why="Remove x, which S writes. Then add x and y, which S reads."}
IN(S) = {x, y} ∪ {z} = {x, y, z}.
:::

:::step{why="Here the x that S reads is thrown away with the old one."}
(OUT ∪ USE) − DEF = {y, z}.
:::

:::answer
The second form loses **x**, although S reads it.
:::
::::

:::trick{#trick-gap title="No gap, no change" depth="quick"}
Two places with nothing between them have the same live set. Any option that adds a set to it claims that something happened there.

- **Works when:** S2 is the only thing that can follow S1.
- **Fails when:** S1 has two successors. Then OUT(S1) is the union of their INs.
- **Example:** OUT(S1) = IN(S2) ∪ OUT(S2) is wrong: a name written by S2 may be live only after it.
:::

:::trick{#trick-break title="Break an equation with two short lines" depth="quick"}
To refute an option, let S2 write a name that is needed later, or let S1 read a name that nobody needs later. Then compute both sides.

- **Works when:** the option is false. One example settles it.
- **Fails when:** the two sides agree. That proves nothing.
- **Example:** `a = b`, `c = a`: b is in USE(S1) and dead after S1.
:::

::::example{#ex-eq-outs view="row" level="easy" title="OUT(S2) does not belong there" adds="what S2 writes can be live after it and dead before it" depth="quick"}
Refute OUT(S1) = IN(S2) ∪ OUT(S2) with `a = 1` · `b = a`, where b is needed later.

:::step{why="S2 writes b and reads a."}
IN(S2) = {a}, so OUT(S1) = {a}.
:::

:::answer
The option gives {a, **b**}. But b has no value yet that anyone needs.
:::

:::machine{#fig-ex-eq-outs spec="cd-12-ex-eq-outs" depth="quick"}
:::
::::

::::example{#ex-eq-use view="row" level="medium" title="What S1 reads may be dead after it" adds="USE(S1) belongs to IN(S1), not to OUT(S1)" depth="quick"}
Refute OUT(S1) = USE(S1) ∪ IN(S2) with `a = b` · `c = a`, where c is needed later.

:::step{why="Only a is read by S2, and c is written by it."}
OUT(S1) = IN(S2) = {a}.
:::

:::answer
The option gives {a, **b**}, but nobody reads b after S1.
:::

:::machine{#fig-ex-eq-use spec="cd-12-ex-eq-use" depth="quick"}
:::
::::

::::example{#ex-eq-same view="row" level="gate" title="IN = OUT does not mean “does nothing”" adds="equal sets say nothing about the values" depth="quick"}
If IN(S) = OUT(S), must S leave every live variable unchanged?

:::step{why="Try a statement that reads the name it writes."}
S: `x = x + 1` with OUT(S) = {x}. Then IN(S) = {x} ∪ ({x} − {x}) = {x}.
:::

:::answer
**No.** The sets are equal and x has a new value. A set holds names, not values.
:::
::::

:::pyq{id="cse-2021-2-cs-38" view="row" title="Two statements in a row" tests="fig-two,trick-gap,trick-break" depth="quick"}
:::
:::practice{id="nx-cd-12-01-q04" view="row" title="Which relations always hold?" depth="quick"}
:::
:::practice{id="nx-cd-12-01-q05" view="row" title="Walk back through three lines" depth="quick"}
:::

## What liveness is used for

**Picture it:** a car park with 3 places serves 30 cars a day, because they are not there at the same time. To know whether 3 are enough, you need arrival and departure of each car. Liveness gives these two times for every value.

**Spot it:** “which analysis is used for register assignment?”, “which lines are dead code?”.

From its write to its last read a value needs a place. Two values that are never live together can share
one register.

:::machine{#fig-bars spec="cd-12-bars" depth="quick"}
:::

The second use: a line whose result is **not live right after it** is dead code.

:::machine{#fig-sweep spec="cd-12-sweep" depth="quick"}
:::

**Rule:** liveness serves **register allocation** and **dead code elimination**. Constant folding and
strength reduction do not need it.

::::example{#ex-uses level="easy" title="Remove what nobody reads" depth="quick"}
`x = 5` · `y = x + 1` · `x = 7` · `print x`. Which lines can go?

:::step{why="Nobody reads y after line 2."}
Line 2 goes.
:::

:::step{why="Line 2 was the only reader of the first x. The next touch of x is a write."}
Now line 1 goes too.
:::

:::answer
`x = 7` · `print x` are left.
:::
::::

:::trick{#trick-dead-line title="Look right after the write" depth="quick"}
Is `x = …` useless? Ask one thing: is x live **just after** this line? If not, remove it, then ask again for the lines that fed it.

- **Works when:** the line only computes a value.
- **Fails when:** the line does more, such as a call that prints or a store to memory. It must stay.
- **Example:** `x = 1` followed by `x = 2`: the first line goes.
:::

::::example{#ex-use-share view="row" level="easy" title="Who shares with whom?" adds="sharing needs only that two bars never overlap" depth="quick"}
`a = 1` · `b = a + 1` · `c = 3` · `return b * c`. Which pairs can share a register?

:::step{why="a is read for the last time in line 2, where b is written. c comes later still."}
a overlaps with neither b nor c.
:::

:::step{why="Both are read in the last line."}
b and c overlap.
:::

:::answer
**a with b, or a with c.** Never b with c. Two registers are enough.
:::

:::machine{#fig-ex-use-share spec="cd-12-ex-use-share" depth="quick"}
:::
::::

::::example{#ex-use-chain view="row" level="medium" title="One dead line kills the next" adds="one pass over the code may not be enough" depth="quick"}
Only d is needed at the end: `a = x * x` · `b = a + 1` · `c = b * 2` · `d = x + 1`. How many lines are left?

:::step{why="c is not live after line 3."}
Line 3 goes. It was the only reader of b.
:::

:::step{why="The same happens to b, and then to a."}
Line 2 goes, then line 1.
:::

:::answer
**1 line:** `d = x + 1`.
:::

:::machine{#fig-ex-use-chain spec="cd-12-ex-use-chain" depth="quick"}
:::
::::

::::example{#ex-use-entry view="row" level="medium" title="Read before it has a value" adds="a local variable that is live at the very start may be read without a value" depth="quick"}
B1: `a = 1`, then B2 (`x = a`) or straight to B3 (`print x`). What does it mean that x is live before B1?

:::step{why="B1 goes to B3 directly, and B3 reads x."}
On this path nothing has written x.
:::

:::answer
`IN` of the first block holds **x**: x may be used without a value. Compilers use this for their warning.
:::

:::machine{#fig-ex-use-entry spec="cd-12-ex-use-entry" depth="quick"}
:::
::::

::::example{#ex-use-loop view="row" level="gate" title="A counter that nobody needs" adds="live does not mean useful" depth="quick"}
B2 is `i = i + 1` · `s = s * 2` and leads to B2 and B3. B3 prints s. Does liveness find that `i = i + 1` is useless?

:::step{why="The arrow back leads to i = i + 1, which reads i."}
i is live after B2, so the line is not dead by our rule.
:::

:::answer
**No.** The line keeps itself alive. Its removal needs a stronger test: does the value ever reach something that is printed?
:::

:::machine{#fig-ex-use-loop spec="cd-12-ex-use-loop" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-3" view="row" title="What is live-variable analysis for?" tests="fig-bars,fig-sweep" depth="quick"}
:::
:::practice{id="nx-cd-12-01-q06" view="row" title="How many lines survive?" depth="quick"}
:::
:::practice{id="nx-cd-12-01-q07" view="row" title="Four claims about dead and live" depth="quick"}
:::

:::proof{#why-stops of="the rounds end with the right sets" depth="deep"}
Sets only grow from round to round, and there are finitely many names, so the rounds end.

**Nothing is too much.** A name enters `IN[B]` either because B reads it first, or because it is in
`OUT[B]` and B does not write it. Follow it back in this way and you have a path to a read.

**Nothing is missing.** If a path of $k$ blocks leads to a read, the last block has the name in its IN
after round 1, and each further round carries it at least one block back. The rounds stop only when
nothing moves, so it has arrived.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Live: some path reads x before it writes x. The first touch decides.
- `OUT[B]` is the union of the INs of the blocks after B.
- `IN[B] = USE[B] ∪ (OUT[B] − DEF[B])`. Remove, then add.
- Start with empty sets, go from the last block to the first, stop when a round changes nothing.
- In a row: `OUT(S1) = IN(S2)`.
- Options differ in one name? Test that name.
- Used for register allocation and dead code elimination.
:::

Next: [available expressions](lesson:available-expressions), the same method with *every* path in place of *some* path.
