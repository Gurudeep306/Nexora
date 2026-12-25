---
id: activation-records
subject: cd
chapter: runtime-environments
title: Activation trees and the call stack
order: 2
prerequisites: [storage]
pyq_topics: [cd/runtime]
est_minutes: 30
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, programs and figures. Every tree and count is worked out by _checks/cd/ch09_lessons.py and ch09_tricks.py."
  - "PYQs: src/gate/questions.json (cd/runtime); every key derived again in _checks/cd/ch09_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools (2nd ed.), section 7.2."
updated: "2026-12-24"
---

You read a novel, and in the middle of a page you want to look up a word. You put a bookmark in the novel and open the dictionary.

There you find another strange word, put a bookmark in, and open a second book. Then you close them, the last one first, and you are back in your novel at the right line.

A program does this at every function call. The bookmark, the open pages and your notes are its **activation record**.

:::why{#why-records}
- **The problem:** when a function is called, the caller stops in the middle. Later it must go on at the same line, with all its values as they were.
- **The obvious way:** write the return address and the values into one fixed place for each function.
- **Where it hurts:** as soon as a function is open twice, the second call destroys the notes of the first.
- **The idea:** make a new sheet for **every call**, not for every function. Put it on the pile at the call, and take it off at the return.
:::

:::viz{#story-books-viz spec="cd-story-books" mode="animate"}
:::

:::terms{#terms-records}
- **Caller and callee:** the function that calls, and the one that is called.
- **Argument and parameter:** the value that is given, and the name that receives it.
- **Return address:** the line at which the caller goes on afterwards.
- **Activation:** one run of a function, from its call to its return.
- **Tree of calls:** every call is a point, and hangs below the call that made it.
:::

## Watch the pile grow and shrink

The program: `main` calls `a`. `a` calls `b`, and when b is finished, `a` calls `c`.

| What happens | On the stack, newest last |
|---|---|
| the program starts | main |
| main calls a | main, a |
| a calls b | main, a, b |
| b returns | main, a |
| a calls c | main, a, c |
| c returns | main, a |
| a returns | main |

Two things are worth a second look.

- **b and c were never on the stack together.** They used the same piece of memory, one after the other. That is why the stack stays small, even if a program makes a million calls.
- **At each moment the stack is one chain:** who called whom, from main to the running function. It never shows the calls that are over.

So there are two pictures. The **tree** shows all calls of the whole run. The **stack** shows only the branch where you are now.

:::world{#world-records}
- **The error report of Python or Java:** the “traceback” lists the functions that were open when it crashed. It is the stack, printed.
- **A debugger:** has a window named “call stack”. Click on a row, and you see the locals of that call.
- **The Back button on a phone:** closes the newest screen and shows the one below. Screens lie on a stack too.
:::

## One record for each call

One run of a procedure is an **activation**. Its record is filled partly by the caller and partly by the procedure
that is called. Step through `add(3, 4)`.

:::machine{#fig-record spec="cd-09-record" depth="quick"}
:::

| Field | Who writes it |
|---|---|
| arguments, return address | the caller, because only it knows them |
| control link: which record comes next below | the called procedure or the caller, by convention |
| saved registers, local variables | the called procedure |
| returned value | the called procedure, where the caller looks for it |

The exact order differs between machines. What GATE uses is this: **one call, one record, gone at the return.**

:::trap{#trap-globals title="What is not in the record" depth="quick"}
Globals and `static` locals are not there: they live in static memory. The code of the procedure is not there either.
It exists once, however many calls are open.
:::

::::example{#ex-offset view="row" level="medium" title="Where is y in the record?" adds="a local has a fixed distance from the frame pointer, whatever its address" depth="quick"}
A record begins with a control link and a return address of 4 bytes each. Then come `int x`, `int A[5]` and `int y`, 4 bytes for each `int`. How far is `y` from the start, and `A[2]`?

:::step{why="The compiler lays the fields one after another, so it can add up the sizes before the run."}
x at 8, A at 12, y at $12 + 5 \cdot 4 = 32$.
:::

:::step{why="An element is found from the start of its array."}
A[2] at $12 + 2 \cdot 4 = 20$.
:::

:::answer
**32** and **20**. The distances are fixed early. The running program adds them to the **frame pointer**, which leads to the record of the running call.
:::
::::

## Draw the activation tree

**Picture it:** a phone tree in a club. You call three people, each of them calls others. Draw who called whom, and you have the whole evening on one page, even though the calls happened one after another.

**Spot it:** “activation tree”, “how many times is f called?”, “the sequence of calls and returns”.

One node for each call. Its parent is the caller, and brothers stand in the order in which they were called.

:::machine{#fig-tree spec="cd-09-tree" depth="quick"}
:::

**Rule:** calls come in **preorder**, each node before its children. Returns come in **postorder**, each node after
its children.

:::trick{#trick-own-calls title="Children are your own calls, nothing deeper" depth="quick"}
For each node read only that procedure's body. Write the calls it really makes, from first to last. Then do the same for each child.

- **Works when:** you know the argument of the call, so every `if` is decided.
- **Fails when:** you hang a call of the child on the parent. That is the usual wrong option.
- **Example:** `f(2)` calls `f(1)` and `f(0)`. If `f(1)` called something, it would hang under `f(1)`.
:::

:::trick{#trick-count-calls title="Count the calls without the tree" depth="quick"}
Write the number of calls the way the function is written: 1 for the call itself, plus the counts of the calls it makes.

- **Works when:** the count depends only on the argument, as in most recursive functions.
- **Fails when:** a global or a reference parameter changes which branch is taken. Then trace it.
- **Example:** for `f` above: C(0) = C(1) = 1 and C(n) = 1 + C(n − 1) + C(n − 2): 1, 1, 3, 5, 9, 15.
:::

::::example{#ex-tree level="medium" title="Calls and returns of f(3)" depth="quick"}
In the figure `main` calls `f(3)`. How many calls are there, and in which order do they return?

:::step{why="Each f(n) with n at least 2 has exactly two children."}
f(3) has children f(2) and f(1), and f(2) has children f(1) and f(0).
:::

:::step{why="A call can return only after everything it called has returned."}
Children first, then the parent: f(1), f(0), f(2), f(1), f(3), main.
:::

:::answer
**6 calls** with main. The last to be called is not the last to return: main is.
:::
::::

::::example{#ex-tree-loop view="row" level="easy" title="Three calls in a loop" adds="calls in a loop are brothers, not a chain" depth="quick"}
`main` calls `g(i)` in a loop for i = 0, 1, 2. What does the tree look like?

```c
void g(i) { }
void main() {
  int i = 0;
  while (i < 3) {
    g(i);
    i++;
  }
}
```

:::step{why="The caller of all three is main, and each g has returned before the next starts."}
Three children of main, in the order of the loop.
:::

:::answer
A root with **3 leaves**. A chain would mean that `g` calls itself.
:::

:::machine{#fig-tree-loop spec="cd-09-ex-tree-loop" depth="quick"}
:::
::::

::::example{#ex-tree-if view="row" level="medium" title="Only the calls that run" adds="a call written once can appear twice, or not at all" depth="quick"}
`q` is written twice in the body of `p`. How many nodes does the tree of `p(1)` have?

```c
void q() { }
void p(n) {
  if (n > 1) q();
  else p(n + 1);
  q();
}
void main() {
  p(1);
}
```

:::step{why="p(1) takes the else branch, and p(2) takes the other one."}
p(1) calls p(2) and q. p(2) calls q and q.
:::

:::answer
With main **6 nodes**. The text has three calls inside `p`, but each run uses only two of them.
:::

:::machine{#fig-tree-if spec="cd-09-ex-tree-if" depth="quick"}
:::
::::

::::example{#ex-tree-count view="row" level="gate" title="How often does f(6) call f?" adds="a recurrence for the calls replaces a tree that is too large to draw" depth="quick"}
With the `f` of the figure, how many calls of `f` does `f(6)` cause, itself included?

:::step{why="Every call is counted once, by the call that makes it."}
C(n) = 1 + C(n − 1) + C(n − 2), with C(0) = C(1) = 1.
:::

:::step{why="Each number needs only the two before it."}
C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15, C(6) = 25.
:::

:::answer
**25** calls. Main would be one more.
:::
::::

::::example{#ex-tree-orders view="row" level="gate" title="The tree from two lists" adds="the order of calls and the order of returns fix the whole tree" depth="quick"}
Calls: main, a, b, c, d. Returns: b, d, c, a, main. Who called d?

:::step{why="Someone who is still waiting was called earlier and returns later."}
x is above y in the tree exactly when x is **earlier** in the calls and **later** in the returns.
:::

:::step{why="Of all calls above d, the caller is the nearest one."}
Above d are main, a and c. The one called last is c.
:::

:::answer
**c** called d. `b` returned before d started, so it is not above d.
:::

:::machine{#fig-tree-orders spec="cd-09-ex-tree-orders" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-26" view="row" title="Which tree belongs to main?" tests="trick-own-calls,trick-count-calls" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-4" view="row" title="Preorder and postorder" tests="fig-tree" depth="quick"}
:::
:::practice{id="nx-cd-09-02-q01" view="row" title="Read the two orders" depth="quick"}
:::
:::practice{id="nx-cd-09-02-q02" view="row" title="Count the calls of g(5)" depth="quick"}
:::

## What is on the stack now?

**Picture it:** you stand somewhere in a cave with many branches. The rope behind you lies only along your way in. It does not show the side branches you have left. The stack is this rope.

**Spot it:** “which activation records are on the stack when…”, “the maximum depth of the stack”.

The stack is **one path of the tree**: from the root down to the call that is running. Everything beside the path has
returned already, or has not started.

:::machine{#fig-tree-stack spec="cd-09-tree-stack" depth="quick"}
:::

**Rule:** most records at one time = number of nodes on the **longest path** from the root.

:::trick{#trick-path title="Mark the node, walk up to the root" depth="quick"}
Find the running call in the tree and go from parent to parent until main. Those nodes are the stack, newest first.

- **Works when:** you know **which** run of the procedure is meant.
- **Fails when:** you list all calls made so far. Those that have returned are gone.
- **Example:** when `f(0)` runs inside `f(3)`: f(0), f(2), f(3), main. The first `f(1)` is not there.
:::

::::example{#ex-stack level="medium" title="Ten calls, how many records?" depth="quick"}
`main` calls `f(4)`. How many calls are made, and how many records are on the stack at most?

:::step{why="The trick above gives the number of nodes without drawing them."}
C(4) = 9, and main makes **10** calls.
:::

:::step{why="The first argument falls by 1 at each step, so the chain of first calls is the longest path."}
main, f(4), f(3), f(2), f(1): 5 nodes.
:::

:::answer
**10** calls, but at most **5** records at a time.
:::
::::

::::example{#ex-stack-fact view="row" level="easy" title="The deepest moment" adds="a chain of calls puts every one of them on the stack" depth="quick"}
`main` calls `fact(2)`. What is on the stack while `fact(0)` runs?

```c
int fact(n) {
  if (n == 0) return 1;
  return n * fact(n - 1);
}
void main() {
  print(fact(2));
}
```

:::step{why="Each fact still has to multiply, so it waits for the one it called."}
Nobody has returned yet: the tree is one single path.
:::

:::answer
main, fact(2), fact(1), fact(0): **4 records**. For `fact(n)` it is n + 2.
:::

:::machine{#fig-stack-fact spec="cd-09-ex-stack-fact" depth="quick"}
:::
::::

::::example{#ex-stack-mutual view="row" level="medium" title="Two procedures take turns" adds="the stack mixes records of different procedures" depth="quick"}
`even` and `odd` call each other. What is on the stack at the deepest point of `even(2)`?

```c
int even(n) {
  if (n == 0) return 1;
  return odd(n - 1);
}
int odd(n) {
  if (n == 0) return 0;
  return even(n - 1);
}
void main() {
  print(even(2));
}
```

:::step{why="Each call makes one more call before it returns."}
The tree is again one path: even(2), odd(1), even(0).
:::

:::answer
With main **4 records**, two of them of `even`. Recursion through a second procedure is still recursion.
:::

:::machine{#fig-stack-mutual spec="cd-09-ex-stack-mutual" depth="quick"}
:::
::::

::::example{#ex-stack-bytes view="row" level="gate" title="How many bytes at most?" adds="memory follows the longest path, time follows the number of nodes" depth="quick"}
Each record of `f` takes 40 bytes and main takes 60. How many bytes of stack does `f(3)` need?

```c
int f(n) {
  if (n < 2) return n;
  return f(n - 1) + f(n - 2);
}
void main() {
  print(f(3));
}
```

:::step{why="Only the calls of one path are in memory together."}
The longest path holds f(3), f(2), f(1): three records of `f`.
:::

:::answer
$3 \cdot 40 + 60 = 180$ bytes. Counting all five calls would give 260, a tempting wrong answer.
:::

:::machine{#fig-stack-wide spec="cd-09-ex-stack-wide" depth="quick"}
:::
::::

::::example{#ex-stack-tail view="row" level="gate" title="When the last act is the call" adds="a tail call can reuse the record, so recursion need not grow the stack" depth="quick"}
`sum(n, s)` returns `sum(n - 1, s + n)` and does nothing afterwards. `fact(n)` returns `n * fact(n - 1)`. Which one can run in a stack of fixed size?

```c
int sum(n, s) {
  if (n == 0) return s;
  return sum(n - 1, s + n);
}
void main() {
  print(sum(2, 0));
}
```

:::step{why="After the inner call, sum only hands the result on. Its n and s are never used again."}
The inner call may **overwrite** the record of the outer one: n = 1 and s = 2, then n = 0 and s = 3.
:::

:::step{why="fact must still multiply by its own n after the inner call."}
Its records have to wait, so they pile up.
:::

:::answer
**sum**, if the compiler reuses the record: 2 records instead of 4. This is a **tail call**. The output is 3 either way.
:::

:::machine{#fig-stack-tail spec="cd-09-ex-stack-tail" depth="quick"}
:::
::::

:::pyq{id="cse-2002-a-17" view="row" title="Between main and the current record" tests="trick-path" depth="quick"}
:::
:::practice{id="nx-cd-09-02-q03" view="row" title="The stack at one moment" depth="quick"}
:::
:::practice{id="nx-cd-09-02-q04" view="row" title="The deepest point" depth="quick"}
:::
:::practice{id="nx-cd-09-02-q05" view="row" title="Which statements are true?" depth="quick"}
:::

## Now count it yourself

:::machine{#try-count spec="cd-09-try-count" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One call, one activation record: arguments, return address, links, saved registers, locals.
- Tree: one node for each call, the parent is the caller, brothers from first to last.
- Calls in **preorder**, returns in **postorder**.
- Children are the calls in the procedure's own body that really run.
- The stack is **one path**, from main to the running call.
- Most records = nodes on the longest path. Time follows the number of nodes.
:::

Next: [find a variable of a procedure that is wrapped around yours](lesson:access-links).
