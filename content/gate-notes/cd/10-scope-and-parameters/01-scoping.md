---
id: scoping
subject: cd
chapter: scope-and-parameters
title: Static and dynamic scoping
order: 1
prerequisites: [activation-records]
pyq_topics: [cd/runtime]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, programs and figures. Every output is worked out by _checks/cd/ch10_lessons.py and ch10_tricks.py with a second interpreter, _lib09.py."
  - "PYQs: src/gate/questions.json (cd/runtime, and two from C programming); every key derived again in _checks/cd/ch10_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools (2nd ed.), section 1.6."
updated: "2026-12-24"
---

In your family “the car” means your parents' car. You visit a friend, and you say “the car is red”. Do you still mean your family's car, or the one that stands in front of your friend's house?

Both answers make sense. A function that says `x` without having an x of its own raises the same question: the x where the function was **written**, or the x where it was **called**? The language must choose, and this lesson shows both choices.

:::why{#why-scoping}
- **The problem:** big programs reuse short names such as `i`, `x` or `count`. When a function uses a name it did not declare, someone must say which variable is meant.
- **The obvious way:** let every name exist only once in the whole program.
- **Where it hurts:** with 500 functions and several authors you would soon write `count_of_lines_in_file_reader_2`, and two people would still collide.
- **The idea:** allow the same name many times, and fix a **search order**. Look near first, then further out. The only choice left is what “further out” means: in the text, or along the calls.
:::

:::viz{#story-car-viz spec="cd-story-car" mode="animate"}
:::

:::terms{#terms-scoping}
- **Scope:** the part of a program in which a declaration counts.
- **Static scope:** search in the text around the function. Also called lexical scope.
- **Dynamic scope:** search in the functions that called, newest first.
- **Hidden:** an outer variable that cannot be reached because a nearer one has the same name.
- **Binding:** the tie between a name and the thing it means.
:::

## One tiny program, two answers

```
int x = 1;
void show() { print(x); }
void test() { int x = 2; show(); }
main: test();
```

`show` has no x. Ask both ways.

1. **By the text (static):** what stands around `show`? Only the global level, and there x is 1. It prints **1**.
2. **By the calls (dynamic):** who called `show`? `test`, and it has an x with the value 2. It prints **2**.

Now think as the author of `show`. With static scope you can read your ten lines and know which x is meant.

With dynamic scope anybody who calls you can change the meaning of your code, even by accident. That is why nearly all languages today chose static scope.

| Rule | A missing name is searched in |
|---|---|
| **Static** (lexical) scope | the text around the procedure, from the inside out |
| **Dynamic** scope | the procedures that are still waiting, newest first |

Both rules try the procedure's own variables first and the globals last. C, Java, Pascal and Python use static scope. If a question names no rule, static is meant.

:::world{#world-scoping}
- **C, Java, Python, JavaScript, Go, Rust:** static scope.
- **The Bash shell:** a `local` variable is seen by the functions you call. That is dynamic scope, still in daily use.
- **Emacs Lisp:** was dynamic for decades, and today offers static scope file by file.
:::

## Which variables are visible here?

**Picture it:** you stand in a room with a window to the hall, and the hall has a window to the street.

You see your room, the hall and the street. You do not see into the next room, and nobody outside sees into yours.

**Spot it:** “the variables accessible in S1”, “which declaration applies to this occurrence?”

Draw a box around every procedure and every block. A search starts in the smallest box around the use and only goes
**outwards**. The first declaration it meets wins, and every outer one of the same name is **hidden**.

:::machine{#fig-boxes spec="cd-10-boxes" depth="quick"}
:::

**Rule:** a line sees its own box and the boxes around it. It never sees into a box beside it or inside it.

:::trick{#trick-cross-out title="Collect outwards, cross out repeats" depth="quick"}
Go from the inner box outwards and list every name with its box. If a name is on the list already, cross out the new one.

- **Works when:** the scope rule is static.
- **Fails when:** you start outside and work inwards. Then you keep the hidden variable and lose the visible one.
- **Example:** line 7 above: z of inner, x and n of outer, y of the globals. The global x is crossed out.
:::

::::example{#ex-visible level="medium" title="What can the last line see?" depth="quick"}
In the figure, what can `print(x)` in `main` see?

:::step{why="main declares nothing, so the search goes straight to the box around it."}
The globals x and y.
:::

:::step{why="outer is a box beside main, not around it."}
The x, n and z in there are out of reach, even though `outer` has just been called.
:::

:::answer
**x and y of the globals.** The line prints 1.
:::
::::

::::example{#ex-param view="row" level="easy" title="A parameter hides a global" adds="parameters stand in the box of their procedure" depth="quick"}
Which `n` does `g` print, and which one does `main` print?

```c
int n = 9;
void f(n) {
  void g() {
    print(n);
  }
  g();
}
void main() {
  f(4);
  print(n);
}
```

:::step{why="The parameter n belongs to the box of f, and g is inside that box."}
From `g` the search meets the n of `f` first.
:::

:::answer
`g` prints **4** and `main` prints **9**.
:::

:::machine{#fig-param spec="cd-10-ex-box-param" depth="quick"}
:::
::::

::::example{#ex-blocks view="row" level="medium" title="Blocks inside a function" adds="in C every pair of braces with a declaration is a box" depth="quick"}
What does this program print?

```c
void main() {
  int a = 1;
  {
    int a = 2;
    int b = a;
    {
      int b = 3;
      print(a, b);
    }
    print(a, b);
  }
  print(a);
}
```

:::step{why="The innermost block has its own b, and the a of the block around it."}
First print: a = 2, b = 3.
:::

:::step{why="At a closing brace the variables of that block are gone, and the hidden ones are seen again."}
Second print: a = 2, b = 2. Third print: a = 1.
:::

:::answer
**2 3**, then **2 2**, then **1**.
:::

:::machine{#fig-blocks spec="cd-10-ex-box-blocks" depth="quick"}
:::
::::

::::example{#ex-with view="row" level="medium" title="Pascal: with opens a box too" adds="the fields of a record can hide variables" depth="quick"}
`r` is a record with the fields a and b. There are also variables a and c.

```pascal
with r do
begin
  a := 1;
  c := 2
end
```

Which a and which c get a value?

:::step{why="with r puts one more box around its body, and the fields of r are declared in it."}
`a` is found there: it is the field `r.a`.
:::

:::step{why="r has no field c, so the search goes one box out."}
`c` is the ordinary variable.
:::

:::answer
`r.a` and the variable `c`. The variable `a` is hidden inside the `with`.
:::
::::

::::example{#ex-late view="row" level="gate" title="Used before it is declared" adds="in C a declaration counts only from its own line on" depth="quick"}
What does this program print under the C rule?

```c
int x = 1;
void f() {
  print(x);
  int x = 2;
  print(x);
}
void main() {
  f();
}
```

:::step{why="On the first print the local x has not been declared yet."}
The search passes the box of `f` and finds the global: 1.
:::

:::step{why="After its line the local x hides the global."}
The second print finds the local: 2.
:::

:::answer
**1, then 2.** The same name in the same procedure means two different variables.
:::

:::machine{#fig-late spec="cd-10-ex-box-late" depth="quick"}
:::
::::

:::pyq{id="cse-1997-a-33" view="row" title="Accessible in S1 and in S2" tests="trick-cross-out,fig-boxes" depth="quick"}
:::
:::note{#note-97-33 title="About GATE 1997" depth="quick"}
The scan of options A and C is damaged. They are read as “y and i in S2” and “i and y in S2”. The answer does not depend on it.
:::
:::pyq{id="cse-1995-b-58-a" view="row" title="Fields and variables with one name" tests="ex-with" depth="quick"}
:::
:::practice{id="nx-cd-10-01-q01" view="row" title="Which variables can line 6 use?" depth="quick"}
:::
:::practice{id="nx-cd-10-01-q02" view="row" title="Three blocks, one name" depth="quick"}
:::

## Same program, two outputs

**Picture it:** a cook takes “salt” from the shelf. One rule says: always from the kitchen where the cook learned. The other says: from the kitchen where the cook works tonight. Same cook, same recipe, another taste.

**Spot it:** “assuming static scoping … assuming dynamic scoping”, “what is printed?”

Switch the rule and watch the search. Static scope follows the link to the text around, dynamic scope the link to the caller.

:::machine{#fig-scopes spec="cd-10-scopes" depth="quick"}
:::

An **assignment** searches in the same way as a read. The second program shows it: the two rules change two different variables.

:::trick{#trick-flat title="No nesting: straight to the global" depth="quick"}
If no procedure is written inside another, static scope has only two places: the procedure itself, or the globals. Do not trace the calls to find a name.

- **Works when:** the rule is static and the program is flat, like C.
- **Fails when:** the rule is dynamic, or the procedure is nested in another one that declares the name.
- **Example:** `show` has no x, so it prints the global, whoever calls it.
:::

:::trick{#trick-pile title="Dynamic: one pile for each name" depth="quick"}
Keep a pile of values for each name. A declaration adds one, the return takes it off. Every use means the **top**.

- **Works when:** the rule is dynamic. You never have to search.
- **Fails when:** the rule is static: there the top of the pile can belong to a caller that is out of sight.
- **Example:** in `middle` the pile of x is 1, 2. `show` reads 2. After the return the top is 1 again.
:::

Books call the two ways to build it **deep access** (search the callers at each use) and **shallow access** (keep the piles). Both give the same output.

::::example{#ex-two level="medium" title="A store under both rules" depth="quick"}
The second program of the figure: `middle` has x = 2 and calls `change`, which runs `x = x + 10`.

:::step{why="change is written at the outermost level, so around it there are only the globals."}
Static: the global x becomes 11. `middle` prints its own 2, then main prints 11.
:::

:::step{why="The newest x belongs to the caller, middle."}
Dynamic: the x of `middle` becomes 12 and is printed. The global stays 1.
:::

:::answer
Static: **2, 11**. Dynamic: **12, 1**.
:::
::::

::::example{#ex-main-x view="row" level="easy" title="main declares x as well" adds="main is a caller like any other, its variables are not globals" depth="quick"}
What does this program print under each rule?

```c
int x = 5;
void show() {
  print(x);
}
void main() {
  int x = 6;
  show();
}
```

:::step{why="show is written outside main."}
Static: the global x, which is 5.
:::

:::step{why="main is waiting, and it has an x."}
Dynamic: the x of main, which is 6.
:::

:::answer
**5** and **6**.
:::

:::machine{#fig-main-x spec="cd-10-ex-scope-main" depth="quick"}
:::
::::

::::example{#ex-static-local view="row" level="medium" title="static int is another word" adds="static in front of a variable is about its life, not about the scope rule" depth="quick"}
What does this C program print? The global `b` starts at 0.

```c
int b;
void next() {
  static int a = 5;
  int b = 1;
  a += b;
  b++;
  print(a, b);
}
void main() {
  static int a = 3;
  next();
  a += 1;
  next();
  print(a, b);
}
```

:::step{why="The static a of next keeps its value. Its b starts at 1 in every call."}
First call: a = 5 + 1 = 6, b = 2. Second call: a = 6 + 1 = 7, b = 2.
:::

:::step{why="main has its own static a, which next cannot see, and no b."}
In main a = 3 + 1 = 4, and b is the global: 0.
:::

:::answer
**6 2**, then **7 2**, then **4 0**.
:::

:::machine{#fig-static-local spec="cd-10-ex-scope-static-local" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="gate" title="Three procedures deep" adds="under dynamic scope one line can read a different variable each time" depth="quick"}
`c` runs three times. What does it print under dynamic scope?

```c
int x = 1;
void c() {
  print(x);
}
void b() {
  c();
  x = 7;
}
void a() {
  int x = 2;
  b();
  c();
}
void main() {
  a();
  c();
}
```

:::step{why="The first c is called by b, and b by a. The newest x is the one of a."}
2. Then `x = 7` in `b` changes that same x.
:::

:::step{why="The second c is called by a itself."}
7. After the return of `a` its x is gone, so the third c finds the global.
:::

:::answer
**2, 7, 1.** Static scope prints 1, 7, 7: every x outside `a` is the global one.
:::

:::machine{#fig-chain spec="cd-10-ex-scope-chain" depth="quick"}
:::
::::

:::pyq{id="cse-2012-cs-48" view="row" title="Static locals and a global" tests="ex-static-local" depth="quick"}
:::
:::pyq{id="it-2007-cs-34" view="row" title="main, f and g" tests="trick-flat,trick-pile" depth="quick"}
:::
:::pyq{id="cse-1999-a-38" view="row" title="show and small" tests="trick-pile" depth="quick"}
:::
:::pyq{id="cse-1994-b-44-i" view="row" title="one and two, static scope" tests="trick-flat" depth="quick"}
:::
:::pyq{id="cse-1994-b-44-ii" view="row" title="one and two, dynamic scope" tests="trick-pile" depth="quick"}
:::
:::pyq{id="cse-1991-b-9-b" view="row" title="P stores into a and b" tests="ex-two" depth="quick"}
:::
:::practice{id="nx-cd-10-01-q03" view="row" title="Print, change, print" depth="quick"}
:::
:::practice{id="nx-cd-10-01-q04" view="row" title="Nested, under both rules" depth="quick"}
:::

## Early and late binding

**Picture it:** a wedding invitation with a printed address, and one that says “call me on the day”.

The printed one is quick to use and cannot change. The call costs time, but fits the day. Bindings are early or late in the same sense.

**Spot it:** “early binding”, “late binding”, “at compile time or at run time?”

A **binding** ties a name to something: a type, an address, a value, a procedure. It is **early** when it is made before
the program runs, and **late** when it is made during the run.

:::machine{#fig-when spec="cd-10-when" depth="quick"}
:::

Static scope can be settled early, because the text does not change. Dynamic scope must wait, because the callers are
known only during the run.

:::trick{#trick-two-runs title="Can two runs disagree?" depth="quick"}
Imagine two runs with different input. If the answer can differ, the binding is late. If not, it can be early.

- **Works when:** it asks whether something is **possible** at compile time.
- **Fails when:** it asks for the address of a local variable. The compiler fixes its distance inside the record; the address itself comes with the call.
- **Example:** which `x` a callee finds under dynamic scope depends on the caller. Late.
:::

::::example{#ex-binding level="medium" title="Early or late?" depth="quick"}
In C, take the type of a local variable, its value, and its place inside the record.

:::step{why="The declaration gives the type, and it is the same in every run."}
Type: **early**.
:::

:::step{why="The compiler lays out the record, so it knows the distance from its start."}
Place inside the record: **early**.
:::

:::answer
Only the **value** is bound late. Because the first two are early, the running code has nothing to look up.
:::
::::

::::example{#ex-when-array view="row" level="easy" title="Two array declarations" adds="the same kind of binding can be early or late" depth="quick"}
When is the size bound: in `int A[100]`, and in `int A[n]` with n read from the input?

:::step{why="100 stands in the text. n does not have a value yet when the program is compiled."}
Two runs can read two values of n.
:::

:::answer
`int A[100]`: **early**. `int A[n]`: **late**.
:::

:::machine{#fig-when-array spec="cd-10-ex-when-array" depth="quick"}
:::
::::

::::example{#ex-when-call view="row" level="medium" title="Which procedure is called?" adds="a call through a parameter is bound late, even under static scope" depth="quick"}
Under static scope, `f` is declared in the program and `g` is a parameter. When is it known which code `f(3)` and `g(3)` run?

:::step{why="The declaration that g leads to is known early, but it is only a parameter."}
Its value, a procedure, comes with each call.
:::

:::answer
`f(3)`: **early**. `g(3)`: **late**. Method calls on objects work like `g(3)`.
:::

:::machine{#fig-when-call spec="cd-10-ex-when-call" depth="quick"}
:::
::::

::::example{#ex-binding-cost view="row" level="gate" title="What does late cost?" adds="early binding buys speed, late binding buys freedom" depth="quick"}
A name is used in a loop that runs a million times. Compare the lookup under static and under dynamic scope.

:::step{why="Under static scope the compiler has already written the way to the variable into the code."}
Each use is a fixed number of steps, with no search.
:::

:::step{why="Under dynamic scope the variable can be another one at the next call."}
The running program itself must search or keep piles.
:::

:::answer
Early binding **raises** execution speed, late binding **lowers** it. What late binding gives is flexibility.
:::
::::

:::pyq{id="it-2007-cs-35" view="row" title="Four gaps: early, late, faster, slower" tests="fig-when,ex-binding-cost" depth="quick"}
:::
:::practice{id="nx-cd-10-01-q05" view="row" title="Which bindings are early?" depth="quick"}
:::

## Now predict both outputs

:::machine{#try-scopes spec="cd-10-try-scopes" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Own variables first, globals last. Between them: **static** asks the text, **dynamic** asks the callers.
- Static: go outwards through the boxes, first hit wins, the rest is hidden.
- Flat program under static scope: a missing name is always the global.
- Dynamic: one pile for each name, always use the top.
- A store looks for its name just like a read.
- Static scope can be bound early, dynamic scope only late. Early is faster, late is more flexible.
:::

Next: [what a call does to its arguments](lesson:parameter-passing).
