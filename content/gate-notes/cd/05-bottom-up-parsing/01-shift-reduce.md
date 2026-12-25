---
id: shift-reduce
subject: cd
chapter: bottom-up-parsing
title: Shift, reduce and the handle
order: 1
prerequisites: [ambiguity]
pyq_topics: [cd/parsing]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run, count and derivation is worked out by _checks/cd/ch05_lessons.py, ch05_practice.py and ch05_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cd/ch05_pyqs.py."
  - "Definitions checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, section 4.5."
updated: "2026-12-24"
---

You read a long sentence word by word. After “the”, you wait. After “the old”, you still wait. After “the old man” something clicks: that is one thing, a person. You put the three words together in your head and read on.

You did not guess at the start what kind of sentence it would be. You collected words until a group was complete. This chapter builds parsers that read in the same patient way, **from the words up**.

:::why{#why-shift-reduce}
- **The problem:** a top-down parser must choose a rule before it has seen what the rule makes. One token is all it knows.
- **The obvious way:** reshape the grammar until one token is enough, by removing left recursion and common starts.
- **Where it hurts:** the natural rule `E → E + T` is lost, the tree leans the wrong way, and for some languages no reshaping helps.
- **The idea:** do not choose early. Put tokens on a pile, and decide only when the **whole** right side of a rule lies there.
:::

:::viz{#story-dough-viz spec="cd-story-dough" mode="animate"}
:::

:::terms{#terms-shift-reduce}
- **Bottom-up:** from the tokens to the start variable. The tree grows from its leaves.
- **Stack:** a pile. New things go on top, and only the top can be taken off.
- **Shift:** move the next token onto the stack.
- **Reduce:** take a complete right side off the top and put its variable there.
- **LR parser:** the common name of these parsers. They read from the **l**eft, and find a **r**ightmost derivation.
:::

## Parse one line with a pile of cards

Write each token on a card. The rules are `E → E + T | T` and `T → n`, and the input is `n + n`.

| Pile, top at the right | Still to read | What you do, and why |
|---|---|---|
| (empty) | `n + n` | Nothing to group yet. Take a card. |
| `n` | `+ n` | `n` is a complete T. Replace it. |
| `T` | `+ n` | A single T, with nothing before it, is an E. Replace it. |
| `E` | `+ n` | An E may go on with `+`. Take a card. |
| `E +` | `n` | Not complete. Take a card. |
| `E + n` | | `n` is a T. Replace it. |
| `E + T` | | This is the whole rule `E → E + T`. Replace all three. |
| `E` | | One card, nothing to read. Done. |

Look at the seventh row. The T on top could also become an E, by the rule `E → T`. Then `E + E` would lie there, and no rule fits that.

So “it matches” is not reason enough. **The skill of a bottom-up parser is to know which group is the right one.** The rest of this chapter and the next are about that question.

:::world{#world-shift-reduce}
- **Yacc and Bison:** build parsers of this kind. PostgreSQL reads its SQL with a Bison grammar.
- **Reverse Polish calculators:** push numbers on a stack and combine the top two when an operator comes.
- **Your own head:** in `3 + 4 * 5` you keep `3 +` in mind and finish `4 * 5` first. Keeping it in mind is a shift.
:::

## Two moves are enough

The parser has a **stack**, empty at the start, and reads the input once, from left to right.

- **Shift:** put the next token on the stack.
- **Reduce:** the end of the stack is the right side of a rule. Replace it by the left side.

It accepts when the input is used up and only the start symbol is on the stack.

:::machine{#fig-two-moves spec="cd-05-two-moves" depth="quick"}
:::

We write the stack with its top at the right end, so stack and unread input form one line.

A **variable** is what exam papers call a non-terminal. A **token** is a terminal.

## Find the handle

**Picture it:** in a jigsaw two pieces may fit by their edges and still be wrong, because the picture does not go on. The right pair is the one after which the whole can still be finished. That right pair is the handle.

**Spot it:** the word “handle”, or “which reduction comes next”.

A **handle** is the rule to reduce by next, together with the place where its right side stands. Reducing
there is one step on the way back to the start symbol.

:::machine{#fig-handle spec="cd-05-handle" depth="quick"}
:::

- The handle is always at the **top of the stack**.
- After it stand only tokens, because the parser has not read them yet.

**Rule:** a matching right side is a handle only if the rest can still be reduced to the start symbol.

::::example{#ex-handles level="medium" title="A right side that is no handle" depth="quick"}
Reduce `a b b d` with `S → a A B`, `A → A b | b`, `B → d`. Name every handle.

:::step{why="It is the first right side that is complete on the stack."}
In `a b b d` the handle is the first `b`, by `A → b`. This leaves `a A b d`.
:::

:::step{why="Reducing only this b would leave a A A d, and no rule has two A’s side by side."}
The handle is now `A b`, not `b`. This leaves `a A d`.
:::

:::step{why="Nothing else matches."}
`d` by `B → d`, then `a A B` by `S → a A B`.
:::

:::answer
The handles are `b`, `A b`, `d` and `a A B`.
:::
::::

:::trap{#trap-match title="It matches, so reduce?" depth="quick"}
In `E + T` the last symbol matches `E → T`. Reducing it gives `E + E`, which no rule can use. The handle is
the whole `E + T`.
:::

:::trick{#trick-right-side title="Strike what is not a right side" depth="quick"}
The options are lists of handles. Strike every list that holds something no rule has as its **whole** right side.

- **Works when:** the options contain different strings.
- **Fails when:** a string is a right side, but not here. In `E + T` the `T` is the right side of `E → T` and still no handle.
- **Example:** with `E → E - n | n`, the string `E - E` can never be a handle.
:::

:::trick{#trick-cut-tree title="Draw the tree, cut the leaves" depth="quick"}
The handle is the children of the **first** node, from the left, whose children are all leaves. Cut them and look again.

- **Works when:** you can draw the parse tree. Count ε as a leaf.
- **Fails when:** the grammar is ambiguous. With `E → E + E | E * E | n`, each tree of `n + n * n` has its own list of handles.
- **Example:** `a c b` with `S → a S b | c`: cut `c`, then `a S b`.
:::

::::example{#ex-nested view="row" level="easy" title="The first handle comes late" adds="the first handle can be in the middle of the string" depth="quick"}
Which is the first handle of `a a c b b` in `S → a S b | c`?

:::step{why="No rule is just a, so nothing can be reduced yet."}
Shift `a`, shift `a`.
:::

:::step{why="c is a whole right side."}
Shift `c` and reduce it by `S → c`.
:::

:::answer
`c`, after three shifts. Then `a S b` is the handle twice.
:::

:::machine{#fig-x-nested spec="cd-05-ex-nested" depth="quick"}
:::
::::

::::example{#ex-left view="row" level="medium" title="Left recursion keeps the stack low" adds="a left recursive list is reduced as it is read" depth="quick"}
`E → E - n | n` reads `n - n - n`. How many symbols are on the stack at most?

:::step{why="The first n is a complete right side."}
Reduce `n` to E at once.
:::

:::step{why="After each - n the handle E - n is complete."}
The stack grows to `E - n` and shrinks back to `E`.
:::

:::answer
**3**, for a list of any length. The first minus is done first, as subtraction needs.
:::

:::machine{#fig-x-left spec="cd-05-ex-left" depth="quick"}
:::
::::

::::example{#ex-right view="row" level="medium" title="Right recursion fills the stack" adds="a right recursive list is reduced only at its end" depth="quick"}
`L → n , L | n` reads `n , n , n`. How many symbols are on the stack at most?

:::step{why="n , L needs an L, and L is known only when the list ends."}
All five tokens are shifted first.
:::

:::step{why="Now the last n is an L."}
Reduce `n`, then `n , L`, then `n , L`.
:::

:::answer
**5**: the whole input. For $k$ numbers it is $2k - 1$. This is why bottom-up grammars use left recursion.
:::

:::machine{#fig-x-right spec="cd-05-ex-right" depth="quick"}
:::
::::

::::example{#ex-empty view="row" level="gate" title="A handle with nothing in it" adds="an ε-rule has a handle too, and its place matters" depth="quick"}
Which handles appear when `S → A b`, `A → a A | ε` reads `a a b`?

:::step{why="a A can be completed only after some A exists, and only ε can start one."}
Shift `a a`. The first handle is **empty**: `A → ε`, just before `b`.
:::

:::step{why="Each a now has its A."}
Then `a A`, `a A`, and after shifting `b`, `A b`.
:::

:::answer
`ε`, `a A`, `a A`, `A b`. Using `A → ε` before the first `a` would leave `A a a b`, which leads nowhere.
:::

:::machine{#fig-x-empty spec="cd-05-ex-empty" depth="quick"}
:::
::::

::::example{#ex-look view="row" level="gate" title="The next token decides" adds="the same stack can need two different moves" depth="quick"}
Grammar: `E → E + T | T`, `T → T * n | n`. The stack is `E + T`. Shift or reduce?

:::step{why="E + * n fits no rule, so E + T must not be reduced yet."}
If the next token is `*`, shift: the handle will be `T * n`.
:::

:::step{why="Now T is finished."}
If the next token is `+` or the end, reduce by `E → E + T`.
:::

:::answer
It depends on the next token. A parser that never looks ahead cannot read this grammar.
:::

:::machine{#fig-x-look spec="cd-05-ex-look" depth="quick"}
:::
::::

:::pyq{id="cse-2008-cs-11" view="row" title="What is a handle?" tests="fig-handle" depth="quick"}
:::
:::pyq{id="cse-2005-cs-59" view="row" title="The handles of n + n × n" tests="trick-right-side" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q01" view="row" title="Name the handles in order" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q02" view="row" title="Which one is the handle now?" depth="quick"}
:::

## Count the reductions

**Picture it:** in a knock-out tournament each match removes one player. With 16 players there are 15 matches, whatever the draw. When every reduction makes the line shorter, you can count them without playing.

**Spot it:** “number of reduction steps”, “maximum number of reduce moves”.

Each reduction makes one inner node of the parse tree. So count nodes, not moves.

:::machine{#fig-count spec="cd-05-count" depth="quick"}
:::

**Rule:** reductions = inner nodes = steps of a derivation. Shifts = tokens.

If no right side is ε or a single symbol, every reduction makes the line shorter. A string of $n$ tokens then
needs **at most $n - 1$** reductions.

::::example{#ex-count level="medium" title="A list of four numbers" depth="quick"}
`L → L , n | n` reads `n , n , n , n`. How many shifts and how many reductions?

:::step{why="Every token is shifted exactly once."}
4 numbers and 3 commas: 7 shifts.
:::

:::step{why="Each comma comes from one use of the first rule, and the first number from the second rule."}
3 uses of `L → L , n` and 1 use of `L → n`.
:::

:::answer
7 shifts and **4 reductions**.
:::
::::

:::trick{#trick-token-count title="Let a token count its rule" depth="quick"}
Find a token that only one rule writes, once. Its number in the string is the number of times that rule was used. Add up over the rules.

- **Works when:** every rule has such a token.
- **Fails when:** a rule writes no token, such as `E → T` or `A → ε`. Its uses leave no trace, so draw the tree.
- **Example:** `aaacbbb` with `S → a S b | c`: three a’s and one c, so 4 reductions.
:::

:::trick{#trick-same-length title="All right sides equally long" depth="quick"}
If every right side has $k \ge 2$ symbols, each reduction removes $k - 1$ of them. From $n$ tokens to one symbol: $\frac{n-1}{k-1}$ reductions.

- **Works when:** all right sides have the same length.
- **Fails when:** lengths are mixed. `aacbb` with `S → a S b | c` needs 3 reductions; the formula with $k = 3$ says 2.
- **Example:** right sides of length 3 and 9 tokens: 4 reductions.
:::

:::proof{#proof-bound of="the largest number of reductions" depth="deep"}
Let every right side have at least two symbols. A reduction replaces $k \ge 2$ symbols of the line by one, so
the line loses $k - 1 \ge 1$ symbols. Shifts do not change the line.

The line starts with $n$ symbols and ends with one. So there are at most $n - 1$ reductions.

The bound is reached when every right side has exactly two symbols, for example by $S \to S\,a \mid a\,a$.
:::

::::example{#ex-moves view="row" level="easy" title="Shifts and reductions together" adds="the total number of moves" depth="quick"}
How many moves does the parser make on `a a c b b` with `S → a S b | c`?

:::step{why="One shift for each token."}
5 shifts.
:::

:::step{why="Two a’s and one c."}
2 + 1 = 3 reductions.
:::

:::answer
**8** moves, and then it accepts.
:::

:::machine{#fig-x-moves spec="cd-05-ex-moves" depth="quick"}
:::
::::

::::example{#ex-unit view="row" level="medium" title="Three reductions for one token" adds="unit rules break the bound n − 1" depth="quick"}
In `E → E + T | T`, `T → T * F | F`, `F → n`, how many reductions do `n` and `n * n` need?

:::step{why="The token climbs one level at a time."}
`n` becomes F, then T, then E: 3.
:::

:::step{why="The second n stops at F, because T * F needs an F."}
`n * n`: F, T, F, then `T * F`, then E: 5.
:::

:::answer
**3** and **5**. One token already needs more than $n - 1 = 0$ reductions.
:::

:::machine{#fig-x-unit spec="cd-05-ex-unit" depth="quick"}
:::
::::

::::example{#ex-eps-count view="row" level="medium" title="One more than the tokens" adds="an ε-rule is a reduction without a shift" depth="quick"}
How many reductions does `S → a S | ε` need for $n$ letters a?

:::step{why="Each a comes from one use of the first rule."}
$n$ uses of `S → a S`.
:::

:::step{why="The recursion must stop once."}
1 use of `S → ε`.
:::

:::answer
**$n + 1$**. Even the empty string needs one reduction.
:::

:::machine{#fig-x-eps-count spec="cd-05-ex-eps-count" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="gate" title="Right sides of length 3" adds="longer right sides mean fewer reductions" depth="quick"}
`S → a S b | a c b` reads a string of 7 tokens. How many reductions?

:::step{why="Three symbols become one."}
Each reduction removes 2 symbols.
:::

:::step{why="From 7 symbols to 1 is a loss of 6."}
6 ÷ 2
:::

:::answer
**3**, for `aaacbbb`. No string of 6 tokens can be parsed at all: 5 is odd.
:::

:::machine{#fig-x-three spec="cd-05-ex-three" depth="quick"}
:::
::::

::::example{#ex-back-count view="row" level="gate" title="From the reductions to the string" adds="the question asked backwards" depth="quick"}
`S → a S B | c`, `B → b b`. A string needed 9 reductions. How many tokens does it have?

:::step{why="Each use of S → a S B brings one B, and each B needs its own reduction."}
With $k$ uses there are $k + k + 1 = 9$ reductions, so $k = 4$.
:::

:::step{why="Each a brings two b’s."}
4 a’s, 1 c, 8 b’s.
:::

:::answer
**13** tokens.
:::

:::machine{#fig-x-back-count spec="cd-05-ex-back-count" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-24" view="row" title="Reductions for a string of seven tokens" tests="trick-token-count" depth="quick"}
:::
:::pyq{id="cse-2013-cs-9" view="row" title="The most reductions for n tokens" tests="proof-bound" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q03" view="row" title="Count without drawing the run" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q04" view="row" title="Another bound for n tokens" depth="quick"}
:::

## Which derivation, which parser

**Picture it:** film a wall being built, then play the film backwards. Now you see it being taken down, last brick first. A bottom-up run, played backwards, is a derivation from the start variable.

**Spot it:** “derivation used by LR parsers”, “which of these are bottom-up parsers”.

Write down the lines of a bottom-up run and read them from the last to the first. A derivation appears, and
it always replaces the **rightmost** variable.

:::machine{#fig-backwards spec="cd-05-backwards" depth="quick"}
:::

**Rule:** bottom-up parsing builds a **rightmost derivation in reverse**. Top-down parsing builds a leftmost
derivation, forwards.

| Top-down | Bottom-up |
|---|---|
| recursive descent | shift-reduce |
| predictive | operator precedence |
| LL(1) | LR(0), SLR(1), LALR(1), CLR(1) |

::::example{#ex-reverse level="easy" title="Write the derivation" depth="quick"}
`S → A B`, `A → a`, `B → b c` reads `a b c`. Which derivation does the parser build?

:::step{why="The parser meets a first, then b c, then has both variables."}
Reductions: `A → a`, `B → b c`, `S → A B`.
:::

:::step{why="The last reduction is the first step of the derivation."}
`S ⇒ A B ⇒ A b c ⇒ a b c`
:::

:::answer
In `A B` the B is replaced first: a rightmost derivation.
:::
::::

:::trick{#trick-last-letter title="Read the last letter of the name" depth="quick"}
In LL(1), SLR(1) or LALR(1) look at the letter just before the bracket. **L**: leftmost, top-down. **R**: rightmost in reverse, bottom-up.

- **Works when:** the name ends in LL or LR, with any number after it.
- **Fails when:** the name is made of words. Shift-reduce and operator precedence are bottom-up; predictive and recursive descent are top-down.
- **Example:** LALR(1) ends in R, so it is bottom-up, although its second letter is not R.
:::

:::trick{#trick-reverse-list title="Reverse the list of rules" depth="quick"}
A question lists the reductions and asks for the derivation. Read the list from its end.

- **Works when:** the rightmost derivation is asked.
- **Fails when:** the leftmost derivation is asked. It uses the same rules in another order, so draw the tree first.
- **Example:** reductions `A → a`, `B → b c`, `S → A B`. Rightmost: `S → A B`, `B → b c`, `A → a`. Leftmost uses `A → a` second.
:::

::::example{#ex-names view="row" level="easy" title="Sort the parser names" adds="names that hide their direction" depth="quick"}
Which are bottom-up: CLR(1), operator precedence, recursive descent, LL(1), LALR(1)?

:::step{why="They end in R."}
CLR(1) and LALR(1) are bottom-up. LL(1) ends in L: top-down.
:::

:::step{why="Operator precedence shifts and reduces. Recursive descent starts by calling the function of S."}
Sort the two names made of words by how they work.
:::

:::answer
CLR(1), LALR(1) and operator precedence.
:::
::::

::::example{#ex-rebuild view="row" level="medium" title="From the rule list to the string" adds="the input can be rebuilt from the reductions" depth="quick"}
A parser reduced by `A → b`, `A → a A`, `B → c`, `S → A B`, in this order. What was the input?

:::step{why="Read from the end, the list is a rightmost derivation."}
`S ⇒ A B ⇒ A c`
:::

:::step{why="The remaining rules both belong to A."}
`A c ⇒ a A c ⇒ a b c`
:::

:::answer
`a b c`.
:::

:::machine{#fig-x-rebuild spec="cd-05-ex-rebuild" depth="quick"}
:::
::::

::::example{#ex-one-tree view="row" level="medium" title="One tree, two derivations" adds="both derivations have the same length" depth="quick"}
`E → E + T | T`, `T → n`. Compare the leftmost and the rightmost derivation of `n + n`.

:::step{why="Always the last variable."}
Rightmost: `E ⇒ E + T ⇒ E + n ⇒ T + n ⇒ n + n`
:::

:::step{why="Always the first variable."}
Leftmost: `E ⇒ E + T ⇒ T + T ⇒ n + T ⇒ n + n`
:::

:::answer
Both have **4** steps, one for each inner node of the same tree. Only the order differs.
:::

:::machine{#fig-x-one-tree spec="cd-05-ex-one-tree" depth="quick"}
:::
::::

::::example{#ex-lines view="row" level="gate" title="Which lines can appear?" adds="lines that only a leftmost derivation has" depth="quick"}
`S → A A`, `A → a A | b`. Which of `A b`, `a A A`, `a A b`, `b A` can stand in a bottom-up run?

:::step{why="Stack and input together are always a line of a rightmost derivation."}
Look for lines where everything after the last variable was finished first.
:::

:::step{why="In A A the second A must be replaced first, down to its tokens."}
`a A A` and `b A` touched the first A too early.
:::

:::answer
Only `A b` and `a A b`. The other two are lines of leftmost derivations.
:::

:::machine{#fig-x-lines spec="cd-05-ex-lines" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-16" view="row" title="Pick the bottom-up parsers" tests="trick-last-letter" depth="quick"}
:::
:::pyq{id="cse-2019-cs-3" view="row" title="The derivation of an LR parser" tests="fig-backwards" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q05" view="row" title="The line after two steps" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q06" view="row" title="True for every bottom-up parser" depth="quick"}
:::

## What the stack can hold

**Picture it:** a half-packed suitcase. If the heavy shoes lie on top of the glasses, you know that something went wrong before. Some piles can be part of a good run, others never.

**Spot it:** “viable prefix”, or “which of these can be on the stack”.

A **viable prefix** is a string that can be on the stack of a correct parser. It is the start of a line of a
rightmost derivation, and it never goes past the end of the handle.

All viable prefixes of a grammar are the paths of **one finite automaton**. A stack without a path is a mistake.

:::machine{#fig-viable spec="cd-05-viable" depth="quick"}
:::

**Rule:** read the whole stack from the bottom. If it can still be completed to a handle, or ends with one, it is viable.

::::example{#ex-viable level="medium" title="Four stacks" depth="quick"}
`E → E + T | T`, `T → n`. Which of `E +`, `E + n`, `T +`, `E + E` can be on the stack?

:::step{why="A T can still follow, and n is about to become this T."}
`E +` and `E + n` are viable.
:::

:::step{why="T should have been reduced to E before + was shifted."}
`T +` is not viable.
:::

:::step{why="No right side has + E."}
`E + E` is not viable.
:::

:::answer
`E +` and `E + n`.
:::
::::

:::trick{#trick-inside title="Look for a handle that was forgotten" depth="quick"}
If the stack has a finished handle with more symbols on top of it, strike it: the parser should have reduced earlier.

- **Works when:** the buried right side really had to be reduced there.
- **Fails when:** a longer right side goes on. With `T → T * n`, the stack `T *` is viable, though `T` alone is the right side of `E → T`.
- **Example:** `n +` with `E → E + T | T`, `T → n`: the n was forgotten.
:::

:::trick{#trick-shorten title="Check the longest one first" depth="quick"}
Every start of a viable prefix is viable too. So if the longest option is viable, all its beginnings are.

- **Works when:** the options are beginnings of each other.
- **Fails when:** you go the other way. `E +` is viable and the longer `E + E` is not.
- **Example:** `E + T` is viable, so ε, `E` and `E +` are viable without checking.
:::

::::example{#ex-deep view="row" level="easy" title="Deep nesting is a loop" adds="infinitely many viable prefixes" depth="quick"}
In `S → a S b | c`, can the stack hold `a a a S`?

:::step{why="Every a waits for its own S b."}
Any number of a’s can be on the stack.
:::

:::step{why="The inner S is finished and its b comes next."}
After them S may stand once.
:::

:::answer
Yes. In the automaton the a’s are one loop, so there is no largest viable prefix.
:::

:::machine{#fig-x-deep spec="cd-05-ex-deep" depth="quick"}
:::
::::

::::example{#ex-finite view="row" level="medium" title="Count all the stacks" adds="a grammar with finitely many viable prefixes" depth="quick"}
How many viable prefixes has `S → A B`, `A → a`, `B → b`? Count ε and `S` too.

:::step{why="These are the contents after each move on the only string, a b."}
ε, `a`, `A`, `A b`, `A B`, `S`
:::

:::step{why="a must become A before b is shifted."}
`a b` is not among them.
:::

:::answer
**6**.
:::

:::machine{#fig-x-finite spec="cd-05-ex-finite" depth="quick"}
:::
::::

::::example{#ex-regular view="row" level="medium" title="The stacks as a regular expression" adds="the viable prefixes are regular even when the language is not" depth="quick"}
Describe all viable prefixes of `S → a S b | c`.

:::step{why="The a’s pile up, then one c or one S stands on them."}
`a*`, `a*c`, `a*S`
:::

:::step{why="b can be shifted only after some a and its S."}
`aa*Sb`
:::

:::answer
$a^*(\varepsilon + c + S) + aa^*Sb$. This is regular, although the language $a^k c\, b^k$ is not.
:::

:::machine{#fig-x-regular spec="cd-05-ex-regular" depth="quick"}
:::
::::

::::example{#ex-too-far view="row" level="gate" title="One symbol past the handle" adds="a start of a correct line can still be wrong" depth="quick"}
`n + n` is in the language of `E → E + T | T`, `T → n`. How many of its starts ε, `n`, `n +`, `n + n` are viable prefixes?

:::step{why="Nothing is on the stack at the start, then n is shifted."}
ε and `n` are viable.
:::

:::step{why="The first handle is n. Shifting + goes past its end."}
`n +` and `n + n` are not viable.
:::

:::answer
**2**. “Prefix of a line” is not enough; it must stop at the end of the handle or before.
:::

:::machine{#fig-x-too-far spec="cd-05-ex-too-far" depth="quick"}
:::
::::

:::pyq{id="cse-2015-1-cs-13" view="row" title="True at any moment of the parse" tests="fig-viable" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q07" view="row" title="Which stacks are possible?" depth="quick"}
:::
:::practice{id="nx-cd-05-01-q08" view="row" title="Count the viable prefixes" depth="quick"}
:::

## Now be the parser

Four moments of one run with `E → E + T | T`, `T → T * n | n`. Choose the next move each time.

:::machine{#try-next spec="cd-05-try-next" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Shift moves a token to the stack. Reduce replaces a right side at the top by its variable.
- Handle = the rule **and** its place. It is always at the top of the stack.
- A matching right side is not always a handle.
- Reductions = inner nodes = derivation steps. Shifts = tokens.
- With no ε-rule and no unit rule: at most $n - 1$ reductions.
- The reductions, read backwards, are a **rightmost** derivation.
- The stack always holds a viable prefix. The viable prefixes form a regular language.
:::

Next: [LR(0) items](lesson:lr0-items).
