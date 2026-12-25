---
id: first-follow
subject: cd
chapter: top-down-parsing
title: FIRST and FOLLOW
order: 1
prerequisites: [grammar-repair]
pyq_topics: [cd/parsing]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every set is worked out by _checks/cd/ch04_lessons.py, _examples04.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch04_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 4.4."
updated: "2026-12-24"
---

You hold a train ticket and stand in a hall with five doors. Above each door hangs a list: “trains whose number starts with 1, 12, 16…”. You look at your ticket once and walk through the right door. Without the lists you would try doors.

A parser stands in this hall at every step. This chapter builds the tree **from the top down**, and this lesson makes the lists above the doors.

:::why{#why-first-follow}
- **The problem:** the parser must replace a variable, and the variable has several rules. It sees only the next token of the input.
- **The obvious way:** follow each rule downwards in your head until a token appears, and compare. Do it again at every step.
- **Where it hurts:** a rule starts with a variable, which starts with another variable. You do the same long search thousands of times, and a variable that can vanish has no first token at all.
- **The idea:** search **once**, before any input arrives. For each variable write down which tokens it can start with, and which can come after it.
:::

:::viz{#story-doors-viz spec="cd-story-doors" mode="animate"}
:::

:::terms{#terms-first-follow}
- **Top-down parsing:** begin with the start variable and replace variables until the input stands there.
- **Next token:** the first token of the input that is not used yet.
- **Vanish:** a variable vanishes when it is replaced by nothing, by a rule `A → ε`.
- **Set:** a collection without order and without repeats, such as `{a, b}`.
- **`$`:** a mark for the end of the input. It is not a token of the program.
- **Form:** any row of tokens and variables on the way from the start variable to the input.
:::

## Find the lists by hand

A small grammar for a polite order: `S → P d`, `P → p | ε`. Here `d` is “a drink” and `p` is “please”. So an order is `p d` or only `d`.

You start with S, its only rule is `P d`. Now replace P. **When do you use `P → p`, and when `P → ε`?**

- The next token is `p`: then `P → p`, because this rule starts with p.
- The next token is `d`: no rule of P makes a d. But P can vanish, and behind P stands d. So `P → ε` is right.
- The next token is anything else: neither fits. The input is wrong.

Look at what you used. For the first case you asked what P can **start** with. For the second you asked what can come **after** P. No third question was needed. These two lists have names, `FIRST` and `FOLLOW`.

:::world{#world-first-follow}
- **Error messages:** “expected `;` or `)` before …” lists the tokens that could have come at this place. That is what these sets hold.
- **ANTLR, Yacc and other generators:** compute such sets from your grammar before they write the parser.
- **Your phone keyboard:** offers the words that may come next. It uses likelihood instead of a grammar, but the question is the same.
:::

## Two questions about a variable

- `FIRST(A)`: which tokens can **start** a string made from A? If A can vanish, ε is in the set too.
- `FOLLOW(A)`: which tokens can stand **right after** A in a form made from the start symbol? At the
  end of the input stands `$`.

FIRST looks into A. FOLLOW looks around A, and is needed only when A can vanish.

:::note{#note-words title="Words used in papers" depth="quick"}
GATE writes *non-terminal* for a variable. A **token** is a terminal that the scanner hands over, such as
`id` or `+`. A variable that can become ε is called *nullable*; we say it can **vanish**.
:::

## Compute FIRST

**Picture it:** you open a box to see what is on top. In it lies another box, so you open that too. You stop when you see a real thing. Only if a box is empty do you look at the box beside it.

**Spot it:** “compute FIRST of…”, or a table whose cells you must fill.

Put a finger on the first symbol of a right side. A token joins the set, and you stop. A variable
gives its own FIRST, without ε. Only if that variable can vanish does the finger move on.

:::machine{#fig-first spec="cd-04-first" depth="quick"}
:::

**Rule:** ε joins `FIRST(A)` only when **every** symbol of some rule of A can vanish.

::::example{#ex-first level="medium" title="ε opens the door" depth="quick"}
`S → A B e`, `A → a | ε`, `B → b B | ε`. Find `FIRST(S)`.

:::step{why="The finger starts on A."}
A gives `a`. A can vanish, so move on.
:::

:::step{why="B is the next symbol that could come first."}
B gives `b`. B can vanish, so move on.
:::

:::step{why="e is a token. It cannot vanish, so the finger stops here."}
`e` joins.
:::

:::answer
`FIRST(S) = {a, b, e}`. There is **no ε**: the `e` is always there.
:::
::::

:::trick{#trick-bottom-first title="Start with the last rules" depth="quick"}
Do the variables whose rules begin with tokens first, usually the last lines. Then go up. Each set is
ready when you need it, so one round is enough.

- **Works when:** no two variables start with each other.
- **Fails when:** they do, as in `S → A a | b`, `A → S c | d`. Then go round again until nothing changes.
- **Example:** in the figure, F first, then T, then E: all three are `{(, id}`.
:::

:::trick{#trick-token-no-eps title="A token in the rule kills ε" depth="quick"}
To decide about ε, cross out every rule that holds a token. ε can come only from the rules that are left.

- **Works when:** you ask only whether ε is in FIRST.
- **Fails when:** you cross the rule out for the other symbols too. `S → A b` with `A → ε` still puts b in `FIRST(S)`.
- **Example:** `S → a S b | A B c` has a token in both rules, so S never vanishes.
:::

::::example{#ex-first-tokens view="row" level="easy" title="Every rule starts with a token" adds="with tokens in front, FIRST is read off" depth="quick"}
`S → a S b | c d | ε`. Find `FIRST(S)`.

:::step{why="The first symbol of each rule is a token, so the finger never moves on."}
The three rules give `a`, `c` and ε.
:::

:::answer
`FIRST(S) = {a, c, ε}`. The b and the d never come first.
:::

:::machine{#mv-first-tokens spec="cd-04-ex-first-tokens" depth="quick"}
:::
::::

::::example{#ex-first-chain view="row" level="easy" title="A chain of variables" adds="a set can travel through several rules" depth="quick"}
`S → A x`, `A → B`, `B → C y | z`, `C → w`. Find `FIRST(S)`.

:::step{why="Follow the first symbol down until you meet tokens."}
S starts with A, A with B, and B with C or `z`. C gives `w`.
:::

:::answer
`FIRST(S) = {w, z}`. Nothing vanishes here, so x and y never come first.
:::

:::machine{#mv-first-chain spec="cd-04-ex-first-chain" depth="quick"}
:::
::::

::::example{#ex-first-loop view="row" level="medium" title="A left-recursive rule" adds="a rule that starts with its own variable adds nothing" depth="quick"}
`L → L ; S | S`, `S → id | ( L )`. Find `FIRST(L)`.

:::step{why="It says: everything in FIRST(L) is in FIRST(L)."}
`L → L ; S` brings nothing new, because L cannot vanish.
:::

:::step{why="The other rule is the only way in."}
`L → S` brings `FIRST(S) = {id, (}`.
:::

:::answer
`FIRST(L) = {id, (}`. If L could vanish, `;` would join as well.
:::

:::machine{#mv-first-loop spec="cd-04-ex-first-loop" depth="quick"}
:::
::::

::::example{#ex-first-round-two view="row" level="medium" title="Two variables that need each other" adds="when one round is not enough" depth="quick"}
`S → A a | b`, `A → S c | d`. Find both FIRST sets.

:::step{why="FIRST(S) needs FIRST(A), and FIRST(A) needs FIRST(S)."}
Start with the tokens: S has `b`, A has `d`.
:::

:::step{why="Now copy each into the other."}
S gets `d` from A, and A gets `b` from S.
:::

:::answer
`FIRST(S) = FIRST(A) = {b, d}`. One more round adds nothing, so stop.
:::

:::machine{#mv-first-round-two spec="cd-04-ex-first-round-two" depth="quick"}
:::
::::

::::example{#ex-first-all-vanish view="row" level="gate" title="How many symbols, ε included?" adds="ε at the end of a row of vanishing variables" depth="quick"}
`S → A B C`, `A → a A | ε`, `B → b B | ε`, `C → c | A`. How many symbols has `FIRST(S)`?

:::step{why="C has a rule C → A, and A can vanish. This is easy to miss."}
C can vanish as well, and `FIRST(C) = {a, c, ε}`.
:::

:::step{why="All three can vanish, so the finger passes over all of them."}
S gets `a`, `b`, `c`, and in the end ε.
:::

:::answer
**4** symbols: `{a, b, c, ε}`.
:::

:::machine{#mv-first-all-vanish spec="cd-04-ex-first-all-vanish" depth="quick"}
:::
::::

::::example{#ex-first-string view="row" level="gate" title="FIRST of a string, not of a variable" adds="FIRST is also asked of a whole right side" depth="quick"}
With the same grammar, find `FIRST(B C d)`.

:::step{why="B gives b, and it can vanish."}
Then C gives `a` and `c`, and it can vanish too.
:::

:::step{why="d is a token, so ε is out."}
`d` joins.
:::

:::answer
`{a, b, c, d}`. The LL(1) table uses FIRST of right sides, so this is the form you need most.
:::
::::

:::pyq{id="cse-2001-b-64-a" view="row" title="Four sets for a small expression grammar" tests="ex-first,fig-first" depth="quick"}
:::
:::practice{id="nx-cd-04-01-q01" view="row" title="Three doors, one token" depth="quick"}
:::

## Compute FOLLOW

**Picture it:** who can stand behind you in a queue? You cannot learn it by looking at yourself.

You must look at the places where you queue. And if you are the last of your group, then whoever stands behind the **group** stands behind you.

**Spot it:** “what is FOLLOW(Q)?”, or an ε-rule that needs its cells.

Look for A on **right sides** only. In a rule `X → … A β` ask two things:

1. What can β start with? Those tokens join.
2. Can β vanish, or is there no β? Then everything in `FOLLOW(X)` joins.

:::machine{#fig-follow spec="cd-04-follow" depth="quick"}
:::

**Rule:** `$` is always in FOLLOW of the start symbol. ε is in no FOLLOW set.

::::example{#ex-follow level="medium" title="Three places, one set" depth="quick"}
`S → ( S ) S | A x`, `A → S | a`. Find `FOLLOW(S)`.

:::step{why="S is the start symbol."}
`$` joins.
:::

:::step{why="Inside the brackets, S is followed by a token."}
`)` joins. The last S of that rule adds `FOLLOW(S)` itself, so nothing new.
:::

:::step{why="In A → S nothing stands after S, so ask what follows A."}
`FOLLOW(A) = {x}` joins.
:::

:::answer
`FOLLOW(S) = {$, ), x}`.
:::
::::

:::trap{#trap-direction title="Upwards never" depth="quick"}
In `A → a B`, FOLLOW(A) goes **into** FOLLOW(B). The other way is wrong: B may also stand elsewhere.
:::

:::trick{#trick-own-rules title="Ignore its own rules" depth="quick"}
For `FOLLOW(A)`, circle every A on a right side. Read only what stands after each circle. The rules `A → …` say nothing unless A stands inside them.

- **Works when:** something that cannot vanish stands after each circle.
- **Fails when:** the rest can vanish. Then you also need FOLLOW of the left side.
- **Example:** `S → x A b`, `A → c d | ε`: one circle, so `FOLLOW(A) = {b}`.
:::

:::trick{#trick-same-follow title="Two sets for the price of one" depth="quick"}
If A ends a rule of B **and** B ends a rule of A, their FOLLOW sets are equal. Compute them together.

- **Works when:** both are true.
- **Fails when:** only one is. `S → A x | B`, `A → B`: here `FOLLOW(A) = {x}`, but `FOLLOW(B) = {x, $}`.
- **Example:** `E → a A`, `A → + E | ε`: `FOLLOW(E) = FOLLOW(A) = {$}`.
:::

::::example{#ex-follow-inside view="row" level="easy" title="The start symbol inside a rule" adds="the start symbol collects more than the end sign" depth="quick"}
`S → a S b | c`. Find `FOLLOW(S)`.

:::step{why="S is the start."}
`$` joins.
:::

:::step{why="S also stands inside a S b."}
`b` joins.
:::

:::answer
`FOLLOW(S) = {$, b}`.
:::

:::machine{#mv-follow-inside spec="cd-04-ex-follow-inside" depth="quick"}
:::
::::

::::example{#ex-follow-vanish view="row" level="medium" title="Look past what vanishes" adds="the look goes on over vanishing neighbours" depth="quick"}
`S → A B C d`, `A → a`, `B → b | ε`, `C → c | ε`. Find `FOLLOW(A)`.

:::step{why="B is the neighbour, and it can vanish."}
`b` joins, then look at C: `c` joins.
:::

:::step{why="C can vanish too. d cannot."}
`d` joins, and here the look ends.
:::

:::answer
`FOLLOW(A) = {b, c, d}`. No `$`: the d is always between A and the end.
:::

:::machine{#mv-follow-vanish spec="cd-04-ex-follow-vanish" depth="quick"}
:::
::::

::::example{#ex-follow-levels view="row" level="medium" title="Which level is followed by most?" adds="in an expression grammar the sets grow downwards" depth="quick"}
`E → E + T | T`, `T → T * F | F`, `F → ( E ) | id`. Find the three FOLLOW sets.

:::step{why="E stands before + and before ), and it is the start."}
`FOLLOW(E) = {$, +, )}`
:::

:::step{why="T ends a rule of E, so all of that joins. T also stands before *."}
`FOLLOW(T) = {$, +, ), *}`
:::

:::step{why="F ends the rules of T, and stands nowhere else."}
`FOLLOW(F) = FOLLOW(T)`
:::

:::answer
3, 4 and 4 symbols. The set of a lower level holds the set of the level above it.
:::

:::machine{#mv-follow-levels spec="cd-04-ex-follow-levels" depth="quick"}
:::
::::

::::example{#ex-follow-twice view="row" level="medium" title="One variable, two places" adds="every place counts, also inside one rule" depth="quick"}
`S → A a A b`, `A → c | ε`. Find `FOLLOW(A)`.

:::step{why="Circle both A's. Each has its own neighbour."}
The first stands before `a`, the second before `b`.
:::

:::answer
`FOLLOW(A) = {a, b}`. The set does not say which A is meant, and that can hurt a parser later.
:::

:::machine{#mv-follow-twice spec="cd-04-ex-follow-twice" depth="quick"}
:::
::::

::::example{#ex-follow-no-end view="row" level="gate" title="How many symbols in FOLLOW(B)?" adds="FIRST sets have to be ready before FOLLOW" depth="quick"}
`S → B A x`, `A → B y | ε`, `B → b | ε`. How many symbols has `FOLLOW(B)`?

:::step{why="After the first B stands A x. A starts with b or y, since B can vanish."}
`b` and `y` join.
:::

:::step{why="A can vanish, so x can come right after B."}
`x` joins.
:::

:::step{why="The second B stands before y."}
Nothing new.
:::

:::answer
**3** symbols: `{b, y, x}`. `$` is not there, because x always comes last.
:::

:::machine{#mv-follow-no-end spec="cd-04-ex-follow-no-end" depth="quick"}
:::
::::

Now find two sets yourself.

:::machine{#try-sets spec="cd-04-try-sets" depth="quick"}
:::

:::pyq{id="cse-2019-cs-19" view="row" title="FOLLOW written as a number" tests="ex-follow,ex-follow-vanish" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-17" view="row" title="The neighbour may be empty" tests="ex-follow-vanish" depth="quick"}
:::
:::pyq{id="cse-2012-cs-52" view="row" title="FIRST and FOLLOW of A and B" tests="ex-follow,trick-same-follow" depth="quick"}
:::
:::practice{id="nx-cd-04-01-q02" view="row" title="Count the followers" depth="quick"}
:::
:::practice{id="nx-cd-04-01-q03" view="row" title="FOLLOW of a type" depth="quick"}
:::

## Claims about FIRST and FOLLOW

**Picture it:** “All my neighbours have a dog.” To break this, you need no study, only one neighbour without a dog. A claim about every grammar falls in the same way, by one tiny grammar.

**Spot it:** “which of the following statements is true?” about the two sets.

Do not argue with words. Build a grammar of two or three rules and look.

:::machine{#fig-claims spec="cd-04-claims" depth="quick"}
:::

**Rule:** ε can be in FIRST but not in FOLLOW. `$` can be in FOLLOW but not in FIRST.

::::example{#ex-claims level="medium" title="Is it always the same set?" depth="quick"}
“In `A → a B`, FOLLOW(A) and FOLLOW(B) are the same set.” True?

:::step{why="B ends the rule, so whatever follows A follows B."}
`FOLLOW(A)` is inside `FOLLOW(B)`. That half is true.
:::

:::step{why="To break the other half, put B somewhere else."}
Add `S → A | B c`. Now c follows B, and only `$` follows A.
:::

:::answer
**False.** One is inside the other, and they can differ.
:::
::::

:::trick{#trick-homes title="Each sign has one home" depth="quick"}
ε lives in FIRST. `$` lives in FOLLOW. Strike out every statement or option that puts one in the wrong place.

- **Works when:** the options list sets or rules for the sets.
- **Fails when:** the question speaks of the **table**. There `$` is a column, and an ε-rule can stand in it.
- **Example:** `FIRST(A) = {a, b, $}` is wrong at sight, for every grammar.
:::

:::trick{#trick-stand-alone title="Give the variable a second place" depth="quick"}
To break a claim that two FOLLOW sets are equal, add one rule where one variable stands alone, followed by a new token.

- **Works when:** the claim is about every grammar, so you may choose one.
- **Fails when:** the grammar is given. Then you must compute.
- **Example:** `S → A | B c` with `A → a B` separates `FOLLOW(A)` from `FOLLOW(B)`.
:::

::::example{#ex-claim-empty view="row" level="easy" title="A grammar that makes only ε" adds="the smallest possible sets" depth="quick"}
`S → A B`, `A → ε`, `B → ε`. Find `FIRST(S)` and `FOLLOW(A)`.

:::step{why="No token is ever made, but everything can vanish."}
`FIRST(S) = {ε}`
:::

:::step{why="B vanishes, so what follows S follows A."}
`FOLLOW(A) = {$}`
:::

:::answer
FIRST is not empty: ε is a member. FOLLOW is not empty either: `$` is a member.
:::

:::machine{#mv-claim-empty spec="cd-04-ex-claim-empty" depth="quick"}
:::
::::

::::example{#ex-claim-share view="row" level="medium" title="A symbol in both sets" adds="sharing between FIRST and FOLLOW is allowed" depth="quick"}
Can `FIRST(A)` and `FOLLOW(A)` share a token?

:::step{why="Let A start with a, and let a stand after A."}
Take `S → A a`, `A → a | b`.
:::

:::answer
**Yes.** The token a is in both. This grammar is still LL(1). Sharing hurts only when A can also vanish.
:::

:::machine{#mv-claim-share spec="cd-04-ex-claim-share" depth="quick"}
:::
::::

::::example{#ex-claim-forms view="row" level="gate" title="FOLLOW from leftmost forms only" adds="the order of replacing changes what you can see" depth="quick"}
`S → A A b`, `A → a`. Which tokens can stand right after A if you look only at **leftmost** forms? And at rightmost forms?

:::step{why="Leftmost: S ⇒ A A b ⇒ a A b ⇒ a a b."}
Only `b` ever stands after an A.
:::

:::step{why="Rightmost: S ⇒ A A b ⇒ A a b ⇒ a a b."}
`b` stands after the second A, then `a` after the first.
:::

:::answer
Leftmost forms give `{b}`, rightmost forms give `{a, b}`. The true `FOLLOW(A)` is `{a, b}`.
:::

:::machine{#mv-claim-forms spec="cd-04-ex-claim-forms" depth="quick"}
:::
::::

::::example{#ex-claim-union view="row" level="gate" title="Two almost equal formulas" adds="when FIRST of a pair is a union" depth="quick"}
`S → A B` is the only rule of S. Is `FIRST(S)` the union of `FIRST(A)` and `FIRST(B)`?

:::step{why="B is looked at only if A can vanish."}
With `A → a`, `B → b`: `FIRST(S) = {a}`. The union is wrong.
:::

:::step{why="ε in A opens the door, but it is not passed on by itself."}
With `A → a | ε`: `FIRST(S) = {a, b}`. The union would add ε, wrong again.
:::

:::answer
**No**, in both cases. If A can vanish, take the union **without A's ε**.
:::
::::

:::pyq{id="cse-2025-1-cs-36" view="row" title="ε and the end marker" tests="trick-homes,fig-claims" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-xiii" view="row" title="FOLLOW, LFOLLOW and RFOLLOW" tests="ex-claim-forms" depth="quick"}
:::
:::practice{id="nx-cd-04-01-q04" view="row" title="Four statements about one rule" depth="quick"}
:::
:::practice{id="nx-cd-04-01-q05" view="row" title="What must be true if A vanishes?" depth="quick"}
:::

## Find the missing rules from the sets

**Picture it:** a crossword. The solution letters around a gap tell you what can stand in it. Here the finished sets are the letters, and a missing rule is the gap.

**Spot it:** a grammar with holes, and FIRST and FOLLOW are given.

Do not compute all the sets for all the options. Compare each option with **one given set at a time**, FIRST
sets before FOLLOW sets. Most options die at once.

:::machine{#fig-fit spec="cd-04-fit" depth="quick"}
:::

::::example{#ex-fit level="gate" title="Read the holes from the sets" depth="quick"}
`S → x S | (1)`, `T → t | (2)`. Given: `FIRST(S) = {x, t, y}`, `FIRST(T) = {t, ε}`. Fill (1) from `T y`, `y T`, `T`.

:::step{why="ε is in FIRST(T), and t cannot vanish."}
(2) is ε.
:::

:::step{why="The rule S → x S gives only x, so (1) must give t and y, and no ε."}
`y T` gives only y. `T` gives t and ε. `T y` gives t, and y when T vanishes.
:::

:::answer
(1) is `T y` and (2) is ε.
:::
::::

:::trick{#trick-eps-hole title="Place the ε first" depth="quick"}
Find a FIRST set with ε whose variable has no rule that vanishes. Its hole must vanish, and most often it **is** ε.

- **Works when:** the rules you can see for that variable all hold a token.
- **Fails when:** a visible rule can already vanish. Then the hole is free.
- **Example:** `FIRST(R) = {c, ε}`, `R → c R | (3)`: the hole vanishes.
:::

:::trick{#trick-missing-symbol title="Which symbol is not explained?" depth="quick"}
Cross out of the given FIRST set what the visible rules give. The hole must bring the rest, and nothing outside the set.

- **Works when:** the options differ in their first symbols.
- **Fails when:** two options start alike, as `b A` and `b`. Then a FOLLOW set decides.
- **Example:** `FIRST(S) = {a, b}` with `S → a S | (1)`: the hole starts with b.
:::

::::example{#ex-hole-one view="row" level="easy" title="One hole, three candidates" adds="FIRST kills one option and FOLLOW another" depth="quick"}
`S → a S | (1)` with `FIRST(S) = {a, b}` and `FOLLOW(S) = {$}`. Is the hole `c`, `b S c` or `b`?

:::step{why="b is not explained by a S."}
The hole starts with b, so `c` is out.
:::

:::step{why="In b S c the token c stands after S."}
Then c would be in `FOLLOW(S)`, and it is not.
:::

:::answer
The hole is `b`.
:::

:::machine{#mv-hole-one spec="cd-04-ex-hole-one" depth="quick"}
:::
::::

::::example{#ex-hole-follow view="row" level="medium" title="Equal FIRST sets" adds="the order of two symbols shows only in FOLLOW" depth="quick"}
`S → (1)`, `A → a | ε`, `FIRST(S) = {a, b}`, `FOLLOW(A) = {b}`. Is S `b A | a`, or `A b`?

:::step{why="b A gives b, a gives a. A b gives a, and b when A vanishes."}
Both have `FIRST(S) = {a, b}`.
:::

:::step{why="In b A the variable is last, so $ follows it. In A b the token b follows it."}
`FOLLOW(A) = {b}` fits only `A b`.
:::

:::answer
`S → A b`.
:::

:::machine{#mv-hole-follow spec="cd-04-ex-hole-follow" depth="quick"}
:::
::::

::::example{#ex-hole-two view="row" level="gate" title="Two holes at once" adds="a FOLLOW set with $ asks for a last place" depth="quick"}
`S → (1) | c`, `A → a A | (2)`. Given: `FIRST(S) = {a, b, c}`, `FIRST(A) = {a, b}`, `FOLLOW(A) = {$, c}`. Which pair fits: `A S` with ε, `A c` with `b`, or `A | A c` with `b`?

:::step{why="FIRST(A) has b and no ε."}
(2) is `b`. The first pair is out.
:::

:::step{why="$ follows A only if A can stand at the very end."}
`A c` alone gives `{c}`. With `A | A c` both c and `$` follow A.
:::

:::answer
The last pair.
:::

:::machine{#mv-hole-two spec="cd-04-ex-hole-two" depth="quick"}
:::
::::

:::machine{#try-holes spec="cd-04-try-holes" depth="quick"}
:::

:::pyq{id="cse-2024-1-cs-28" view="row" title="Three incomplete productions" tests="fig-fit,trick-eps-hole" depth="quick"}
:::
:::practice{id="nx-cd-04-01-q06" view="row" title="One hole in S" depth="quick"}
:::
:::practice{id="nx-cd-04-01-q07" view="row" title="Which rule was lost?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- FIRST: finger on the first symbol. Move on only over what can vanish.
- ε is in FIRST(A) only when a whole rule of A can vanish.
- FOLLOW: look at right sides. Take what comes next. If the rest vanishes, take FOLLOW of the left side.
- `$` starts in FOLLOW of the start symbol. ε is in no FOLLOW set.
- FOLLOW flows from the left side of a rule to its last variable, not back.
- A claim about every grammar dies with one small grammar.
- Holes: place the ε first, then the symbol nobody explains, then check FOLLOW.
:::

Next: [the LL(1) table](lesson:ll1-table).
