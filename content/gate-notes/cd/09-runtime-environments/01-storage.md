---
id: storage
subject: cd
chapter: runtime-environments
title: Static, stack or heap?
order: 1
prerequisites: [phases]
pyq_topics: [cd/runtime]
est_minutes: 30
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, programs and figures. Every output is worked out by _checks/cd/ch09_lessons.py and ch09_tricks.py."
  - "PYQs: src/gate/questions.json (cd/runtime); every key derived again in _checks/cd/ch09_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools (2nd ed.), chapter 7."
updated: "2026-12-24"
---

Think of three ways to keep things on a trip. Your own house stays where it is, whether you are there or not.

A hotel room is yours for one night, and is cleaned for the next guest. A rented garage is yours until you cancel it, and you pay on if you forget.

A running program keeps its data in just these three ways. So far the compiler only wrote lines such as `x = t3`. Now we ask: when the program runs, **where is x**?

:::why{#why-storage}
- **The problem:** the compiler must decide for every piece of data where in memory it will live, and for how long.
- **The obvious way:** give each variable one fixed place, for the whole run. Early FORTRAN did this.
- **Where it hurts:** a function that calls itself has two values of n at the same time, and only one place. And a list that grows while the program runs has no size that could be reserved.
- **The idea:** ask how long the data must live. Forever: a fixed place. As long as one call: a pile that grows and shrinks with the calls. Nobody can say: a free area where you ask for space and give it back.
:::

:::viz{#story-lodging-viz spec="cd-story-lodging" mode="animate"}
:::

:::terms{#terms-storage}
- **Run time:** the time while the program runs. The compiler is finished by then.
- **Global variable:** declared outside all functions, usable everywhere.
- **Local variable:** belongs to one call of one function.
- **Recursion:** a function calls itself, so several calls of it are open at once.
- **Pointer:** a value that is the address of something else.
- **Leak:** heap memory that nobody uses and nobody gave back.
:::

## Why one fixed place is not enough

Take `fact(n)`: if n is 0 the answer is 1, else it is `n * fact(n - 1)`. Give n one single box, and call `fact(3)`.

1. n is 3. To multiply, we first need `fact(2)`.
2. The new call writes 2 into the box. The 3 is gone.
3. It goes on to 1 and to 0. Now the box holds 0.
4. Back in the first call we want `n * …`. We look into the box and find 0, not 3. The answer is 0 in place of 6.

The call `fact(3)` was only **waiting**, and still needed its n. So every open call needs a box of its own. The last one opened is the first one finished, so the boxes lie on a pile: the **stack**.

And when is a pile not enough? When data must stay after its call is over.

A function that builds a list and returns it cannot leave the list in its own box, because that box is thrown away. Then the data goes to the **heap**.

:::world{#world-storage}
- **“Stack overflow”:** the error when calls are nested so deep that the pile is full. Recursion without an end does it. The question site took its name from it.
- **A program that eats more and more memory:** often it takes heap space and never gives it back.
- **Java, Python, Go, JavaScript:** a garbage collector returns unused heap space. In C you call `free` yourself.
:::

## Three places for data

Run this small program. A global, a local and a cell made with `new` each go somewhere else.

:::machine{#fig-areas spec="cd-09-areas" depth="quick"}
:::

| Place | Address fixed | The data dies |
|---|---|---|
| **Static** | before the run | when the program ends |
| **Stack** | when its procedure is called | when that call returns |
| **Heap** | when `new` or `malloc` runs | when it is freed or collected |

:::definition{#record-def term="Activation record" depth="quick"}
The block of memory for **one call**: its parameters, its local variables and the way back to the caller.
It is pushed on the stack at the call and popped at the return. A **stack frame** is the same thing.
:::

The programs in this chapter are short C, with one liberty: a procedure may be written inside another, as in
Pascal. `new(7)` stands for `malloc` and a store.

## Which storage does this feature need?

**Picture it:** which bag for which trip? A pocket is enough for a key, a rucksack for a day, and only a house move needs a van. You take the smallest that does the job. Storage is chosen in the same way: cheapest first.

**Spot it:** “heap allocation is required for…”, “recursion is not possible because…”

First see why static memory is not always enough. Give `fact` a single record and let it call itself.

:::machine{#fig-one spec="cd-09-one" depth="quick"}
:::

Two unfinished calls need two copies of `n`. Now try the places in order, cheapest first. **The first one
that can hold the data wins.**

:::machine{#fig-place spec="cd-09-place" depth="quick"}
:::

**Rule:** static needs a size known early and one copy at a time. The stack needs data that dies with its call.
Only the heap accepts everything.

:::trick{#trick-when-dies title="Ask when it dies" depth="quick"}
Skip the name of the feature. Ask: can this data still be needed **after its call returns**? Yes means heap. No means the stack is enough.

- **Works when:** the options are static, stack and heap.
- **Fails when:** one copy of a known size lives to the end. A global also outlives every call, and it is static.
- **Example:** recursion: every `n` dies with its call. Stack. A linked list built by a procedure stays. Heap.
:::

:::trick{#trick-recursion-stack title="Recursion is never the heap answer" depth="quick"}
In “which feature needs a heap?”, strike out recursion, global variables and dynamic scope at once. What is left is dynamic data.

- **Works when:** it asks what a feature **needs**.
- **Fails when:** it asks what recursion rules out. It rules out **purely static** allocation.
- **Example:** dynamic scope only searches the records of the callers, and those are already on the stack.
:::

::::example{#ex-feature level="medium" title="Three features, three places" depth="quick"}
A language has global variables, recursion with fixed-size locals, and `new`. What does each one need?

:::step{why="There is one copy of a global, and its size stands in the text."}
Globals: **static** memory.
:::

:::step{why="Many copies of the locals can exist at once, but each one dies with its own call."}
Recursion: a **stack**.
:::

:::step{why="A cell made with new must survive the call that made it, and nobody knows for how long."}
`new`: a **heap**.
:::

:::answer
Remove `new` and the heap can go. Remove recursion as well and even the stack can go.
:::
::::

::::example{#ex-global-array view="row" level="easy" title="A big array and a counter" adds="big is not the same as dynamic, and a static local lives with the globals" depth="quick"}
Where do a global `int A[100]` and a `static int calls` inside a procedure live?

:::step{why="100 is written in the program, so the compiler can reserve the space."}
`A` is static. Its length does not matter.
:::

:::step{why="The word static asks for one copy that survives between calls."}
`calls` is static too, although only its procedure can use the name.
:::

:::answer
Both in **static** memory.
:::

:::machine{#fig-global-array spec="cd-09-ex-global-array" depth="quick"}
:::
::::

::::example{#ex-late-size view="row" level="medium" title="The size is read from the input" adds="a size known only at the call still fits on the stack" depth="quick"}
A procedure declares a local array `buf[n]`, and `n` is read just before the call. Does it need a heap?

:::step{why="Static memory is handed out before the run, when n is still unknown."}
Static is out.
:::

:::step{why="At the call n has a value, so the record can be made exactly as long as it must be."}
The array dies with the call, so it goes **on the stack**.
:::

:::answer
No heap is needed. “Size unknown at compile time” rules out static memory, and nothing more.
:::

:::machine{#fig-late-size spec="cd-09-ex-late-size" depth="quick"}
:::
::::

::::example{#ex-new-node view="row" level="gate" title="A cell made inside a call" adds="the pointer is copied out, the cell stays where it is" depth="quick"}
What does this program print, and which part of it needs a heap?

```c
int *make(v) {
  return new(v);
}
void main() {
  int *a = make(4);
  int *b = make(9);
  print(*a, *b);
}
```

:::step{why="new takes the cell from the heap, so no record owns it."}
Both calls of `make` have returned, and both cells are still there.
:::

:::answer
It prints **4 9**. Only the two cells need the heap. The pointers `a` and `b` are ordinary locals of main.
:::

:::machine{#fig-new-node spec="cd-09-ex-new-node" depth="quick"}
:::
::::

::::example{#ex-dangling view="row" level="gate" title="Return the address of a local" adds="a dangling pointer: the address is alive, the variable is not" depth="quick"}
`make` returns `&x`, where `x` is its own local variable. What is wrong?

```c
int *make(v) {
  int x = v + 1;
  return &x;
}
void main() {
  int *p = make(4);
  print(*p);
}
```

:::step{why="x lies in the record of make, and that record is popped at the return."}
`p` leads to a place that is free again. The next call will write over it.
:::

:::answer
`p` is a **dangling pointer**. The cure is data that outlives the call: use the heap, or make `x` static.
:::

:::machine{#fig-dangling spec="cd-09-ex-dangling" depth="quick"}
:::
::::

:::pyq{id="cse-2014-3-cs-18" view="row" title="Four claims about recursion" tests="trick-recursion-stack,fig-one" depth="quick"}
:::
:::pyq{id="cse-2010-cs-14" view="row" title="Which languages need a heap?" tests="trick-when-dies" depth="quick"}
:::
:::pyq{id="cse-1997-a-8" view="row" title="Array sizes unknown at compile time" tests="ex-late-size" depth="quick"}
:::
:::pyq{id="cse-1997-a-10" view="row" title="When is heap allocation required?" tests="trick-recursion-stack" depth="quick"}
:::
:::pyq{id="cse-1994-a-1" view="row" title="Why old FORTRAN had no recursion" tests="fig-one" depth="quick"}
:::
:::practice{id="nx-cd-09-01-q01" view="row" title="Which of these need the heap?" depth="quick"}
:::
:::practice{id="nx-cd-09-01-q02" view="row" title="Two calls, one counter" depth="quick"}
:::

Describe any data yourself and see where it goes.

:::machine{#fig-own spec="cd-09-own" depth="quick"}
:::

## Statements about storage and nesting

**Picture it:** someone claims “without a van you cannot move house”. To test it, find one person who moved with a rucksack. Each claim about storage falls or stands with one small program.

**Spot it:** a list of claims with “cannot be implemented”, “is essential” or “only if”.

One feature breaks even the stack: a procedure that is **returned** and still uses a variable of the procedure
around it. Run it, then run the second program, where nothing is returned.

:::machine{#fig-closure spec="cd-09-closure" depth="quick"}
:::

| The language has… | It is enough to have… |
|---|---|
| no recursion, all sizes known | static memory |
| recursion, or locals sized at the call | a stack |
| nested procedures | a stack, plus access links or a display |
| procedures returned out of their surroundings | a heap for those records |

:::trick{#trick-one-program title="One small program per claim" depth="quick"}
Test each claim on the smallest program that uses **only** that feature. “Essential” and “cannot” are false as soon as one program manages without.

- **Works when:** the claim says what a feature needs or forbids.
- **Fails when:** you add a second feature by habit. Nesting alone does not bring recursion, and recursion alone does not bring nesting.
- **Example:** “recursion needs a heap”: `fact` runs on a stack alone. False.
:::

::::example{#ex-claims level="medium" title="True or false?" depth="quick"}
“A language with recursion but without nested procedures needs access links.”

:::step{why="An access link leads to the record of the procedure written around this one."}
Without nesting, nothing is written around a procedure. Every name is a local or a global.
:::

:::step{why="Locals are in the running record, and globals have a fixed address."}
Both are found without any link, however deep the recursion is.
:::

:::answer
**False.** Only nesting asks for access links.
:::
::::

::::example{#ex-no-recursion view="row" level="easy" title="Nested, but never recursive" adds="without recursion, static memory is enough even with nesting" depth="quick"}
`inner` and `outer` are written inside `main`, and nothing is recursive. Must there be a stack?

```c
void main() {
  int x = 1;
  void inner() {
    print(x);
  }
  void outer() {
    inner();
  }
  inner();
  outer();
}
```

:::step{why="No procedure starts again before it has returned."}
At no moment are there two records of the same procedure. One fixed record for each is enough.
:::

:::answer
**No.** Static memory can do it. The stack in the figure is a convenience, not a need.
:::

:::machine{#fig-no-recursion spec="cd-09-ex-no-recursion" depth="quick"}
:::
::::

::::example{#ex-pass-down view="row" level="medium" title="A procedure as an argument" adds="handing a procedure down is safe, because its surroundings are still on the stack" depth="quick"}
`show` uses `n` of `main` and is passed to `twice`. Does the stack still suffice?

```c
void twice(f) {
  f();
  f();
}
void main() {
  int n = 5;
  void show() {
    n++;
    print(n);
  }
  twice(show);
}
```

:::step{why="main waits under twice, so its record cannot have been popped."}
While `show` runs, `n` is still there. The passed procedure only has to bring its access link along.
:::

:::answer
**Yes.** It prints 6 and 7. Passing down is fine. Returning **up** is what breaks a stack.
:::

:::machine{#fig-pass-down spec="cd-09-ex-pass-down" depth="quick"}
:::
::::

::::example{#ex-plain-return view="row" level="gate" title="C returns functions, on a stack" adds="a returned procedure is harmless when it uses nothing around it" depth="quick"}
In C a function can return a pointer to a function. Why does C not need a heap for that?

```c
int k = 10;
int add(v) {
  return v + k;
}
fn pick() {
  return add;
}
void main() {
  fn f = pick();
  print(f(5));
}
```

:::step{why="C has no nested functions, so no function uses a local variable of another one."}
`add` needs its own `v` and the global `k`. Neither is in the record that was popped.
:::

:::answer
The trouble needs **both**: nested procedures and returning one. GATE 2008 means a language with both.
:::

:::machine{#fig-plain-return spec="cd-09-ex-plain-return" depth="quick"}
:::
::::

:::pyq{id="cse-2008-cs-54" view="row" title="Five claims about storage" tests="trick-one-program,fig-closure" depth="quick"}
:::
:::practice{id="nx-cd-09-01-q03" view="row" title="Which claims are true?" depth="quick"}
:::

## Garbage collection in one picture

**Picture it:** a cellar full of boxes. Which can be thrown away? Those that nobody can find any more. Two boxes with notes pointing at each other do not help, if no note in the house leads to either of them.

**Spot it:** “garbage”, “reference count”, “memory leak”.

A heap object is **garbage** when no path of pointers leads to it from any variable. Run the cycle with
counts first, then with mark and sweep.

:::machine{#fig-gc spec="cd-09-gc" depth="quick"}
:::

**Reference counting** frees an object the moment its count is 0. **Mark and sweep** follows the pointers from
the variables and frees whatever it did not meet.

:::trick{#trick-reachable title="Start at the variables, not at the object" depth="quick"}
Put a finger on each variable and follow the arrows. What no finger reaches is garbage, whatever its count says.

- **Works when:** it asks which objects are garbage or can be freed.
- **Fails when:** it asks what **reference counting** frees. Then only a count of 0 matters, and a dead cycle stays.
- **Example:** two objects that lead only to each other: garbage, but both counts are 1.
:::

::::example{#ex-gc level="medium" title="Count, or reach?" depth="quick"}
Variable `a` leads to object 1, and 1 leads to 2. Object 3 leads to 2, and nothing leads to 3. Which are garbage?

:::step{why="A finger on a reaches 1 and then 2."}
1 and 2 are in use.
:::

:::step{why="An arrow out of an object says nothing about who can reach it."}
3 has an arrow out, but none in.
:::

:::answer
Only **object 3**. When it goes, the count of 2 falls from 2 to 1.
:::
::::

::::example{#ex-gc-share view="row" level="easy" title="Two names for one object" adds="an object dies with its last arrow, not with the first" depth="quick"}
After line 3, is object 1 garbage? And after line 5?

```c
a = new
b = a
a = null
a = new
b = a
```

:::step{why="b was made to lead to the same object."}
After line 3 the count is 1: still in use.
:::

:::answer
Not after line 3. After **line 5** `b` has moved as well, the count is 0, and object 1 is garbage.
:::

:::machine{#fig-gc-share spec="cd-09-ex-gc-share" depth="quick"}
:::
::::

::::example{#ex-gc-chain view="row" level="medium" title="One line frees a whole list" adds="freeing one object can bring the next count to 0" depth="quick"}
Only `a` still leads into a list of three. What does `a = null` free?

```c
a = new
b = new
a.next = b
c = new
b.next = c
c = null
b = null
a = null
```

:::step{why="A freed object lets go of its own arrow."}
1 falls, so the count of 2 becomes 0. Then the same happens to 3.
:::

:::answer
**All three.** So one short assignment can take a long time with reference counting.
:::

:::machine{#fig-gc-chain spec="cd-09-ex-gc-chain" depth="quick"}
:::
::::

::::example{#ex-gc-half view="row" level="gate" title="A cycle that is still in use" adds="a cycle is garbage only when no variable reaches it" depth="quick"}
Objects 1 and 2 lead to each other. At the end only `c` leads to 1. What does mark and sweep free?

```c
a = new
b = new
a.next = b
b.next = a
b = null
c = new
c = a
a = null
```

:::step{why="Marking starts at the variables, and c leads to 1."}
1 is marked, then 2 through its arrow. A cycle alone proves nothing.
:::

:::answer
Only **object 3**, which lost its last arrow when `c` moved.
:::

:::machine{#fig-gc-half spec="cd-09-ex-gc-half" depth="quick"}
:::
::::

:::trap{#trap-gc title="Garbage or dangling?" depth="quick"}
**Garbage**: the object is there and no pointer leads to it. **Dangling**: the pointer is there and the object is gone.
A collector cures the first. The second comes from freeing too early.
:::

:::practice{id="nx-cd-09-01-q04" view="row" title="Which objects can be freed?" depth="quick"}
:::
:::practice{id="nx-cd-09-01-q05" view="row" title="What does counting miss?" depth="quick"}
:::

## Now place them yourself

:::machine{#try-sort spec="cd-09-try-sort" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- **Static:** known size, one copy. **Stack:** dies with its call. **Heap:** everything else.
- Recursion rules out purely static memory. It needs a stack, never a heap.
- A size known only at the call still fits on the stack.
- Data that outlives its call needs the heap. The address of a local that has gone is a dangling pointer.
- Nested procedures: a stack with access links. Returning one that uses its surroundings breaks the stack.
- Garbage is what no variable can reach. Reference counting misses cycles.
:::

Next: [draw the calls as a tree and read the stack off it](lesson:activation-records).
