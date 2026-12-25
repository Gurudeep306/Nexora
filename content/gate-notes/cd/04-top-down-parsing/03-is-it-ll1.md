---
id: is-it-ll1
subject: cd
chapter: top-down-parsing
title: Is this grammar LL(1)?
order: 3
prerequisites: [ll1-table]
pyq_topics: [cd/parsing]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/cd/ch04_lessons.py, _examples04.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch04_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 4.4; Rosenkrantz and Stearns, Properties of deterministic top-down grammars (1970)."
updated: "2026-12-24"
---

You filled a table, and suddenly two rules want the same cell. Which one does the parser take?

If it must guess, the whole idea is gone. So before anybody builds such a parser, one question must be settled: will **one look** always be enough?

A grammar for which it is enough is called LL(1). This lesson decides that question without drawing the table.

:::why{#why-is-it-ll1}
- **The problem:** a table with two rules in one cell is useless, and you want to know before you build it.
- **The obvious way:** compute all sets, fill the whole table, and look for a crowded cell.
- **Where it hurts:** for a grammar with 8 variables and 10 tokens that is 80 cells, and the clash may hide in one of them.
- **The idea:** two rules can clash only if they belong to the **same variable**. So compare the choices of each variable with each other, and nothing else.
:::

:::viz{#story-keys-viz spec="cd-story-keys" mode="animate"}
:::

:::terms{#terms-is-it-ll1}
- **Choice:** one of several rules of the same variable. In `S → a S | b` S has two choices.
- **LL(1):** read from the left, replace the leftmost variable, look at 1 token, and never guess.
- **Clash (conflict):** two choices want the same cell of the table.
- **Counterexample:** one case in which a claim fails. It breaks a claim about “every grammar”.
- **SLR(1), LALR(1), LR(1):** kinds of bottom-up parsers. The next two chapters explain them. Here you need only their names.
:::

## Two grammars, one difference

**First grammar:** `S → a S | b`. S has two choices. The first starts with a, the second with b. See a, take the first. See b, take the second. Nothing else can happen. It is LL(1).

**Second grammar:** `S → A a`, `A → a | ε`. Only A has a choice.

1. The choice `A → a` wants the column a.
2. The choice `A → ε` wants every token that can stand after A. Behind A stands `a`. So it also wants the column a.
3. Now the input begins with a. Is it the a of A, or did A vanish, and it is the a behind it?

One look cannot tell. For the input `a` A must vanish, for `a a` it must not, and the two begin alike. **The second token would tell, but we look only at one.**

This is the pattern to remember. A choice claims its first tokens. A choice that can vanish claims what comes after. Two claims on one token, and the parser is stuck.

:::world{#world-is-it-ll1}
- **Python:** its official parser was LL(1) until version 3.8. Version 3.9 brought a new kind of parser, because one look had become too tight for the grammar.
- **C:** `a * b;` may declare a pointer b or multiply two numbers. No number of looks at the grammar decides it. The compiler asks what kind of name `a` is.
- **Pascal:** was designed so that a simple top-down parser can read almost all of it with one token.
:::

## The test, choice by choice

**Picture it:** a cloakroom with numbered hooks. Two coats on one hook, and the attendant no longer knows whose is whose. You do not compare all coats in town, only those hanging in this room.

**Spot it:** “the grammar … is LL(1) / LR(1) / neither”, with the rules printed.

Only variables with two or more rules matter. Lay their choices side by side. Each choice claims its columns:
FIRST of the right side, and FOLLOW of the variable if the choice can vanish.

:::machine{#fig-pairs spec="cd-04-pairs" depth="quick"}
:::

**Rule:** LL(1) means that no two choices of one variable claim the same column.

::::example{#ex-pairs level="medium" title="One variable decides" depth="quick"}
`S → A c S | d`, `A → a | ε`. LL(1)?

:::step{why="A c S can start with a, and with c when A vanishes."}
S: `{a, c}` against `{d}`. Nothing shared.
:::

:::step{why="ε claims FOLLOW(A) = {c}."}
A: `{a}` against `{c}`. Nothing shared.
:::

:::answer
**LL(1)**.
:::
::::

:::trick{#trick-own-token title="Each choice with its own token" depth="quick"}
If every choice of a variable begins with a different **token**, that variable is fine at sight. Go to the next one.

- **Works when:** no choice is ε, and no choice begins with a variable.
- **Fails when:** one choice is ε. `S → a S a | ε` looks clean, but a also follows S.
- **Example:** `S → a S | b A c | c`: three different tokens, no work.
:::

:::trick{#trick-one-eps title="Two choices that vanish: stop" depth="quick"}
If two choices of one variable can both become ε, the grammar is not LL(1). Do not compute anything.

- **Works when:** both choices belong to the same variable, and it can be reached.
- **Fails when:** they belong to two variables. `S → A B` with `A → a | ε`, `B → b | ε` is LL(1).
- **Example:** `S → A | B`, both vanish: ε has two trees.
:::

::::example{#ex-pair-distinct view="row" level="easy" title="Say yes at sight" adds="when no set has to be computed" depth="quick"}
`S → a S A | b | c A`, `A → d A | e`. LL(1)?

:::step{why="S has a, b, c in front. A has d, e."}
All choices start with different tokens, and no rule is ε.
:::

:::answer
**LL(1)**. No FOLLOW set is needed.
:::

:::machine{#mv-pair-distinct spec="cd-04-ex-pair-distinct" depth="quick"}
:::
::::

::::example{#ex-pair-mirror view="row" level="medium" title="One letter decides" adds="ε clashes when the first token also follows" depth="quick"}
Compare `S → a S b | ε` and `S → a S a | ε`.

:::step{why="ε claims FOLLOW(S)."}
First grammar: `{a}` against `{$, b}`. Nothing shared: LL(1).
:::

:::step{why="Now the token after S is a as well."}
Second grammar: `{a}` against `{$, a}`. Shared.
:::

:::answer
Only the first is LL(1). In the second the parser cannot see where the middle is.
:::

:::machine{#mv-pair-mirror spec="cd-04-ex-pair-mirror" depth="quick"}
:::
::::

::::example{#ex-pair-hidden view="row" level="medium" title="The clash is two steps away" adds="choices can look different and start alike" depth="quick"}
`S → A x | B y`, `A → a A | c`, `B → b B | c`. LL(1)?

:::step{why="A and B are fine by themselves: a or c, b or c."}
The two variables pass.
:::

:::step{why="S must choose between A x and B y."}
`{a, c}` against `{b, c}`: c is shared.
:::

:::answer
**Not LL(1)**, because of S. It is LR(1): that parser reads c first and decides at x or y.
:::

:::machine{#mv-pair-hidden spec="cd-04-ex-pair-hidden" depth="quick"}
:::
::::

::::example{#ex-pair-two-vanish view="row" level="gate" title="Different tokens, still not LL(1)" adds="the clash can be under the end marker" depth="quick"}
`S → A | B`, `A → a A | ε`, `B → b B | ε`. LL(1)?

:::step{why="a and b differ, which tempts you to say yes."}
A claims a, B claims b.
:::

:::step{why="Both can vanish, so both also claim FOLLOW(S) = {$}."}
`M[S, $]` gets both rules.
:::

:::answer
**Not LL(1)**, and even ambiguous: ε has two parse trees.
:::

:::machine{#mv-pair-two-vanish spec="cd-04-ex-pair-two-vanish" depth="quick"}
:::
::::

:::pyq{id="cse-2010-cs-38" view="row" title="S → aSa, bS or c" tests="trick-own-token" depth="quick"}
:::
:::pyq{id="cse-2003-cs-57" view="row" title="Which is the smallest class?" tests="trick-own-token" depth="quick"}
:::
:::practice{id="nx-cd-04-03-q01" view="row" title="Which of these are LL(1)?" depth="quick"}
:::

## Not LL(1): give the reason

**Picture it:** a car does not start. Empty tank, flat battery, no key: you check the three common causes first, in a fixed order. Only if all three are fine do you open the engine.

**Spot it:** “the grammar is **not** LL(1) because…”

Four reasons are possible. Three are seen without a table: left recursion, a common start, ambiguity. The fourth is a plain clash in a
cell, and it catches the rest.

:::machine{#fig-reason spec="cd-04-reason" depth="quick"}
:::

::::example{#ex-reason level="gate" title="Which reason is true?" depth="quick"}
`S → S S | a`. The options: left recursive, right recursive only, ambiguous.

:::step{why="S S starts with S."}
Left recursive: true.
:::

:::step{why="a a a can be cut after the first or after the second a."}
Ambiguous: true as well.
:::

:::answer
Two reasons are true, and each is enough. If only one may be marked, take the one the question speaks of: for a
**predictive** parser that is left recursion.
:::
::::

:::trick{#trick-reason-order title="Look in this order" depth="quick"}
First symbol equal to the variable: left recursive. Two choices with the same first symbol: common start. An if with an optional else: ambiguous.

- **Works when:** the question says it is not LL(1) and asks why.
- **Fails when:** you read “none of them” as LL(1). `S → A a b`, `A → a | ε` passes all three and still clashes.
- **Example:** `S → i S R | a`, `R → e S | ε`: not left recursive, no common start, so ambiguous.
:::

:::trick{#trick-right-innocent title="Right recursion is never the reason" depth="quick"}
Strike out the option “it is right recursive”. A top-down parser reads a token before it comes back to the variable.

- **Works when:** the option names right recursion alone.
- **Fails when:** the rule is recursive on **both** sides, as `S → S S`. Then the left side does the harm.
- **Example:** `S → a S | b` is right recursive and LL(1).
:::

::::example{#ex-why-right view="row" level="easy" title="Three right-recursive rules" adds="right recursion does no harm" depth="quick"}
`S → a S | b S | c`. Is recursion a problem here?

:::step{why="Each choice reads its own token before S comes back."}
All four checks say no.
:::

:::answer
**LL(1)**. Only recursion at the **front** is a problem.
:::

:::machine{#mv-why-right spec="cd-04-ex-why-right" depth="quick"}
:::
::::

::::example{#ex-why-circle view="row" level="medium" title="No rule starts with its own variable" adds="left recursion can go round through another variable" depth="quick"}
`S → A a | b`, `A → S c | d`. Left recursive?

:::step{why="Follow the first symbols: S starts with A, and A starts with S."}
`S ⇒ A a ⇒ S c a`
:::

:::answer
**Yes**, through A. S comes back to the front and nothing was read. So it is not LL(1).
:::

:::machine{#mv-why-circle spec="cd-04-ex-why-circle" depth="quick"}
:::
::::

::::example{#ex-why-hidden-loop view="row" level="medium" title="Left recursion behind ε" adds="a vanishing variable can hide left recursion" depth="quick"}
`S → B S a | b`, `B → d | ε`. Left recursive?

:::step{why="B can vanish, and then S stands at the front."}
`S ⇒ B S a ⇒ S a`
:::

:::answer
**Yes.** Look past what can vanish, as with FIRST.
:::

:::machine{#mv-why-hidden-loop spec="cd-04-ex-why-hidden-loop" depth="quick"}
:::
::::

::::example{#ex-why-two-starts view="row" level="medium" title="Two ways to make one token" adds="ambiguity needs only one short string" depth="quick"}
`S → A | B`, `A → a | c`, `B → b | c`. Can LL(1) or LR(1) parse it?

:::step{why="S ⇒ A ⇒ c and S ⇒ B ⇒ c."}
The string `c` has two parse trees.
:::

:::answer
**Neither.** An ambiguous grammar has no LL(k) and no LR(k) parser. But the language `{a, b, c}` has an easy LL(1) grammar.
:::

:::machine{#mv-why-two-starts spec="cd-04-ex-why-two-starts" depth="quick"}
:::
::::

::::example{#ex-why-factored view="row" level="gate" title="Factored, and still not LL(1)" adds="factoring cannot repair ambiguity" depth="quick"}
`S → a S R | c`, `R → b S | ε` was made by left factoring. Is it LL(1) now?

:::step{why="R claims b for the first choice, and FOLLOW(R) for ε."}
R ends S, and after an S stands R, which starts with b. So b is in `FOLLOW(R)`.
:::

:::answer
**No.** `M[R, b]` holds two rules. It is the dangling else in disguise: a is “if”, b is “else”.
:::

:::machine{#mv-why-factored spec="cd-04-ex-why-factored" depth="quick"}
:::
::::

:::machine{#try-sort spec="cd-04-try-sort" depth="quick"}
:::

:::pyq{id="cse-2025-2-cs-41" view="row" title="Two grammars for if and else" tests="fig-reason,trick-reason-order" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-31" view="row" title="Can LL(1) or LR(1) parse them all?" tests="ex-why-two-starts" depth="quick"}
:::
:::pyq{id="cse-2007-cs-52" view="row" title="Why is it not LL(1)?" tests="trick-reason-order,trick-right-innocent" depth="quick"}
:::
:::pyq{id="cse-2005-cs-14" view="row" title="Not suitable for predictive parsing" tests="ex-reason" depth="quick"}
:::

:::note{#note-05-14 title="About GATE 2005" depth="quick"}
The grammar is left recursive **and** ambiguous, so two options are true. The accepted key is left recursive:
that is what stops a predictive parser directly.
:::

:::practice{id="nx-cd-04-03-q02" view="row" title="Find the true reasons" depth="quick"}
:::
:::practice{id="nx-cd-04-03-q03" view="row" title="After the repair" depth="quick"}
:::

## True or false: claims about LL(1)

**Picture it:** “Every cat is an animal” is true. Turn it round, and it is false. Most wrong answers in this kind of question come from reading a true sentence backwards.

**Spot it:** “which of the following is TRUE?” and no grammar is given.

Read which way the claim points. “LL(1) grammars are X” is one claim. “X grammars are LL(1)” is another. To break
one, a single grammar is enough.

:::machine{#fig-family spec="cd-04-family" depth="quick"}
:::

| Every LL(1) grammar is… | True? |
|---|---|
| unambiguous, free of left recursion, left factored | yes |
| LR(1) | yes |
| SLR(1) or LALR(1) | **no** |

None of the rows can be read backwards.

::::example{#ex-family level="medium" title="Enough, or only needed?" depth="quick"}
“A grammar without left recursion that is left factored is LL(1).” True?

:::step{why="Both are needed. The claim says that they are enough."}
Look for a grammar that has both and still clashes. ε is the usual place.
:::

:::step{why="a can start A, and a can follow A."}
`S → A a`, `A → a b | ε`: `M[A, a]` holds two rules.
:::

:::answer
**False.** Needed, and not enough.
:::
::::

:::trick{#trick-needed-enough title="Must be, or is enough?" depth="quick"}
Underline the word. “For LL(1) it **must** be X” asks if X is needed. “X **suffices**” asks if X is enough. Left factored and not left recursive are needed, and are not enough.

- **Works when:** the claim is about all grammars.
- **Fails when:** it is about one variable with no ε and tokens in front. There, different tokens are enough.
- **Example:** “It must be left factored”: true. “Factoring suffices”: false.
:::

:::trick{#trick-grammar-language title="Grammar, or language?" depth="quick"}
“Every regular **grammar** is LL(1)” is false. “Every regular **language** has an LL(1) grammar” is true. Find that word before anything else.

- **Works when:** the class is regular: write the grammar from a DFA, one rule per arrow.
- **Fails when:** the language is only context-free. Palindromes have no LL(1) grammar.
- **Example:** `S → a S | a` is not LL(1), but `S → a R`, `R → a R | ε` is.
:::

::::example{#ex-claim-regular view="row" level="easy" title="One regular language, two grammars" adds="LL(1) belongs to the grammar, not to the strings" depth="quick"}
Both make one or more a's: `S → a S | a` and `S → a R`, `R → a R | ε`. Which is LL(1)?

:::step{why="Both choices of the first start with a."}
The first is not.
:::

:::step{why="R: {a} against FOLLOW(R) = {$}."}
The second is.
:::

:::answer
Only the **second**. A claim about a grammar is not a claim about its language.
:::
::::

::::example{#ex-claim-need view="row" level="medium" title="Turn the claim round" adds="a true claim can be false when read backwards" depth="quick"}
“LL(1) grammars are left factored” and “left factored grammars are LL(1)”. Which is true?

:::step{why="Two choices with one first token would share that column."}
The first is true.
:::

:::step{why="S → S a | b is left factored, and left recursive."}
The second is false.
:::

:::answer
Only the first.
:::

:::machine{#mv-claim-need spec="cd-04-ex-claim-need" depth="quick"}
:::
::::

::::example{#ex-claim-lr view="row" level="gate" title="Which bottom-up parsers cover LL(1)?" adds="LL(1) lies inside LR(1), but not inside SLR(1) or LALR(1)" depth="quick"}
Is every LL(1) grammar SLR(1)? LALR(1)? LR(1)?

:::step{why="A and B both make only ε, and FOLLOW(A) = FOLLOW(B) = {a, b}."}
`S → A a A b | B b B a`, `A → ε`, `B → ε` is LL(1). SLR(1) cannot choose between the two ε-rules.
:::

:::step{why="Merging states can mix two contexts."}
The figure has an LL(1) grammar that is not LALR(1).
:::

:::answer
Only **LR(1)** covers them all. “Every LL(1) grammar is LALR(1)” is printed in many books, and it is false.
:::

:::machine{#mv-claim-lr spec="cd-04-ex-claim-lr" depth="quick"}
:::
::::

::::example{#ex-claim-cycle view="row" level="gate" title="A grammar that goes in a circle" adds="a cycle gives endless trees for one string" depth="quick"}
`S → A | b`, `A → S`. Can it be LL(1)?

:::step{why="S ⇒ A ⇒ S uses two rules and changes nothing."}
`b` has the tree with no circle, with one circle, with two, and so on.
:::

:::answer
**No.** A cycle makes the grammar ambiguous, and an ambiguous grammar is not LL(1).
:::
::::

::::example{#ex-claim-two-tokens view="row" level="gate" title="Would two tokens help?" adds="LL(k) looks k tokens ahead, and left recursion still beats it" depth="quick"}
An LL(2) parser sees two tokens. Does it handle `S → a b | a c`? And `S → S a | b`?

:::step{why="The first two tokens are a b or a c."}
Two tokens tell the choices apart, so the first grammar is LL(2) and not LL(1).
:::

:::step{why="S a makes b a, b a a, … and b can be followed by a, a a, …"}
Both choices can show `b a a …`, however many tokens you see.
:::

:::answer
The first **yes**, the second **no**. A left-recursive grammar is not LL(k) for any k.
:::
::::

:::proof{#proof-one-tree of="An LL(1) grammar is never ambiguous" depth="deep"}
Take a string with two leftmost derivations. Go to the first step where they differ. Up to there the form is
the same: matched tokens, then a variable A, then the rest. Both derivations go on to the same
string, so the next token t (or `$`) is the same in both. One uses `A → α`, the other `A → β`.

If α makes something that begins with t, then t is in `FIRST(α)`. If α vanishes, then t comes after A, so t is in
`FOLLOW(A)`. In both cases `A → α` is in the cell `M[A, t]`. The same holds for β. So this cell
holds two rules, and the grammar is not LL(1).

A cycle gives a string two trees, as in the last example. So a grammar with a cycle through a variable that is used in a string is not LL(1).
:::

:::pyq{id="cse-2026-1-cs-18" view="row" title="Backtracking, recursion, factoring, power" tests="trick-needed-enough,ex-claim-lr" depth="quick"}
:::
:::pyq{id="cse-2007-cs-53" view="row" title="Regular grammars and regular sets" tests="trick-grammar-language" depth="quick"}
:::
:::pyq{id="cse-2003-cs-16" view="row" title="What suffices to make it LL(1)?" tests="ex-family,trick-needed-enough" depth="quick"}
:::
:::pyq{id="cse-2001-a-18" view="row" title="Find the false statement" tests="fig-family" depth="quick"}
:::
:::pyq{id="cse-1995-b-57-b" view="row" title="No grammar with cycles is LL(1)" tests="ex-claim-cycle,proof-one-tree" depth="quick"}
:::
:::practice{id="nx-cd-04-03-q04" view="row" title="Statements about all LL(1) grammars" depth="quick"}
:::
:::practice{id="nx-cd-04-03-q05" view="row" title="Which grammar breaks the claim?" depth="quick"}
:::
:::practice{id="nx-cd-04-03-q06" view="row" title="Every regular language" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Look only at variables with a choice. Two choices must not claim one column.
- A choice that vanishes claims FOLLOW. Two choices that vanish: not LL(1).
- Quick no: left recursive (also hidden), common start, ambiguous.
- None of the three found is not yet a yes. Check ε against FOLLOW.
- Right recursion is harmless.
- LL(1) is always unambiguous and always LR(1). It need not be SLR(1) or LALR(1).
- Every regular language has an LL(1) grammar. Not every regular grammar is one.
:::

Next: [recursive descent](lesson:recursive-descent).
