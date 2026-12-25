---
id: parameter-passing
subject: cd
chapter: scope-and-parameters
title: Value, reference, value-result, name, need
order: 2
prerequisites: [scoping]
pyq_topics: [cd/runtime]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, programs and figures. Every output is worked out by _checks/cd/ch10_lessons.py and ch10_tricks.py with a second interpreter, _lib09.py."
  - "PYQs: src/gate/questions.json (cd/runtime, and seven from C programming and recursion); every key derived again in _checks/cd/ch10_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools (2nd ed.), section 1.6."
updated: "2026-12-24"
---

A friend wants to work on your essay. You can hand over a photocopy. You can share the one online document, so that every change appears at once.

Or you can give a copy and take over the finished version in the evening. Each time you “gave the essay”, and each time something else happens to yours.

A call `f(a)` also “gives a”. What the function may do to **your** a depends on how it was given.

:::why{#why-passing}
- **The problem:** a function needs values from its caller. Sometimes it should also change them, and sometimes it must never do so.
- **The obvious way:** always hand over a copy. That is safe.
- **Where it hurts:** a copy of an array with a million numbers costs time. And `swap(a, b)` with copies swaps the copies, while a and b stay as they were.
- **The idea:** let the language offer several ways: a copy, the address of the original, a copy that is written back, or even the unworked text of the argument.
:::

:::viz{#story-essay-viz spec="cd-story-essay" mode="animate"}
:::

:::terms{#terms-passing}
- **Argument:** what stands in the call, `a` in `f(a)`.
- **Parameter:** the name inside the function that receives it, `p` in `f(p)`.
- **Cell:** one place in memory that holds one value.
- **Address:** the number of a cell. Who has it can change the cell.
- **Alias:** a second name for the same cell.
- **Side effect:** a change outside the function that the caller can see.
:::

## Try to swap two numbers

```
void swap(p, q) { t = p;  p = q;  q = t; }
a = 1;  b = 2;  swap(a, b);
```

Draw boxes. The caller has a: 1 and b: 2.

1. **With copies (value).** The function gets boxes of its own, p: 1 and q: 2. It swaps them: p: 2, q: 1. Then it returns, and p and q are thrown away. The caller still has **1 and 2**. Nothing happened.
2. **With addresses (reference).** Now p and q are not boxes. They are other names for a and b. “p = q” writes into the box of a. After the return the caller has **2 and 1**.
3. **With copies that go back (value-result).** The function works on its own boxes, as in case 1. But at the return p is stored into a, and q into b. The caller has **2 and 1** as well.

Cases 2 and 3 end alike here, but on the way they differ. In case 2, a changed in the middle of the call.

In case 3 only at the end. Whoever looks at a **during** the call sees the difference, and many exam questions are about just that.

There is also a stranger way: do not work out the argument at all, but hand over its text, and work it out when it is used. That is call by **name**.

:::world{#world-passing}
- **C and Java:** always pass a copy. If the copy is an address, the function can still reach the original.
- **C++:** `int& p` asks for reference. Then `swap` works as written above.
- **Swift:** `inout` parameters are described as copy in, copy out, which is value-result.
- **Haskell:** works an argument out only when it is needed, and at most once. That is call by need.
- **C macros:** paste the text of the argument into the body, much like call by name.
:::

## Name the mechanism

**Picture it:** look at what lies on the friend's desk: a photocopy, a link to your document, or a note saying “ask me when you need it”.

And look at whether something comes back to you in the evening. These two looks name the rule.

**Spot it:** steps such as “create a local z, copy, run the body, copy back”, or “what is pushed for a and b?”

Switch the rule and look at two things only: what stands in the record of `f`, and what happens when `f` ends.

:::machine{#fig-five spec="cd-10-five" depth="quick"}
:::

| Rule | In the callee's record | At the return |
|---|---|---|
| **Value** | a copy | nothing |
| **Reference** | the address of the argument | nothing |
| **Value-result** (copy-restore) | a copy, and the address | the copy is stored back |
| **Name** | the text of the argument | nothing |
| **Need** | the text, then its first value | nothing |

:::trick{#trick-two-questions title="Two questions name the rule" depth="quick"}
Ask: is there a **copy** in the callee? Is something **stored back** at the end? Copy only: value. Both: value-result. No copy: reference, or name if the argument is worked out again.

- **Works when:** the question describes the steps of an implementation.
- **Fails when:** C passes a pointer. An address is copied, so it is still call by value.
- **Example:** “z := A[i]; run P with z; A[i] := z”: copy and store back. Value-result.
:::

::::example{#ex-mechanism level="medium" title="What is pushed?" depth="quick"}
`procedure P(var x; y)` is called as `P(a, b + 1)`. In Pascal `var` means by reference. What goes on the stack?

:::step{why="By reference the callee must be able to change a itself."}
For x: the **address** of a.
:::

:::step{why="By value only the result of the expression matters."}
For y: the **value** of b + 1.
:::

:::answer
An address and a number. In the body, x is reached through the address, y directly in the record.
:::
::::

::::example{#ex-pointer view="row" level="easy" title="How C swaps two variables" adds="call by value of an address can do the work of call by reference" depth="quick"}
C has only call by value. Why does this program still swap `a` and `b`?

```c
void swap(p, q) {
  int t = *p;
  *p = *q;
  *q = t;
}
void main() {
  int a = 3;
  int b = 8;
  swap(&a, &b);
  print(a, b);
}
```

:::step{why="p and q are copies, but copies of addresses."}
`*p = *q` follows the copied address to the cell of `a`.
:::

:::answer
It prints **8 3**. The pointers are passed by value, and the cells they lead to are changed.
:::

:::machine{#fig-pointer spec="cd-10-ex-c-pointer" depth="quick"}
:::
::::

::::example{#ex-shared-object view="row" level="medium" title="Objects in Java and Python" adds="a copied reference reaches the same object, but cannot move the caller's variable" depth="quick"}
Java and Python pass a copy of the **arrow** to an object. This program does the same with a pointer. What does it print?

```c
void change(p) {
  *p = 9;
  p = new(5);
  print(*p);
}
void main() {
  int *a = new(1);
  change(a);
  print(*a);
}
```

:::step{why="Both arrows lead to the same object."}
`*p = 9` is seen by main as well.
:::

:::step{why="p is only a copy of a."}
`p = new(5)` turns the copy to a new object. The arrow of main stays.
:::

:::answer
**5**, then **9**. So this is call by value, not by reference: by reference main would print 5 too.
:::

:::machine{#fig-shared-object spec="cd-10-ex-shared-object" depth="quick"}
:::
::::

::::example{#ex-only-out view="row" level="medium" title="Only at the end" adds="call by result: nothing goes in, the last value comes out" depth="quick"}
A parameter is not given any value at the call. The body stores into it, and at the return that value is copied into the
argument. Which rule is this?

:::step{why="Value-result copies twice: in at the call, out at the return."}
Here the first of the two copies is missing.
:::

:::answer
**Call by result**, the `out` parameter of Ada. A body that reads it before storing reads rubbish.
:::
::::

::::example{#ex-element view="row" level="gate" title="Which element gets the value back?" adds="the address for the copy back is fixed at the call" depth="quick"}
`p(A[i])` runs by value-result with i = 1, and the body sets i to 3. Where is the copy stored back?

```c
int i = 1;
int A[4] = {5, 6, 7, 8};
void p(x) {
  i = 3;
  x = 0;
}
void main() {
  p(A[i]);
  print(A[1], A[3]);
}
```

:::step{why="The argument is the cell that A[i] named when the call was made."}
Its address, that of A[1], was worked out once at the call.
:::

:::step{why="Working out A[i] again at the end would hit A[3], a cell the caller never passed."}
That is the mistake GATE 1992 asks you to repair.
:::

:::answer
Into **A[1]**. The output is 0 8.
:::

:::machine{#fig-element spec="cd-10-ex-element" depth="quick"}
:::
::::

:::pyq{id="cse-1993-ii-c-26" view="row" title="What is pushed for a and b?" tests="ex-mechanism" depth="quick"}
:::
:::pyq{id="cse-1992-b-10-a" view="row" title="Four steps for P(A[i])" tests="trick-two-questions,ex-element" depth="quick"}
:::
:::practice{id="nx-cd-10-02-q01" view="row" title="Three descriptions, three names" depth="quick"}
:::

## Reference: two names for one cell

**Picture it:** “Mum” and “Dr Rao” are one person. If Dr Rao cuts her hair, Mum has short hair too. Two names, one thing. By reference the parameter is only another name.

**Spot it:** “call by reference”, `var`, `&x`, FORTRAN.

By reference the parameter gets **no box of its own**. It is a second name for the caller's cell, so a store through one
name is seen through the other at once.

:::machine{#fig-ref spec="cd-10-ref" depth="quick"}
:::

An argument that is not a variable, such as `b + 5`, first gets a **temporary cell** without a name. The callee changes that cell, and nobody sees it afterwards.

:::trick{#trick-rename title="Write the caller's names into the body" depth="quick"}
Replace each parameter by the variable that was passed, and run the body on the caller's variables.

- **Works when:** every argument is a plain variable.
- **Fails when:** the body has a local with the same name. Rename that local first. For an element `A[i]`, fix i at the call.
- **Example:** f(x, y, z) with `z = x + y`, called as f(a, b, a): it says `a = a + b`.
:::

::::example{#ex-ref level="medium" title="Swap a variable with an expression" depth="quick"}
By reference, `swap(a, b + 1)` is called with a = 3 and b = 8. What are a and b afterwards?

:::step{why="b + 1 is no variable, so a cell t is made for its value."}
t = 9, and `swap` works on a and t.
:::

:::step{why="The names in swap stand for a and t. b takes no part."}
a becomes 9 and t becomes 3.
:::

:::answer
a = **9**, b = **8**. The 3 is lost with the temporary cell.
:::
::::

::::example{#ex-swap view="row" level="easy" title="The swap that does nothing" adds="by value the swap happens, but only between copies" depth="quick"}
What does this program print by reference, and what by value?

```c
void swap(x, y) {
  int t = x;
  x = y;
  y = t;
}
void main() {
  int a = 3;
  int b = 8;
  swap(a, b);
  print(a, b);
}
```

:::step{why="By reference x is a and y is b."}
The two cells of main change places.
:::

:::step{why="By value x and y are new cells, and they die with the call."}
Only the copies change places.
:::

:::answer
By reference **8 3**, by value **3 8**.
:::

:::machine{#fig-swap spec="cd-10-ex-ref-swap" depth="quick"}
:::
::::

::::example{#ex-temp view="row" level="medium" title="Add one to a * 2" adds="a store into a temporary is legal and lost, not an error" depth="quick"}
By reference, what does this program print?

```c
void addone(x) {
  x = x + 1;
  print(x);
}
void main() {
  int a = 4;
  addone(a * 2);
  print(a);
}
```

:::step{why="a * 2 has a value but no cell, so one is made: 8."}
`x = x + 1` turns it into 9.
:::

:::answer
**9**, then **4**. No error, and `a` never changes.
:::

:::machine{#fig-temp spec="cd-10-ex-ref-temp" depth="quick"}
:::
::::

::::example{#ex-same view="row" level="gate" title="The same variable twice" adds="two parameters can be the same cell" depth="quick"}
By reference, what does this program print?

```c
void f(x, y, z) {
  x = x + 2;
  z = x + y;
}
void main() {
  int a = 1;
  int b = 5;
  f(a, b, a);
  print(a, b);
}
```

:::step{why="x and z both name a, and y names b."}
Rewritten: `a = a + 2`, then `a = a + b`.
:::

:::step{why="The second line already uses the new a."}
a = 3, then a = 3 + 5 = 8.
:::

:::answer
**8 5**. With three separate cells the answer would have been another one.
:::

:::machine{#fig-same spec="cd-10-ex-ref-same" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-42" view="row" title="f(p, p), one by reference" tests="trick-rename" depth="quick"}
:::
:::note{#note-13-42 title="About GATE 2013" depth="quick"}
Everyone got the marks. In C the order in which `f(x,c)` and `x` are evaluated in the product is not fixed. If the call is
finished first, the result is 6561, option B.
:::
:::pyq{id="it-2007-cs-33" view="row" title="i and j, by value and by reference" tests="trick-rename" depth="quick"}
:::
:::pyq{id="cse-2006-cs-56" view="row" title="swap(ia, ib+5) in FORTRAN" tests="ex-ref,ex-temp" depth="quick"}
:::
:::pyq{id="cse-2004-cs-2" view="row" title="Can this swap work in C?" tests="ex-swap,ex-pointer" depth="quick"}
:::
:::pyq{id="cse-2001-a-42" view="row" title="func1(y, x, x)" tests="trick-rename,ex-same" depth="quick"}
:::
:::pyq{id="cse-1997-a-54-a-i" view="row" title="recur by value: what is printed?" tests="fig-ref" depth="quick"}
:::
:::pyq{id="cse-1997-a-54-a-ii" view="row" title="recur by value: how many calls?" tests="fig-ref" depth="quick"}
:::
:::pyq{id="cse-1997-a-54-b" view="row" title="recur by reference" tests="trick-rename" depth="quick"}
:::
:::practice{id="nx-cd-10-02-q02" view="row" title="f(a, b, a) once more" depth="quick"}
:::

## Value-result against reference

**Picture it:** two editors, one online document: each sees the other's changes at once. Two editors, each with a copy, both saved back in the evening: the last one to save wins, and the other's work is gone.

**Spot it:** “copy-restore”, “copy-in copy-out”, or both rules in one question.

Both rules change the caller's variable. They differ in **when**: reference changes it at once, value-result only at the
return.

:::machine{#fig-pair spec="cd-10-pair" depth="quick"}
:::

**Rule:** if nothing can touch one cell under two names during the call, both rules print the same.

:::trick{#trick-alias title="Look for a second name first" depth="quick"}
Before you trace, look for an alias: the same variable passed twice, or a global that is also passed. If there is none, value-result gives the same output as reference.

- **Works when:** the body ends normally.
- **Fails when:** the callee stops halfway, through an exception or an abort. Then nothing is copied back.
- **Example:** f(a, b) with a and b local to main: no alias, same output.
:::

:::trick{#trick-last-copy title="The last copy back wins" depth="quick"}
At the return, store the copies back one after another in the order of the parameters. What was stored into the cell during the call is overwritten.

- **Works when:** the question fixes the order, or all copies of one cell agree.
- **Fails when:** the order is not given and the copies differ. Then the result depends on the compiler.
- **Example:** f(a, a) with `x = 1; y = 2`: a ends as 2.
:::

::::example{#ex-pair level="medium" title="A parameter and a global" depth="quick"}
Global b = 3, called as f(b): `a = 5; print(b); b = 9`. What is printed inside, and what is b afterwards?

:::step{why="By reference a and b are one cell."}
a = 5 sets b. It prints 5, then b = 9.
:::

:::step{why="By value-result a is a copy until the return."}
b is still 3 when it is printed. b = 9 is then overwritten by the copy, 5.
:::

:::answer
Reference: **5**, then b = **9**. Value-result: **3**, then b = **5**.
:::
::::

::::example{#ex-clean view="row" level="easy" title="No second name, no difference" adds="without an alias the moment of the store cannot be seen" depth="quick"}
Does this program print different numbers under reference and value-result?

```c
void f(x, y) {
  x = x + y;
  y = 0;
}
void main() {
  int a = 4;
  int b = 6;
  f(a, b);
  print(a, b);
}
```

:::step{why="a and b are locals of main, and f knows them only as x and y."}
Each cell has one name during the call.
:::

:::answer
**No.** Both print 10 0.
:::

:::machine{#fig-clean spec="cd-10-ex-pair-clean" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="medium" title="Two copies for one cell" adds="the order of the copies back decides the result" depth="quick"}
By value-result, `a` is passed twice. What is printed?

```c
void f(x, y) {
  x = 1;
  y = 2;
}
void main() {
  int a = 0;
  f(a, a);
  print(a);
}
```

:::step{why="x and y are separate copies during the call."}
At the return x = 1 is stored into a, and then y = 2.
:::

:::answer
**2**, when copies go back from the first parameter to the last. In the other order it would be 1.
:::

:::machine{#fig-order spec="cd-10-ex-pair-order" depth="quick"}
:::
::::

::::example{#ex-pair-global view="row" level="gate" title="Read the global in between" adds="the copy and the global drift apart, then one is thrown away" depth="quick"}
What does this program print under reference, and what under value-result?

```c
int g = 1;
void f(x) {
  x = x + 1;
  g = g * 3;
  x = x + g;
}
void main() {
  f(g);
  print(g);
}
```

:::step{why="By reference x and g are one cell, so every line works on it."}
1 + 1 = 2, then 2 · 3 = 6, then 6 + 6 = 12.
:::

:::step{why="By value-result x is a copy, and g goes its own way."}
x = 2, g = 3, x = 2 + 3 = 5. At the return 5 replaces the 3.
:::

:::answer
**12** and **5**.
:::

:::machine{#fig-pair-global spec="cd-10-ex-pair-global" depth="quick"}
:::
::::

:::pyq{id="cse-2002-a-18" view="row" title="When can the results differ?" tests="trick-alias" depth="quick"}
:::
:::note{#note-02-18 title="About GATE 2002" depth="quick"}
The usual reason for a difference, two names for one cell, is not among the options. D is the accepted answer: after an
exception, reference has already changed the variable and value-result has not.
:::
:::pyq{id="cse-1999-b-63" view="row" title="P(a+b, a, a), three rules" tests="trick-last-copy,trick-rename" depth="quick"}
:::
:::pyq{id="cse-1996-b-67" view="row" title="test1 and test2" tests="ex-pair" depth="quick"}
:::
:::practice{id="nx-cd-10-02-q03" view="row" title="The same argument twice" depth="quick"}
:::

## Name and need

**Picture it:** “What is the time?” By name you look at the clock each time you use the answer, and it has moved on. By need you look once, write it down, and use the note for the rest of the day.

**Spot it:** “call by name”, “call by need”, “lazy evaluation”.

By **name** the argument travels as text, and each use works it out again with the values of that moment. By **need** the
first use works it out, and the value is kept. The piece of code that works it out is called a **thunk**.

:::machine{#fig-name spec="cd-10-name" depth="quick"}
:::

The names in the argument still mean the **caller's** variables. A local of the callee with the same name does not get in the way.

:::trick{#trick-paste title="Paste the argument into the body" depth="quick"}
By name: replace the parameter by the argument, in brackets, everywhere. Then run the body.

- **Works when:** the body has no local with a name that occurs in the argument, or you rename it first.
- **Fails when:** you skip that renaming. Under static scope the argument means the caller's variable, not the local.
- **Example:** `print(x)` with argument i + j: `print((i + j))`. After i = 5 it prints a new sum.
:::

:::trick{#trick-freeze title="Need: trace by name, then freeze" depth="quick"}
Work out the argument at its first use, write the number down, and use it from then on. Name and need differ only if a variable of the argument changes **after** the first use.

- **Works when:** the callee never stores into the parameter.
- **Fails when:** you freeze it at the call. That is call by value.
- **Example:** i + j with i changed between two prints: 11, 15 by name; 11, 11 by need.
:::

::::example{#ex-name level="medium" title="Changed before the first use" depth="quick"}
i = 1. `f(i * 10)` has the body `i = 2; print(x); i = 3; print(x)`. What is printed by value, need and name?

:::step{why="By value the argument is worked out before the body starts."}
Value: 10, 10.
:::

:::step{why="By need the first use comes after i = 2."}
Need: 20, 20. By name the second use sees i = 3: 20, 30.
:::

:::answer
Value **10 10**, need **20 20**, name **20 30**. Three rules, three outputs.
:::
::::

::::example{#ex-unused view="row" level="easy" title="An argument that would crash" adds="by name or need an unused argument is never worked out" depth="quick"}
By name, does the division by zero stop this program?

```c
int n = 0;
void pick(c, x) {
  if (c > 0) print(x);
  else print(100);
}
void main() {
  pick(n, 8 / n);
}
```

:::step{why="c is 0, so the branch with x is not taken."}
The text 8 / n is never worked out.
:::

:::answer
**No.** It prints 100. By value the program would fail before the body starts.
:::

:::machine{#fig-unused spec="cd-10-ex-name-unused" depth="quick"}
:::
::::

::::example{#ex-swap-name view="row" level="medium" title="The swap that fails by name" adds="an array element can become another element during the call" depth="quick"}
What does `swap(i, A[i])` do by name, with i = 1 and A[1] = 3?

```c
int i = 1;
int A[4] = {0, 3, 7, 9};
void swap(x, y) {
  int t = x;
  x = y;
  y = t;
}
void main() {
  swap(i, A[i]);
  print(i, A[1], A[3]);
}
```

:::step{why="Pasted in: t = i; i = A[i]; A[i] = t."}
t = 1, then i = 3.
:::

:::step{why="The last line works out A[i] again, and i is 3 now."}
The 1 goes into A[3], and A[1] keeps its 3.
:::

:::answer
It prints **3 3 1**. By reference A[1] would have got the 1.
:::

:::machine{#fig-swap-name spec="cd-10-ex-name-swap" depth="quick"}
:::
::::

::::example{#ex-jensen view="row" level="gate" title="One argument, a whole sum" adds="by name an argument can take a new value in every round of a loop" depth="quick"}
What does `sum(A[k])` return by name?

```c
int k;
int A[4] = {0, 2, 4, 6};
int sum(x) {
  int s = 0;
  k = 1;
  while (k < 4) {
    s += x;
    k++;
  }
  return s;
}
void main() {
  print(sum(A[k]));
}
```

:::step{why="Every round changes k and then works out A[k] again."}
A[1] + A[2] + A[3] = 2 + 4 + 6.
:::

:::step{why="By value, reference or need the argument is one single number or cell."}
By value the loop adds A[0] = 0 three times.
:::

:::answer
**12** by name, 0 by value. This is known as Jensen's device.
:::

:::machine{#fig-jensen spec="cd-10-ex-name-sum" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-73" view="row" title="P(i + j) by need" tests="trick-freeze" depth="quick"}
:::
:::pyq{id="cse-1994-a-20" view="row" title="Reference against name" tests="ex-swap-name" depth="quick"}
:::
:::practice{id="nx-cd-10-02-q04" view="row" title="Three rules for one call" depth="quick"}
:::

## Scope and passing together

**Picture it:** a parcel for “Asha”. First you find out which Asha is meant, then you hand it over in the agreed way. If you mix up the two steps, the right parcel reaches the wrong person.

**Spot it:** a scope rule **and** a passing rule in one question.

Take the two decisions in this order, at every line. **First the box:** which variable does the name mean? **Then the cell:**
is it a parameter, and what does that parameter stand for?

:::machine{#fig-both spec="cd-10-both" depth="quick"}
:::

:::trick{#trick-box-then-cell title="First the box, then the cell" depth="quick"}
At the call, find the argument with the scope rule, **standing in the caller**. In the body, only names that are neither local nor parameter need the scope rule.

- **Works when:** passing is by value, reference or value-result.
- **Fails when:** passing is by name. Then it is looked up at every use, and under dynamic scope the callee's locals come first.
- **Example:** `m(a)` in main passes the global a, whatever m declares.
:::

::::example{#ex-both level="medium" title="Read the figure's program" depth="quick"}
Dynamic scope, by reference. Global x = 1. `p(x)` declares x = 5 and calls `q(y)`: `z = z + x; print(z)`.

:::step{why="The argument is found while standing in main."}
y is the global x, and so is z.
:::

:::step{why="The free name x in q is looked up in the callers, and p has one."}
z = 1 + 5 = 6. The store goes to the global x.
:::

:::answer
It prints **6**, then **5** in `p`, then **6** in main.
:::
::::

::::example{#ex-both-main view="row" level="easy" title="main hides the global" adds="an argument is looked up in the caller, before the callee exists" depth="quick"}
Dynamic scope, by reference. What is printed?

```c
int a = 2;
void f(x) {
  x = x + a;
  print(x);
}
void main() {
  int a = 7;
  f(a);
  print(a);
}
```

:::step{why="main has its own a, so the argument is that one."}
x is the a of main.
:::

:::step{why="f has no a. Its caller main has one: the same cell."}
x = 7 + 7 = 14.
:::

:::answer
**14, 14.** With static scope the a in `f` is the global 2, and both prints give 9.
:::

:::machine{#fig-both-main spec="cd-10-ex-both-main" depth="quick"}
:::
::::

::::example{#ex-both-chain view="row" level="medium" title="A reference handed on" adds="a reference to a reference still ends at the first cell" depth="quick"}
Static scope, by reference. What is printed?

```c
int a = 1;
void g(x) {
  x = x + a;
}
void f(y) {
  int a = 10;
  g(y);
  g(a);
  print(a);
}
void main() {
  f(a);
  print(a);
}
```

:::step{why="y is the global a, so g(y) works on the global a: 1 + 1."}
The global a is 2.
:::

:::step{why="g(a) passes the local a of f, but the free a in g is the global."}
The local a becomes 10 + 2 = 12.
:::

:::answer
**12**, then **2**.
:::

:::machine{#fig-both-chain spec="cd-10-ex-both-chain" depth="quick"}
:::
::::

::::example{#ex-both-name view="row" level="gate" title="The local gets in the way" adds="by name under dynamic scope the callee's own variables capture the argument" depth="quick"}
Dynamic scope, by name. What does `f(a * 2)` print?

```c
int a = 3;
void f(x) {
  int a = 20;
  print(x + 1);
  a = 40;
  print(x);
}
void main() {
  f(a * 2);
}
```

:::step{why="The text a * 2 is worked out inside f, and there the newest a is 20."}
First print: 40 + 1 = 41.
:::

:::step{why="f changes its a between the two uses."}
Second print: 40 · 2 = 80.
:::

:::answer
**41, 80.** Under static scope the argument means the global a, which stays 3: 7, 6.
:::

:::machine{#fig-both-name spec="cd-10-ex-both-name" depth="quick"}
:::
::::

:::pyq{id="cse-2016-1-cs-36" view="row" title="m(a) and n(a)" tests="trick-box-then-cell" depth="quick"}
:::
:::note{#note-16-36 title="About GATE 2016" depth="quick"}
The key 4, 4 reads `a = 1` in `m` as the declaration of a **local** a. If it were a store into the global, y would be the
same cell, y − a would be 0, and the output would be 0, 0. That is not an option.
:::
:::pyq{id="cse-2003-cs-74" view="row" title="P(i + j) by name, dynamic scope" tests="ex-both-name" depth="quick"}
:::
:::pyq{id="cse-2001-a-44" view="row" title="W and D" tests="trick-box-then-cell" depth="quick"}
:::
:::pyq{id="cse-2000-b-18-a" view="row" title="P and Q: value, static scope" tests="trick-box-then-cell" depth="quick"}
:::
:::pyq{id="cse-2000-b-18-b" view="row" title="P and Q: reference, dynamic scope" tests="trick-box-then-cell,ex-both" depth="quick"}
:::
:::practice{id="nx-cd-10-02-q05" view="row" title="Reference under dynamic scope" depth="quick"}
:::
:::practice{id="nx-cd-10-02-q06" view="row" title="Name against need, two scopes" depth="quick"}
:::

## Now predict three outputs

:::machine{#try-predict spec="cd-10-try-predict" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- **Value:** a copy in. **Reference:** a second name. **Value-result:** a copy in, and back at the end.
- **Name:** the text, worked out at every use. **Need:** worked out once, at the first use.
- An expression by reference gets a temporary cell. Changes to it are lost.
- No alias: value-result and reference print the same. With an alias, trace both.
- Copies go back in order, and the last one wins. The address was fixed at the call.
- Scope and passing: find the argument in the caller, then run the body.
:::

That is how a program runs. Next: [make it run faster, one basic block at a time](lesson:basic-blocks).
