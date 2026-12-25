---
id: access-links
subject: cd
chapter: runtime-environments
title: Access links and displays
order: 3
prerequisites: [activation-records]
pyq_topics: [cd/runtime]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, programs and figures. Every link and display is worked out by _checks/cd/ch09_lessons.py and ch09_tricks.py."
  - "PYQs: src/gate/questions.json (cd/runtime); every key derived again in _checks/cd/ch09_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools (2nd ed.), section 7.3."
updated: "2026-12-24"
---

You work in a team inside a department inside a company. You need the department's printer code. Whom do you ask: the person who gave you this job, or the department you **belong** to?

A colleague from another building may have given you the job, and that one does not know the code.

Functions written inside other functions have the same question. They need a variable from outside, and the caller is not always the one who has it.

:::why{#why-access-links}
- **The problem:** a function inside another may use its variables. They lie in some older record on the stack. Which one?
- **The obvious way:** look into the caller's record, just below.
- **Where it hurts:** the caller may be a neighbour, or the function itself, called again. Then the variable is one or many records deeper, and how many changes from run to run.
- **The idea:** when a record is made, store in it a pointer to the record of the function **around** it. Following such pointers always leads outwards in the text.
:::

:::viz{#story-printer-viz spec="cd-story-printer" mode="animate"}
:::

:::terms{#terms-access-links}
- **Nested function:** written inside another function, as in Pascal, Python or JavaScript.
- **Non-local variable:** used here, declared in a function around this one.
- **Link:** a pointer from one record to an older one.
- **Level:** how deep a function is nested in the text.
- **Display:** a small table with one pointer for each level.
:::

## Find one variable by hand

```
main:  x = 5
  P inside main:  prints x
  Q inside main:  x = 9 (its own),  calls P
main calls Q
```

The stack holds main, then Q, then P. Now P wants to print x.

1. P has no x of its own. So the x of a function **around** P is meant.
2. Look at the text: P is written in main. So the x of main is meant, and that is 5.
3. Look at the stack: the record below P is Q, with an x = 9. Whoever asks the caller gets **9**, and that is wrong here.
4. So P's record needs a pointer that jumps over Q, straight to main. That pointer is the **access link**.

P has another pointer too, to Q. It is used when P is finished, because then Q goes on. That is the **control link**. Two pointers, for two questions: “where do I go back to?” and “where do I belong?”

:::world{#world-access-links}
- **JavaScript and Python:** functions inside functions are used every day. The engine keeps a link from each to the variables around it.
- **C:** does not allow a function inside a function, so standard C needs no access links at all.
- **Pascal and Ada:** allow it, and their compilers are the classic home of links and displays.
:::

## Two links, two questions

Each record keeps two pointers to older records.

| Link | Also called | The question it answers |
|---|---|---|
| **Control link** | dynamic link | Who called me? |
| **Access link** | static link | Inside which procedure am I written, and where is its newest record? |

The control link is for going back. The access link is for finding variables. They often lead to the same record, and
every GATE question is about a case where they do not.

:::definition{#level-def term="Nesting level" depth="quick"}
How deep a procedure is written in the text. Here main has level 1, a procedure inside main has level 2, and so on. The
level never depends on who calls. Some books start at 0. Only differences matter.
:::

## Draw the links

**Picture it:** on a form you write “sent by” and “department”. Often both name the same place. When someone from outside sent you, they differ. Exam questions are always about this case.

**Spot it:** “the correct set of activation records along with their access links”, “static link and dynamic link”.

Run the program. A full line is a control link, a broken line is an access link.

:::machine{#fig-links spec="cd-09-links" depth="quick"}
:::

`swap` is called by `part`, yet its access link leads to `main`, because `swap` is **written** in `main`.

**Rule:** a procedure of level $m$ reaches a variable of a procedure of level $k$ over $m - k$ access links.

:::trick{#trick-indent title="Read the indentation" depth="quick"}
Control link: one record down, always. Access link: find the procedure written **around** this one, then go down the stack to its **newest** record.

- **Works when:** procedures are called by name, as in every past question.
- **Fails when:** a procedure arrives as an **argument**. It brings along the link it had where it was named.
- **Example:** `sort` calls itself. Control link: to the older `sort`. Access link: to `main`.
:::

:::trick{#trick-hops title="How many links does the caller follow?" depth="quick"}
Caller at level $m$, called procedure at level $k$: start in the caller's record and follow $m - k + 1$ access links. There is the new access link.

- **Works when:** the call is legal, so $k \le m + 1$.
- **Fails when:** you use the formula for a **variable**. That needs $m - k$, one less.
- **Example:** calling a procedure written inside you: $k = m + 1$, so 0 links. The new record leads to you.
:::

::::example{#ex-links level="medium" title="From the inside back to the outside" depth="quick"}
In the figure `part` (level 3) calls `swap` (level 2). Where does the access link of `swap` lead, and how is it found?

:::step{why="swap is written in main, so it must see the variables of main."}
It has to lead to the record of **main**.
:::

:::step{why="part cannot know the address, but its own links lead there."}
Follow $3 - 2 + 1 = 2$ links from `part`: first to `sort`, then to `main`.
:::

:::answer
To **main**, two links away. The control link leads to `part`.
:::
::::

::::example{#ex-links-brother view="row" level="easy" title="The caller has an x too" adds="the caller's variables are not visible, only those of the text around" depth="quick"}
`a` and `b` are both written in `main`. `a` has its own `x` and calls `b`, which prints `x`. Which one?

```c
void main() {
  int x = 7;
  void b() {
    print(x);
  }
  void a() {
    int x = 3;
    b();
  }
  a();
}
```

:::step{why="b is written in main, not in a."}
The access link of `b` skips the record of `a`.
:::

:::answer
The `x` of main: it prints **7**, not 3.
:::

:::machine{#fig-links-brother spec="cd-09-ex-links-brother" depth="quick"}
:::
::::

::::example{#ex-links-recursive view="row" level="medium" title="Recursion does not lengthen the chain" adds="all recursive calls share one access link target" depth="quick"}
`p` is written in `main` and calls itself. How many links does `p(0)` follow to reach `x` of main?

```c
void main() {
  int x = 5;
  void p(n) {
    if (n == 0) print(x);
    else p(n - 1);
  }
  p(2);
}
```

:::step{why="Every copy of p is written in the same place."}
All access links lead straight to main. Only the control links form a chain.
:::

:::answer
**One**, at any depth of recursion. The number is decided by the text: $2 - 1 = 1$.
:::

:::machine{#fig-links-recursive spec="cd-09-ex-links-recursive" depth="quick"}
:::
::::

::::example{#ex-links-passed view="row" level="gate" title="A procedure that was handed over" adds="a passed procedure keeps the access link from where it was named" depth="quick"}
`a(1)` passes its inner `b` to `a(2)`, which calls it. `b` prints `k` of the `a` around it. Is it 1 or 2?

```c
void main() {
  void none() { }
  void a(k, f) {
    void b() {
      print(k);
    }
    if (k == 1) a(2, b);
    else f();
  }
  a(1, none);
}
```

:::step{why="The argument b was written down while a(1) was running."}
So `b` belongs to the record of `a(1)`, and it travels together with that link.
:::

:::answer
It prints **1**. The newest record of `a` would give 2, so here “newest” is the wrong rule.
:::

:::machine{#fig-links-passed spec="cd-09-ex-links-passed" depth="quick"}
:::
::::

:::pyq{id="cse-2012-cs-36" view="row" title="Main, A1, A2, A21, A1" tests="trick-indent" depth="quick"}
:::
:::pyq{id="cse-1999-b-64" view="row" title="Snapshots of quicksort" tests="trick-indent,ex-links-recursive" depth="quick"}
:::
:::pyq{id="cse-1997-b-69" view="row" title="Five records at once" tests="trick-indent,trick-hops" depth="quick"}
:::
:::practice{id="nx-cd-09-03-q01" view="row" title="Where do the two links lead?" depth="quick"}
:::
:::practice{id="nx-cd-09-03-q02" view="row" title="How many links to follow?" depth="quick"}
:::
:::practice{id="nx-cd-09-03-q03" view="row" title="Which statements are true?" depth="quick"}
:::

## The display

**Picture it:** on the tenth floor you want to reach the ground floor. The stairs take you past every floor. A lift with one button for each floor takes you there at once. The display is the panel with the buttons.

**Spot it:** “an array of pointers to activation records”, “faster access to non-local variables”.

Following links takes a step for each level. A **display** is an array `d` that makes it one step: `d[i]` leads to the
newest record of level `i` that the running procedure can see.

:::machine{#fig-display spec="cd-09-display" depth="quick"}
:::

At a call of a procedure of level `i`, the new record saves `d[i]`, and then `d[i]` leads to the new record. The return
puts the old value back.

:::trick{#trick-display-size title="Its size is written in the text" depth="quick"}
The display needs as many entries as the **deepest nesting**. Count indentation, not calls.

- **Works when:** it asks for the size of the display.
- **Fails when:** it asks how many records are on the stack. That depends on the calls and has no limit under recursion.
- **Example:** `main` with a recursive `p` inside: 2 entries, also at depth 1000.
:::

:::trick{#trick-display-chain title="The display is the access chain, laid flat" depth="quick"}
Draw the access links of the running procedure. The records on that chain, from outermost to innermost, are `d[1]`, `d[2]`, …

- **Works when:** you read only the entries up to the level of the running procedure.
- **Fails when:** a deeper entry is still filled. It belongs to a waiting caller, and the running procedure must not use it.
- **Example:** `r` runs at level 2: `d[1]` is main and `d[2]` is `r`.
:::

::::example{#ex-display level="medium" title="Links against display" depth="quick"}
A procedure of level 5 uses a variable of level 2 and one of level 1. How many pointers are followed?

:::step{why="Each access link goes out by one level."}
Links: $5 - 2 = 3$ and $5 - 1 = 4$, so 7 in all.
:::

:::step{why="d[i] already holds the address of the record of level i."}
Display: 1 each, so 2 in all.
:::

:::answer
**7** with access links, **2** with a display. The price is one save and one restore for each call.
:::
::::

::::example{#ex-display-size view="row" level="easy" title="Deep recursion, small display" adds="recursion reuses one entry again and again" depth="quick"}
`main` contains a recursive `p`. How many entries does the display need for `p(2)`, and for `p(1000)`?

```c
void main() {
  int x = 5;
  void p(n) {
    if (n == 0) print(x);
    else p(n - 1);
  }
  p(2);
}
```

:::step{why="Every copy of p has level 2, so every copy uses d[2]."}
The older values are kept in the records, not in the display.
:::

:::answer
**2** entries in both cases.
:::

:::machine{#fig-display-size spec="cd-09-ex-display-size" depth="quick"}
:::
::::

::::example{#ex-display-jump view="row" level="medium" title="A call back out to level 2" adds="deeper entries stay filled but are out of reach" depth="quick"}
`q` at level 3 calls `s` at level 2. What does the display hold while `s` runs?

```c
void main() {
  int x = 1;
  void s() {
    print(x);
  }
  void p() {
    void q() {
      s();
    }
    q();
  }
  p();
}
```

:::step{why="s has level 2, so only d[2] changes."}
`d[2]` moves from `p` to `s`, and the record of `s` keeps the old value.
:::

:::answer
`d[1]` = main, `d[2]` = s. `d[3]` still leads to `q`, but `s` may not use it. After the return `d[2]` is `p` again.
:::

:::machine{#fig-display-jump spec="cd-09-ex-display-jump" depth="quick"}
:::
::::

::::example{#ex-display-same view="row" level="gate" title="Which n does q print?" adds="the restored entry decides which copy of a variable is seen" depth="quick"}
`q` is written inside `p`. `p(2)` calls `q`, which calls `p(1)`, which calls `q`. What is printed?

```c
void main() {
  void p(n) {
    void q() {
      if (n > 1) p(n - 1);
      print(n);
    }
    q();
  }
  p(2);
}
```

:::step{why="While p(1) is open, d[2] leads to it."}
The inner `q` prints 1.
:::

:::step{why="The return of p(1) puts the old d[2] back."}
Now `d[2]` leads to p(2) again, so the outer `q` prints 2.
:::

:::answer
**1, then 2.** Without the restore the second line would read a record that has gone.
:::

:::machine{#fig-display-same spec="cd-09-ex-display-same-name" depth="quick"}
:::
::::

:::pyq{id="cse-1998-a-50" view="row" title="An array of pointers to records" tests="fig-display" depth="quick"}
:::
:::pyq{id="cse-1992-b-10-b" view="row" title="Two procedures named A" tests="trick-display-chain" depth="quick"}
:::
:::practice{id="nx-cd-09-03-q04" view="row" title="The size of the display" depth="quick"}
:::
:::practice{id="nx-cd-09-03-q05" view="row" title="What does the display hold?" depth="quick"}
:::

## Now draw them yourself

:::machine{#try-links spec="cd-09-try-links" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- **Control link:** to the caller. **Access link:** to the newest record of the procedure written around this one.
- A variable $m - k$ levels out needs $m - k$ access links.
- For a call, the caller follows $m - k + 1$ links to find the new access link.
- Recursive calls all have the same access link target.
- **Display:** one pointer for each level. Any variable is one step away.
- A call at level $i$ saves `d[i]` and replaces it. The return puts it back.
:::

Next: [the same lookup under two rules, static and dynamic](lesson:scoping).
