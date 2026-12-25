---
id: clr-lalr
subject: cd
chapter: lr-parsers
title: "LR(1) items and merging to LALR(1)"
order: 2
prerequisites: [slr]
pyq_topics: [cd/parsing]
est_minutes: 45
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every lookahead, state count and conflict is worked out by _checks/cd/ch06_examples.py, ch06_tricks.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch06_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 4.7."
updated: "2026-12-24"
---

“What comes after lunch?” In your family it is a nap, in your office a meeting. Someone who asks the whole town gets the answer “a nap or a meeting”. That is true, and useless when you want to know what comes **now**.

FOLLOW is this answer for the whole town. It collects everything that can come after a variable anywhere. This lesson remembers where we are.

:::why{#why-clr}
- **The problem:** some good grammars still have conflicts in SLR(1), because FOLLOW allows a token that could never come at this place.
- **The obvious way:** make FOLLOW smaller by changing the grammar.
- **Where it hurts:** the set is right for the grammar as a whole. It is only too coarse for one state.
- **The idea:** let every item carry its **own** next token, found at the moment the item is born. That is exact, but gives many states. So afterwards, put states back together that differ only in these tokens.
:::

:::viz{#story-lunch-viz spec="cd-story-lunch" mode="animate"}
:::

:::terms{#terms-clr}
- **LR(1) item:** `A → α • β, a`. A rule with a dot, and the token a that must come after the whole rule.
- **CLR(1):** canonical LR. It keeps all states with their exact lookaheads.
- **Core:** the items of a state without their lookaheads.
- **Twins:** two states with the same core and different lookaheads.
- **LALR(1):** look-ahead LR. It merges the twins of CLR(1).
:::

## Why one variable needs two answers

The rules are `S → ( S )` and `S → a`. Ask what may come after an S.

1. The S you start with is the whole input. After it comes `$`.
2. The S inside `( S )` is followed by `)`.
3. So FOLLOW(S) = `{ $, ) }`. Both are true, but never at the same time.

Now give the parser the wrong input `a )`. It reads `a`, and the next token is `)`.

- **SLR(1)** says: `)` is in FOLLOW(S), so reduce `a` to S. Only after that does it notice that no bracket was ever opened.
- **CLR(1)** remembers: this `a` was read outside every bracket, so only `$` may follow. It reports the error at once.

The price is easy to see. The parser needs one state for “an a outside” and another for “an a inside”. Every state that can be met in both places comes twice. Here 6 states grow to 10.

**LALR(1)** looks at the twins and asks: is the difference worth a state of its own? It puts them together, and is back at 6.

:::world{#world-clr}
- **Donald Knuth:** published LR parsing in 1965, with exact lookaheads. The tables were far too large for the machines of the day.
- **Yacc and Bison:** use LALR(1) unless you ask for something else. It has small tables and fits nearly every programming language.
- **Bison today:** can also build canonical LR and a method between the two, since memory is no longer the problem.
:::

## One item, one place

Here is `S → (S) | a`. Open state 0, then the state after one bracket.

:::machine{#fig-inside spec="cd-06-inside" depth="quick"}
:::

The rules are the same, but outside an `S` ends at `$` and inside it ends at `)`. An SLR(1) parser cannot tell the
two apart.

:::definition{#lr1-def term="LR(1) item" depth="quick"}
`A → α • β, a`: the parser has seen α, hopes for β, and after the whole right side the next token must be `a`, the
**lookahead**.

The lookahead matters only when the dot reaches the end: reduce by `A → α` **only on a**. The parser built from these
sets is canonical LR, written **CLR(1)** or LR(1).
:::

## Compute the lookaheads

**Picture it:** your friend promises: “I read this chapter, and then you get the book.” Your turn comes after the chapter, so you look at what stands behind it. An item gives its variable such a promise: after you, this comes.

**Spot it:** “the closure of `S' → • S, $`”, “which LR(1) items are in the state?”

goto never changes a lookahead. New ones are born only in the closure. For `A → α • B β, a`, every rule of `B` gets the
tokens that can start what is left: $\text{FIRST}(\beta a)$.

:::machine{#fig-carry spec="cd-06-carry" depth="quick"}
:::

::::example{#ex-looks level="medium" title="Two sources for one item" depth="quick"}
`S → L = R | R`, `L → * R | id`, `R → L`. What is the lookahead of `L → • id` in state 0?

:::step{why="In S → •L=R the token = stands right behind L."}
From `S → • L = R, $` comes `=`.
:::

:::step{why="In R → •L nothing stands behind L, so the lookahead of R is handed on."}
From `S → • R, $` comes `R → • L, $`, and from that comes `$`.
:::

:::answer
`{=, $}`. Written singly, these are two LR(1) items.
:::
::::

:::trick{#trick-cover title="Cover the variable, read the rest" depth="quick"}
Cover everything up to the variable after the dot. Read what is left, then the item's own lookahead. The first tokens of that string are the new lookaheads.

- **Works when:** you do it for every item with this variable after its dot.
- **Fails when:** the rest can vanish and you stop at its FIRST. In `S → AB, A → a, B → b | ε` the item `A → •a` needs `b` **and** `$`.
- **Example:** `S → C•C, $`: nothing is left, so read `$`.
:::

:::trap{#trap-follow title="Not FOLLOW" depth="quick"}
The lookaheads of an item are always **inside** FOLLOW of its left side, and often fewer. Writing the whole of FOLLOW
turns CLR(1) back into SLR(1).
:::

::::example{#ex-goto view="row" level="easy" title="Over the token, nothing changes" adds="goto copies the lookahead, and a second a brings a new one" depth="quick"}
`S → aSb | c`. What is the lookahead of `S → a • Sb` after reading `a`, and after `aa`?

:::step{why="goto only moves the dot."}
After `a`: the item came from state 0, so `$`.
:::

:::step{why="This item was born in the closure, behind it stands b."}
After `aa`: it comes from `S → • aSb, b`, so `b`.
:::

:::answer
First `$`, then `b`. After a third `a` it is `b` again, so the states stop growing.
:::

:::machine{#fig-goto spec="cd-06-ex-goto" depth="quick"}
:::
::::

::::example{#ex-vanish view="row" level="medium" title="When the rest can vanish" adds="FIRST of the rest and the old lookahead both count when the rest can be ε" depth="quick"}
`S → AB`, `A → a`, `B → b | ε`. What is the lookahead of `A → • a`?

:::step{why="B stands behind A, and it can start with b."}
FIRST(B) gives `b`.
:::

:::step{why="B may also be empty, and then the end of the input follows A."}
So `$` is handed on too.
:::

:::answer
`{b, $}`.
:::

:::machine{#fig-vanish spec="cd-06-ex-vanish" depth="quick"}
:::
::::

::::example{#ex-loop view="row" level="gate" title="Count the LR(1) items of state 0" adds="left recursion sends a new lookahead round again, and counting takes one item per token" depth="quick"}
`E → E + T | T`, `T → id`. How many LR(1) items are in state 0?

:::step{why="Behind the E of E → •E+T stands a plus."}
The rules of `E` first get `$`. Then `E → • E + T` gives them `+` as well.
:::

:::step{why="Behind T nothing stands, so both tokens are handed on."}
`T → • id` gets `{+, $}`.
:::

:::answer
$1 + 2 + 2 + 2 = 7$ items. Gathered by lookahead, only 4 lines are written.
:::

:::machine{#fig-loop spec="cd-06-ex-loop" depth="quick"}
:::
::::

:::practice{id="nx-cd-06-02-q01" view="row" title="Lookaheads behind an optional part" depth="quick"}
:::

## How many states has each parser?

**Picture it:** a school keeps one class for everyone, or one class per language, or merges the small ones again. The pupils are the same. The number of rooms tells you how much was kept apart.

**Spot it:** $n_1$, $n_2$, $n_3$ for SLR(1), LALR(1) and CLR(1).

The items without their lookaheads are the **core**. CLR(1) may hold several states with one core. LALR(1) puts these
twins together, and what is left is one state for each LR(0) set.

:::machine{#fig-count spec="cd-06-count" depth="quick"}
:::

**Rule:** states of SLR(1) = states of LALR(1) ≤ states of CLR(1).

::::example{#ex-states level="medium" title="Which states get a twin?" depth="quick"}
`S → aSb | ε` has 5 LR(0) states. How many has CLR(1)?

:::step{why="Outside, S ends the input. After an a, a b must follow it."}
A state inside the pairs can have lookahead `$` or `b`.
:::

:::step{why="State 0 and the accepting state exist only outside."}
The states after `a`, `aS` and `aSb` come in both versions.
:::

:::answer
$2 + 2 \cdot 3 = 8$ states. SLR(1) and LALR(1) have 5.
:::
::::

:::trick{#trick-equal-first title="Strike the options that split SLR and LALR" depth="quick"}
SLR(1) and LALR(1) always have the same number of states, whatever the grammar. Remove every option where they differ. Then ask only whether CLR(1) has more.

- **Works when:** the question counts **states**.
- **Fails when:** it counts reduce entries or conflicts. There the two tables can differ.
- **Example:** `S → CC, C → cC | d`: 7, 7 and 10.
:::

:::trick{#trick-two-places title="Look for one variable in two places" depth="quick"}
CLR(1) gets extra states when the same items can be entered with different lookaheads. Look for a variable that ends a rule in one place and stands before a token in another.

- **Works when:** the two places lead to the **same** core, as brackets around a variable do.
- **Fails when:** both tokens reach the state together. In `E → E + T | T, T → id` every item has `{+, $}` at once, so all three parsers have 6 states.
- **Example:** `S → aSb | c`: `$` outside, `b` inside, so 6 becomes 10.
:::

::::example{#ex-count-same view="row" level="easy" title="All three are equal" adds="when every variable ends its rule, only $ travels" depth="quick"}
`S → aS | b`. Has CLR(1) more states than SLR(1)?

:::step{why="S stands at the end of its rule, so nothing new can follow it."}
The only lookahead anywhere is `$`.
:::

:::answer
**No.** All three have 5 states.
:::

:::machine{#fig-count-same spec="cd-06-ex-count-same" depth="quick"}
:::
::::

::::example{#ex-count-left view="row" level="medium" title="Two lookaheads, still no twin" adds="different lookaheads split a state only when they arrive separately" depth="quick"}
`E → E + T | T`, `T → id`. An `E` can stand before `+` or before `$`. Does CLR(1) split states?

:::step{why="The closure of state 0 gives both tokens to every rule."}
`E → • T` and `T → • id` have `{+, $}` from the start, and goto keeps them together.
:::

:::answer
**No.** 6 states for all three. Add `T → (E)` and it does split: `)` and `$` arrive in different states.
:::

:::machine{#fig-count-left spec="cd-06-ex-count-left" depth="quick"}
:::
::::

::::example{#ex-count-lval view="row" level="gate" title="Ten, ten and fourteen" adds="only the part of the automaton entered twice is doubled" depth="quick"}
`S → L = R | R`, `L → * R | id`, `R → L` has 10 LR(0) states. How many has CLR(1)?

:::step{why="Before the = an L can meet = or $. Behind it, only $ is left."}
Everything that can be read on both sides of `=` gets a second version.
:::

:::step{why="These are the items of L and R that both sides can use."}
The twins start from `L → * • R`, `L → id •`, `L → * R •` and `R → L •`.
:::

:::answer
$10 + 4 = 14$. One more look: `R → L •` after a first `L` has another core, so it is no twin.
:::

:::machine{#fig-count-lval spec="cd-06-ex-count-lval" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-17" view="row" title="SLR against LALR" tests="trick-equal-first" depth="quick"}
:::
:::pyq{id="cse-2005-cs-60" view="row" title="Three parsers for brackets" tests="ex-states,trick-two-places" depth="quick"}
:::

:::note{#note-05-60 title="About GATE 2005" depth="quick"}
Option D cannot be read in the reprint we have. It does not matter: the count itself, 6, 6 and 10, gives option B.
:::
:::practice{id="nx-cd-06-02-q02" view="row" title="Count the CLR(1) states" depth="quick"}
:::

## Merge two sets of LR(1) items

**Picture it:** two address books with the same names and different phone numbers can become one book with two numbers for each name. Two books with different names cannot. The names are the core, the numbers the lookaheads.

**Spot it:** two printed sets of items, and “can they be merged?” or “what happens in the LALR parser?”

First compare the items without lookaheads. If they are the same, the sets **are** merged, whatever the lookaheads. Then
unite row by row and look at the finished items only.

:::machine{#fig-merge spec="cd-06-merge" depth="quick"}
:::

**Rule:** same core: merge. Different core, even by one item: never.

::::example{#ex-cross level="gate" title="Check the crossed pairs" depth="quick"}
Set 1: `A → c •, d/f` and `B → c •, e`. Set 2: `A → c •, g` and `B → c •, d`. Merge them. Conflict?

:::step{why="Row by row, the lookaheads are united."}
`A → c •` gets `{d, f, g}`, and `B → c •` gets `{d, e}`.
:::

:::step{why="Inside one old set they were apart. The new meeting is across the sets."}
Both now hold `d`: A brought it from set 1, B from set 2.
:::

:::answer
A **reduce-reduce conflict on d**, new in the LALR(1) table.
:::
::::

:::trick{#trick-no-end title="No dot at the end, no conflict" depth="quick"}
If no item of the two sets is finished, merging them cannot give any conflict. Say so without comparing one lookahead.

- **Works when:** every dot still has a symbol behind it.
- **Fails when:** one item is finished. Then compare its lookaheads with the tokens behind the other dots and with the other finished items.
- **Example:** two sets with `S → a•Sb`, `S → •aSb`, `S → •c`: only shifts and a goto. Safe.
:::

::::example{#ex-merge-pairs view="row" level="easy" title="One finished item in each set" adds="a finished item that stands alone can take any lookaheads" depth="quick"}
In the CLR(1) automaton of `S → aSb | c` two states hold only `S → c •`, one with `$` and one with `b`. Merge them.

:::step{why="The items are the same and there is nothing else in the state."}
The merged state reduces by `S → c` on `b` and on `$`.
:::

:::answer
**No conflict**: one item cannot clash with itself.
:::

:::machine{#fig-merge-pairs spec="cd-06-ex-merge-pairs" depth="quick"}
:::
::::

::::example{#ex-merge-fine view="row" level="medium" title="Two reduces that stay apart" adds="two finished items may merge safely when all four sets are disjoint across the rows" depth="quick"}
`S → aAd | aBe | bAf | bBg`, `A → c`, `B → c`. Is the grammar LALR(1)?

:::step{why="ac and bc lead to the same two finished items."}
After `ac`: `A` on `d`, `B` on `e`. After `bc`: `A` on `f`, `B` on `g`.
:::

:::step{why="Only a token in both rows would be a clash."}
Merged: `A` on `{d, f}`, `B` on `{e, g}`. Nothing shared.
:::

:::answer
**LALR(1).** Here even FOLLOW is enough, so it is SLR(1) too.
:::

:::machine{#fig-merge-fine spec="cd-06-ex-merge-fine" depth="quick"}
:::
::::

::::example{#ex-merge-none view="row" level="gate" title="Nothing to merge" adds="when no two states share a core, LALR(1) and CLR(1) are the same table" depth="quick"}
`S → aAd | aBe | bAe`, `A → c`, `B → c`. It is not SLR(1). Is it LALR(1)?

:::step{why="After b only an A is possible, so B → c• is missing there."}
After `ac` the state holds `A → c •` and `B → c •`. After `bc` it holds only `A → c •`.
:::

:::step{why="One item more is another core."}
So the two states are not twins, and nothing is merged.
:::

:::answer
**LALR(1).** The table is exactly the CLR(1) table, and after `ac` the lookaheads are `d` and `e`.
:::

:::machine{#fig-merge-none spec="cd-06-ex-merge-none" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-40" view="row" title="Four statements about two sets" tests="trick-no-end,fig-merge" depth="quick"}
:::
:::practice{id="nx-cd-06-02-q03" view="row" title="Which token breaks the merge?" depth="quick"}
:::

## Which conflicts can merging make?

**Picture it:** in room 1, Asha answers the phone and Ben the door. In room 2 it is the other way round. Each room works well. Put both rooms together, and for every bell two people jump up. Nobody was wrong before the merge.

**Spot it:** “LALR(1) can have shift-reduce conflicts if and only if…”, or a claim about reduce-reduce conflicts.

A lookahead says when to **reduce**. A shift never asks for one. Trace each clash back to the sets it came from.

:::machine{#fig-trace spec="cd-06-trace" depth="quick"}
:::

**Rule:** merging can create reduce-reduce conflicts, never a new shift-reduce conflict.

::::example{#ex-trace level="medium" title="Read the rule backwards" depth="quick"}
The LALR(1) table of a grammar has a shift-reduce conflict on `x`. What do you know about its CLR(1) table?

:::step{why="Every lookahead of a merged item comes from one of the old sets."}
Some old set held the finished item with lookahead `x`.
:::

:::step{why="Twins have the same items, so the dot before x is in all of them."}
That same set also shifts `x`.
:::

:::answer
The CLR(1) table has a **shift-reduce conflict on x** as well. The grammar is not LR(1).
:::
::::

:::trick{#trick-who-asks title="Ask which side needs the lookahead" depth="quick"}
Merging changes lookaheads only. A shift ignores them, a reduce depends on them. So only reduce against reduce can become worse.

- **Works when:** the step is CLR(1) to LALR(1).
- **Fails when:** the step is LALR(1) to SLR(1). There FOLLOW is wider than the lookaheads, and it can make both kinds: `S → L = R | R, L → * R | id, R → L` gets a shift-reduce conflict.
- **Example:** CLR(1) without conflicts, LALR(1) with one: it is reduce-reduce.
:::

::::example{#ex-trace-else view="row" level="easy" title="The else clash is older" adds="a shift-reduce clash of the merged table sits in one of its twins" depth="quick"}
`S → iSeS | iS | a`. The merged state after `iS` has a clash on `e`. Did merging cause it?

:::step{why="Inside another if, an else can follow the inner statement."}
One twin has `S → iS •` with `{e, $}`, and it also shifts `e`.
:::

:::answer
**No.** That twin had the clash alone. The other twin has only `$`.
:::

:::machine{#fig-trace-else spec="cd-06-ex-trace-else" depth="quick"}
:::
::::

::::example{#ex-trace-old view="row" level="medium" title="Reduce-reduce, but not from merging" adds="a reduce-reduce clash in LALR(1) does not prove that CLR(1) is fine" depth="quick"}
`S → aAd | aBd | bAe | bBe`, `A → c`, `B → c`. LALR(1) has a reduce-reduce conflict on `d`. And CLR(1)?

:::step{why="After ac both an A and a B can be followed by d."}
The CLR(1) state after `ac` holds `A → c •, d` and `B → c •, d`.
:::

:::answer
CLR(1) **has it too**. The string `acd` has two parse trees.
:::

:::machine{#fig-trace-old spec="cd-06-ex-trace-old" depth="quick"}
:::
::::

::::example{#ex-trace-ll view="row" level="gate" title="LL(1) and still not LALR(1)" adds="even an LL(1) grammar can be broken by merging" depth="quick"}
`S → (X | E] | F)`, `X → E) | F]`, `E → A`, `F → A`, `A → ε`. It is LL(1). Is it LALR(1)?

:::step{why="At the start an E ends at ] and an F at a round bracket. After ( it is the other way round."}
Two CLR(1) states hold `E → A •` and `F → A •`, with crossed lookaheads.
:::

:::step{why="Same core: they must be merged."}
Merged, both items reduce on both brackets.
:::

:::answer
**Not LALR(1).** So “every LL(1) grammar is LALR(1)” is false. It is CLR(1), as every LL(1) grammar is.
:::

:::machine{#fig-trace-ll spec="cd-06-ex-trace-ll" depth="quick"}
:::
::::

:::pyq{id="cse-2022-cs-3" view="row" title="One true statement of four" tests="trick-who-asks,ex-trace-ll" depth="quick"}
:::
:::pyq{id="cse-2008-cs-55" view="row" title="When has LALR(1) an S-R conflict?" tests="ex-trace,fig-trace" depth="quick"}
:::
:::practice{id="nx-cd-06-02-q04" view="row" title="CLR(1) is clean, LALR(1) is not" depth="quick"}
:::
:::practice{id="nx-cd-06-02-q05" view="row" title="Three tables, four claims" depth="quick"}
:::

## Now you

Write every lookahead of one state. Then count the states of a grammar that you have not seen yet.

:::machine{#try-looks spec="cd-06-try-looks" depth="quick"}
:::

:::machine{#try-states spec="cd-06-try-states" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- `A → α • B β, a`: the rules of B get $\text{FIRST}(\beta a)$. If β can vanish, `a` is in it.
- goto moves the dot and keeps the lookahead.
- CLR(1) reduces only on the item's own lookahead.
- LALR(1) unites all CLR(1) states with the same core.
- States: SLR(1) = LALR(1) ≤ CLR(1).
- No finished item in the sets: merging is safe.
- Merging can create reduce-reduce conflicts, never a new shift-reduce conflict.
:::

Next: [which parsers accept a grammar](lesson:parser-power).
