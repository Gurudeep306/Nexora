---
id: local-optimisations
subject: cd
chapter: local-optimisation
title: The optimisations by name
order: 3
prerequisites: [basic-blocks, block-dag]
pyq_topics: [cd/optimization]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every rewritten block, count and counterexample is worked out by _checks/cd/ch11_lessons.py and ch11_practice.py."
  - "PYQs: src/gate/questions.json (cd/optimization); every key derived again in _checks/cd/ch11_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, sections 8.5, 8.7 and 9.1."
updated: "2026-12-24"
---

You leave home, walk ten steps, and come back for the keys. Then for the phone. Then for the umbrella. Anyone who watches would say: take all three at once. You reach the same place with less walking.

A compiler watches your code like this. It has about half a dozen fixed tricks. In this lesson you learn to know each by sight, and to ask the two questions that matter: is it **safe**, and what does it **save**?

:::why{#why-local-opt}
- **The problem:** the translated code does work that nobody needs, and a line inside a loop does it thousands of times.
- **The obvious way:** ask programmers to write perfect code.
- **Where it hurts:** they want to write `60 * 60 * 24`, because everybody can read it. Many repeats are not even in the source, but arise in the translation, as in array addresses.
- **The idea:** small, safe rewrites, each easy to prove. Each one often makes the next possible, so they are repeated until nothing changes.
:::

:::viz{#story-errands-viz spec="cd-story-errands" mode="animate"}
:::

:::terms{#terms-local-opt}
- **Constant:** a value known before the program runs.
- **Dead code:** a line whose result nobody ever uses.
- **Loop-invariant:** has the same value in every turn of the loop.
- **Induction variable:** changes by the same amount in every turn, such as a counter.
- **Aliasing:** two names for one place in memory.
- **Load and store:** reading a value from memory, writing one to it.
:::

## Clean up four lines

```
n = 4
t = n * 2
y = x + t
z = x + t
```

Suppose only y and z are needed afterwards.

1. **Put known numbers in.** n is always 4 here. So write `t = 4 * 2`. (constant propagation)
2. **Calculate now what is known.** `t = 8`. The program need not do it any more. (constant folding)
3. **Do the same for t:** `y = x + 8` and `z = x + 8`.
4. **See the repeat.** z is the same as y: `z = y`. (common subexpression elimination)
5. **Throw away what nobody reads.** n and t are used nowhere now. Both lines go. (dead code elimination)

Left are `y = x + 8` and `z = y`. Of a multiplication and two additions, one addition remains.

Look how the steps lean on each other. Without step 1 there was no step 2. Without step 3 nobody could drop t. And at every step we could say why the result stays the same. **An optimisation without such a reason is a bug.**

:::world{#world-local-opt}
- **`gcc -O2`:** switches on dozens of such rewrites. Without an -O option GCC does very few, so that a debugger can follow your lines.
- **Doubling:** compilers often write `x * 2` as an addition or a shift, and `x * 8` as a shift by three places.
- **Clearing a register on Intel and AMD processors:** is usually written as `xor eax, eax`, a shorter instruction than “load 0”. This is a peephole trick.
:::

## Name the optimisation

**Picture it:** a “before” and an “after” photo of a room. What has changed? A chair is gone, a lamp was moved.

You name the change by what you see, not by why it was done. Do the same with the two versions of a line.

**Spot it:** a line before and after, or “which one is false?”

**Look at what changed** in the line. That alone gives the name.

| Before → after | What changed | Name |
|---|---|---|
| `4 * 5` → `20` | two numbers became one | constant folding |
| `n + x` → `20 + x` | a name became its number | constant propagation |
| `b + x` → `a + x` | a name became the name it copies | copy propagation |
| `n + x` → `t` | an operation became a name | common subexpression elimination |
| `x * 1` → `x` | a law of algebra | algebraic simplification |
| `t * 2` → `t + t` | a cheaper operator | strength reduction |
| the line is gone | nobody reads its value | dead code elimination |

:::machine{#fig-optimise spec="cd-11-optimise" depth="quick"}
:::

One change opens the next. So a compiler repeats them until nothing is left to do.

::::example{#ex-name level="medium" title="Three changes, three names" depth="quick"}
`n = 8`, `m = n * 4`, `k = m + y`. Only k is needed. Name each step: (1) `m = 8 * 4`; (2) `m = 32`;
(3) `k = 32 + y`, and the first two lines go.

:::step{why="In step 1 the name n became its number."}
(1) Constant propagation.
:::

:::step{why="In step 2 both operands are numbers."}
(2) Constant folding.
:::

:::answer
(3) Constant propagation again, and then **dead code elimination** for n and m.
:::
::::

:::trick{#trick-fold-or-spread title="Folding or propagation?" depth="quick"}
Is the operator gone? Then it is **folding**. Is it still there, with a number in place of a name? Then it is
**propagation**.

- **Works when:** exactly one line changed, in one step.
- **Fails when:** a book or an option does both at once: `b = a + 4` to `b = 7` needs propagation first.
- **Example:** `4 * 5` → `20`: the `*` is gone, so folding.
:::

:::trick{#trick-one-witness title="“There is scope for …”: find one line" depth="quick"}
For each option look for **one** place in the code. A product repeated: common subexpression. Counter times a
constant: strength reduction. Something the loop never changes: loop-invariant.

- **Works when:** the option only claims that a chance exists.
- **Fails when:** the option says “no scope”. Then you must check every line. For dead code: is each result read?
- **Example:** `x += 4*j; y += 7 + 4*j;` in a loop on j has the first two, and no dead code.
:::

Your turn. The block, before and after one change:

```
k = 8               k = 8
t = k * x     →     t = 8 * x
u = t + y           u = t + y
```

:::machine{#fig-name-task spec="cd-11-name" depth="quick"}
:::

::::example{#ex-name-two view="row" level="easy" title="From a + 4 to 7" adds="propagation puts the number in, folding does the sum" depth="quick"}
`a = 3`, `b = a + 4`, and only b is needed. How does it become `b = 7`?

:::machine{#fig-optimise-two spec="cd-11-optimise-two" depth="quick"}
:::

:::step{why="a is a name, so the sum cannot be done until its number stands there."}
Constant propagation: `b = 3 + 4`.
:::

:::answer
Then constant **folding** gives `b = 7`, and `a = 3` is dead.
:::
::::

::::example{#ex-name-scope view="row" level="easy" title="Local, global, loop, peephole" adds="optimisations are also sorted by how much code they look at, and by whether they know the machine" depth="quick"}
Which of these need to know the target machine: constant folding, dead code elimination, using `INC` for adding 1?

:::step{why="The first two only use what the program means."}
They are **machine-independent** and work on three-address code.
:::

:::answer
Only `INC`, which is **machine-dependent**. By the code they look at: **local** is one block, **global** is all blocks of one
procedure, **loop** is one loop, and **peephole** is a few neighbouring lines.
:::
::::

::::example{#ex-name-dead view="row" level="medium" title="Dead, although x is needed" adds="dead means this value is never read, not that the name is unused" depth="quick"}
x is needed after the block. Can one of the two lines be dead code?

:::machine{#fig-optimise-overwrite spec="cd-11-optimise-overwrite" depth="quick"}
:::

:::step{why="The second line writes x again before anyone reads it."}
The first value of x is lost unread.
:::

:::answer
Yes, the **first** line. Dead is a property of a value at a place.
:::
::::

::::example{#ex-name-cheaper view="row" level="medium" title="Times 1, times 2, times 8" adds="algebra removes the operation, strength reduction swaps it for a cheaper one" depth="quick"}
Name each change for integers: `x * 1` → `x`, `x * 2` → `x + x`, `x * 8` → `x << 3`.

:::step{why="The first leaves no operation at all."}
Algebraic simplification.
:::

:::answer
The other two still compute, only cheaper: **strength reduction**.
:::
::::

::::example{#ex-name-chain view="row" level="gate" title="Three lines melt into one" adds="folding and propagation take turns until a law of algebra ends it" depth="quick"}
Only y is needed. What is left of this block, and which names did you use?

:::machine{#fig-optimise-chain spec="cd-11-optimise-chain" depth="quick"}
:::

:::step{why="Each folding gives a number that can be put into the next line."}
b is 6, so c is 6 − 6 = 0.
:::

:::answer
`y = 0 * x` becomes **`y = 0`**: folding, propagation, algebraic simplification, dead code.
:::
::::

:::pyq{id="cse-2014-1-cs-17" view="row" title="Is this common subexpression?" tests="ex-name" depth="quick"}
:::
:::pyq{id="cse-2006-cs-60" view="row" title="Which chance is not there?" tests="ex-name" depth="quick"}
:::
:::practice{id="nx-cd-11-03-q01" view="row" title="Name one step" depth="quick"}
:::
:::practice{id="nx-cd-11-03-q02" view="row" title="Which names fit?" depth="quick"}
:::

## Is the change safe?

**Picture it:** you noted this morning that the milk is in the fridge. Can you still trust the note in the evening?

Only if nobody was at the fridge in between. With values in memory it is the same: ask who could have been there.

**Spot it:** two versions of a function, and “is the change valid for all inputs?”

A value may be reused only if nothing in between could have changed it. Names are easy to check. **Stores** are the danger:
`a[i]` and `a[j]`, or `*p` and `*q`, may be one and the same place. This is called **aliasing**.

:::machine{#fig-alias spec="cd-11-alias" depth="quick"}
:::

**Rule:** reuse `y op z` when no line in between writes y or z. Reuse `a[i]` when no line in between writes
i or stores into a. After a store through a pointer, trust no value read from memory.

:::trap{#trap-float title="Two more limits" depth="quick"}
With floating-point numbers, (x + y) − y need not be x. And a line that calls a function may do more than
give a value, so an unused result does not make it dead.
:::

::::example{#ex-safe level="gate" title="Can it be replaced by return 0?" depth="quick"}
```c
int f(int *p, int *q) {
    int x = *p;
    *q = x + 2;
    return *p - x;
}
```
Is `return 0;` a valid change?

:::step{why="Make the two pointers equal, because that is the only case that can hurt."}
Let p = q, and let the place hold 5. Then x = 5 and the store writes 7.
:::

:::answer
`*p - x` is now 7 − 5 = **2**, not 0. The change is **not valid**.
:::
::::

:::trick{#trick-make-equal title="Make the two places equal" depth="quick"}
Do not think about all inputs. Set the address of the store equal to the address that is read, put in one small number, and
run both versions.

- **Works when:** the store writes a value **different** from the one read, such as x + 1.
- **Fails when:** it writes back the same value. Then the equal case shows no difference, and the reuse is safe.
- **Example:** j = i + 2, a[j] = 5: the first version returns 6 − 3, the second 5 − 3.
:::

:::trick{#trick-between title="Read only the lines between" depth="quick"}
To test a common subexpression, look at the lines **between** its two uses. Nothing before or after matters.

- **Works when:** both uses are in one basic block.
- **Fails when:** a jump can enter between them. Then another path may bring another value.
- **Example:** x = a + b, a = a + 1, y = a + b: the line between writes a, so compute again.
:::

::::example{#ex-safe-operand view="row" level="easy" title="An operand has changed" adds="the text is the same, but one operand was written in between" depth="quick"}
May the third line become `y = x`?

:::machine{#fig-safe-operand spec="cd-11-safe-operand" depth="quick"}
:::

:::step{why="Line 2 writes a, and x was computed with the old a."}
y is one more than x.
:::

:::answer
**No.** The figure finds nothing to change.
:::
::::

::::example{#ex-safe-arrays view="row" level="medium" title="A store into another array" adds="a store into a different array cannot change the element" depth="quick"}
Now the store in between goes to b, a separate array. May the second read of `a[i]` go?

:::machine{#fig-safe-arrays spec="cd-11-safe-arrays" depth="quick"}
:::

:::step{why="Two declared arrays never share a place, whatever i and j are."}
`a[i]` is unchanged.
:::

:::answer
**Yes.** But if a and b are pointer parameters, they may point into one array, and the answer is no.
:::
::::

::::example{#ex-safe-copy view="row" level="medium" title="A copy that has gone stale" adds="a copy may be used only while both names still hold the same value" depth="quick"}
`x = y`, `y = z + 1`, `w = x + y`. May the last line become `w = y + y`?

:::machine{#fig-optimise-stale spec="cd-11-optimise-stale" depth="quick"}
:::

:::step{why="Line 2 gives y a new value, while x keeps the old one."}
From line 2 on, x is no longer a copy of y.
:::

:::answer
**No.** Copy propagation ends where either name is written.
:::
::::

::::example{#ex-safe-same view="row" level="medium" title="The store that does no harm" adds="writing back the value just read changes nothing, even at the same place" depth="quick"}
`x = a[i]`, `a[j] = x`, `y = a[i]`. May the last line become `y = x`? Try i = j.

:::machine{#fig-alias-same spec="cd-11-alias-same" depth="quick"}
:::

:::step{why="If i equals j, the store writes x where x already stands."}
If i and j differ, `a[i]` is not touched.
:::

:::answer
**Yes**, for every i and j.
:::
::::

::::example{#ex-safe-pointers view="row" level="gate" title="Three variables, two pointers" adds="pointers can name one variable in two ways" depth="quick"}
p and q may point to a, b or c. For how many of the 9 choices do reading again and reusing x differ?

:::machine{#fig-alias-pointers spec="cd-11-alias-pointers" depth="quick"}
:::

:::step{why="The store writes x + 2, which hurts only when it hits the place p points to."}
They differ exactly when p = q.
:::

:::answer
In **3** of 9. One is enough to make the change invalid.
:::
::::

:::pyq{id="cse-2006-cs-55" view="row" title="Two versions of one function" tests="ex-safe" depth="quick"}
:::
:::practice{id="nx-cd-11-03-q03" view="row" title="When do they differ?" depth="quick"}
:::

## Count what is saved

**Picture it:** saving one rupee once is nothing. Saving one rupee on each of 10,000 calls is real money. What stands inside a loop is multiplied by its turns, so look there first.

**Spot it:** a loop, an optimisation by name, and “how many additions are executed?”

:::machine{#fig-saved spec="cd-11-saved" depth="quick"}
:::

**Rule:** executed = (operations before the loop) + turns × (operations in one turn). The counter `i = i + 1` is an
addition in every turn. `for (i = a; i < b; i = i + s)` has (b − a) / s turns, rounded up.

::::example{#ex-saved level="gate" title="Additions and loads" depth="quick"}
```c
z = a + 5 + r->w;
for (i = 0; i < 90; i = i + 3) {
    s = s + a + 5;
    t = t + r->w;
}
```
Common subexpressions are removed. How many additions and how many loads `r->w` run?

:::step{why="a + 5 and r->w stand before the loop and in it, and nothing changes them."}
Before the loop: `c = a + 5; w = r->w; z = c + w;`, which is 2 additions and 1 load.
:::

:::step{why="Each line in the loop now has one addition, and the counter has one."}
30 turns with `s = s + c`, `t = t + w`, `i = i + 3`: 3 additions each.
:::

:::answer
2 + 90 = **92 additions** and **1 load**. Without the change it is 122 and 31.
:::
::::

:::trick{#trick-one-per-line title="After the change, one per line" depth="quick"}
When every repeated part has become a name, a line like `p = p + (…)` holds one addition. So one turn costs
the **lines that run**, plus the counter.

- **Works when:** the whole added part is common and does not change in the loop.
- **Fails when:** a part uses i or something written in the loop. It must be computed in every turn.
- **Example:** two lines and the counter over 100 turns: 300.
:::

:::trick{#trick-one-branch title="With if and else, count one branch" depth="quick"}
Only one branch runs in a turn. If both cost the same, you never need to know which.

- **Works when:** both branches have equally many operations of the kind asked.
- **Fails when:** they differ. Then you must find how often each one runs.
- **Example:** both branches have 2 additions and the counter has 1: 3 in every turn.
:::

::::example{#ex-saved-turns view="row" level="easy" title="How many turns?" adds="with at most in the test, the last value counts too" depth="quick"}
How often does the body of `for (i = 0; i <= 20; i = i + 4)` run?

:::step{why="i takes the values 0, 4, 8, 12, 16, 20, and 20 still passes the test."}
Six values.
:::

:::answer
**6** turns. With `i < 20` it would be 5.
:::
::::

::::example{#ex-saved-fields view="row" level="medium" title="The loads leave the loop" adds="reusing a field saves loads and not a single addition" depth="quick"}
Before the change each turn loads two fields. Count additions and loads for 20 turns.

:::machine{#fig-saved-fields spec="cd-11-saved-fields" depth="quick"}
:::

:::step{why="Each field is loaded once in front of the loop and then stands in a register."}
Loads: from 1 + 2 × 20 = 41 down to 2.
:::

:::answer
Additions stay at **61**. Loads fall to **2**.
:::
::::

::::example{#ex-saved-branch view="row" level="medium" title="Only one branch runs" adds="an operation in both branches still runs once per turn" depth="quick"}
`a + b` is written in both branches. How many additions run in 50 turns, before and after?

:::machine{#fig-saved-branch spec="cd-11-saved-branch" depth="quick"}
:::

:::step{why="In each turn one branch runs, with 2 additions, and then the counter."}
Before: 3 × 50 = 150.
:::

:::answer
After: 1 + 2 × 50 = **101**, so 49 fewer.
:::
::::

::::example{#ex-saved-nested view="row" level="gate" title="Two loops, two places to move to" adds="a value moves out only as far as the loop that changes it" depth="quick"}
i runs 10 times and j 20 times inside it. The inner body uses `x * y` and `4 * i`. How many multiplications before
and after moving them as far out as possible?

:::step{why="Both products are computed in every inner turn."}
Before: 2 × 200 = 400.
:::

:::step{why="x * y changes nowhere, while 4 * i changes with i."}
`x * y` goes in front of both loops: 1. `4 * i` goes between them: 10.
:::

:::answer
From 400 to **11**.
:::
::::

:::pyq{id="cse-2021-2-cs-30" view="row" title="Additions and dereferences" tests="ex-saved" depth="quick"}
:::
:::practice{id="nx-cd-11-03-q04" view="row" title="Additions after the change" depth="quick"}
:::
:::practice{id="nx-cd-11-03-q05" view="row" title="Multiplications in two loops" depth="quick"}
:::

## Loops and the peephole

**Picture it:** you paint 20 chairs. Opening the tin for each chair is silly, so you open it once before you start.

That is code motion. And you need not calculate the number of the next chair from scratch, you just add one. That is strength reduction.

**Spot it:** “loop-invariant”, “induction variable”, “code motion” or “peephole”.

**Code motion** takes a line whose value never changes in the loop, and puts it in front.

:::machine{#fig-motion spec="cd-11-motion" depth="quick"}
:::

**Strength reduction** follows the counter. When i grows by a fixed step, so does 4 * i.

:::machine{#fig-reduce spec="cd-11-reduce" depth="quick"}
:::

**Peephole optimisation** comes last: a small window over finished code.

::::example{#ex-loops level="medium" title="What can leave this loop?" depth="quick"}
```
i = 0
L: k = n * 8
   t = i * 8
   s = s + t
   i = i + 1
   if i < k goto L
```

:::step{why="The loop never writes n."}
`k = n * 8` moves in front.
:::

:::step{why="i grows by 1, so t grows by 8."}
`t = i * 8` becomes `t = 0` in front and `t = t + 8` inside.
:::

:::answer
No multiplication is left in the loop.
:::
::::

:::trick{#trick-who-writes title="List what the loop writes" depth="quick"}
List every name the loop writes. A line can move only if none of its operands is on the list.

- **Works when:** it alone writes its name, and nobody reads that name earlier in the loop.
- **Fails when:** the loop may run zero times and the name is read after it.
- **Example:** written: k, t, s, i. `n * 8` uses none of them, `i * 8` uses i.
:::

:::trick{#trick-step-times title="New step = factor × step" depth="quick"}
For t = c * i + d with i going up by s, the addition is **c × s**. The d changes only the starting value.

- **Works when:** i is changed by one line, by a constant.
- **Fails when:** i is multiplied, as in i = i * 2, or changed on only one branch.
- **Example:** t = 8 * i and i = i + 2: t goes up by 16.
:::

::::example{#ex-loops-stays view="row" level="easy" title="It must stay" adds="a line that uses the counter cannot move out" depth="quick"}
Can `t = i * 4` move out of this loop?

:::machine{#fig-motion-stays spec="cd-11-motion-stays" depth="quick"}
:::

:::step{why="i is written in the loop, so the product is different in every turn."}
It is not loop-invariant.
:::

:::answer
**No.** But strength reduction can turn it into an addition.
:::
::::

::::example{#ex-loops-two view="row" level="medium" title="Steps of 2" adds="the step of the counter is part of the new addition" depth="quick"}
`t = 8 * i`, and i starts at 1 and goes up by 2. What are the first value and the addition?

:::machine{#fig-reduce-two spec="cd-11-reduce-two" depth="quick"}
:::

:::step{why="8 × 1 is the value in the first turn."}
Start with `t = 8`.
:::

:::answer
Each turn adds 8 × 2: **`t = t + 16`**.
:::
::::

::::example{#ex-loops-unroll view="row" level="medium" title="Unroll and join" adds="unrolling saves tests, and joining two loops saves a counter" depth="quick"}
`for (i = 0; i < 100; i = i + 1) s = s + a[i];` The body is written twice and i goes up by 2. How many tests are saved?

:::step{why="The test runs once before each turn, and once more to leave the loop."}
Before: 100 turns and 101 tests.
:::

:::answer
After: 50 turns and 51 tests, so **50** fewer. This is **loop unrolling**. **Loop fusion** (jamming) puts two loops with the
same turns into one.
:::
::::

::::example{#ex-loops-peephole view="row" level="medium" title="Through the peephole" adds="a window of two or three lines finds dead jumps and useless copies" depth="quick"}
Eight lines, and one change opens the next. How many lines are left?

:::machine{#fig-peephole spec="cd-11-peephole" depth="quick"}
:::

:::step{why="A copy straight back, a line after a goto, a jump to the next line and adding 0 all do nothing."}
Each can be seen without knowing the rest of the program.
:::

:::answer
**2** lines. A peephole also picks special instructions, such as `INC` for adding 1.
:::
::::

::::example{#ex-loops-zero view="row" level="gate" title="The loop that may not run" adds="moving code in front of a loop is wrong if the loop runs zero times" depth="quick"}
`x = 1; while (i < n) { x = a + b; i = i + 1; } print x;` May `x = a + b` move in front of the `while`?

:::step{why="If i is not smaller than n at the start, the body never runs and x stays 1."}
After the move, x would be a + b in that case too.
:::

:::answer
**Not like this.** The compiler first tests the condition once, and moves the line behind that test.
:::
::::

:::practice{id="nx-cd-11-03-q06" view="row" title="After strength reduction" depth="quick"}
:::
:::practice{id="nx-cd-11-03-q07" view="row" title="Sentences about loops" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The name follows from what changed: operator gone, folding; name became number, propagation.
- Dead means this value is never read. The name may still be needed.
- Reuse a value only if nothing in between can change it. Test with the two places equal.
- Executed = before the loop + turns × one turn. Do not forget the counter.
- Move a line out when the loop writes none of its operands.
- c * i becomes an addition of c × step.
- Peephole: a small window over finished code, no analysis.
:::

This chapter stays inside one block. What is true at the borders of blocks is found by data flow analysis.

Next: [live variables](lesson:liveness).
