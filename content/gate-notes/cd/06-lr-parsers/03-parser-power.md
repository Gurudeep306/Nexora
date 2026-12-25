---
id: parser-power
subject: cd
chapter: lr-parsers
title: "Which parsers accept this grammar?"
order: 3
prerequisites: [clr-lalr, is-it-ll1]
pyq_topics: [cd/parsing]
est_minutes: 45
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict, table and value is worked out by _checks/cd/ch06_examples.py, ch06_tricks.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch06_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, sections 4.6 to 4.8."
updated: "2026-12-24"
---

Four parsers stand in a row: LR(0), SLR(1), LALR(1), CLR(1). You are given a grammar, and must say who can read it.

Building all four tables would take an hour. But they differ in a single thing, so one good look at the right place is enough.

:::why{#why-parser-power}
- **The problem:** you must choose a parser for a grammar, or say which kinds would work.
- **The obvious way:** build the table for each method and look for double entries.
- **Where it hurts:** four tables with a dozen states each, and most of their cells are equal.
- **The idea:** all four shift alike. They differ only in **when they dare to reduce**. So find the few states where a reduction is in doubt, and ask each method about these.
:::

:::viz{#story-guards-viz spec="cd-story-guards" mode="animate"}
:::

:::terms{#terms-parser-power}
- **More powerful:** accepts every grammar the other accepts, and some more.
- **Class:** all grammars that one method can handle, such as “the SLR(1) grammars”.
- **Doubtful state:** one with a finished item and at least one other item.
- **Error entry:** an empty cell. The parser stops and reports a syntax error.
- **Yacc:** a tool that builds an LALR(1) parser from a grammar.
:::

## One state, asked four times

The rules are `S → L = R | R`, `L → * R | id` and `R → L`: assignments such as `* p = q`. After reading one `L` the parser is in a state with two items: `S → L • = R` and `R → L •`. The next token is `=`.

1. **LR(0):** “A rule is finished, so I reduce on everything. But `=` can also be shifted.” Conflict.
2. **SLR(1):** “I reduce only if `=` is in FOLLOW(R).” In `L → * R` an R ends an L, and after an L comes `=`. So `=` is in the set. Conflict again.
3. **LALR(1):** “At **this** place R would be the whole input, so only `$` can follow.” Then `=` means shift. No conflict.
4. **CLR(1):** says the same, with exact lookaheads.

So this grammar is LALR(1) but not SLR(1). We opened one state, not four tables.

Notice where SLR(1) went wrong. The `=` in FOLLOW(R) was true, but it came from another place in the grammar: from an R behind a star. **Each stronger method is only better informed. None of them has a new kind of move.**

:::world{#world-parser-power}
- **The C grammar:** assignments like the one above appear in it. This is one reason why Yacc was built on LALR(1) and not on SLR(1).
- **`%left '+'` in a Yacc file:** settles conflicts by precedence, so people keep the short ambiguous rules for expressions.
- **Bison's GLR mode:** follows several possibilities at once when no single table can decide. C++ needs help of this kind.
:::

## A grammar on every border

All four LR methods shift in the same way. They differ in one thing: how exactly they know when to **reduce**. Better
knowledge means fewer false conflicts, so more grammars fit.

:::machine{#fig-borders spec="cd-06-borders" depth="quick"}
:::

| Method | Reduce by A → α on | Taken from |
|---|---|---|
| LR(0) | every token | nothing |
| SLR(1) | FOLLOW(A) | the whole grammar |
| LALR(1) | the united lookaheads | all states with this core |
| CLR(1) | the item's own lookahead | this state only |

## Place one grammar

**Picture it:** four sieves, from coarse to fine. You drop a stone in and see where it is caught. You need not try every sieve: once it passes one, it passes all the wider ones.

**Spot it:** a grammar and options such as “LALR(1) but not SLR(1)”.

Open the states with a finished item and another item. Test the weakest method first and stop at the first one that
works: all stronger ones work too.

:::machine{#fig-place spec="cd-06-place" depth="quick"}
:::

**Rule:** LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1). LL(1) lies inside CLR(1), but not inside the others.

::::example{#ex-assign level="gate" title="A name or a value?" depth="quick"}
Place `S → id | V = E`, `V → id`, `E → V | n`.

:::step{why="Two right sides are the same, id, and both are wanted at the start."}
After `id`: `S → id •` and `V → id •`. FOLLOW(S) = `{$}`, FOLLOW(V) = `{=, $}`. Both hold `$`: not SLR(1).
:::

:::step{why="At the start only V = E brings a V, so = must follow."}
Real lookaheads there: `$` for S and `=` for V. No clash.
:::

:::step{why="The later id stands alone in its state, another core."}
So merging changes nothing.
:::

:::answer
**LALR(1), not SLR(1).**
:::
::::

:::trick{#trick-real-look title="One state, three questions" depth="quick"}
In the doubtful state ask: do the FOLLOW sets meet? If yes, do the **real** lookaheads meet? If not, does a twin with the same items bring them together?

- **Works when:** you ask it for every doubtful state. No, –, –: SLR(1). Yes, no, no: LALR(1). Yes, no, yes: only CLR(1).
- **Fails when:** you stop after the first doubtful state is fine. The next one may fail.
- **Example:** `S → L = R | R, …` after `L`: yes, no, no.
:::

:::trick{#trick-ambiguous-out title="Ambiguous: out of all of them" depth="quick"}
Look for two trees first: `E → E + E`, `S → SS`, a dangling else. An ambiguous grammar is in none of the classes, and you are done.

- **Works when:** you find one string with two trees.
- **Fails when:** you turn it round. `S → Aab | Bac, A → d, B → d` is unambiguous and still not CLR(1).
- **Example:** `S → SS | a`: `aaa` has two trees, so not even CLR(1).
:::

::::example{#ex-place-sum view="row" level="easy" title="One look is enough" adds="a common beginning stops LL(1) but not SLR(1)" depth="quick"}
Place `E → T + E | T`, `T → id`.

:::step{why="Both rules of E start with T, and T starts with id."}
Not LL(1). And after `T` the parser may shift `+` or reduce: not LR(0).
:::

:::step{why="Only the end of the input follows an E."}
FOLLOW(E) = `{$}`, and `+` is not in it.
:::

:::answer
**SLR(1)**, so LALR(1) and CLR(1) as well.
:::

:::machine{#fig-place-sum spec="cd-06-ex-place-sum" depth="quick"}
:::
::::

::::example{#ex-place-eps view="row" level="medium" title="LL(1), and what else?" adds="a yes for LL(1) says nothing about SLR(1)" depth="quick"}
Place `S → AaAb | BbBa`, `A → ε`, `B → ε`.

:::step{why="The first rule starts with a, the second with b."}
LL(1): yes. So it is CLR(1) for certain.
:::

:::step{why="Both FOLLOW sets are {a, b}, but at the start only a follows A and only b follows B."}
SLR(1): no. The real lookaheads differ, and no other state holds both items.
:::

:::answer
**LL(1) and LALR(1), not SLR(1).**
:::

:::machine{#fig-place-eps spec="cd-06-ex-place-eps" depth="quick"}
:::
::::

::::example{#ex-place-k2 view="row" level="gate" title="One token too short" adds="an unambiguous grammar can need two tokens of lookahead" depth="quick"}
Place `S → Aab | Bac`, `A → d`, `B → d`.

:::step{why="Both A and B stand before an a."}
After `d` both items are finished, and both have the lookahead `a`.
:::

:::step{why="The language is only dab and dac, each with one tree."}
The decision needs the token **behind** the `a`.
:::

:::answer
**None of the four**, though the grammar is not ambiguous. It is LR(2).
:::

:::machine{#fig-place-k2 spec="cd-06-ex-place-k2" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-30" view="row" title="Place a grammar with five rules" tests="trick-real-look,fig-place" depth="quick"}
:::
:::practice{id="nx-cd-06-03-q01" view="row" title="Two lists that start alike" depth="quick"}
:::
:::practice{id="nx-cd-06-03-q02" view="row" title="Crossed endings" depth="quick"}
:::

## Rank the methods

**Picture it:** “Every person who can lift 100 kg can lift 50 kg.” So the first group lies inside the second. To show that the groups are not equal you need one person who manages 50 and not 100. For parsers that person is one small grammar.

**Spot it:** “most powerful”, “easy to implement”, or statements such as “every SLR(1) grammar is…”.

One method is more powerful than another when it takes **every** grammar of the other, and some more. One grammar outside
is enough to break a claim.

:::machine{#fig-apart spec="cd-06-apart" depth="quick"}
:::

**Rule:** power: LR(0) < SLR(1) < LALR(1) < CLR(1). Cost goes the other way: SLR(1) is the easiest to build, CLR(1) has the
largest table.

::::example{#ex-claims level="medium" title="True or false?" depth="quick"}
“Every LR(0) grammar is LL(1).” “Every CLR(1) grammar is unambiguous.”

:::step{why="LR parsers like left recursion, LL parsers never accept it."}
`S → Sa | b` is LR(0) and not LL(1). The first claim is false.
:::

:::step{why="A table without conflicts never has a choice."}
Each input has one run of the parser, so one tree. The second claim is true.
:::

:::answer
**False, true.**
:::
::::

:::trick{#trick-three-witnesses title="Carry three small grammars" depth="quick"}
Most claims fall to one of these: `S → Sa | b` (LR(0), not LL(1)), `S → AaAb | BbBa` with `A → ε`, `B → ε` (LL(1), not SLR(1)), `S → SS | a` (ambiguous, in no class).

- **Works when:** the claim says “every” or “only if”.
- **Fails when:** the claim is about **languages**. A language with a CLR(1) grammar has an SLR(1) grammar too.
- **Example:** “every LL(1) grammar is SLR(1)” falls to the second.
:::

::::example{#ex-rank-two view="row" level="easy" title="Is SLR(1) stronger than LL(1)?" adds="two methods can be impossible to rank" depth="quick"}
Compare LL(1) and SLR(1).

:::step{why="Left recursion stops LL(1) only."}
`S → Sa | b` is SLR(1), not LL(1).
:::

:::step{why="A → ε and B → ε clash on FOLLOW, not on the first token of S."}
`S → AaAb | BbBa` is LL(1), not SLR(1).
:::

:::answer
**Neither** contains the other. “SLR(1) is more powerful than LL(1)” is not a true statement about sets of grammars.
:::

:::machine{#fig-rank-two spec="cd-06-ex-rank-two" depth="quick"}
:::
::::

::::example{#ex-rank-lang view="row" level="medium" title="A stronger parser or a better grammar?" adds="power is about grammars: the same language may have an easy one" depth="quick"}
`S → aAd | bBd | aBe | bAe`, `A → c`, `B → c` is CLR(1) only. Does its language need a CLR(1) parser?

:::step{why="Write out what it makes."}
Four strings: `acd`, `bcd`, `ace`, `bce`.
:::

:::step{why="Now the parser reduces only after the last token."}
`S → acd | bcd | ace | bce` makes the same strings and is LR(0).
:::

:::answer
**No.** The grammar was weak, not the language.
:::

:::machine{#fig-rank-lang spec="cd-06-ex-rank-lang" depth="quick"}
:::
::::

::::example{#ex-rank-amb view="row" level="gate" title="No parser cures ambiguity" adds="going up the ranks never helps an ambiguous grammar, rewriting it does" depth="quick"}
`E → E + E | E * E | id` has SLR(1) conflicts. Will CLR(1) remove them?

:::step{why="A CLR(1) table without conflicts would give each string one tree."}
`id + id + id` has two trees, so some conflict must stay.
:::

:::step{why="One variable for each level fixes the order in the rules."}
`E → E + T | T`, `T → T * F | F`, `F → ( E ) | id` is already SLR(1).
:::

:::answer
**No.** Change the grammar, or declare the precedence, as Yacc does below.
:::

:::machine{#fig-rank-amb spec="cd-06-ex-rank-amb" depth="quick"}
:::
::::

::::example{#ex-rank-det view="row" level="gate" title="Unambiguous, and no LR grammar" adds="some languages have no LR grammar at all: the language must be deterministic" depth="quick"}
`S → aSa | bSb | ε` makes the even palindromes. It is unambiguous. Can another grammar make them CLR(1)?

:::step{why="S → ε must be reduced exactly in the middle, and the next token does not show it."}
This grammar has a shift-reduce conflict on `a` and on `b` in CLR(1).
:::

:::step{why="An LR parser is a deterministic pushdown automaton, and none accepts this language."}
That was shown for [deterministic pushdown automata](lesson:toc/dpda). So no grammar for it is CLR(1).
:::

:::answer
**No.** Put a `c` in the middle, `S → aSa | bSb | c`, and even LR(0) works. Every **deterministic** context-free language has a CLR(1) grammar.
:::

:::machine{#fig-rank-det spec="cd-06-ex-rank-det" depth="quick"}
:::
::::

:::pyq{id="cse-2021-1-cs-5" view="row" title="SLR(1), ambiguity and cubic time" tests="ex-claims" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-6" view="row" title="Three claims about power" tests="fig-borders" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-16" view="row" title="Easiest and most powerful" tests="fig-borders" depth="quick"}
:::
:::pyq{id="cse-1999-a-17" view="row" title="The most powerful of four" tests="fig-apart" depth="quick"}
:::
:::pyq{id="cse-1998-a-26" view="row" title="One true comparison" tests="fig-borders" depth="quick"}
:::
:::practice{id="nx-cd-06-03-q03" view="row" title="Every, some or none" depth="quick"}
:::
:::practice{id="nx-cd-06-03-q04" view="row" title="What does a clean table prove?" depth="quick"}
:::

## What the tables share

**Picture it:** two editions of a city map, the second with corrected signs. All streets are the same. Only a few arrows are gone. The streets are the shifts and gotos, the arrows are the reductions.

**Spot it:** SLR(1) and LALR(1) tables compared entry by entry: shift, reduce, goto, error.

Both have the same states and the same moves between them. So shifts and gotos are equal, cell for cell. Lay one table on
the other and only reduces go away.

:::machine{#fig-shared spec="cd-06-shared" depth="quick"}
:::

**Rule:** where SLR(1) reduces and LALR(1) does not, LALR(1) has another action or an **error** entry.

::::example{#ex-shared level="medium" title="One entry fewer" depth="quick"}
For `S → L = R | R`, `L → * R | id`, `R → L`, which entries differ between SLR(1) and LALR(1)?

:::step{why="After a first L the stack holds the whole left side of S → R."}
There SLR(1) reduces `R → L` on `=` and `$`. LALR(1) only on `$`.
:::

:::step{why="The = column of this state still has its shift."}
The cell loses the reduce, and the conflict with it.
:::

:::answer
Exactly **one entry**: a reduce under `=`.
:::
::::

:::trick{#trick-only-reduces title="Only the reduces may move" depth="quick"}
Comparing SLR(1) and LALR(1) tables: number of states same, shift same, goto same, accept same. Reduce may differ, and so error may differ.

- **Works when:** both tables are for the **same** grammar and have the LR(0) states.
- **Fails when:** one of them is CLR(1). It can have more rows, so its gotos and shifts have other numbers.
- **Example:** in `E → E + T | T, T → id` even the reduces are equal.
:::

::::example{#ex-share-same view="row" level="easy" title="Two equal tables" adds="“may differ” does not mean “differ”" depth="quick"}
`E → E + T | T`, `T → id`. How many entries differ between its SLR(1) and LALR(1) tables?

:::step{why="E and T can be followed by the same tokens wherever they stand."}
The real lookaheads are `{+, $}` in every state, the same as FOLLOW.
:::

:::answer
**None.**
:::

:::machine{#fig-share-same spec="cd-06-ex-share-same" depth="quick"}
:::
::::

::::example{#ex-share-late view="row" level="medium" title="Who sees the error first?" adds="a weaker table may make useless reduces before an error, but no wrong shift" depth="quick"}
`S → CC`, `C → cC | d`. The input is only `d`. What do CLR(1) and LALR(1) do after the shift?

:::step{why="For the first C, CLR(1) knows that c or d must follow."}
CLR(1): the next token is `$`, so error at once.
:::

:::step{why="LALR(1) united the first and the second C, and the second may end the input."}
LALR(1) reduces by `C → d` on `$`. Then the state after one `C` has no entry for `$`.
:::

:::answer
CLR(1) stops at once, LALR(1) **one reduce later**. Neither shifts another token.
:::

:::machine{#fig-share-late spec="cd-06-ex-share-late" depth="quick"}
:::
::::

::::example{#ex-share-cure view="row" level="gate" title="Two conflicts disappear" adds="an error entry can appear where SLR(1) reduced" depth="quick"}
`S → AaAb | BbBa`, `A → ε`, `B → ε`. How many reduce entries does the LALR(1) table lose against SLR(1)?

:::step{why="FOLLOW is {a, b} for both, so SLR(1) writes two entries for each finished item."}
`A → •` and `B → •` stand in state 0, and once more each behind the first token: 4 items, 8 entries.
:::

:::step{why="In each place exactly one token can really come."}
LALR(1) keeps 1 entry for each: 4.
:::

:::answer
**4 fewer.** In state 0 two conflicts end. In the two later states a reduce becomes an error entry.
:::

:::machine{#fig-share-cure spec="cd-06-ex-share-cure" depth="quick"}
:::
::::

:::pyq{id="cse-1992-a-2-xiv" view="row" title="Which parts may differ?" tests="trick-only-reduces,fig-shared" depth="quick"}
:::
:::practice{id="nx-cd-06-03-q05" view="row" title="From SLR(1) to LALR(1)" depth="quick"}
:::

## Yacc and ambiguous grammars

**Picture it:** two people meet at a narrow door. If a rule says “the one from the left goes first”, nobody stands still. The rule need not be deep, it only has to be fixed. Yacc has such rules for every conflict.

**Spot it:** “fed to yacc”, an ambiguous expression grammar, and the value of one expression.

Yacc builds an LALR(1) table and never refuses a conflict. It settles it: **shift** before reduce, and between two reduces
the rule **written first**. Declared precedence comes before both.

:::machine{#fig-yacc spec="cd-06-yacc" depth="quick"}
:::

::::example{#ex-default level="gate" title="Nothing is declared" depth="quick"}
`E → E + E | E × E | number`, no precedence. What is `5 × 1 + 2`?

:::step{why="After 5 × 1 the next token is +. Reduce or shift: the default is shift."}
The `×` waits on the stack, and `+ 2` is read.
:::

:::step{why="At the end of the input only reduces are left, from the top of the stack down."}
$1 + 2 = 3$ first, then $5 \times 3 = 15$.
:::

:::answer
**15**, not 7. Both operators have one rank and group from the right.
:::
::::

:::trick{#trick-from-end title="Work from the end" depth="quick"}
With the default shift, put a bracket before every number except the first: `a × (b + (c × d))`. Work it out from the end, whatever the operators are.

- **Works when:** nothing is declared and the rules are `E → E op E`.
- **Fails when:** precedence is declared, or the grammar has levels such as `E → E + T | T`. Then use the normal order.
- **Example:** `5 × 1 + 2` is $5 \times (1 + 2) = 15$.
:::

:::trick{#trick-stack-against-next title="Stack against next token" depth="quick"}
With declared precedence, compare the operator on the stack with the next one. Stack higher: reduce. Next higher: shift. Equal: left associative reduces, right associative shifts.

- **Works when:** both operators have a declared rank.
- **Fails when:** the conflict is reduce-reduce. Precedence does not settle it, and Yacc takes the rule written first.
- **Example:** `+` on the stack, `×` next, `×` ranked higher: shift.
:::

::::example{#ex-yacc-cells view="row" level="easy" title="How many cells clash?" adds="one conflict for each pair: operator on the stack, operator coming next" depth="quick"}
How many shift-reduce conflicts does Yacc report for `E → E + E | E * E | id`?

:::step{why="A clash needs a finished rule with an operator, and an operator to shift."}
Two states: after `E + E` and after `E * E`.
:::

:::step{why="In both states the next token may be + or *, and both are in FOLLOW(E)."}
$2 \times 2$ cells.
:::

:::answer
**4**, all shift-reduce.
:::

:::machine{#fig-yacc-cells spec="cd-06-ex-yacc-cells" depth="quick"}
:::
::::

::::example{#ex-yacc-chain view="row" level="medium" title="Three operators, nothing declared" adds="a longer chain is still worked out from its end" depth="quick"}
Same rules. What is `4 × 2 + 1 × 3` with the default, and with `×` declared higher and both left associative?

:::step{why="Default: every operator waits for all that follow."}
$4 \times (2 + (1 \times 3)) = 4 \times 5 = 20$.
:::

:::step{why="With precedence, 4 × 2 is reduced before the + is shifted."}
$8 + 3 = 11$.
:::

:::answer
**20** and **11**.
:::

:::machine{#fig-yacc-chain spec="cd-06-ex-yacc-chain" depth="quick"}
:::
::::

::::example{#ex-yacc-plus view="row" level="gate" title="Plus declared higher" adds="the declaration decides, not what mathematics says" depth="quick"}
`+` is declared higher than `×`, both left associative. What is `2 + 1 × 3`?

:::step{why="On the stack stands +, next comes ×. The stack ranks higher, so reduce."}
$2 + 1 = 3$ first.
:::

:::step{why="Then only one operator is left."}
$3 \times 3 = 9$.
:::

:::answer
**9**. With the usual order it is 5.
:::

:::machine{#fig-yacc-plus spec="cd-06-ex-yacc-plus" depth="quick"}
:::
::::

::::example{#ex-yacc-rr view="row" level="gate" title="When the first rule wins" adds="settling a reduce-reduce conflict by order can lose strings of the language" depth="quick"}
Yacc gets `S → Aab | Bac`, `A → d`, `B → d`. Which of its two strings, `dab` and `dac`, does the parser accept?

:::step{why="After d both rules are finished, and both have the lookahead a."}
Yacc keeps the rule written first: reduce by `A → d`.
:::

:::step{why="With A on the stack only S → Aab is left."}
`dab` is accepted. In `dac` the `c` is an error.
:::

:::answer
Only **`dab`**. A default for shift against reduce picks a tree. Here the default throws a string away, so repair the grammar.
:::

:::machine{#fig-yacc-rr spec="cd-06-ex-yacc-rr" depth="quick"}
:::
::::

:::pyq{id="cse-2005-cs-83a" view="row" title="What does Yacc do with a conflict?" tests="ex-yacc-cells,fig-yacc" depth="quick"}
:::
:::pyq{id="cse-2005-cs-83b" view="row" title="The value of 3 × 2 + 1" tests="trick-from-end,ex-default" depth="quick"}
:::

:::note{#note-05-83 title="About GATE 2005" depth="quick"}
The reprint we have misprints parts of (b). The options here are corrected, and the value 9 is worked out from the
rules.
:::
:::practice{id="nx-cd-06-03-q06" view="row" title="A value under the default" depth="quick"}
:::
:::practice{id="nx-cd-06-03-q07" view="row" title="Whose else is it?" depth="quick"}
:::

## Now place one yourself

The two lists look alike until their last token.

:::machine{#try-powers spec="cd-06-try-powers" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1). LL(1) is inside CLR(1) only.
- Doubtful state: FOLLOW apart, SLR(1). Real lookaheads apart, no twin: LALR(1). Only a twin spoils it: CLR(1).
- Ambiguous means outside every class. Unambiguous does not mean inside.
- SLR(1) and LALR(1) tables: same shifts and gotos. Reduce and error entries may differ.
- Weaker tables may reduce more before an error. None shifts a wrong token.
- Yacc: shift before reduce, first rule before the second, declared precedence before both.
- Default Yacc on `E → E op E`: work from the end.
:::

Next: [attributes on a parse tree](lesson:attributes), where the tree starts to compute.
