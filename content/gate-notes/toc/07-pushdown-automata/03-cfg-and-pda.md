---
id: cfg-and-pda
subject: toc
chapter: pushdown-automata
title: From grammar to machine, and back
order: 3
prerequisites: [pda, grammars]
pyq_topics: []
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and grammar is worked out by _checks/toc/ch07_lessons.py and ch07_practice.py."
  - "GATE has asked no past question on these two conversions alone; they explain why the PDA questions have the answers they have."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 2.2."
updated: "2026-12-22"
---

Your day has a list, and only the top entry counts. If it says “breakfast”, you cross it out and write “make tea, cut bread” in its place. If it says “make tea”, you do it. A list like this is a machine with a stack, and the rules for splitting are a grammar.

:::why{#why-cfg-and-pda}
- **The problem:** grammars make strings, stack machines check them. Is every language with a grammar also one with a machine, and the other way round?
- **The obvious way:** design a clever machine for each grammar, as in the last lesson.
- **Where it hurts:** that takes an idea each time. A compiler gets the grammar of a whole programming language, with hundreds of rules.
- **The idea:** let the stack hold **what is still to come**. A variable on top is replaced by one of its right sides. A letter on top must be the next letter of the input. Two kinds of moves, and it works for every grammar.
:::

:::viz{#story-list-viz spec="toc-07-story-list" mode="animate"}
:::

:::terms{#terms-cfg-and-pda}
- **To expand:** to replace a variable on top by the right side of one of its rules.
- **To match:** to read a letter that equals the top, and pop it.
- **Prediction:** the content of the stack. It says how the rest of the input should look.
- **Leftmost derivation:** the first variable is always replaced. That is the one the stack shows on top.
- **Empty stack:** nothing is still to come. If the input is over too, the string is accepted.
:::

:::world{#world-cfg-and-pda}
- **Top-down parsers:** many compilers are written in exactly this way, with one function per variable. The stack is then the stack of function calls.
- **Checking data files:** a program that reads JSON expects “value”, and replaces it by “object” or “list” when it sees the first sign.
:::

## The stack holds what is still to come

**By hand for `ab`** with the rules $S \to aSb$ and $S \to \varepsilon$. The stack is written with its top first:

- Stack `S`. S is a variable: replace it, stack `aSb`. Nothing is read.
- Top is a, the input begins with a: read it, stack `Sb`.
- S on top: this time choose ε, stack `b`.
- Top is b, the input is b: read it. Stack and input are both empty. Accepted.

Put the start symbol on the stack. The stack is now a **promise**: the rest of the input must be
something this stack can turn into.

:::machine{#fig-one-state spec="toc-07-one-state" depth="quick"}
:::

The state never changes. All the memory is in the stack, so **one working state is enough** for every
context-free language.

:::trap{#trap-one-state title="How many states does it need?" depth="quick"}
One, if it accepts by empty stack, however large the grammar is. Books often draw three: one puts S on
the stack, one works, one accepts. Only the middle one works.
:::

## Grammar to machine

**Picture it:** a cook with a list. A dish on top is split into steps. A step on top is done. It never matters how the dish came onto the list.

**Spot it:** “construct a PDA for this grammar”, or a machine whose stack holds variables and letters.

There are only two kinds of move:

1. **Expand.** A variable is on top: replace it by the right side of one of its rules. Read nothing.
2. **Match.** A letter is on top: read the same letter and pop it.

Pick a grammar below, or type your own.

:::machine{#fig-grammar spec="toc-07-grammar" depth="quick"}
:::

**Rule:** number of moves = number of rules + number of different letters.

::::example{#ex-expand level="medium" title="Palindromes with a c in the middle" depth="quick"}
Write the machine for $S \to aSa \mid bSb \mid c$, and run `aca`.

:::step{why="One expand move for each rule."}
`ε, S/aSa`, `ε, S/bSb` and `ε, S/c`
:::

:::step{why="One match move for each letter."}
`a, a/ε`, `b, b/ε` and `c, c/ε`
:::

:::step{why="The machine always works on the top, so the stack is written with its top first."}
S, aSa, Sa, ca, a, empty
:::

:::answer
Six moves in one state. `aca` is accepted by empty stack after 2 expansions and 3 matches.
:::
::::

:::trap{#trap-order title="Which end goes on top?" depth="quick"}
The **first** symbol of the right side goes on top, because it must be matched first. If a question
pushes one symbol at a time, push the right side backwards.
:::

:::trick{#trick-steps title="Count a run without running it" depth="quick"}
Moves in the run = steps of the leftmost derivation + letters of the string.

- **Works when:** the machine has one state and accepts by empty stack.
- **Fails when:** the machine has extra states, as in many books. Add the moves that put S on the stack and that accept at the end.
- **Example:** `aabb` from S → aSb | ab needs 2 steps and has 4 letters: 6 moves. The three-state machine needs 8.
:::

:::proof{#proof-expand of="the machine built from a grammar" depth="deep"}
At every moment, the letters read so far followed by the stack form one line of a leftmost derivation.
At the start this line is $S$.

A match moves one letter from the stack to the read part, so the line stays the same. An expansion
replaces the first variable, which is one leftmost step.

The run ends with an empty stack and the whole input $w$ read. Then the line is $w$, so the grammar
derives $w$. In the other direction, every leftmost derivation of $w$ tells the machine which rule to
use at each expansion.
:::

::::example{#ex-regular view="row" level="easy" title="A regular grammar works too" adds="the method also covers regular grammars" depth="quick"}
Build the machine for S → aS | b and run `aab`.

:::step{why="One expand move for each rule, one match move for each letter."}
Write the moves: `ε, S/aS`, `ε, S/b`, `a, a/ε`, `b, b/ε`.
:::

:::step{why="Expand S, then match the letter on top."}
The stack, top first: S, aS, S, aS, S, b, empty.
:::

:::answer
Accepted after 6 moves. The stack never holds more than two symbols, as you expect for a regular language.
:::

:::machine{#fig-x-regular spec="toc-07-ex-regular" depth="quick"}
:::
::::

::::example{#ex-two-trees view="row" level="medium" title="Two trees, two runs" adds="the number of parse trees is the number of accepting runs" depth="quick"}
S → SS | () generates `()()()`. How many accepting runs has the machine?

:::step{why="Each accepting run is one leftmost derivation."}
Count leftmost derivations instead of runs.
:::

:::step{why="Each parse tree has exactly one leftmost derivation."}
Count parse trees: the first S makes one pair or two pairs, so 2 trees.
:::

:::answer
**2** runs. An ambiguous grammar gives a machine with several ways to accept the same string.
:::

:::machine{#fig-x-two-trees spec="toc-07-ex-two-trees" depth="quick"}
:::
::::

::::example{#ex-left-recursion view="row" level="medium" title="A rule that starts with itself" adds="a branch that never ends does no harm" depth="quick"}
E → E+a | a. On input `a+a`, can the machine expand forever?

:::step{why="E → E+a puts E on top again and reads nothing."}
One branch expands E again and again, and its stack grows without end.
:::

:::step{why="It uses E → a in time."}
Another branch has E, E+a, a+a, and then three matches.
:::

:::answer
Yes, and it still **accepts**. Endless branches do no harm to a PDA. A real parser cannot guess, so there left recursion is removed.
:::

:::machine{#fig-x-left-recursion spec="toc-07-ex-left-recursion" depth="quick"}
:::
::::

::::example{#ex-greibach view="row" level="gate" title="One move for each letter" adds="expand and match in one move" depth="quick"}
In S → aSB | aB, B → b every right side starts with a letter. Can expand and match be done in one move?

:::step{why="That letter would be on top, and it must be read next anyway."}
Read the first letter at once and push only the rest.
:::

:::step{why="One move for each rule."}
The three moves: `a, S/SB`, `a, S/B` and `b, B/ε`.
:::

:::answer
Yes. A grammar in **Greibach form** gives one move for each rule, and a string of length $\ell$ takes exactly $\ell$ moves. No ε-moves are left.
:::

:::machine{#fig-x-greibach spec="toc-07-ex-greibach" depth="quick"}
:::
::::

:::practice{id="nx-toc-07-03-q01" view="row" title="Count the moves" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q02" view="row" title="What is on the stack now?" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q03" view="row" title="How long is the run?" depth="quick"}
:::

## Machine to grammar

**Picture it:** you lend somebody a book in room p and get it back in room q. You do not care how often it changed hands on the way. “All that can happen between lending and return” gets one name.

**Spot it:** variables with three parts, such as $[p\,X\,q]$.

Take a machine that accepts by empty stack. Follow one symbol X from the moment it is on top until it is
gone. That needs three facts: the state at the start, the symbol, and the state at the end.

**$[p\,X\,q]$ generates every string that takes the machine from $p$ to $q$ and removes X.**

:::machine{#fig-bricks spec="toc-07-bricks" depth="quick"}
:::

**Rule:** a move that pushes $k$ symbols gives one rule for every way to choose the $k$ end states.

::::example{#ex-triple level="gate" title="Two moves into rules" depth="quick"}
The states are p and q. Write the rules for `b, X/ε` from p to q, and for the loop `a, X/XX` on p.

:::step{why="The first move removes X at once, so nothing is left to do."}
$[p\,X\,q] \to b$
:::

:::step{why="After a there are two X's to remove. The first may end in any state s, and the second starts there."}
$[p\,X\,r] \to a\,[p\,X\,s]\,[s\,X\,r]$ for every choice of $s$ and $r$. With two states that is 4 rules.
:::

:::answer
5 rules. In the machine of the figure only $s = q$, $r = q$ is useful, because X is always gone in q. The
other three never produce a string.
:::
::::

:::trick{#trick-useful title="Look where symbols disappear" depth="quick"}
$[p\,X\,q]$ can produce a string only if some move enters $q$ and pushes nothing.

- **Works when:** you want the rules that matter.
- **Fails when:** you are asked how many rules the construction **writes**. Then the useless ones count too.
- **Example:** in the figure only q is entered by a pop. So of 5 rules for p and X, 2 matter, but the answer to “how many rules?” is 5.
:::

::::example{#ex-one-state view="row" level="easy" title="With one state it is easy" adds="with one state, machine and grammar are the same thing" depth="quick"}
A machine has one state q, starts with X on the stack, and has the moves `a, X/XX` and `b, X/ε`. Write its grammar.

:::step{why="There is only one state, so only one name for X."}
Write X for $[q\,X\,q]$.
:::

:::step{why="One rule for each move."}
X → aXX and X → b
:::

:::answer
X → aXX | b. With one state, a machine **is** a grammar written in another way.
:::

:::machine{#fig-x-one-state spec="toc-07-ex-one-state" depth="quick"}
:::
::::

::::example{#ex-bottom-rules view="row" level="medium" title="The symbol at the bottom" adds="the rules for the bottom symbol" depth="quick"}
In the machine of the figure, the moves on Z are `a, Z/XZ` from p to p and `ε, Z/ε` from q to q. Write the useful rules for Z.

:::step{why="The second move removes Z at once."}
$[q\,Z\,q] \to \varepsilon$
:::

:::step{why="After the first a, X must go, and then Z."}
$[p\,Z\,q] \to a\,[p\,X\,q]\,[q\,Z\,q]$
:::

:::answer
Two rules. With the two rules for X they give $a^nb^n$, and $[p\,Z\,q]$ is the start.
:::

:::machine{#fig-x-bottom-rules spec="toc-07-ex-bottom-rules" depth="quick"}
:::
::::

::::example{#ex-three-symbols view="row" level="gate" title="A push of three" adds="how fast the number of rules grows with the push" depth="quick"}
A machine has 2 states and the move `a, Z/XXZ`. How many rules does this one move give? And with 3 states?

:::step{why="X, X and Z must be removed, one after another."}
Choose the state after each symbol: three free choices.
:::

:::step{why="Each choice has as many values as there are states."}
$2^3$ and $3^3$
:::

:::answer
**8** and **27**. The exponent is the number of symbols **pushed**, not the number of new ones.
:::

:::machine{#fig-x-three-symbols spec="toc-07-ex-three-symbols" depth="quick"}
:::
::::

:::practice{id="nx-toc-07-03-q04" view="row" title="How many names can there be?" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q05" view="row" title="Rules from one move" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q06" view="row" title="What does one variable generate?" depth="quick"}
:::

## Now build one

Expand the rule in your head first, and look which symbol has to be on top.

The grammar is given. Choose the moves, and remember which end of a rule goes on top.

:::machine{#try-grammar spec="toc-07-try-grammar" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A language is context-free exactly when some PDA accepts it.
- Grammar to machine: **expand** a variable on top, **match** a letter on top.
- One working state is enough, with acceptance by empty stack.
- Moves = rules + letters. The first symbol of a right side goes on top.
- A run is a leftmost derivation: letters read, then the stack.
- $[p\,X\,q]$ generates what is read while X is removed, from state $p$ to state $q$.
:::

Next: [take the guessing away](lesson:dpda).
