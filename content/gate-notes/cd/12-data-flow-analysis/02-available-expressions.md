---
id: available-expressions
subject: cd
chapter: data-flow-analysis
title: Available expressions
order: 2
prerequisites: [liveness]
pyq_topics: [cd/optimization]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every set, value and answer is worked out by _checks/cd/ch12_lessons.py, ch12_tricks.py and ch12_practice.py."
  - "PYQs: src/gate/questions.json (cd/optimization); every key derived again in _checks/cd/ch12_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, sections 9.1 and 9.2, and Cooper and Torczon, Engineering a Compiler, chapters 8 to 10."
updated: "2026-12-24"
---

You arrive at a friend's house and wonder whether to cook. If dinner is ready **whichever** of the flatmates came home first, you need not. If only one of them would have cooked, you cannot rely on it.

In the last lesson one possible way was enough to keep a value. Now we want to **save a calculation**, and one bad way is enough to make that wrong. The question changes from “some way” to “every way”.

:::why{#why-available}
- **The problem:** an expression such as `g * k` is calculated in several blocks. We want to use the old value again.
- **The obvious way:** if it was calculated anywhere before, use that.
- **Where it hurts:** the program may have come by another way, on which it was never calculated. Or g has changed since. Then the old value is wrong or does not exist.
- **The idea:** reuse it only if it is ready on **all** ways that lead here, and none of its parts was changed afterwards. Again each block asks only its neighbours.
:::

:::viz{#story-dinner-viz spec="cd-story-dinner" mode="animate"}
:::

:::terms{#terms-available}
- **Expression:** a calculation such as `a * b`. Here we follow the calculation, not a variable.
- **Available:** calculated on every way to this place, and still good.
- **Kill:** a write to a or b kills `a * b`, because the old value no longer fits.
- **Generate:** a block generates an expression when it calculates it and does not spoil it afterwards.
- **Redundant:** a calculation whose result is already there.
- **Intersection (∩):** only what is in all of the sets.
:::

## Two ways into one block

Block 1 calculates `a * b`. Then the program branches, and both ways meet again in block 4, where `a * b` is wanted.

1. **Both branches leave a and b alone.** Then the value from block 1 is still good, on either way. Block 4 need not calculate.
2. **The left branch contains `a = 0`.** Whoever comes by the left has a new a. The old product is wrong there. On the right it would be fine.
3. **Can block 4 use the old value now?** It does not know which way the program came. It must be right on both. So no: it calculates again.

Compare with the last lesson. There we asked “may somebody still need it?”, and one yes was enough. Here we ask “can I be sure?”, and one no is enough. **For “may”, join the sets. For “must”, keep only what all of them share.**

And the direction has turned round. Whether a value is ready depends on the **past**. So the facts travel with the arrows, from the first block to the last.

:::world{#world-available}
- **Array code:** `a[i] = a[i] + 1` calculates the address of `a[i]` twice. The programmer never sees it, and the compiler removes one.
- **Java's rule for local variables:** “variable might not have been initialized” is a question of the same kind: is there a value on **every** way to this line?
- **Web caches:** use a stored page again only while it is known to be fresh. A change of the original kills the copy.
:::

## An old value is good only if every path brings it

An expression is **available** at a place if every path to that place has computed it, and none of its
operands was written after that.

:::machine{#fig-first spec="cd-12-avail-first" depth="quick"}
:::

B4 must compute `a * b` again, although B1 has computed it. On one path a has a new value, and one
such path is enough.

## Which expressions are redundant?

**Picture it:** a stamp in your passport is valid only if you got it on this trip and nobody has cancelled it since. Follow one expression along the arrows, and look for blocks that cancel it.

**Spot it:** “redundant expressions”, “global common subexpressions”, a flow graph with 4 or 5 blocks.

Take one expression and send it along the arrows. A block that writes one of its operands stops it.

:::machine{#fig-follow spec="cd-12-follow" depth="quick"}
:::

**Rule:** the expression in a line is **redundant** if it is available just before that line. The compiler
then keeps the old value in a temporary t and writes `x = t`.

::::example{#ex-red level="medium" title="Two expressions, four blocks" depth="quick"}
B1: `a = b * c` · `d = e + f`, leads to B2 and B3. B2: `b = 1` · `g = e + f`. B3: `h = b * c`.
Both lead to B4: `x = b * c` · `y = e + f`.

:::step{why="Nobody writes e or f."}
`e + f` is redundant in B2 and in B4.
:::

:::step{why="B2 writes b. Through B3 the value of b * c is still good."}
`b * c` is redundant in B3, but not in B4.
:::

:::answer
Redundant: `e + f` in B2 and B4, `b * c` in B3.
:::
::::

Your turn:

```
B1: a = b + c; d = b * e → B2 B3
B2: c = a + 1            → B4
B3: x = b + c            → B4
B4: y = b * e; z = b + c
```

:::machine{#fig-reuse-task spec="cd-12-reuse-task" depth="quick"}
:::

:::trick{#trick-two-questions title="Two questions for each expression" depth="quick"}
Ask: is it computed on **every** path to here? And is every operand **untouched** since then? Two times yes: redundant.

- **Works when:** you test one expression at a time. The rest of the program does not matter.
- **Fails when:** you accept different variables with equal values. Only the same operands count.
- **Example:** `g * k` in both branches, g and k never written: redundant after the join.
:::

:::trick{#trick-written title="Cross out by the written names" depth="quick"}
Write the names on the **left of =** beside each block. An expression dies in a block with one of its letters in the list, unless it is computed again after that write.

- **Works when:** few names are written. Expressions with none of these letters never die.
- **Fails when:** you strike an expression that the block computes again after the write.
- **Example:** B3 writes t and b. So `b + i` dies there and `g * k` passes.
:::

::::example{#ex-red-one view="row" level="easy" title="Computed on one side only" adds="one path without the value is enough to lose it" depth="quick"}
B2 has `y = m + n`, B3 has `y = 0`. Both lead to B4 with `z = m + n`. Is it redundant in B4?

:::step{why="Through B3 nobody has computed m + n."}
It is not available before B4.
:::

:::answer
**No.** A program that goes through B3 has no old value to use.
:::

:::machine{#fig-ex-red-one spec="cd-12-ex-red-one" depth="quick"}
:::
::::

::::example{#ex-red-self view="row" level="easy" title="A line that kills its own expression" adds="an expression that reads its own target is never available after the line" depth="quick"}
`a = a + b` · `c = a + b`. Can line 2 reuse the value of line 1?

:::step{why="Line 1 computes a + b and then writes a."}
The old value belongs to the **old** a.
:::

:::answer
**No.** The two sums differ whenever b is not 0.
:::
::::

::::example{#ex-red-again view="row" level="medium" title="Killed, then computed again" adds="the paths may bring different values, each one right for its path" depth="quick"}
B1: `x = a * b`. B2: `a = 5` · `y = a * b`. B3: `w = 2`. Both lead to B4: `z = a * b`. Is it redundant?

:::step{why="B2 computes it again after the write to a."}
Through B2 a good value arrives.
:::

:::step{why="B3 writes neither a nor b."}
Through B3 the value from B1 arrives.
:::

:::answer
**Yes.** B1 and B2 both store their value in t, and B4 reads t.
:::

:::machine{#fig-ex-red-again spec="cd-12-ex-red-again" depth="quick"}
:::
::::

::::example{#ex-red-loop view="row" level="gate" title="Before a loop and inside it" adds="the arrow back into a loop is a path like any other" depth="quick"}
B1: `t = n * 4` · `i = 0`. B2: `x = n * 4` · `y = i * 4` · `i = i + 1`, leads to B2 and B3.
B3: `z = n * 4` · `w = i * 4`. What is redundant?

:::step{why="n is never written. Both arrows into B2 bring n * 4."}
`n * 4` is redundant in B2 and in B3.
:::

:::step{why="B2 writes i after it has computed i * 4."}
`i * 4` dies at the end of every pass.
:::

:::answer
Only `n * 4`, in B2 and B3.
:::

:::machine{#fig-ex-red-loop spec="cd-12-ex-red-loop" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-32" view="row" title="Redundant in B4 and in B5" tests="fig-follow,trick-two-questions,trick-written" depth="quick"}
:::
:::practice{id="nx-cd-12-02-q01" view="row" title="Redundant in the last block" depth="quick"}
:::
:::practice{id="nx-cd-12-02-q02" view="row" title="How many lines can reuse a value?" depth="quick"}
:::

## Compute the available sets

**Picture it:** at first everyone in the club counts as having a key. Then you ask, and strike out one after another. In the end the names that are left really have one. Here too the sets begin full and only shrink.

**Spot it:** “IN and OUT for available expressions”, or a question about the start value of the sets.

`GEN[B]` holds what B computes and leaves good at its end. `KILL[B]` holds every expression with an
operand that B writes. Then

$$IN[B] = \bigcap_{P \text{ before } B} OUT[P] \qquad OUT[B] = GEN[B] \cup (IN[B] - KILL[B])$$

:::machine{#fig-avail spec="cd-12-avail" depth="quick"}
:::

**Rule:** nothing is available before the first block. **Every other set starts full**, and the rounds only
take expressions away.

::::example{#ex-sets level="medium" title="A loop that kills its own expression" depth="quick"}
B1: `x = a + b`. B2: `y = a + b` · `a = 1`, leads to B2 and B3. B3: `z = c - d`.

:::step{why="B2 writes a after it has computed a + b."}
GEN[B2] = ∅ and KILL[B2] = {a+b}.
:::

:::step{why="Round 1: IN[B2] starts from the full set of B2 itself."}
`IN[B2]` = {a+b}, but `OUT[B2]` = ∅.
:::

:::step{why="B2 comes before itself, so its OUT takes part in the intersection."}
Round 2: `IN[B2]` = {a+b} ∩ ∅ = ∅.
:::

:::answer
`y = a + b` must be computed in every pass. `OUT[B3]` = {c−d}.
:::
::::

Your turn:

```
B1: a = m + n          → B2, B3
B2: b = m * 2; n = 1   → B4
B3: c = m * 2          → B4
B4: d = m + n
```

:::machine{#fig-avail-task spec="cd-12-avail-task" depth="quick"}
:::

:::trick{#trick-smallest title="IN is never more than any OUT before it" depth="quick"}
An intersection fits inside each of its sets. Start with the **smallest** OUT before B and test only its members against the others.

- **Works when:** you want `IN[B]`, or want to strike options that hold too much.
- **Fails when:** the sets join by union, as in liveness. Then IN and OUT only get larger.
- **Example:** one predecessor has OUT = {a+b}. Then `IN[B]` is {a+b} or ∅.
:::

::::example{#ex-sets-block view="row" level="easy" title="What one block leaves" adds="an expression can be computed twice in a block and still not leave it" depth="quick"}
Nothing arrives at `p = q * r` · `q = p - s` · `r = q * r` · `t = p - s`. What is available at the end?

:::step{why="Line 2 writes q. Line 3 computes q * r again, and then writes r."}
`q * r` is dead at the end.
:::

:::step{why="p and s are not written after line 1."}
`p - s` survives. In line 4 it is even redundant.
:::

:::answer
{p−s}
:::

:::machine{#fig-ex-sets-block spec="cd-12-ex-sets-block" depth="quick"}
:::
::::

::::example{#ex-sets-join view="row" level="medium" title="Three arrows into one block" adds="with three predecessors all three must agree" depth="quick"}
B1: `x = a + b`. Then B2: `y = c * d`, B3: `c = 1`, or B4: `z = c * d`. All lead to B5. Find `IN[B5]`.

:::step{why="B3 neither computes c * d nor leaves c alone."}
The smallest OUT is `OUT[B3]` = {a+b}.
:::

:::step{why="Nobody writes a or b."}
`a + b` is in the other two as well.
:::

:::answer
`IN[B5]` = {a+b}.
:::

:::machine{#fig-ex-sets-join spec="cd-12-ex-sets-join" depth="quick"}
:::
::::

::::example{#ex-sets-full view="row" level="gate" title="Why the start is full" adds="with empty start sets the equations still hold, but a chance to reuse is lost" depth="quick"}
B1: `t = a + b`. B2: `x = t`, leads to B2 and B3. B3: `y = a + b`. Compare a full and an empty start for `OUT[B2]`.

:::step{why="B2 comes before itself: IN[B2] = OUT[B1] ∩ OUT[B2]."}
Empty start: {a+b} ∩ ∅ = ∅, and it stays ∅ for ever.
:::

:::step{why="Now the loop does not object to a + b."}
Full start: {a+b} ∩ {a+b} = {a+b}.
:::

:::answer
Both satisfy the equations. The **larger** one is the right one: `a + b` is redundant in B3.
:::

:::machine{#fig-ex-sets-full spec="cd-12-ex-sets-full" depth="quick"}
:::
::::

:::practice{id="nx-cd-12-02-q03" view="row" title="Which expressions reach the join?" depth="quick"}
:::
:::practice{id="nx-cd-12-02-q04" view="row" title="The loop takes something away" depth="quick"}
:::
:::practice{id="nx-cd-12-02-q05" view="row" title="Four claims about availability" depth="quick"}
:::

:::proof{#why-largest of="the largest solution is the right one" depth="deep"}
Suppose an expression e is **not** available before B. Then some path from the start brings no good value.
Walk along that path with the equations: e is missing at the start, or a block kills it, and no later
block of the path makes it again. So each set on the way loses e, one block for each round. A full start
therefore loses everything that is not available.

It loses nothing else. A set gives up e only if B1 begins without it, a block kills it, or a predecessor has already
lost it. Follow that back and you have found a path without e.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Available: computed on **every** path, and no operand written since.
- Redundant: available just before the line that computes it.
- A line `a = a + b` kills its own expression.
- IN is the **intersection** of the OUTs before B. `OUT = GEN ∪ (IN − KILL)`.
- Nothing before the first block; all other sets start **full** and shrink.
- Two questions: on every path? operands untouched?
:::

Next: [reaching definitions and constants](lesson:reaching-and-constants).
