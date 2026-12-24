---
id: translation-order
subject: cd
chapter: syntax-directed-translation
title: Actions that print
order: 2
prerequisites: [attributes]
pyq_topics: [cd/sdt]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every output is worked out twice: by the figure engine and by _checks/cd/_lib07.py."
  - "PYQs: src/gate/questions.json (cd/sdt); every key derived again in _checks/cd/ch07_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, chapter 5."
updated: "2026-12-24"
---

Three people sit round a table and each may say one word. The words are fixed. Still the sentence depends on **who speaks when**.

In the last lesson the rules calculated, and the order hardly mattered: 14 is 14. Now the rules **print**. What is printed first stays first, and nobody can take it back. So we need to know exactly when each rule gets its turn.

:::why{#why-translation-order}
- **The problem:** a compiler writes its output as a row: code, or an expression in another notation. The order of the row is part of the meaning.
- **The obvious way:** first build the whole tree, store everything, and sort the output at the end.
- **Where it hurts:** for a big program that is a lot to store, and the right order was known all along, while the parser was reading.
- **The idea:** put the print order **at a place inside the rule**. It runs when the parser comes past that place, neither earlier nor later.
:::

:::viz{#story-tour-viz spec="cd-story-tour" mode="animate"}
:::

:::terms{#terms-translation-order}
- **Action:** a piece of code in braces, such as `{ print '+' }`.
- **Side effect:** something an action does to the world outside, such as printing. It cannot be undone or reordered.
- **Infix:** the operator between its operands, `a + b`.
- **Prefix and postfix:** the operator before, `+ a b`, or after, `a b +`.
- **Postorder:** first all children, then the node itself.
:::

## Move one brace and watch the output

Take one rule for a sum of two names: `E → id + id`. Each name prints itself when it is read. The action `{ print '+' }` may stand in three places. The input is `a + b`.

1. **At the front:** `E → { print '+' } id + id`. The plus is printed before anything is read. Then a, then b. Output: `+ a b`.
2. **After the first name:** `E → id { print '+' } + id`. First a, then the plus, then b. Output: `a + b`.
3. **At the end:** `E → id + id { print '+' }`. Both names first. Output: `a b +`.

The rule is the same, the input is the same, the action is the same. Only the **place** differs, and with it the whole output.

Think of a guide who walks through the rule from its first symbol to its last. When the guide passes a brace, it runs. Inside a larger tree the walk goes down into each child and comes back. Nothing more happens in this lesson.

:::world{#world-translation-order}
- **Java bytecode:** is a postfix form. For `a + b` the compiler writes: load a, load b, add.
- **Lisp and Scheme:** write sums in prefix form, `(+ a b)`.
- **Web pages:** a browser starts to show a page while the rest is still arriving. What was read first can be drawn first.
:::

## A tree that prints

:::definition{#sdt-def term="Syntax-directed translation scheme (SDT)" depth="quick"}
A grammar with pieces of code in braces inside the right sides. The place of a brace says **when** it runs: after
everything written before it in that rule is finished.

Printing is a **side effect**. An SDD without side effects is
called an **attribute grammar**.
:::

:::machine{#fig-first spec="cd-07-first-print" depth="quick"}
:::

The parse tree is walked once, from the first token to the last. Nothing else decides the output.

## The action at the end of the rule

**Picture it:** in a company every report goes to the boss, and the boss signs last. A department signs only when all its teams have signed. Follow the signatures in time, and you see the order of the reductions.

**Spot it:** every brace is at the end, and “a bottom-up parser prints” or “a shift-reduce parser carries out the actions”.

An action at the end runs at the moment the rule is **reduced**. So the output is the list of reductions, in order.

:::machine{#fig-reduce spec="cd-07-reduce" depth="quick"}
:::

**Rule:** a node prints after all its children, and an earlier child is finished before a later one starts. This is
the postorder of the parse tree.

::::example{#ex-list level="medium" title="A list in brackets" depth="quick"}
`S → ( L ) { print 1 }`, `S → a { print 2 }`, `L → L , S { print 3 }`, `L → S { print 4 }`. What is printed for `( a , a )`?

:::step{why="Only the first a is complete, and it must become L before the comma can be read."}
`a` becomes S, then L: **2 4**
:::

:::step{why="After the comma the rule L → L , S wants an S, not an L."}
The second `a` becomes S, and then `L , S` is complete: **2 3**
:::

:::step{why="The bracket closes last."}
`( L )` becomes S: **1**
:::

:::answer
`2 4 2 3 1`
:::
::::

:::trick{#trick-last-first title="Look at the last and the first number" depth="quick"}
The root is reduced last, so its rule prints **last**. The first complete right side prints **first**. Cross out every option that disagrees.

- **Works when:** those two rules have a print action at the end.
- **Fails when:** the root's rule prints nothing. For `(a+b)*c` below, `F → ( E )` is silent, and the reader must go one node down.
- **Example:** `aab` with `S → aA {1}`, `S → a {2}`, `A → Sb {3}`: first 2, last 1, so 2 3 1.
:::
:::trick{#trick-postfix title="Operators at the end give postfix" depth="quick"}
If each name prints itself and each operator prints at the end of its rule, put brackets in the input and write the postfix form.

- **Works when:** each operator prints its own symbol, and brackets print nothing.
- **Fails when:** you use the usual grouping and the grammar has another one. With `+` lower than `*`, `2 * 3 + 4` prints `2 3 4 + *`.
- **Example:** `a * b + c` prints `a b * c +`.
:::

::::example{#ex-outside view="row" level="easy" title="Right recursion prints from the end" adds="the recursive rules wait until the input is read" depth="quick"}
`S → a S { print 1 }`, `S → b { print 2 }`. What does a bottom-up parser print for `aab`?

:::step{why="No right side is complete before b."}
Shift a, a, b. First reduction: `S → b`, prints **2**.
:::

:::step{why="Now a S is complete, twice."}
**1 1**
:::

:::answer
`2 1 1`
:::

:::machine{#mv-outside spec="cd-07-ex-outside" depth="quick"}
:::
::::

::::example{#ex-leftside view="row" level="easy" title="Left recursion prints on the way" adds="same output, printed at other moments" depth="quick"}
`S → S a { print 1 }`, `S → b { print 2 }`. What is printed for `baa`, and when?

:::step{why="b is complete at once."}
After the first token: **2**
:::

:::step{why="Each a completes S a."}
After each a: **1**
:::

:::answer
`2 1 1`, as before. But here each number appears as its token is read, and the stack holds at most 2 symbols.
:::

:::machine{#mv-leftside spec="cd-07-ex-leftside" depth="quick"}
:::
::::

::::example{#ex-silent view="row" level="medium" title="A rule that prints nothing" adds="brackets change the order but are never printed" depth="quick"}
The E, T, F grammar prints `+`, `*` and names at the ends of their rules. `F → ( E )` has no action. What is printed for `(a+b)*c`?

:::step{why="The inside of the brackets is reduced first."}
`a b +`
:::

:::step{why="F → ( E ) is reduced and prints nothing."}
Then `c`, then the product: `c *`
:::

:::answer
`a b + c *`. Postfix needs no brackets, the order carries them.
:::

:::machine{#mv-silent spec="cd-07-ex-silent" depth="quick"}
:::
::::

::::example{#ex-from-output view="row" level="gate" title="From the output back to the input" adds="reading a sequence of reductions as a program" depth="quick"}
`S → a A { print 1 }`, `S → b { print 2 }`, `A → S c { print 3 }`. The output was `2 3 1 3 1`. What was the input?

:::step{why="Read the numbers as reductions and keep the text each variable stands for."}
2: S is `b`. 3: A is `bc`. 1: S is `abc`.
:::

:::step{why="The same two rules again."}
3: A is `abcc`. 1: S is `aabcc`.
:::

:::answer
`aabcc`. The list of reductions fixes the tree, so it fixes the input.
:::

:::machine{#mv-from-output spec="cd-07-ex-from-output" depth="quick"}
:::
::::

:::pyq{id="cse-2016-1-cs-46" view="row" title="What the parser prints for aab" tests="fig-reduce,trick-last-first" depth="quick"}
:::
:::pyq{id="cse-1996-b-68" view="row" title="The translation of (a+b)*(c+d)" tests="ex-silent,trick-postfix" depth="quick"}
:::
:::pyq{id="cse-1995-a-35" view="row" title="The translation of xxxxyzz" tests="fig-reduce,trick-last-first" depth="quick"}
:::
:::practice{id="nx-cd-07-02-q01" view="row" title="Print the reductions" depth="quick"}
:::
:::practice{id="nx-cd-07-02-q02" view="row" title="Postfix with another grouping" depth="quick"}
:::
:::practice{id="nx-cd-07-02-q03" view="row" title="How many numbers are printed?" depth="quick"}
:::

## The action inside the rule

**Picture it:** a string with beads. Some beads are words of the program, others are print orders. Slide your finger along the string: whenever it touches an order, that order is carried out. An action inside the rule is just one more bead.

**Spot it:** a brace with grammar symbols **after** it, as in `R → + T { print '+' } R`.

The brace is one more child of the node, a leaf that prints. Draw it and read the leaves in order.

:::machine{#fig-inside spec="cd-07-inside" depth="quick"}
:::

**Rule:** the output is the printing leaves, from first to last. A brace before, between or after two operands gives
prefix, infix or postfix.

::::example{#ex-take-out level="medium" title="Remove left recursion, keep the output" depth="quick"}
`E → E + T { print '+' }`, `E → T` is left recursive, so a top-down parser cannot use it. Keep the output.

:::step{why="The usual change: E is one T, then more pieces + T."}
`E → T R` and `R → + T R`, `R → ε`
:::

:::step{why="In the old rule the brace runs just after T is finished."}
Move the brace along with `+ T`: `R → + T { print '+' } R`
:::

:::answer
`a + b + c` still prints `a b + c +`. With the brace after R it would print `a b c + +`.
:::
::::

:::trick{#trick-output-grammar title="Turn the scheme into an output grammar" depth="quick"}
Cross out the tokens and write each action as what it prints. You get a grammar **of the output**.

- **Works when:** you want what is printed, for any parser that can run the scheme.
- **Fails when:** you want **when** it is printed. The output grammar does not show how much input was read by then.
- **Example:** `R → - T {print '-'} R` becomes `R → T - R`, so `9 - 5` prints `9 5 -`.
:::
:::trick{#trick-brace-place title="Where the brace stands" depth="quick"}
Look at one operator rule. Brace before both operands: prefix. Between: infix. Straight after the second operand: postfix.

- **Works when:** the second operand is finished where the brace stands.
- **Fails when:** a recursive variable stands before the brace. `R → + T R {print '+'}` prints all the signs at the end: `9 5 2 + +`.
- **Example:** `R → + {print '+'} T R` prints `9 + 5 + 2`.
:::

::::example{#ex-before view="row" level="easy" title="The brace before the rest" adds="numbers appear while the input is read" depth="quick"}
`S → a { print 0 } S`, `S → b { print 1 }`. What is printed for `aab`?

:::step{why="The brace stands before the inner S, so it does not wait for it."}
a: **0**, a: **0**
:::

:::step{why="The last S is b."}
b: **1**
:::

:::answer
`0 0 1`. With the brace at the end it would be `1 0 0`.
:::

:::machine{#mv-before spec="cd-07-ex-before" depth="quick"}
:::
::::

::::example{#ex-both-sides view="row" level="medium" title="One action on each side" adds="going in and coming out of the recursion" depth="quick"}
`R → a { print 1 } R { print 2 }`, `R → ε`. What is printed for `aa`?

:::step{why="The first action runs on the way in."}
**1 1**
:::

:::step{why="The second action waits for the inner R."}
**2 2**
:::

:::answer
`1 1 2 2`. For n letters: n times 1, then n times 2.
:::

:::machine{#mv-both-sides spec="cd-07-ex-both-sides" depth="quick"}
:::
::::

::::example{#ex-prefix view="row" level="medium" title="The brace in front" adds="a scheme that no parser can run while reading" depth="quick"}
`E → { print '+' } E + T`, `E → T`, `T → id { print id.name }`. What does the tree of `a + b` print? Can a parser print it while reading?

:::step{why="The brace is the first leaf of the root."}
`+ a b`
:::

:::step{why="The + must be printed before a is read, but nobody knows yet whether a + follows."}
No parser can do it on the way. Build the tree first, then walk it.
:::

:::answer
`+ a b`, the prefix form, but only from a finished tree.
:::

:::machine{#mv-prefix spec="cd-07-ex-prefix" depth="quick"}
:::
::::

::::example{#ex-marker-print view="row" level="gate" title="A marker carries the action" adds="how a bottom-up parser runs an inside action" depth="quick"}
A bottom-up parser acts only at reductions. How can it run `S → a { print 1 } S { print 2 }`, `S → b { print 3 }`?

:::step{why="A rule with an empty right side can be reduced at any place where it is expected."}
Put a **marker** where the brace was: `S → a M S { print 2 }`, `M → ε { print 1 }`.
:::

:::step{why="M is reduced straight after each a."}
For `aab`: 1, 1, then 3 for b, then 2, 2.
:::

:::answer
`1 1 3 2 2`, the same as with the inside action.
:::

:::machine{#mv-marker-print spec="cd-07-ex-marker-print" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-59" view="row" title="What is printed for 2 * 3 + 4" tests="fig-inside,trick-output-grammar" depth="quick"}
:::
:::pyq{id="cse-2003-cs-58" view="row" title="What is printed for 9 + 5 + 2" tests="ex-take-out,trick-brace-place" depth="quick"}
:::
:::practice{id="nx-cd-07-02-q04" view="row" title="Two operators, two levels" depth="quick"}
:::
:::practice{id="nx-cd-07-02-q05" view="row" title="Move one brace" depth="quick"}
:::
:::practice{id="nx-cd-07-02-q06" view="row" title="From prefix to infix" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- The place of the brace says when it runs: after everything before it in the rule.
- All braces at the ends: the output is the list of reductions, the postorder of the tree.
- First printed: the first complete right side. Last printed: the root's rule.
- Brace inside: draw it as a leaf and read the leaves in order.
- Before, between, after the operands: prefix, infix, postfix.
- A marker `M → ε { … }` lets a bottom-up parser run an inside action.
:::

Next: [values that come down the tree](lesson:s-and-l-attributed).
