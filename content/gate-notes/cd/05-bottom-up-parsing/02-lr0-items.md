---
id: lr0-items
subject: cd
chapter: bottom-up-parsing
title: LR(0) items, closure and goto
order: 2
prerequisites: [shift-reduce]
pyq_topics: [cd/parsing]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every item set and state count is worked out by _checks/cd/ch05_lessons.py, ch05_practice.py and ch05_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cd/ch05_pyqs.py."
  - "Definitions checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, section 4.6."
updated: "2026-12-24"
---

You cook three dishes at once. A timer rings, somebody hands you an onion.

To know what to do with it, you must know **how far you are** in each recipe. So you put a finger on each recipe, at the step you have reached.

A bottom-up parser has the same trouble. It knows what lies on the pile, but it must also know which rules it is in the middle of. This lesson gives it the fingers.

:::why{#why-lr0-items}
- **The problem:** on top of the pile lies a T. Sometimes it must become an E, sometimes it is part of `E + T`. The top card alone does not tell.
- **The obvious way:** look through the whole pile at every step and compare it with every rule.
- **Where it hurts:** the pile grows as deep as the program is nested, and you read all of it again for each token.
- **The idea:** note for each rule how far you are in it. When a card is added, move the marks on. There are only finitely many ways the marks can stand, so each way becomes a **state**.
:::

:::viz{#story-recipes-viz spec="cd-story-recipes" mode="animate"}
:::

:::terms{#terms-lr0-items}
- **Item:** a rule with a dot in it. The dot is your finger: before it is done, behind it is still to come.
- **State (item set):** all the items that are possible at this moment, together.
- **Closure:** adding the rules of a variable you are now waiting for.
- **Goto:** the state you reach after one more symbol.
- **Automaton:** the states with arrows between them, a map of all possible situations.
:::

## Follow your finger once

The rules are `S → ( S )` and `S → x`. You wait for an S, and nothing has been read.

1. **What could come?** An S begins with a bracket or with x. So two fingers stand at the very front: `S → • ( S )` and `S → • x`.
2. **A bracket comes.** The first finger moves over it: `S → ( • S )`. The second rule is out, since it wanted an x.
3. **What could come now?** The finger stands before an S. So an S may begin here again. You add `S → • ( S )` and `S → • x`. That is the **closure**: whoever waits for an S also waits for its beginning.
4. **An x comes.** Only `S → x •` is left. The finger is at the end, so the rule is complete. Now you may reduce.

You never looked at the pile. The set of fingers told you everything. And a second bracket after the first leads to the **same** set of fingers as in step 3.

So there are only a few sets, though the brackets may go a thousand deep.

:::world{#world-lr0-items}
- **Bison's report:** the option `-v` writes a file with all states and their items, the dot included. People read it to find out why a grammar has a conflict.
- **A form on several pages:** “step 2 of 4” is such a dot. The site needs only this to know what may come next.
- **The TOC course:** turning an NFA into a DFA is the same idea, keep the set of all places where you could be.
:::

## An item is a rule with a dot

`S → a • b c` says: `a` is already on the stack, `b c` is still to come.

:::machine{#fig-dot spec="cd-05-dot" depth="quick"}
:::

- A right side of $k$ symbols has $k + 1$ places for the dot.
- `A → ε` has one item only, written `A → •`. It is finished from the start.
- First add the rule `S' → S`. Its item `S' → • S` is where every parser starts, and `S' → S •` means accept.

## Count the items of closure and goto

**Picture it:** you want to meet the head of an office. For that you need the assistant, and for the assistant the doorman. Waiting for one person means waiting for a whole chain. The closure writes down the whole chain.

**Spot it:** “CLOSURE”, “GOTO(I₀, X)”, “the number of items in the set”.

- **Closure:** a variable right behind a dot may start here. Add all its rules with the dot in front. Repeat for the new items, until nothing new comes.
- **Goto on X:** take the items with X right behind the dot. Move their dot over X. Then take the closure.

:::machine{#fig-goto spec="cd-05-goto" depth="quick"}
:::

**Rule:** items of a goto = moved items + the rules of every variable that comes behind a dot, each once.

::::example{#ex-count-items level="medium" title="A goto on a bracket" depth="quick"}
`S → ( S ) S | ε`. How many items has GOTO(I₀, `(`)?

:::step{why="The closure of S' → • S adds both rules of S."}
I₀ = `S' → • S`, `S → • ( S ) S`, `S → •`
:::

:::step{why="Only one item has ( right behind its dot."}
Moved: `S → ( • S ) S`
:::

:::step{why="S is behind the dot again."}
Add `S → • ( S ) S` and `S → •`.
:::

:::answer
**3** items.
:::
::::

:::trap{#trap-goto-closure title="Two closures, not one" depth="quick"}
Students take the closure of I₀, move the dot, and stop. The moved items need their **own** closure, and it can
go several levels deep.
:::

:::trick{#trick-count-rules title="Count rules, do not write items" depth="quick"}
Count the moved items. Follow the variables behind the dots, and add the number of rules of each.

- **Works when:** the items are LR(0) items. Count each variable once.
- **Fails when:** the items are LR(1) items. With `S → C C`, `C → c C | d` the start set has 4 LR(0) items but 6 LR(1) items.
- **Example:** E, T, F with 2 rules each behind one moved dot: 1 + 6 = 7.
:::

:::trick{#trick-start-again title="S behind the dot again" depth="quick"}
If the moved items have S behind the dot, their closure adds all of I₀ except `S' → • S`. The size is moved items + $\lvert I_0\rvert - 1$.

- **Works when:** S is the only variable right behind a moved dot.
- **Fails when:** another variable stands there. In `S → ( L ) | a`, `L → L , S | S` the goto on `(` has 5 items; this count says 3.
- **Example:** `S → ( S ) | a`: goto on `(` has 1 + 3 − 1 = 3.
:::

::::example{#ex-end view="row" level="easy" title="A dot at the end" adds="a goto can have one item and no closure" depth="quick"}
`E → E + T | T`, `T → T * n | n`. How many items has GOTO(I₀, `n`)?

:::step{why="T * n has T behind its dot in I₀, not n."}
Only `T → • n` moves, to `T → n •`.
:::

:::step{why="Nothing stands behind the dot."}
The closure adds nothing.
:::

:::answer
**1**.
:::

:::machine{#fig-x-end spec="cd-05-ex-end" depth="quick"}
:::
::::

::::example{#ex-eps-item view="row" level="medium" title="The item of an ε-rule" adds="an ε-rule counts as one item, finished at once" depth="quick"}
`S → A b`, `A → a A | ε`. How many items have I₀ and GOTO(I₀, `a`)?

:::step{why="S brings A, and A has two rules."}
I₀ = `S' → • S`, `S → • A b`, `A → • a A`, `A → •`: 4.
:::

:::step{why="A stands behind the moved dot."}
`A → a • A`, `A → • a A`, `A → •`: 3.
:::

:::answer
**4** and **3**. Forgetting `A → •` is the usual mistake.
:::

:::machine{#fig-x-eps-item spec="cd-05-ex-eps-item" depth="quick"}
:::
::::

::::example{#ex-both-move view="row" level="medium" title="Two items move together" adds="goto moves every item with that symbol, not just one" depth="quick"}
`S → S S | a`. How many items has GOTO(I₀, S)?

:::step{why="S' → • S and S → • S S both have S behind the dot."}
Moved: `S' → S •` and `S → S • S`.
:::

:::step{why="The second one has S behind the dot again."}
Add `S → • S S` and `S → • a`.
:::

:::answer
**4**.
:::

:::machine{#fig-x-both-move spec="cd-05-ex-both-move" depth="quick"}
:::
::::

::::example{#ex-given view="row" level="gate" title="Start from a given set" adds="the question can start in the middle, without I₀" depth="quick"}
`S → S ; A | A`, `A → n = E`, `E → E + n | n`. How many items has goto(closure({`A → n • = E`}), `=`)?

:::step{why="= is a token, so the closure of the given item adds nothing."}
Moved: `A → n = • E`
:::

:::step{why="E has two rules, and neither brings another variable."}
Add `E → • E + n` and `E → • n`.
:::

:::answer
**3**. The rules of S and A play no part.
:::

:::machine{#fig-x-given spec="cd-05-ex-given" depth="quick"}
:::
::::

::::example{#ex-again view="row" level="gate" title="The same goto twice" adds="a goto can lead back to the same set" depth="quick"}
`S → [ S ] | x`. How many items has GOTO(GOTO(I₀, `[`), `[`)?

:::step{why="S stands behind the moved dot."}
After one `[`: `S → [ • S ]`, `S → • [ S ]`, `S → • x`.
:::

:::step{why="Again only S → • [ S ] has [ behind its dot."}
After the second `[` the same three items come out.
:::

:::answer
**3**. However many brackets follow, the set stays the same.
:::

:::machine{#fig-x-again spec="cd-05-ex-again" depth="quick"}
:::
::::

::::example{#ex-valid view="row" level="gate" title="Valid items for a stack" adds="valid items of a viable prefix are one item set" depth="quick"}
`E → E + T | T`, `T → T * n | n`. Which items are valid for the viable prefix `E + T`?

:::step{why="The items valid for a stack are the set that the automaton reaches with it."}
From I₀ take the gotos on E, on + and on T.
:::

:::step{why="After E + the closure of E → E + • T brings T → • T * n."}
On T both items move: `E → E + T •` and `T → T • * n`.
:::

:::answer
These **2** items. `E → T •` is not valid here, although the stack ends with T.
:::

:::machine{#fig-x-valid spec="cd-05-ex-valid" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-55" view="row" title="GOTO on S" tests="trick-start-again" depth="quick"}
:::
:::pyq{id="cse-2022-cs-19" view="row" title="Goto on + from a given set" tests="trick-count-rules" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-51" view="row" title="The same GOTO, two times" tests="ex-again" depth="quick"}
:::
:::pyq{id="cse-2019-cs-43" view="row" title="GOTO on an opening bracket" tests="trick-count-rules" depth="quick"}
:::
:::practice{id="nx-cd-05-02-q01" view="row" title="Three levels of closure" depth="quick"}
:::
:::practice{id="nx-cd-05-02-q02" view="row" title="Two moved items" depth="quick"}
:::
:::practice{id="nx-cd-05-02-q03" view="row" title="Two gotos, one after another" depth="quick"}
:::

## Can these items share a set?

**Picture it:** two people say they came on the same bus. Ask each at which stop they got off. Different stops, not the same bus. Every state is entered by one symbol, and this symbol is the stop.

**Spot it:** two or three items, and “which of them will appear in the same set”.

Every set except I₀ is entered by one symbol. So all its moved items have that **same symbol right before the
dot**. Items with the dot in front have none; they come in by closure.

:::machine{#fig-share spec="cd-05-share" depth="quick"}
:::

**Rule:** two items share a set exactly when one and the same stack leads to both.

::::example{#ex-share level="medium" title="Three pairs" depth="quick"}
`S → a A b | a B c | d A c`, `A → x`, `B → x`. Which pairs share a set?

:::step{why="Both are reached after a."}
`S → a • A b` and `S → a • B c`: yes.
:::

:::step{why="One comes after a, the other after d."}
`S → a • A b` and `S → d • A c`: no.
:::

:::step{why="A stands behind the dot, so closure adds its rule."}
`S → d • A c` and `A → • x`: yes.
:::

:::answer
The first and the third pair.
:::
::::

:::trick{#trick-before-dot title="Compare the symbols before the dots" depth="quick"}
If they differ, the two items are never in one set.

- **Works when:** both dots have a symbol before them.
- **Fails when:** a dot is in front: closure can bring that item in anywhere. Equal symbols also prove nothing: `S → a A • b` and `S → d A • c` do not meet.
- **Example:** `E → E + • T` comes after +, `E → T •` comes after T: never together.
:::

:::trick{#trick-suffix title="Lay the two left parts together" depth="quick"}
Of the two left parts, the shorter must be the **end** of the longer, or no stack fits both.

- **Works when:** you want to strike a pair.
- **Fails when:** you use it to prove a pair. With `S → c y x | A`, `A → x` the items `S → c y x •` and `A → x •` pass, yet never meet.
- **Example:** `a A` and `d A`: neither ends with the other, so strike.
:::

::::example{#ex-front view="row" level="easy" title="A dot in front" adds="closure brings items of another variable into the set" depth="quick"}
`E → E + T | T`, `T → n`. Do `E → E + • T` and `T → • n` share a set?

:::step{why="T is right behind the dot of the first item."}
The closure adds every rule of T with the dot in front.
:::

:::answer
Yes, always when the variable behind one dot is the left side of the other item.
:::

:::machine{#fig-x-front spec="cd-05-ex-front" depth="quick"}
:::
::::

::::example{#ex-same-symbol view="row" level="medium" title="The same symbol, two sets" adds="the same symbol before the dot is not enough" depth="quick"}
`S → a A b | d A c`, `A → x`. Do `S → a A • b` and `S → d A • c` share a set?

:::step{why="Both have A before the dot, so look further back."}
The first needs the stack `a A`, the second `d A`.
:::

:::step{why="A stack begins with a or with d, not with both."}
No stack fits both.
:::

:::answer
No. They are in two different sets, both entered by A.
:::

:::machine{#fig-x-same-symbol spec="cd-05-ex-same-symbol" depth="quick"}
:::
::::

::::example{#ex-list-end view="row" level="medium" title="Finished and unfinished" adds="a finished item can sit beside an unfinished one" depth="quick"}
`E → E + T | T`, `T → T * n | n`. Do `E → T •` and `T → T • * n` share a set?

:::step{why="The closure of E → • T brings T → • T * n."}
In I₀ both have T behind the dot.
:::

:::step{why="Goto moves both."}
GOTO(I₀, T) = `E → T •`, `T → T • * n`
:::

:::answer
Yes. One wants to reduce, the other to shift: the next lesson calls this a conflict.
:::

:::machine{#fig-x-list-end spec="cd-05-ex-list-end" depth="quick"}
:::
::::

::::example{#ex-one-rule view="row" level="gate" title="One rule, two places" adds="the same rule can be in one set with two different dots" depth="quick"}
`S → a S | a a b`. Do `S → a • a b` and `S → a a • b` share a set?

:::step{why="a is the end of a a, so the test does not strike them."}
Try the stack `a a`.
:::

:::step{why="Both a's can belong to S → a a b. Or the first belongs to S → a S, and the second starts a new S."}
After `a a` both items are there.
:::

:::answer
Yes. The parser follows two readings of the same stack at once.
:::

:::machine{#fig-x-one-rule spec="cd-05-ex-one-rule" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-7" view="row" title="Three items, which two meet?" tests="trick-before-dot" depth="quick"}
:::
:::practice{id="nx-cd-05-02-q04" view="row" title="Pairs that can meet" depth="quick"}
:::

## Build the whole automaton

**Picture it:** you draw the map of a building by walking through every door. When you come into a room you already know, you do not draw it again.

You only draw the door. That is why the map ends, though you could walk forever.

**Spot it:** “canonical collection”, “number of states of the LR(0) automaton”.

Start with I₀. For each set and each symbol behind a dot, make the goto. If the result is a set you already
have, draw an arrow **back** to it.

:::machine{#fig-whole spec="cd-05-whole" depth="quick"}
:::

The automaton reads the stack: its paths are the viable prefixes. It is the
[subset construction](lesson:toc/subset-construction) with items in place of states.

::::example{#ex-whole level="medium" title="All sets of a small grammar" depth="quick"}
How many sets has `S → a S | b`?

:::step{why="S brings both its rules."}
I₀ = `S' → • S`, `S → • a S`, `S → • b`
:::

:::step{why="Three symbols stand behind dots."}
S: `S' → S •`. b: `S → b •`. a: `S → a • S`, `S → • a S`, `S → • b`.
:::

:::step{why="On a and b the last set goes to sets we already have."}
Only its goto on S is new: `S → a S •`.
:::

:::answer
**5** sets, with I₀ and the accepting one.
:::
::::

:::trick{#trick-lengths title="Add the lengths of the right sides" depth="quick"}
Number of sets = 2 + the number of symbols in all right sides.

- **Works when:** in no set two items have the same symbol behind the dot. Then every place of a dot has its own set.
- **Fails when:** two items move together. `E → E + n | n` has 4 symbols but 5 sets, because `E' → E •` and `E → E • + n` share one.
- **Example:** `S → A A`, `A → x A | y`: 2 + 5 = 7 sets.
:::

::::example{#ex-chain view="row" level="easy" title="No recursion, no loop" adds="the start set and the accepting set count too" depth="quick"}
How many sets has `S → a b`?

:::step{why="There is one item for each place of the dot."}
`S → • a b` is in I₀. Then `S → a • b` and `S → a b •`.
:::

:::step{why="The added rule S' → S has its own finished item."}
`S' → S •`
:::

:::answer
**4**.
:::

:::machine{#fig-x-chain spec="cd-05-ex-chain" depth="quick"}
:::
::::

::::example{#ex-merge view="row" level="medium" title="Two items in one move" adds="a shared move saves a set" depth="quick"}
How many sets has `E → E + n | n`?

:::step{why="Both E' → • E and E → • E + n move on E."}
GOTO(I₀, E) = `E' → E •`, `E → E • + n`
:::

:::step{why="The rest is a chain."}
Then +, then n. And from I₀ on `n`: `E → n •`.
:::

:::answer
**5**.
:::

:::machine{#fig-x-merge spec="cd-05-ex-merge" depth="quick"}
:::
::::

::::example{#ex-eps-state view="row" level="medium" title="An ε-rule adds no set" adds="no arrow is ever labelled ε" depth="quick"}
How many sets has `S → a S | ε`?

:::step{why="S → • has nothing behind its dot."}
It sits in I₀ and in the set after `a`, and moves nowhere.
:::

:::step{why="The other symbols work as usual."}
I₀, after S, after `a`, after `a S`.
:::

:::answer
**4**.
:::

:::machine{#fig-x-eps-state spec="cd-05-ex-eps-state" depth="quick"}
:::
::::

::::example{#ex-seven view="row" level="gate" title="Arrows back to known sets" adds="several sets share one target" depth="quick"}
How many sets has `S → A A`, `A → x A | y`, and how many arrows lead to the set of `A → y •`?

:::step{why="Each place of a dot has its own set here."}
2 + 2 + 2 + 1 = 7
:::

:::step{why="A stands behind the dot in I₀, after A, and after x."}
Each of these three sets has an arrow on `y`.
:::

:::answer
**7** sets and **3** arrows.
:::

:::machine{#fig-x-seven spec="cd-05-ex-seven" depth="quick"}
:::
::::

::::example{#ex-split view="row" level="gate" title="One item in two sets" adds="the same item can live in several sets" depth="quick"}
How many sets has `S → a S | a a b`?

:::step{why="Both rules start with a."}
After `a`: `S → a • S` and `S → a • a b`, with the closure of S.
:::

:::step{why="Now S → a a • b joins them, so this set is new."}
After `a a` a larger set appears. After `a a a` it comes again.
:::

:::answer
**6**: I₀, S, `a`, `a a`, `a S`, `a a b`.
:::

:::machine{#fig-x-split spec="cd-05-ex-split" depth="quick"}
:::
::::

::::example{#ex-twelve view="row" level="gate" title="The grammar of every textbook" adds="a count worth remembering" depth="quick"}
How many sets has `E → E + T | T`, `T → T * F | F`, `F → ( E ) | id`?

:::step{why="The six right sides have 3 + 1 + 3 + 1 + 3 + 1 symbols."}
2 + 12 = 14 sets, if no two items moved together.
:::

:::step{why="E' → E • meets E → E • + T, and E → T • meets T → T • * F."}
Two sets fewer. The other shared moves bring items that already have a set.
:::

:::answer
**12** sets. Without the brackets, `F → id` alone, it is 9.
:::
::::

:::practice{id="nx-cd-05-02-q05" view="row" title="How many sets in all?" depth="quick"}
:::
:::practice{id="nx-cd-05-02-q06" view="row" title="Statements about the automaton" depth="quick"}
:::

## Now build one set

The grammar is `S → { L } | s`, `L → L ; S | S`. Pick exactly the items that belong to the set. The closure is the part
people forget.

:::machine{#try-items spec="cd-05-try-items" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- `A → α • β`: α is on the stack, β is still to come.
- Closure: a variable behind a dot adds all its rules, until nothing new comes.
- Goto on X: move the dot over X in every item that allows it, then closure.
- Items of a goto = moved items + rules of the variables behind dots.
- All moved items of a set have the same symbol before the dot.
- `A → ε` has the one item `A → •`.
- With no shared move: sets = 2 + symbols in all right sides.
:::

Next: [LR(0) tables and conflicts](lesson:lr0-conflicts).
