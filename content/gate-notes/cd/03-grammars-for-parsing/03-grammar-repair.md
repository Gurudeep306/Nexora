---
id: grammar-repair
subject: cd
chapter: grammars-for-parsing
title: Left recursion and left factoring
order: 3
prerequisites: [ambiguity]
pyq_topics: [cd/parsing]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every repaired grammar is compared with the given one on all short strings by _checks/cd/ch03_lessons.py, ch03_examples.py and ch03_tricks.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch03_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 4.3; Hopcroft, Motwani and Ullman, chapter 7."
updated: "2026-12-24"
---

You stand at a fork with two signs. Both begin with “To the station, then…”, and a bush hides the rest. Which road is yours? You cannot tell until the signs differ.

A parser that reads from left to right stands at such forks all the time. It sees **one** token and must choose a rule.

This lesson finds the two shapes of rules that make the choice impossible, and rewrites them so that nothing of the language is lost.

:::why{#why-repair}
- **The problem:** the simplest kind of parser starts at the top of the tree and picks a rule by looking at the next token only.
- **The obvious way:** if the choice is not clear, try the first rule. If it fails, come back and try the next.
- **Where it hurts:** with several tries at every step, the work can double again and again: 20 such steps may mean a million tries. And the rule `E → E + T` is worse: it asks for an E before anything is read, forever.
- **The idea:** keep the strings and change only the rules. Put a real token first, and delay each choice until the tokens show the answer.
:::

:::viz{#story-fork-viz spec="cd-story-fork" mode="animate"}
:::

:::terms{#terms-repair}
- **Top-down parser:** starts with the start variable and replaces variables until the input appears.
- **Left recursive:** a variable that can stand first in what it makes, as E does in `E → E + T`.
- **ε (epsilon):** the empty string, “nothing at all”. A rule `A → ε` lets A vanish.
- **Left factoring:** writing a common beginning once, as you write `x(a + b)` for `xa + xb`.
- **α and β:** stand for any row of symbols, so one rule can speak about many.
- **A':** read “A prime”. A fresh variable that continues the work of A.
:::

:::machine{#fig-one-token spec="cd-03-one-token" depth="quick"}
:::

After this lesson you can find both shapes, remove them, and say what a repaired grammar still does
not promise.

## Be the parser for a moment

Your grammar is `L → L , id | id`, a list of names. The input is `a , b , c`. You are at the start and see `a`.

1. Rule 1 says: first find an L. You have read nothing, and see `a`.
2. To find an L you ask rule 1 again: first find an L. You still see `a`.
3. And again. You never get to read a letter. A program would do this until its memory is full.

Rule 2 would have worked for the first name, but then you could not go on with the comma. What helps? Say in your own words what such a list **is**: one name, and then any number of “comma, name”. Write exactly that:

- `L → id L'`: first the name. Something is read at once.
- `L' → , id L' | ε`: if a comma comes, go on. If not, stop.

Now play again. You see `a` and read it. You see a comma, so you take the first rule of L'. You see `b`. After `c` no comma follows, so L' becomes nothing. **Every choice was made by one look.**

The lists are the same as before. Only the order in which the rules find them has changed.

:::world{#world-repair}
- **Hand-written parsers:** the code for a list usually reads “one item, then while a comma follows, another item”. That is the repaired rule as a loop.
- **ANTLR 4:** this parser generator rewrites direct left recursion by itself, so that you may write `E → E + E` style rules.
- **Phone menus:** “for billing press 1, for new orders press 2” ask one question at a time, and never start two options with the same key.
:::

## Is it left recursive?

**Picture it:** you look up “big” in a dictionary and find “see large”. Under “large” stands “see big”. You turn pages and learn nothing. A left recursive variable sends the parser round the same way, directly or through others.

**Spot it:** “which grammar is free from left recursion?”

A variable is **left recursive** when it can come first in a string made from itself. A parser that
expands it reads nothing and stands before the same variable again, forever.

Draw an arrow from each variable to every variable that can stand **first** in its rules.

:::machine{#fig-first-graph spec="cd-03-first-graph" depth="quick"}
:::

**Rule:** a way back to a variable = left recursion. One step back is **direct**, more steps are
**indirect**. If the first variable can become ε, the next symbol can stand first too.

::::example{#ex-two-small level="easy" title="Follow the first symbol" depth="quick"}
Which is left recursive? I: `S → A b`, `A → c S |⁠ d`. II: `S → A b`, `A → S c |⁠ d`.

:::step{why="In I the rules of A start with the tokens c and d."}
I: one arrow, S to A. No way back.
:::

:::step{why="In II the rule A → S c starts with S."}
II: S to A and A to S. A way back.
:::

:::answer
Only **II**. In I the S inside `c S` is harmless: c is read before S is reached.
:::
::::

:::trick{#trick-first-symbol title="Read only the first symbols" depth="quick"}
Cover everything behind the first symbol of each right side. Tokens end the search. Follow only the variables.

- **Works when:** no variable at the front can become ε.
- **Fails when:** it can. In `S → A S b |⁠ c`, `A → a |⁠ ε` the first symbol is A, but without A the rule starts with S.
- **Example:** `S → B a`, `B → S b |⁠ d`: S, B, S. Left recursive.
:::
:::trick{#trick-options title="Four options: throw out the easy ones" depth="quick"}
First throw out options with `X → X …`. Then look for ε: in every rule with a vanishing variable in front, read the second symbol as well.

- **Works when:** you use every ε-rule of the option.
- **Fails when:** you throw out an option only because a rule starts with a variable. `S → A b`, `A → a` is free.
- **Example:** `S → A B`, `A → A a |⁠ b` goes at once.
:::

::::example{#ex-way-back view="row" level="easy" title="Three steps back" adds="a loop through three variables" depth="quick"}
`S → A b |⁠ c`, `A → B a`, `B → S d |⁠ e`. Is it left recursive?

:::step{why="Each of these variables stands first in a rule."}
Arrows: S to A, A to B, B to S.
:::

:::step{why="The third arrow closes the loop."}
`S ⇒ A b ⇒ B a b ⇒ S d a b`
:::

:::answer
**Yes**, indirectly. No single rule shows it.
:::

:::machine{#mv-way-back spec="cd-03-ex-way-back" depth="quick"}
:::
::::

::::example{#ex-right-side view="row" level="easy" title="Recursion at the other end" adds="right recursion, which is no problem" depth="quick"}
Is `S → a S |⁠ b` left recursive?

:::step{why="Both rules start with a token."}
There is no arrow at all.
:::

:::step{why="Before S comes back, the a has been read, so the input gets shorter each time."}
The recursion ends.
:::

:::answer
**No.** It is right recursive. A top-down parser likes this shape.
:::

:::machine{#mv-right-side spec="cd-03-ex-right-side" depth="quick"}
:::
::::

::::example{#ex-hidden view="row" level="medium" title="Two that can vanish" adds="left recursion behind two ε-rules" depth="quick"}
`S → A B S c |⁠ d`, `A → a |⁠ ε`, `B → b |⁠ ε`. Is it left recursive?

:::step{why="The first symbol is A, and A starts with a or vanishes."}
Without A the rule starts with B.
:::

:::step{why="B can vanish as well."}
Without A and B it starts with S: `S ⇒ S c`.
:::

:::answer
**Yes.** This is hidden left recursion. If B had no ε-rule, the grammar would be free.
:::

:::machine{#mv-hidden spec="cd-03-ex-hidden" depth="quick"}
:::
::::

::::example{#ex-which-free view="row" level="gate" title="Which one is free?" adds="the exam form, with a loop only through ε" depth="quick"}
I: `S → A S |⁠ b`, `A → a S`. II: `S → A c |⁠ b`, `A → S |⁠ a`. III: `S → A c |⁠ b`, `A → A' a`, `A' → ε |⁠ S`.

:::step{why="A starts with a, so the search ends there."}
I: S to A, and no way back.
:::

:::step{why="A → S starts with S."}
II: S to A to S.
:::

:::step{why="A starts with A', and A' starts with S."}
III: S to A to A' to S.
:::

:::answer
Only **I**. In III the ε does not matter: the loop uses `A' → S`.
:::

:::machine{#mv-which-free spec="cd-03-ex-which-free" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-45" view="row" title="Which one is free from left recursion?" tests="trick-options,fig-first-graph" depth="quick"}
:::
:::practice{id="nx-cd-03-03-q01" view="row" title="Find the hidden loop" depth="quick"}
:::
:::practice{id="nx-cd-03-03-q02" view="row" title="How many variables are left recursive?" depth="quick"}
:::

## Remove direct left recursion

**Picture it:** a train. You could describe it as “a train and one more wagon”, and you would never reach the engine. Or you say “an engine, then wagons”. Same trains, but now the description starts with something you can touch.

**Spot it:** a rule `A → A …`, and “remove the left recursion”.

Ask what the rule makes. `A → A α |⁠ β` writes one β and then any number of α's behind it. So write
the β **first**, and let a new variable add the α's.

:::machine{#fig-lean spec="cd-03-lean" depth="quick"}
:::

**Rule:** `A → A α |⁠ β` becomes `A → β A'` and `A' → α A' |⁠ ε`. With several α's and β's each one
gets its own rule.

::::example{#ex-index-chain level="easy" title="An array access" depth="quick"}
Remove the left recursion from `P → P [ num ] |⁠ id`.

:::step{why="Behind P stands [ num ]. The rule without P is id."}
Tail α = `[ num ]`, end β = `id`.
:::

:::step{why="The end comes first, then the tails."}
`P → id P'` and `P' → [ num ] P' |⁠ ε`
:::

:::answer
`P → id P'`, `P' → [ num ] P' |⁠ ε`. Both make `id`, `id [ num ]`, `id [ num ] [ num ]`, …
:::
::::

:::trick{#trick-tails title="Say it as a loop: ends, then tails" depth="quick"}
Sort the rules of A into **tails** (what follows A) and **ends** (rules without A in front). Read every option as “(ends)(tails)*”.

- **Works when:** no end starts with A through another variable.
- **Fails when:** one does, as in `A → A a |⁠ B`, `B → A b |⁠ c`.
- **Example:** `S → S a |⁠ S b |⁠ c` is `c (a|b)*`, so `S → c S'`, `S' → a S' |⁠ b S' |⁠ ε`.
:::
:::trick{#trick-count-rules title="Count the rules without writing them" depth="quick"}
With $n$ tails and $m$ ends the new grammar has $m$ rules for A and $n + 1$ for A': one more rule in all.

- **Works when:** ε is allowed.
- **Fails when:** the question wants no ε-rule. Then A has $2m$ rules and A' has $2n$, as in `A → β A' |⁠ β`, `A' → α A' |⁠ α`.
- **Example:** 2 tails and 1 end: 1 + 3 = 4 rules.
:::
:::trap{#trap-lean title="The tree now leans the other way" depth="quick"}
`E → E - T |⁠ T` groups from the left. In `E → T E'` the tree grows to the right, so the value must
be handed along inside E'. The strings stay the same, the grouping is no longer in the tree.
:::

::::example{#ex-tails view="row" level="easy" title="Two tails and two ends" adds="several tails and ends at once" depth="quick"}
Remove the left recursion from `S → S a b |⁠ S c |⁠ d |⁠ e`.

:::step{why="They follow S."}
Tails: `a b` and `c`.
:::

:::step{why="They do not start with S."}
Ends: `d` and `e`.
:::

:::answer
`S → d S' |⁠ e S'`, `S' → a b S' |⁠ c S' |⁠ ε`. From 4 rules to 5.
:::

:::machine{#mv-tails spec="cd-03-ex-tails" depth="quick"}
:::
::::

::::example{#ex-args-list view="row" level="easy" title="A list of parameters" adds="the separator moves in front of the item" depth="quick"}
Remove the left recursion from `P → P ; id |⁠ id`.

:::step{why="Behind P stands ; id."}
Tail: `; id`. End: `id`.
:::

:::step{why="The list starts with a name, and each further name brings its own semicolon."}
`P → id P'`, `P' → ; id P' |⁠ ε`
:::

:::answer
After a name the parser looks at one token: `;` means one more, anything else means stop.
:::

:::machine{#mv-args-list spec="cd-03-ex-args-list" depth="quick"}
:::
::::

::::example{#ex-empty-end view="row" level="medium" title="When the end is ε" adds="an end that writes nothing" depth="quick"}
Remove the left recursion from `A → A a |⁠ ε`.

:::step{why="The end is ε, so nothing stands before A'."}
`A → A'`, `A' → a A' |⁠ ε`
:::

:::step{why="A only passes on to A'."}
Shorter: `A → a A |⁠ ε`.
:::

:::answer
`A → a A |⁠ ε`. The rule works for ε too; afterwards one unit rule can be dropped.
:::

:::machine{#mv-empty-end spec="cd-03-ex-empty-end" depth="quick"}
:::
::::

::::example{#ex-count-rules view="row" level="medium" title="Count the new rules" adds="the whole expression grammar at once" depth="quick"}
`E → E + T |⁠ E - T |⁠ T`, `T → T * F |⁠ F`, `F → ( E ) |⁠ id`. How many rules are there after removing left recursion?

:::step{why="Two tails, one end."}
E: 1 rule, E': 3 rules.
:::

:::step{why="One tail, one end."}
T: 1 rule, T': 2 rules.
:::

:::step{why="F does not start with F. The E inside ( E ) stands behind a token."}
F stays: 2 rules.
:::

:::answer
$1 + 3 + 1 + 2 + 2 = 9$ rules, from 7.
:::

:::machine{#mv-count-rules spec="cd-03-ex-count-rules" depth="quick"}
:::
::::

::::example{#ex-still-two view="row" level="gate" title="Not left recursive, still two trees" adds="removing recursion from an ambiguous grammar" depth="quick"}
Remove the left recursion from `E → E + E |⁠ id`. Is the result unambiguous?

:::step{why="Tail + E, end id."}
`E → id E'`, `E' → + E E' |⁠ ε`
:::

:::step{why="In id + id + id the second + can belong to the inner E or to the outer E'."}
Two trees are left.
:::

:::answer
**No.** Removing left recursion keeps the ambiguity. Repair the levels first, then the recursion.
:::

:::machine{#mv-still-two spec="cd-03-ex-still-two" depth="quick"}
:::
::::

:::machine{#task-prime spec="cd-03-write-prime" depth="quick"}
:::

:::pyq{id="cse-2017-2-cs-32" view="row" title="Not left recursive, but equivalent" tests="trick-tails" depth="quick"}
:::
:::pyq{id="cse-2001-b-66-a" view="row" title="Two tails and two ends" tests="trick-tails" depth="quick"}
:::
:::pyq{id="cse-1991-b-10-c" view="row" title="The grammar without needless brackets" tests="trick-tails" depth="quick"}
:::
:::practice{id="nx-cd-03-03-q03" view="row" title="How many rules?" depth="quick"}
:::
:::practice{id="nx-cd-03-03-q04" view="row" title="Which is equivalent?" depth="quick"}
:::

## Remove indirect left recursion

**Picture it:** A says “ask B”, and B says “ask A”. To end this, write B's answer directly into A's paper. Then only A still points at itself, and you already know how to repair that.

**Spot it:** no rule starts with its own variable, but the arrows make a loop.

Make it direct. Put the rules of one variable into the other, and the loop becomes one step. Then
the method for direct recursion does the rest.

:::machine{#fig-indirect spec="cd-03-indirect" depth="quick"}
:::

**Rule:** write the variables in an order. For each one, replace every **earlier** variable at the
front by its right sides, then remove the direct recursion.

::::example{#ex-loop-two level="medium" title="A loop of two" depth="quick"}
Remove the left recursion from `S → A x |⁠ y`, `A → S z |⁠ w`.

:::step{why="Order S, A. A rule of A starts with the earlier S, and S has two right sides."}
`A → A x z |⁠ y z |⁠ w`
:::

:::step{why="Now it is direct: tail x z, ends y z and w."}
`A → y z A' |⁠ w A'`, `A' → x z A' |⁠ ε`
:::

:::answer
`S → A x |⁠ y`, with these rules for A and A'. The rules of S did not change.
:::
::::

:::machine{#mv-put-in spec="cd-03-ex-put-in" depth="quick"}
:::

:::trick{#trick-cut-loop title="Cut the loop at one place" depth="quick"}
Every loop needs only one cut. Choose one variable of the loop, put the others into it until it starts with itself, and repair only this one.

- **Works when:** all loops pass through that variable.
- **Fails when:** two loops share no variable. `S → S a |⁠ A`, `A → A b |⁠ c` needs two cuts.
- **Example:** `S → A a |⁠ b`, `A → S d |⁠ e`: A alone is repaired.
:::

::::example{#ex-two-cycle view="row" level="easy" title="Zeros and ones" adds="the smallest indirect loop, with one end" depth="quick"}
Remove the left recursion from `S → A 0 |⁠ 1`, `A → S 1`.

:::step{why="S becomes A 0 or 1."}
`A → A 0 1 |⁠ 1 1`
:::

:::step{why="Tail 0 1, end 1 1."}
`A → 1 1 A'`, `A' → 0 1 A' |⁠ ε`
:::

:::answer
`S → A 0 |⁠ 1`, `A → 1 1 A'`, `A' → 0 1 A' |⁠ ε`.
:::

:::machine{#mv-two-cycle spec="cd-03-ex-two-cycle" depth="quick"}
:::
::::

::::example{#ex-three-cycle view="row" level="medium" title="A loop of three" adds="two substitutions in a row" depth="quick"}
Remove the left recursion from `S → A a |⁠ d`, `A → B b`, `B → S c`.

:::step{why="Order S, A, B. B starts with S, which is earlier."}
`B → A a c |⁠ d c`
:::

:::step{why="Now it starts with A, which is earlier too."}
`B → B b a c |⁠ d c`
:::

:::step{why="Tail b a c, end d c."}
`B → d c B'`, `B' → b a c B' |⁠ ε`
:::

:::answer
S and A stay as they are. Only B changes.
:::

:::machine{#mv-three-cycle spec="cd-03-ex-three-cycle" depth="quick"}
:::
::::

::::example{#ex-both-kinds view="row" level="gate" title="Direct and indirect together" adds="one variable with both kinds" depth="quick"}
Remove the left recursion from `X → Y p |⁠ q`, `Y → Y r |⁠ X s |⁠ t`.

:::step{why="Only X s starts with the earlier X."}
`Y → Y r |⁠ Y p s |⁠ q s |⁠ t`
:::

:::step{why="Tails r and p s, ends q s and t."}
`Y → q s Y' |⁠ t Y'`, `Y' → r Y' |⁠ p s Y' |⁠ ε`
:::

:::answer
`X → Y p |⁠ q` stays, with these rules for Y. Remove the direct recursion only **after** the substitution, or it comes back.
:::

:::machine{#mv-both-kinds spec="cd-03-ex-both-kinds" depth="quick"}
:::
::::

::::example{#ex-uncover view="row" level="gate" title="First uncover it" adds="hidden left recursion behind an ε-rule" depth="quick"}
Remove the left recursion from `S → A S b |⁠ c`, `A → a |⁠ ε`.

:::step{why="A can vanish. Write the rule once with A and once without it, and drop A → ε."}
`S → A S b |⁠ S b |⁠ c`, `A → a`
:::

:::step{why="Now the recursion is visible: tail b, ends A S b and c."}
`S → A S b S' |⁠ c S'`, `S' → b S' |⁠ ε`
:::

:::answer
These rules with `A → a`. The method above assumes that nothing hides behind ε, so remove such ε-rules first.
:::

:::machine{#mv-uncover spec="cd-03-ex-uncover" depth="quick"}
:::
::::

:::note{#note-98 title="1998: how few rules?" depth="quick"}
The usual method gives 7 rules, the accepted answer. `S → b |⁠ b d T |⁠ T`, `T → c T |⁠ a d T |⁠ a` makes
the same strings with 6.
:::

:::pyq{id="cse-1998-a-58-b" view="row" title="With as few rules as possible" tests="trick-cut-loop" depth="quick"}
:::
:::practice{id="nx-cd-03-03-q05" view="row" title="After the substitution" depth="quick"}
:::

## Left factoring

**Picture it:** two bus lines run the same way for five stops and then part. You need not decide at your door. Take either for five stops, and decide where they part. Left factoring moves the decision to that stop.

**Spot it:** two rules of one variable start with the same symbols.

The parser sees `id` and both rules fit. Do not choose yet. Write the common start once and let a
new variable choose **behind** it.

:::machine{#fig-factor spec="cd-03-factor" depth="quick"}
:::

**Rule:** `A → α β |⁠ α γ` becomes `A → α A'` and `A' → β |⁠ γ`. Take the longest common start, and
repeat until no two rules of a variable begin alike.

::::example{#ex-three-uses level="medium" title="Name, assignment or call" depth="quick"}
Left-factor `S → id = E |⁠ id ( E ) |⁠ id`.

:::step{why="All three rules start with id and share nothing more."}
`S → id S'`
:::

:::step{why="Write what is left of each rule. The third has nothing left."}
`S' → = E |⁠ ( E ) |⁠ ε`
:::

:::answer
`S → id S'`, `S' → = E |⁠ ( E ) |⁠ ε`. The second token decides.
:::
::::

:::trick{#trick-same-start title="Compare first symbols, one variable at a time" depth="quick"}
List only the first symbol of each rule of a variable. A symbol that appears twice needs factoring.

- **Works when:** the rules start with tokens.
- **Fails when:** the common token hides in a variable. In `S → A b |⁠ a e`, `A → a c |⁠ d` the lists are `A, a` and `a, d`, but S can start with a in both rules.
- **Example:** `T → id |⁠ id [ num ]`: id twice.
:::

::::example{#ex-factor-list view="row" level="easy" title="One start, three endings" adds="a rule that is only the common start" depth="quick"}
Left-factor `S → a b |⁠ a c S |⁠ a`.

:::step{why="Only a is common to all."}
`S → a S'`
:::

:::step{why="The third rule leaves nothing behind a."}
`S' → b |⁠ c S |⁠ ε`
:::

:::answer
`S → a S'`, `S' → b |⁠ c S |⁠ ε`
:::

:::machine{#mv-factor-list spec="cd-03-ex-factor-list" depth="quick"}
:::
::::

::::example{#ex-factor-eps view="row" level="medium" title="Two rounds" adds="factoring the new variable again" depth="quick"}
Left-factor `T → id |⁠ id [ num ] |⁠ id [ num ] [ num ]`.

:::step{why="All three share id."}
`T → id T'`, `T' → ε |⁠ [ num ] |⁠ [ num ] [ num ]`
:::

:::step{why="Two rules of T' share [ num ]."}
`T' → ε |⁠ [ num ] T''`, `T'' → ε |⁠ [ num ]`
:::

:::answer
Two rounds and two new variables. Check the new rules too, not only the given ones.
:::

:::machine{#mv-factor-eps spec="cd-03-ex-factor-eps" depth="quick"}
:::
::::

::::example{#ex-factor-hidden view="row" level="medium" title="A start hidden in a variable" adds="substituting before factoring" depth="quick"}
Must `S → A b |⁠ a e`, `A → a c |⁠ d` be factored?

:::step{why="The first symbols A and a look different."}
But A can start with a, so on token a both rules of S fit.
:::

:::step{why="Put A into S, and the common start is visible."}
`S → a c b |⁠ d b |⁠ a e` becomes `S → a S' |⁠ d b`, `S' → c b |⁠ e`.
:::

:::answer
**Yes**, after a substitution. [FIRST sets](lesson:first-follow) find this without trying.
:::

:::machine{#mv-factor-hidden spec="cd-03-ex-factor-hidden" depth="quick"}
:::
::::

::::example{#ex-factor-if view="row" level="gate" title="Factoring the if statement" adds="factoring that does not settle the choice" depth="quick"}
Left-factor `S → if S |⁠ if S else S |⁠ x`. Can one token now always choose?

:::step{why="The common start is if S."}
`S → if S S' |⁠ x`, `S' → else S |⁠ ε`
:::

:::step{why="An else can start S', or S' is ε and the else belongs to an outer if."}
On `else` both rules of S' still fit.
:::

:::answer
**No.** The grammar was ambiguous and still is. Factoring moves a choice, it does not remove one.
:::

:::machine{#mv-factor-if spec="cd-03-ex-factor-if" depth="quick"}
:::
::::

:::practice{id="nx-cd-03-03-q06" view="row" title="Factor until it stops" depth="quick"}
:::

## What can always be done to a grammar?

**Picture it:** a garage lists what it repairs on any car: brakes yes, lights yes, making it fly no. For grammars such a list exists too. It is worth knowing which wishes can always be granted, because exam statements like to promise too much.

**Spot it:** “which statements are true?”, “any context-free grammar can be converted …”

Each repair keeps one promise and no other. Choose one in the figure and see which answers change.

:::machine{#fig-promise spec="cd-03-promise" depth="quick"}
:::

**Rule:**

| For every context-free grammar | Possible? |
|---|---|
| Remove left recursion, or left-factor | Yes |
| Remove unit rules and useless variables | Yes |
| Remove **all** ε-rules | Only if ε is not in the language |
| Make it unambiguous, LL(1) or LR(1) | No |

::::example{#ex-statements level="gate" title="Three claims" depth="quick"}
True for every grammar? (1) Without left recursion it is LL(1). (2) Left factoring removes ambiguity. (3) Removing unit rules keeps the language.

:::step{why="One example against it is enough: E → id E', E' → + E E' | ε has two trees for one string."}
(1) is false.
:::

:::step{why="The factored if statement still has two trees."}
(2) is false.
:::

:::step{why="Each unit rule is replaced by the rules it leads to."}
(3) is true.
:::

:::answer
Only **(3)**.
:::
::::

:::trick{#trick-tiny title="Test every claim on S → a S b | ε" depth="quick"}
For a claim about “any grammar” try the smallest one that contains ε. It breaks every claim that forgets the empty string.

- **Works when:** the claim says “all ε-rules” or “every grammar in normal form”.
- **Fails when:** the claim says “except for ε”. Then it can be true, and this test says nothing.
- **Example:** “Every CFG has a grammar in Chomsky form without `S → ε`” is false.
:::

::::example{#ex-empty-left view="row" level="easy" title="ε cannot be thrown away" adds="why one ε-rule must stay" depth="quick"}
Remove the ε-rules from `S → a S b |⁠ ε`.

:::step{why="S can vanish, so write a S b once with S and once without."}
`S → a S b |⁠ a b`
:::

:::step{why="ε is in the language, and only an ε-rule can make it."}
Keep it at a new start: `S' → S |⁠ ε`.
:::

:::answer
One ε-rule stays, at a start variable that no right side uses.
:::

:::machine{#mv-empty-left spec="cd-03-ex-empty-left" depth="quick"}
:::
::::

::::example{#ex-units-gone view="row" level="medium" title="Unit rules removed" adds="how many rules a removal costs" depth="quick"}
Remove the unit rules from `E → E + T |⁠ T`, `T → T * F |⁠ F`, `F → id`. How many rules are left?

:::step{why="T passes on to F, whose rule is id."}
`T → T * F |⁠ id`
:::

:::step{why="E passes on to T and through T to F."}
`E → E + T |⁠ T * F |⁠ id`
:::

:::answer
$3 + 2 + 1 = 6$ rules, from 5. The language and the precedence stay, and the trees get shorter.
:::

:::machine{#mv-units-gone spec="cd-03-ex-units-gone" depth="quick"}
:::
::::

::::example{#ex-claims-three view="row" level="medium" title="One repair, two problems gone" adds="a repair that helps by accident" depth="quick"}
`S → A S |⁠ b`, `A → a |⁠ ε`. Remove the ε-rule. Is the new grammar still left recursive?

:::step{why="Written without A the rule is S → S, which adds nothing and is dropped."}
`S → A S |⁠ b`, `A → a`
:::

:::step{why="A no longer vanishes, so S cannot stand first."}
The hidden recursion is gone, and one token now chooses.
:::

:::answer
**No.** Here one repair fixed both, but only because the recursion was hidden behind ε.
:::

:::machine{#mv-claims-three spec="cd-03-ex-claims-three" depth="quick"}
:::
::::

::::example{#ex-not-enough view="row" level="gate" title="All repairs done, still not enough" adds="a clean grammar that no LL(1) parser can use" depth="quick"}
`S → a S a |⁠ b |⁠ ε` has no left recursion and no common start. Is it LL(1)?

:::step{why="S → a S a starts with a. S → ε fits when the token behind S comes, and that is an a too."}
On token `a` two rules fit.
:::

:::step{why="Such a string can also end in the middle, and one token cannot tell where the middle is."}
In `a a` the second `a` must close, in `a a a a` it must open.
:::

:::answer
**No**, although it is unambiguous. The two repairs are needed for LL(1), but they are **not enough**.
:::

:::machine{#mv-not-enough spec="cd-03-ex-not-enough" depth="quick"}
:::
::::

:::pyq{id="cse-2008-cs-50" view="row" title="Four statements about grammars" tests="trick-tiny" depth="quick"}
:::
:::practice{id="nx-cd-03-03-q07" view="row" title="What does the repair promise?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Left recursive: a variable can stand first in itself. Follow first symbols, and look behind ε.
- `A → A α |⁠ β` becomes `A → β A'`, `A' → α A' |⁠ ε`: ends first, then tails.
- Indirect: substitute until it is direct, then repair one variable of the loop.
- Common start: write it once and choose behind it. Repeat for the new variable.
- The strings stay, the grouping in the tree changes, and ambiguity stays.
- Both repairs are needed for LL(1) but do not promise it.
:::

Next: [write a grammar](lesson:write-a-grammar).
