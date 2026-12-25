---
id: ssa
subject: cd
chapter: intermediate-code
title: Static single assignment and counting names
order: 4
prerequisites: [three-address-code]
pyq_topics: [cd/icg, cd/optimization]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every renaming and count is worked out by _checks/cd/ch08_lessons.py and ch08_practice.py, and checked by running both versions."
  - "PYQs: src/gate/questions.json (cd/icg, cd/optimization); every key derived again in _checks/cd/ch08_lessons.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, 2nd edition, section 6.2.4, and Cytron and others, Efficiently computing static single assignment form, 1991."
updated: "2026-12-24"
---

“Put it on the table.” Which “it”? And which table? In a long talk the same small word means a new thing every minute, and you follow only because you remember what was said last.

Variables are such words. In `x = 1; x = x + 2; y = x;` the name x means three moments. A person follows easily.

A compiler that wants to improve the code would have to remember at each step which x is meant. It is simpler to give each value its own name.

:::why{#why-ssa}
- **The problem:** to improve code the compiler must know for each use of x **which** assignment gave the value.
- **The obvious way:** search backwards from each use to the last assignment.
- **Where it hurts:** this is done for every variable, at every use, again after every improvement. With branches there may be several last ones.
- **The idea:** never write the same name twice. x becomes x1, x2, x3. Then the name itself tells where the value was born, and no search is needed.
:::

:::viz{#story-versions-viz spec="cd-story-versions" mode="animate"}
:::

:::terms{#terms-ssa}
- **Assignment (write, definition):** a line that gives a name a new value.
- **Use (read):** a place where the value is needed.
- **Version:** the name with a number, such as `x2`.
- **Join:** a place in the code where two ways come together.
- **φ (phi):** a line that picks the value of the way that was really taken.
:::

## Rename a few lines by hand

```
x = a + b
x = x * 2
y = x - a
```

Go line by line. Read the right side with the names as they are now, then give the left side a fresh name.

1. `x1 = a + b`. This is the first x.
2. On the right, x means x1. On the left a new one is born: `x2 = x1 * 2`.
3. The newest x is x2: `y1 = x2 - a`.

Now look what you gain. Is x1 used after line 2? One glance: no. So its place can be used for something else.

Is `a + b` still the value of x1 at the end? Yes, for x1 never changes. With the old names both questions need a search.

One question stays open. After `if (c) x = 1; else x = 2;` there are x1 and x2, and then somebody reads x. Which one?

It depends on the way that was taken. So a small line stands at the join: `x3 = φ(x1, x2)`, “take the one from the way you came”.

:::definition{#ssa-def term="Static single assignment (SSA)" depth="quick"}
Every variable is written in **exactly one line** of the code. Every read names the line whose value it takes. Static
means: count the lines, not how often they run.
:::

:::world{#world-ssa}
- **LLVM and GCC:** keep the program in SSA form while they improve it.
- **Android and Java:** the compilers that translate apps while they run use forms of this kind too.
- **File versions:** report_v1, report_v2 and report_v3 in place of one file that is overwritten. “I used version 2” then has one meaning forever.
:::

## Rename to SSA

**Picture it:** a visitor gets a new badge at each entry. If you read badge 17, you know exactly which visit is meant. The person is the variable, the badge is the version.

**Spot it:** “which of these corresponds to a static single assignment form of the above code”.

Keep a number for every variable. A read takes the newest number. A write makes the next one. Go line by line, and do
the **right side first**.

:::machine{#fig-rename spec="cd-08-rename" depth="quick"}
:::

**Rule:** a block with n assignments has n new names. A variable that comes from outside keeps its name, or gets the
version 0.

::::example{#ex-rename level="medium" title="Four lines, four names" depth="quick"}
Rename this block.

```
p = a + b
q = p - c
p = q * p
q = p + q
```

:::step{why="Each first write gets the number 1."}
`p1 = a + b`, `q1 = p1 - c`
:::

:::step{why="The right side still means the old p. Only then is the new one made."}
`p2 = q1 * p1`
:::

:::step{why="Now p means p2, and q still means q1."}
`q2 = p2 + q1`
:::

:::answer
Four assignments, four names: p1, q1, p2, q2.
:::
::::

:::trick{#trick-two-looks title="Two looks at each option" depth="quick"}
First look only at the names before `=`. A name that stands there twice kills the option. Then follow each read back to the nearest write of that variable.

- **Works when:** the code is one block without jumps.
- **Fails when:** you strike an option because of strange numbers. `p3, q4, p4, q5` is fine: no name is written twice.
- **Example:** `x1 = a`, `x2 = b`, `y1 = x1` fails the second look: y must read x2.
:::

::::example{#ex-self view="row" level="easy" title="i = i + 1" adds="one line can hold two versions of a variable" depth="quick"}
Rename `i = i + 1` and again `i = i + 1`. Here i comes from outside.

:::step{why="Nothing in this code has written i yet."}
The first line reads version 0: `i1 = i0 + 1`
:::

:::step{why="The nearest write is now i1."}
`i2 = i1 + 1`
:::

:::answer
`i1 = i0 + 1`, `i2 = i1 + 1`. A line like `i1 = i1 + 1` is never right.
:::

:::machine{#fig-ex-self spec="cd-08-ex-self" depth="quick"}
:::
::::

::::example{#ex-numbers view="row" level="medium" title="Strange numbers" adds="the numbers have no meaning of their own" depth="quick"}
Is the second block a right SSA form of the first?

```
p = a * b     p7 = a * b
q = p + c     q2 = p7 + c
p = q * q     p3 = q2 * q2
```

:::step{why="Look at the names before =."}
p7, q2, p3: all different.
:::

:::step{why="Follow the reads."}
`q2` reads p7, the only p before it. `p3` reads q2 twice.
:::

:::answer
Yes. 7 may come before 3.
:::

:::machine{#fig-ex-numbers spec="cd-08-ex-numbers" depth="quick"}
:::
::::

::::example{#ex-dead view="row" level="medium" title="A value nobody reads" adds="SSA shows useless lines at once" depth="quick"}
Which line of this block can go?

```
x = a + b
x = c * d
y = x + a
```

:::step{why="Rename first."}
`x1 = a + b`, `x2 = c * d`, `y1 = x2 + a`
:::

:::step{why="Look for a name that stands on no right side."}
x1 is never read. y1 is not read here either, but it may be needed later.
:::

:::answer
The first line. If y is needed afterwards and x is not, only x1 is useless.
:::

:::machine{#fig-ex-dead spec="cd-08-ex-dead" depth="quick"}
:::
::::

::::example{#ex-same-right view="row" level="gate" title="Equal right sides" adds="equal text in SSA means equal value" depth="quick"}
Which line of this block repeats work?

```
a = b + c
b = a - d
c = b + c
d = a - d
```

:::step{why="In the source, lines 1 and 3 look the same, and so do 2 and 4."}
```
a1 = b0 + c0
b1 = a1 - d0
c1 = b1 + c0
d1 = a1 - d0
```
:::

:::step{why="In SSA a name never changes its value, so equal text is equal value."}
Lines 1 and 3 differ now: b0 and b1. Lines 2 and 4 have the same right side.
:::

:::answer
Line 4: it can be `d1 = b1`.
:::

:::machine{#fig-ex-same-right spec="cd-08-ex-same-right" depth="quick"}
:::
::::

:::pyq{id="cse-2017-1-cs-12" view="row" title="Which option is in SSA form?" tests="ex-numbers" depth="quick"}
:::
:::practice{id="nx-cd-08-04-q01" view="row" title="Find the right renaming" depth="quick"}
:::
:::practice{id="nx-cd-08-04-q02" view="row" title="What must be true in SSA?" depth="quick"}
:::

## Count the names or temporaries

**Picture it:** at a party you count people. There are those who came with you and those who were already there. Whether the question means both or only one group changes the number, so read it twice.

**Spot it:** “the minimum number of total variables”, or “the least number of temporary variables in single assignment
form”.

There are two groups of names: those **written here** and those that **came in** from before. Read which group the
question asks for.

:::machine{#fig-count spec="cd-08-count" depth="quick"}
:::

**Rule:** temporaries of an expression: one for each operator. Total variables of a block: assignments plus the
variables that are read before they are written.

::::example{#ex-total level="medium" title="Total variables of a block" depth="quick"}
How many names does the SSA form of this block have?

```
x = a - b
y = x * a
x = y + c
```

:::step{why="Every assignment makes one name."}
x1, y1, x2: 3 names.
:::

:::step{why="a, b and c are read and never written here. a counts once."}
a, b, c: 3 names.
:::

:::answer
6
:::
::::

:::trick{#trick-left-right title="Lines plus strangers" depth="quick"}
Count the lines. Then go through the right sides and count each variable that has no write **above** it, once.

- **Works when:** every line is one assignment with at most one operator.
- **Fails when:** a line has two operators. `x = a + b * c` needs one more name for the product.
- **Example:** `x = a - b`, `x = x * a`: 2 lines, strangers a and b: 4.
:::

:::trick{#trick-operators title="Temporaries are operators" depth="quick"}
Do not build the tree. Count the operators of the expression.

- **Works when:** no part of the expression appears twice, and the result has no name of its own.
- **Fails when:** a part repeats. `a * b + a * b` has 3 operators, and 2 names are enough: `t1 = a * b`, `t2 = t1 + t1`.
- **Example:** `a / b - c * d + e` has 4 operators: 4 temporaries.
:::

::::example{#ex-operators view="row" level="easy" title="Constants need no name" adds="numbers are operands, not variables" depth="quick"}
How many temporaries does the SSA code of `a + b * 2 - c / 4` need?

:::step{why="Each operator makes one value, and no name may be used twice."}
`*`, `+`, `/`, `-`: t1 to t4.
:::

:::answer
4 temporaries. The numbers 2 and 4 stand in the lines as they are.
:::

:::machine{#fig-ex-operators spec="cd-08-ex-operators" depth="quick"}
:::
::::

::::example{#ex-repeat-name view="row" level="medium" title="One input, many reads" adds="the number of reads does not matter" depth="quick"}
How many names does the SSA form of this block have?

```
x = a * a
y = x + a
x = y * a
y = x + y
```

:::step{why="Four lines."}
x1, y1, x2, y2
:::

:::step{why="Only a comes from outside, however often it is read."}
a
:::

:::answer
5
:::

:::machine{#fig-ex-repeat-name spec="cd-08-ex-repeat-name" depth="quick"}
:::
::::

::::example{#ex-came-in view="row" level="medium" title="A variable that is read first" adds="a variable can stand in both groups" depth="quick"}
How many names does the SSA form of this block have?

```
s = s + a
s = s * b
a = s - 1
```

:::step{why="Three writes."}
s1, s2, a1
:::

:::step{why="The first line reads s and a before any write. b is only read."}
s0, a0, b0
:::

:::answer
6 names. s stands in both groups: its old value and its new ones are different names.
:::

:::machine{#fig-ex-came-in spec="cd-08-ex-came-in" depth="quick"}
:::
::::

::::example{#ex-named-result view="row" level="gate" title="Does the result have a name?" adds="one word in the question changes the count by one" depth="quick"}
How many temporaries do `a * b - c / d` and `x = a * b - c / d` need in SSA form, if the last line may write x itself?

:::step{why="Three operators, three values."}
`t1 = a * b`, `t2 = c / d`, and the difference.
:::

:::step{why="In the statement the difference can go straight into x1."}
`x1 = t1 - t2`
:::

:::answer
3 for the expression and 2 for the statement. An expression alone has no variable for its result.
:::

:::machine{#fig-ex-named-result spec="cd-08-ex-named-result" depth="quick"}
:::
::::

:::pyq{id="cse-2016-1-cs-19" view="row" title="Total variables of five lines" tests="ex-total" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-55" view="row" title="Temporaries of a long expression" tests="ex-operators" depth="quick"}
:::
:::practice{id="nx-cd-08-04-q03" view="row" title="Total variables" depth="quick"}
:::
:::practice{id="nx-cd-08-04-q04" view="row" title="Fewest temporaries" depth="quick"}
:::

## Where paths meet: φ

**Picture it:** two roads lead into one village, and at the entrance somebody asks: “From where did you come?” The φ line is this person. It calculates nothing, it only notes from which road you came.

**Spot it:** φ, “join”, or SSA of code with an `if` or a loop.

After an `if`, a variable may have two versions. A read has to name one, and only the running program knows which. So a
new line is put where the paths meet: `m3 = φ(m1, m2)`.

:::machine{#fig-meet spec="cd-08-meet" depth="quick"}
:::

**Rule:** φ takes the value that belongs to the edge that was used. It has one argument for each edge that comes in, and it
stands at the start of the block.

::::example{#ex-abs level="medium" title="A value that may change" depth="quick"}
Write this code in SSA form.

```
x = a - b;
if (x < 0) x = b - a;
y = x;
```

:::step{why="Two writes of x, two names."}
```
x1 = a - b
if x1 >= 0 goto L
x2 = b - a
```
:::

:::step{why="At L, x is x1 if the body was skipped, and x2 if it ran."}
```
L: x3 = φ(x1, x2)
   y1 = x3
```
:::

:::answer
One φ, for x. The variables a and b have only one version, so they need none.
:::
::::

:::trick{#trick-walk-back title="Walk back along each edge" depth="quick"}
For one variable, walk back from the meeting point along each incoming edge to the nearest write. Different writes: φ. The same write: no φ.

- **Works when:** you ask for one meeting point and one variable.
- **Fails when:** you stop at a φ-free point too early. A φ is itself a write, so it can make another φ necessary further on.
- **Example:** x is written before an `if` and nowhere in it: both walks end at one write, no φ.
:::

::::example{#ex-phi-if view="row" level="easy" title="One variable changes, one does not" adds="only variables with two versions need φ" depth="quick"}
Which φ does this code need?

```
x = 1;
y = 2;
if (a > b) x = x + 1;
z = x + y;
```

:::step{why="Walk back from z along both edges."}
x: x2 along one, x1 along the other. y: y1 along both.
:::

:::answer
One: `x3 = φ(x2, x1)`. Then `z1 = x3 + y1`.
:::

:::machine{#fig-ex-phi-if spec="cd-08-ex-phi-if" depth="quick"}
:::
::::

::::example{#ex-phi-turns view="row" level="medium" title="φ in a loop" adds="one line, many values over time" depth="quick"}
What is i2 in the first and in the second turn of this loop?

```
    i1 = 0
L1: i2 = φ(i1, i3)
    i3 = i2 + 1
    goto L1
```

:::step{why="The first time the loop is entered from before."}
φ takes i1: i2 = 0, and i3 = 1.
:::

:::step{why="The second time it is entered from the end of the body."}
φ takes i3: i2 = 1.
:::

:::answer
0 and 1. It is still **single** assignment: i3 is written in one line, and that line runs many times.
:::

:::machine{#fig-ex-phi-turns spec="cd-08-ex-phi-turns" depth="quick"}
:::
::::

::::example{#ex-phi-copy view="row" level="medium" title="How φ becomes machine code" adds="φ is removed by copies" depth="quick"}
No machine has a φ. How is `m3 = φ(m1, m2)` turned into ordinary code?

:::step{why="The choice depends on the edge, so do the work before the edges meet."}
Put `m3 = m1` at the end of one branch and `m3 = m2` at the end of the other.
:::

:::step{why="Now m3 has its value when the paths meet."}
Delete the φ.
:::

:::answer
One copy for each argument. If all three names get one register, even the copies vanish.
:::

:::machine{#fig-ex-phi-copy spec="cd-08-ex-phi-copy" depth="quick"}
:::
::::

::::example{#ex-phi-loop view="row" level="gate" title="φ at the head of a loop" adds="the φ stands before the test" depth="quick"}
How many φ does this code need, and where?

```
i = 0;  s = 0;
while (i < n) {
  s = s + i;
  i = i + 1;
}
r = s;
```

:::step{why="The test block is entered from before the loop and from the end of the body."}
i and s are written in both places. n has only one version.
:::

:::step{why="The test reads i, so the φ must come before it."}
```
L1: s2 = φ(s1, s3)
    i2 = φ(i1, i3)
    if i2 >= n goto L2
```
:::

:::answer
2, at the start of the test block. After the loop r reads s2, not s3.
:::

:::machine{#fig-ex-phi-loop spec="cd-08-ex-phi-loop" depth="quick"}
:::
::::

:::practice{id="nx-cd-08-04-q05" view="row" title="How many φ?" depth="quick"}
:::
:::practice{id="nx-cd-08-04-q06" view="row" title="The value of φ" depth="quick"}
:::

## Now rename a block

:::machine{#try-ssa spec="cd-08-try-ssa" depth="quick"}
:::

:::proof{#proof-ssa of="n operators need n names" depth="deep"}
Take an expression with n operators in which no part appears twice, and do not rewrite it by algebra. Each line of three-address code has at most one
operator. Every operator of the expression has to be done at least once, and its result is a value that no other line
calculates. So at least n lines have an operator, each with its own result.

In single assignment form two lines never write the same name. So at least n names are written. One name for each
operator is also enough, by walking the tree. Hence the least number is exactly n.

The condition matters. If a part appears twice, one line can serve both places, and the least number is the number of
**different** operator nodes, which is the number of inner nodes of the DAG.
:::

:::summary{#summary title="On one screen" depth="quick"}
- SSA: each name is written in one line. Right side first, then the new name.
- The numbers themselves mean nothing. Two writes to one name are wrong.
- Temporaries of an expression: count the operators.
- Total variables of a block: assignments plus what is read before it is written.
- φ stands where paths meet, one argument for each edge.
- A variable needs φ only if two different writes reach that point.
:::

Next: [cut this code into basic blocks and draw its flow graph](lesson:basic-blocks).
