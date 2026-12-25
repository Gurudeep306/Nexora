---
id: recursive-descent
subject: cd
chapter: top-down-parsing
title: Recursive descent and the family of parsers
order: 4
prerequisites: [ll1-table]
pyq_topics: [cd/parsing, cd/runtime]
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is worked out by _checks/cd/ch04_lessons.py, _examples04.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json (cd/parsing, cd/runtime); every key derived again in _checks/cd/ch04_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, sections 4.4.1 and 4.5."
updated: "2026-12-24"
---

You have a table, a stack and a loop that reads both. That is a fine parser for a machine to make. But suppose you want to write one yourself this evening, in plain C or Python, and still understand it tomorrow.

Then forget the table. Look at the rule `S → a S b` and read it aloud: “match an a, do S, match a b.” That is already a program.

:::why{#why-recursive-descent}
- **The problem:** you want a parser you can write, read and debug by hand, with good error messages.
- **The obvious way:** one big function with a loop, a table and your own stack.
- **Where it hurts:** the table is only numbers. When something goes wrong at row 17, nobody sees which part of the language was being read.
- **The idea:** give each variable a **function** of the same name. Each function reads its own piece and calls the others for theirs. The language you program in keeps the stack for you.
:::

:::viz{#story-staff-viz spec="cd-story-staff" mode="animate"}
:::

:::terms{#terms-recursive-descent}
- **Function call:** one function asks another to do a part, and goes on when that one is finished.
- **Recursion:** a function calls itself, directly or through others.
- **`match(t)`:** a small helper. If the next token is t, it steps over it. If not, it reports an error.
- **Predictive:** the parser knows from the next token which rule to take, and never goes back.
- **Bottom-up:** the other way to build a tree, from the words up to the start variable.
:::

## Write one and watch it run

The rule is `S → a S b | ε`. Read the two choices as two cases:

```
S() {
  if (next == 'a') {
    match('a');  S();  match('b');
  }
}
```

If no a comes, S does nothing. That is the choice ε. Now run it on `a a b b`.

1. S sees a, matches it, and calls S. The first S now **waits** for its b.
2. The second S sees a, matches it, and calls S. Two are waiting.
3. The third S sees b. It does nothing and returns.
4. The second S goes on where it stopped and matches the first b. It returns.
5. The first S matches the second b. Finished.

Nobody counted the a's. Each waiting function remembers one b that it still needs. Three calls were made, and three S stand in the tree. **The calls draw the tree.**

:::world{#world-recursive-descent}
- **GCC and Clang:** parse C and C++ with recursive descent, written by hand. GCC used a Bison grammar before.
- **V8, inside Chrome and Node.js:** reads JavaScript with a parser of this kind.
- **Your first own language:** nearly every tutorial starts here, since the code looks like the grammar.
:::

## Grammar to functions

**Picture it:** a manager with a report to write. The chapter on money goes to one colleague, the chapter on staff to another.

The manager waits, then goes on with the next line. Each colleague may ask others in turn, and nobody needs to know the whole report.

**Spot it:** “recursive descent”, “predictive parser”, or C functions named after variables.

Read a right side from its first symbol to its last. A **token** becomes `match(token)`. A **variable** becomes a **call**. The next token chooses
the line.

:::machine{#fig-functions spec="cd-04-functions" depth="quick"}
:::

The stack of the LL(1) parser is still there: it is now the **call stack**. A **predictive** parser is one
that never goes back. That works when the grammar is LL(1).

::::example{#ex-functions level="medium" title="Write the function of R" depth="quick"}
`R → + T R | ε`, `FOLLOW(R) = {$, )}`. What does `R()` do?

:::step{why="Only the first rule starts with +."}
If the next token is `+`: `match('+'); T(); R();`
:::

:::step{why="ε reads nothing."}
Otherwise it returns. A careful parser first checks that the next token is `$` or `)`.
:::

:::answer
One line for the rule with `+`, and a return for ε.
:::
::::

:::trap{#trap-left title="The function that never stops" depth="quick"}
`E → E + T` gives `E() { E(); … }`. It calls itself before it reads anything, so it can never stop. Remove
left recursion before writing any function.
:::

:::trick{#trick-calls-nodes title="Calls are inner nodes" depth="quick"}
Draw the parse tree. The number of calls is the number of inner nodes. The calls open at once are the variables on the longest way down from the root.

- **Works when:** the parser is predictive and accepts the string.
- **Fails when:** the parser may go back. Calls that were given up are not in the tree.
- **Example:** `S → a S | b` on `a a b`: 3 calls, all 3 open at the end.
:::

:::trick{#trick-first-call title="Follow the first calls" depth="quick"}
Go from function to function through what can be called **before any match**. If you come back to a function on the way, it never stops.

- **Works when:** you also step over calls that can return without reading.
- **Fails when:** you look only for a function that calls itself directly. `A → B a`, `B → A b | c` goes round through two.
- **Example:** `S() { match(a); S(); }` is safe: the match comes first.
:::

::::example{#ex-rd-loop view="row" level="easy" title="Left recursion in code" adds="what a left-recursive rule does when it runs" depth="quick"}
`E → E + T | T`, `T → id`. What happens on `id + id`?

:::step{why="The first line of E() calls E(), and the next token is still id."}
Nothing has changed, so the same line is chosen again.
:::

:::answer
The call stack **overflows**. No token is ever read. It happens on the plain input `id` too.
:::

:::machine{#mv-rd-loop spec="cd-04-ex-rd-loop" depth="quick"}
:::
::::

::::example{#ex-rd-eps view="row" level="easy" title="A function that returns at once" adds="an ε-rule is a return" depth="quick"}
`S → A b`, `A → a A | ε`. What does `A()` do on the input `b`?

:::step{why="b does not start a A."}
It takes the ε line and returns. Nothing is read.
:::

:::answer
It returns at once, and `S()` matches the b.
:::

:::machine{#mv-rd-eps spec="cd-04-ex-rd-eps" depth="quick"}
:::
::::

::::example{#ex-rd-depth view="row" level="medium" title="How many calls are open?" adds="a right-recursive list needs a call per item" depth="quick"}
`L → a L | b`. How many calls of `L()` are open at the deepest moment on `a a a b`?

:::step{why="Each a is matched first, and then L() is called inside L()."}
No call can return before the b is read.
:::

:::answer
**4**: one per token. The left-recursive list would need no depth, but no top-down parser can use it.
:::

:::machine{#mv-rd-depth spec="cd-04-ex-rd-depth" depth="quick"}
:::
::::

::::example{#ex-rd-circle view="row" level="medium" title="Two functions in a circle" adds="an endless loop through two functions" depth="quick"}
`A → B a`, `B → A b | c`. Does `A()` stop on `c a`?

:::step{why="A() calls B() at once."}
`B()` sees c. Both its lines can start with c, and the first one calls `A()`.
:::

:::answer
**No.** `A()` and `B()` call each other for ever, and c is never read.
:::

:::machine{#mv-rd-circle spec="cd-04-ex-rd-circle" depth="quick"}
:::
::::

::::example{#ex-rd-first-line view="row" level="gate" title="A right string is refused" adds="without LL(1), the order of the lines decides" depth="quick"}
`S → a b | a c`, written as two lines in this order, with no going back. Which strings are accepted?

:::step{why="Both lines test for a, so the first one is always taken."}
On `a c` it matches a, and then wants b.
:::

:::answer
Only `a b`. The string `a c` is in the language and is **refused**. Factor first: `S → a R`, `R → b | c`.
:::

:::machine{#mv-rd-first-line spec="cd-04-ex-rd-first-line" depth="quick"}
:::
::::

:::machine{#try-depth spec="cd-04-try-depth" depth="quick"}
:::

:::pyq{id="cse-1991-a-3-x" view="row" title="Five statements, one on recursive descent" tests="trap-left" depth="quick"}
:::

:::note{#note-91 title="About GATE 1991" depth="quick"}
A and C are the accepted key. Option D is debatable: C can copy call by name only by hand, with a function for
every argument.
:::

:::practice{id="nx-cd-04-04-q01" view="row" title="Read a function, find the rule" depth="quick"}
:::
:::practice{id="nx-cd-04-04-q02" view="row" title="Which grammars need repair first?" depth="quick"}
:::
:::practice{id="nx-cd-04-04-q03" view="row" title="Count the calls" depth="quick"}
:::

## Top-down or bottom-up?

**Picture it:** two people do a jigsaw. One starts from the picture on the lid and looks for the pieces it needs. The other starts from two pieces that fit and joins them into bigger parts. Both end with the same picture.

**Spot it:** “which derivation does a … parser use?”, or “which one is a top-down parser?”

The same string and the same tree, built in two orders. Switch between them and watch the numbers.

:::machine{#fig-order spec="cd-04-order" depth="quick"}
:::

| | Top-down | Bottom-up |
|---|---|---|
| Starts at | the root | the leaves |
| Derivation | leftmost | rightmost, **in reverse** |
| Members | recursive descent, predictive, LL(1) | shift-reduce, operator precedence, LR(0), SLR, LALR, CLR |

::::example{#ex-order level="medium" title="From tree to order" depth="quick"}
`S → A b`, `A → a`. In which order does each parser use the two rules on `a b`?

:::step{why="The root is known first."}
Top-down: `S → A b`, then `A → a`.
:::

:::step{why="The leaf a is complete first."}
Bottom-up: `A → a`, then `S → A b`.
:::

:::answer
Opposite here. The rule of the start symbol is first for one and last for the other.
:::
::::

:::trick{#trick-second-letter title="The second letter names the derivation" depth="quick"}
L**L**: leftmost. L**R**: rightmost, in reverse. The first L is the reading direction for both.

- **Works when:** the name has two letters, with any words in front: S**LR**, LA**LR**, C**LR**.
- **Fails when:** the name has no letters to read. Operator precedence is bottom-up, recursive descent is top-down.
- **Example:** LALR ends in LR, so it is bottom-up.
:::

:::trick{#trick-start-last title="Where is the start symbol's rule?" depth="quick"}
In a list of rules in order of use, see where the rule of the start symbol is. **First**: top-down. **Last**: bottom-up.

- **Works when:** the start symbol stands only at the root.
- **Fails when:** it is recursive. In `S → a S | b` its rules are everywhere; then see whether the list begins with a rule that has only tokens.
- **Example:** `B → b`, `A → a`, `S → A B` ends with S: not top-down.
:::

::::example{#ex-family-list view="row" level="easy" title="Sort six parsers" adds="names without letters must be known" depth="quick"}
Sort: LALR(1), recursive descent, operator precedence, LL(1), shift-reduce, predictive.

:::step{why="These begin at the start symbol and expand."}
Top-down: recursive descent, LL(1), predictive.
:::

:::step{why="These wait for a complete right side and reduce it."}
Bottom-up: LALR(1), operator precedence, shift-reduce.
:::

:::answer
Three and three.
:::
::::

::::example{#ex-order-third view="row" level="medium" title="Which rule comes second?" adds="the middle of the list differs too, not only the ends" depth="quick"}
`S → a S B | c`, `B → b`, input `a c b`. Which rule does each parser use **second**?

:::step{why="Top-down replaces the first variable: S ⇒ a S B ⇒ a c B ⇒ a c b."}
Second is `S → c`.
:::

:::step{why="Bottom-up completes c, then b, then a S B."}
Second is `B → b`.
:::

:::answer
`S → c` and `B → b`. Bottom-up is **not** the top-down list read backwards.
:::

:::machine{#mv-order-third spec="cd-04-ex-order-third" depth="quick"}
:::
::::

::::example{#ex-order-same view="row" level="medium" title="When is one the reverse of the other?" adds="with one variable at a time the two orders are exact opposites" depth="quick"}
`S → a S | b`, input `a a b`. Compare the two orders.

:::step{why="Every form has one variable, so leftmost and rightmost are the same."}
Top-down: long, long, short. Bottom-up: short, long, long.
:::

:::answer
Exact opposites. That happens when no form has two variables.
:::

:::machine{#mv-order-same spec="cd-04-ex-order-same" depth="quick"}
:::
::::

::::example{#ex-order-list view="row" level="gate" title="Which parser wrote this list?" adds="from a list of rules back to the parser" depth="quick"}
`S → A S | b`, `A → a`. On `a a b` a parser used: `A → a`, `A → a`, `S → b`, `S → A S`, `S → A S`. Which kind is it?

:::step{why="The first rule used makes only a token."}
A top-down parser must begin with a rule of S. So this one is not top-down.
:::

:::step{why="Read it backwards: S ⇒ A S ⇒ A A S ⇒ A A b ⇒ A a b ⇒ a a b."}
Each time the last variable is replaced: rightmost.
:::

:::answer
**Bottom-up**. Top-down would print `S → A S`, `A → a`, `S → A S`, `A → a`, `S → b`.
:::

:::machine{#mv-order-list spec="cd-04-ex-order-list" depth="quick"}
:::
::::

:::pyq{id="cse-2007-cs-18" view="row" title="Pick the top-down parser" tests="trick-second-letter" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-19" view="row" title="The derivation of a top-down parser" tests="fig-order" depth="quick"}
:::
:::practice{id="nx-cd-04-04-q04" view="row" title="Match parser and derivation" depth="quick"}
:::
:::practice{id="nx-cd-04-04-q05" view="row" title="A list of rules" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One function per variable. Token: match. Variable: call. ε: return.
- Predictive means no going back. It needs an LL(1) grammar.
- Left recursion, direct or in a circle, never stops.
- Calls made = inner nodes. Calls open = variables on the way from the root.
- Top-down: root first, leftmost derivation.
- Bottom-up: leaves first, rightmost derivation in reverse.
- LL, recursive descent and predictive are top-down. All LR names, shift-reduce and operator precedence are bottom-up.
:::

Next: [shift, reduce and the handle](lesson:shift-reduce), where the tree grows from the leaves.
