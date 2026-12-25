---
id: write-a-grammar
subject: cd
chapter: grammars-for-parsing
title: Write a grammar for a language construct
order: 4
prerequisites: [precedence]
pyq_topics: [cd/parsing]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every grammar is compared with a description of its language on all short strings by _checks/cd/ch03_lessons.py, ch03_examples.py and ch03_tricks.py."
  - "PYQs: src/gate/questions.json (cd/parsing); every key derived again in _checks/cd/ch03_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, chapters 2 and 4; Jensen and Wirth, Pascal User Manual and Report."
updated: "2026-12-24"
---

Someone asks you: “What exactly is allowed in a parameter list?” You answer “names with commas between them”. Then come the questions. May it be empty? May a comma stand at the end? What about just one name?

So far you were given grammars and judged them. Now you write them. It is less about rules than about noticing what your own description left open.

:::why{#why-write-grammar}
- **The problem:** you invented a small language, or a new kind of statement. The parser needs its rules in a form without any gap.
- **The obvious way:** look at one example and write a rule that makes it.
- **Where it hurts:** a rule made from `int a, b;` may also accept `int a, ;` or refuse `int a;`. One example cannot show what must be refused.
- **The idea:** take the language apart into very few shapes you know (list, bracket, ladder), write each alone, and test with the smallest and the wrong strings too.
:::

:::viz{#story-list-viz spec="cd-story-list" mode="animate"}
:::

:::terms{#terms-write}
- **Construct:** one kind of thing in a language, such as a declaration or a loop.
- **Statement:** a line that does something, such as `x := 1`.
- **Block:** several statements packed into one, between `begin` and `end` or `{` and `}`.
- **Separator:** a sign **between** items. Three items have two commas.
- **Terminator:** a sign **after each** item. Three items have three semicolons.
:::

:::machine{#fig-lists spec="cd-03-lists" depth="quick"}
:::

After this lesson you can write a short grammar with one tree for each program, and find the option
that makes one string too many.

## Write your first grammar

The wish: declarations such as `int a;` and `int a, b, c;`. Go in four small steps.

1. **Describe it in words, with the borders.** The word int, then one or more names with commas between them, then a semicolon. Never zero names, never a comma at the end.
2. **Give each kind of thing a variable.** D is the whole declaration, L the list of names.
3. **Write each one alone.** `D → int L ;` is one line, because it uses L by name. For L say: a name, or a list with one more name behind a comma. `L → L , id | id`.
4. **Test it.** The smallest: `int id ;` comes out. One more: `int id , id ;` comes out. The mistake: for `int id , ;` a comma would need an id behind it, and no rule gives a comma without one. Refused, as it should be.

Now change one word of the wish: the list **may** be empty, as in `f()`. Is `L → L , id | id | ε` enough? Test it: L becomes `L , id`, and the inner L vanishes. Out comes `, id`, a list that starts with a comma.

So “empty” must be decided **once**, at the start, and not in every round: `P → L | ε` with the old L. That is why such a list needs two variables.

:::world{#world-write}
- **The JSON standard:** gives its whole grammar on one page. A comma after the last item is not allowed, and the grammar is where it says so.
- **Python, Rust and Go:** allow a comma after the last item of a list on several lines. One rule more, decided on purpose.
- **C against Pascal:** in C `;` ends most statements, in Pascal it stands between them. Two different list rules.
:::

## Which grammar generates this declaration?

**Picture it:** you test a new lock. That your own key opens it proves little. You also try a wrong key. A grammar that makes the example in the question has only passed the first test.

**Spot it:** two or four grammars and one example such as `int a[10][3];`.

Do not derive only the example: a wrong grammar often makes it too. Take the **smallest** string the
description allows, the next one, and one that must be refused.

:::machine{#fig-both spec="cd-03-both" depth="quick"}
:::

**Rule:** a grammar is right when it makes **every** string of the description and **no other**. Two
grammars can look different and make the same strings.

::::example{#ex-trailing level="medium" title="A comma too many" depth="quick"}
A declaration is `int` with one or more names. Does `D → int L ;`, `L → id , L |⁠ ε` generate it?

:::step{why="Each name brings a comma, and the list ends with ε."}
Smallest string: `int ;`. It has no name.
:::

:::step{why="One use of L → id , L, then ε."}
Next string: `int id , ;`. The comma is left over, and `int id ;` is never made.
:::

:::answer
**No**, it is wrong in both directions. `L → id , L |⁠ id` is right.
:::
::::

:::trick{#trick-smallest title="Smallest, one more, and one to refuse" depth="quick"}
Test three strings: the smallest, the smallest with one more item, and the most likely mistake (a comma at the end, an empty bracket).

- **Works when:** a grammar fails one of them. It is out.
- **Fails when:** all three pass and the rules have more cases. `D → int id ; |⁠ int id , id ;` passes them and stops at two names.
- **Example:** `A → A , id |⁠ ε`: the smallest is ε, then `, id`. Out.
:::
:::trick{#trick-one-round title="What does one more round add?" depth="quick"}
Take the recursive rule and read what one use adds, and at which end. Then see how it stops.

- **Works when:** there is one recursive variable. Rounds plus ending give every string.
- **Fails when:** the ending already holds an item and you count one too few. `E → E [ num ] |⁠ [ num ]` with 2 rounds has 3 sizes.
- **Example:** `L → id , L |⁠ id`: each round adds `id ,` in front, and it stops with `id`.
:::

::::example{#ex-init view="row" level="easy" title="An optional value" adds="an optional part that belongs together" depth="quick"}
`int id ;` and `int id = num ;` are allowed. G1: `D → int id V ;`, `V → = num |⁠ ε`. G2: `D → int id = V ;`, `V → num |⁠ ε`. Which is right?

:::step{why="Without a value the = must go as well."}
G2 writes `=` always, so it cannot make `int id ;`.
:::

:::step{why="With V → ε it stops behind the =."}
G2 makes `int id = ;`, which is not allowed.
:::

:::answer
Only **G1**. What is optional together stands in one rule together.
:::

:::machine{#mv-init spec="cd-03-ex-init" depth="quick"}
:::
::::

::::example{#ex-stars view="row" level="easy" title="Stars in front" adds="the side on which a rule repeats" depth="quick"}
A pointer has stars in front of its name: `int * * id ;`. G1: `P → * P |⁠ id`. G2: `P → P * |⁠ id`. Which is right?

:::step{why="Each round writes one star before P."}
G1: `id`, `* id`, `* * id`, …
:::

:::step{why="Each round writes one star behind P."}
G2: `id`, `id *`, `id * *`, …
:::

:::answer
Only **G1**. Both make `int id ;`, so the smallest string alone does not settle it.
:::

:::machine{#mv-stars spec="cd-03-ex-stars" depth="quick"}
:::
::::

::::example{#ex-call view="row" level="medium" title="A call with or without arguments" adds="an empty list next to a list with commas" depth="quick"}
A call has zero or more names with commas between them. G1: `A → L |⁠ ε`, `L → L , id |⁠ id`. G2: `A → A , id |⁠ ε`. Which is right for `id ( A )`?

:::step{why="Both can choose ε."}
`id ( )` is made by both.
:::

:::step{why="G2 starts from ε and adds , id each time."}
G2 makes `id ( , id )` and never `id ( id )`.
:::

:::answer
Only **G1**. An empty list and a list with commas need **two** variables.
:::

:::machine{#mv-call spec="cd-03-ex-call" depth="quick"}
:::
::::

::::example{#ex-first-open view="row" level="gate" title="Only the first size may be missing" adds="a condition on the first item only" depth="quick"}
At least one dimension, and only the first size may be left out: `int id [ ] [ num ] ;`. G1: `D → int id F R ;`, `F → [ ] |⁠ [ num ]`, `R → [ num ] R |⁠ ε`. G2: `D → int id R ;`, `R → [ num ] R |⁠ [ ] R |⁠ ε`. Which is right?

:::step{why="F writes the first pair, with or without a number, and R only pairs with a number."}
G1 fits both conditions.
:::

:::step{why="R can write [ ] anywhere, and it can also write nothing."}
G2 makes `int id [ num ] [ ] ;` and `int id ;`.
:::

:::answer
Only **G1**. A special first item gets its own variable.
:::

:::machine{#mv-first-open spec="cd-03-ex-first-open" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-46" view="row" title="One array, two grammars" tests="trick-smallest,trick-one-round" depth="quick"}
:::
:::practice{id="nx-cd-03-04-q01" view="row" title="Which grammars are right?" depth="quick"}
:::
:::practice{id="nx-cd-03-04-q02" view="row" title="The shortest wrong string" depth="quick"}
:::

## Statements, blocks and expressions

**Picture it:** building with bricks of a few kinds. A wall has places for windows, and it does not care which window. A rule for `while` also has places: here an expression, there a statement. What those are is written once, somewhere else.

**Spot it:** “write a context-free grammar for this small language”, usually for 5 marks.

Name the kinds of things first, one variable each: a statement S, a list of statements L, an
expression E. Then write each kind alone, using the others by name.

:::machine{#fig-assemble spec="cd-03-assemble" depth="quick"}
:::

**Rule:** a block is a bracket with a list: `begin L end`. A list comes back on **one side**. An
expression is a ladder. Every other statement is its keywords with S, L or E between them.

::::example{#ex-function level="gate" title="A function with parameters" depth="quick"}
`int id ( … ) { … }` with zero or more parameters `int id`, commas between them, and zero or more statements `s`. Write the grammar.

:::step{why="Name the parts and leave them open."}
`F → int id ( P ) { L }`
:::

:::step{why="Commas stand between items, so an empty list needs its own rule."}
`P → Q |⁠ ε`, `Q → Q , int id |⁠ int id`
:::

:::step{why="Nothing stands between the statements, so one recursive rule and ε are enough."}
`L → L s |⁠ ε`
:::

:::answer
Four variables and 7 rules, with one tree for each function.
:::
::::

:::trick{#trick-between title="Between, or after each?" depth="quick"}
Look at the last statement of the example. No `;` behind it: `;` stands **between**, `L → L ; S |⁠ S`. A `;` behind it too: it belongs to the statement, `L → L S |⁠ S`.

- **Works when:** the example shows the end of a block.
- **Fails when:** an empty statement is allowed. Then `begin s ; end` is legal although `;` stands between.
- **Example:** `begin x := 1 ; y := 2 end`: between.
:::
:::trick{#trick-body title="The body is one statement" depth="quick"}
Write `while E do S`, never `while E do L`. If the body needs several statements, S becomes a block.

- **Works when:** the loop has no closing word.
- **Fails when:** it has one. In `repeat L until E` the two words are the bracket, so a list goes inside.
- **Example:** `while E do L` with `L → L ; S |⁠ S` gives `while e do s ; s` two trees.
:::

::::example{#ex-semicolons view="row" level="easy" title="Two styles of semicolon" adds="a separator against a terminator" depth="quick"}
Pascal writes `{ s ; s }` and C writes `{ s ; s ; }`. Write both lists.

:::step{why="One semicolon less than statements."}
Pascal: `L → L ; s |⁠ s`
:::

:::step{why="Each statement brings its own semicolon."}
C: `L → L s ; |⁠ s ;`
:::

:::answer
For `{ s }` only the first list works, for `{ s ; }` only the second.
:::

:::machine{#mv-semicolons spec="cd-03-ex-semicolons" depth="quick"}
:::
::::

::::example{#ex-loose-list view="row" level="easy" title="A list with two trees" adds="the most common ambiguous answer" depth="quick"}
A student writes `L → L ; L |⁠ s`. What is wrong?

:::step{why="L stands at both ends of the rule."}
`s ; s ; s` can be cut at either semicolon: two trees.
:::

:::step{why="Let one end be a single statement."}
`L → L ; s |⁠ s`
:::

:::answer
The strings are right, but the grammar is **ambiguous**. If the question says “unambiguous”, it costs marks.
:::

:::machine{#mv-loose-list spec="cd-03-ex-loose-list" depth="quick"}
:::
::::

::::example{#ex-repeat view="row" level="medium" title="repeat and until" adds="a loop that is its own bracket" depth="quick"}
Add `repeat … until e` to statements s. Several statements may stand inside. Is a block needed?

:::step{why="until marks the end of the body."}
A list can stand inside directly: `S → s |⁠ repeat L until e`
:::

:::step{why="The semicolon stands between."}
`L → L ; S |⁠ S`
:::

:::answer
**No.** `repeat s ; s until e` has one tree without begin and end.
:::

:::machine{#mv-repeat spec="cd-03-ex-repeat" depth="quick"}
:::
::::

::::example{#ex-condition view="row" level="gate" title="Conditions inside statements" adds="two ladders in one language" depth="quick"}
Statements `id = E` and `if C S`. E has only `+`, from the left. C is one comparison `<` of two sums. Write the grammar.

:::step{why="A condition is not an expression here, so it gets its own variable."}
`S → id = E |⁠ if C S`
:::

:::step{why="+ is stronger than <, so E stands below C."}
`C → E < E`, `E → E + id |⁠ id`
:::

:::answer
`a < b < c` is refused, because C never comes back.
:::

:::machine{#mv-condition spec="cd-03-ex-condition" depth="quick"}
:::
::::

:::machine{#task-declaration spec="cd-03-write-declaration" depth="quick"}
:::

:::pyq{id="cse-1997-b-67" view="row" title="A subset of Pascal" tests="trick-body,trick-between,fig-assemble" depth="quick"}
:::
:::pyq{id="cse-1993-ii-c-25" view="row" title="Assignment, for loop and block" tests="trick-body,trick-between" depth="quick"}
:::
:::practice{id="nx-cd-03-04-q03" view="row" title="Which program is accepted?" depth="quick"}
:::
:::practice{id="nx-cd-03-04-q04" view="row" title="Which block has one tree?" depth="quick"}
:::

## No redundant brackets

**Picture it:** a coat you wear in summer. Take it off, and if nothing changes, you did not need it. A pair of brackets is tested in the same way: remove it, and look whether the tree changes.

**Spot it:** “redundant parentheses”, “which brackets can be removed?”

A pair of brackets is **redundant** when the operators are done in the same order without it. So take
the pair away and see who grabs the operands.

:::machine{#fig-brackets spec="cd-03-brackets" depth="quick"}
:::

**Rule:** a pair is needed only if the last operator **inside** it is weaker than a neighbour
outside, or equal to it on the wrong side. For a left associative operator the wrong side is its right.

::::example{#ex-three-pairs level="medium" title="Three pairs" depth="quick"}
School precedence. Which pairs are needed in `( a / b ) - ( c - ( d * e ) )`?

:::step{why="/ inside is stronger than − outside."}
`( a / b )`: not needed.
:::

:::step{why="− inside equals − outside, and it stands on its right."}
`( c - … )`: needed.
:::

:::step{why="* inside is stronger than − outside."}
`( d * e )`: not needed.
:::

:::answer
One pair is needed: `a / b - ( c - d * e )`.
:::
::::

:::trick{#trick-neighbours title="Compare with the two neighbours" depth="quick"}
Take the weakest operator inside the pair and the operators directly outside. Inside stronger than both: remove. Inside weaker than one: keep.

- **Works when:** the strengths differ.
- **Fails when:** they are equal. Then the side decides: `( a - b ) - c` needs no pair, `a - ( b - c )` does.
- **Example:** `( a + b ) * c`: + is weaker than *, so keep.
:::
:::trick{#trick-bracket-tests title="Three strings test a “no redundant brackets” grammar" depth="quick"}
Try `( id )`, `( ( id - id ) )` and `( id - id )`. All three must be refused.

- **Works when:** the grammar must allow only needed pairs. `F → ( E )` with E as start fails at once.
- **Fails when:** all are refused and you stop. Also check that a needed pair is still made: `id - ( id - id )`.
- **Example:** `F → ( E ) |⁠ id` makes `( id )`: out.
:::

::::example{#ex-around-all view="row" level="easy" title="Brackets around everything" adds="a pair with no neighbour outside" depth="quick"}
Which pairs are redundant in `( ( a * b ) + c )`?

:::step{why="Nothing stands outside the outer pair."}
The outer pair is redundant.
:::

:::step{why="* is stronger than +."}
The inner pair is redundant.
:::

:::answer
Both: `a * b + c`.
:::

:::machine{#mv-around-all spec="cd-03-ex-around-all" depth="quick"}
:::
::::

::::example{#ex-inside-weaker view="row" level="medium" title="Pair by pair" adds="a needed pair next to one that only changes the grouping" depth="quick"}
`*` is stronger, both left associative. Which pairs of `( a + b ) * ( c * d )` are redundant?

:::step{why="+ is weaker than *, so without the pair b * c would come first."}
`( a + b )` is needed.
:::

:::step{why="Without the pair the tree is ((a + b) * c) * d: another grouping."}
`( c * d )` changes the tree, though not the value for whole numbers.
:::

:::answer
**None**, if “redundant” is about the tree. For overflow or real numbers the grouping does matter.
:::

:::machine{#mv-inside-weaker spec="cd-03-ex-inside-weaker" depth="quick"}
:::
::::

::::example{#ex-same-side view="row" level="medium" title="The same operator on both sides" adds="how associativity decides" depth="quick"}
Which pair of `( a - b ) - ( c - d )` is redundant if `-` is left associative? And if it is right associative?

:::step{why="From the left, a − b is done first anyway."}
Left: the first pair is redundant, the second is needed.
:::

:::step{why="From the right, c − d is done first anyway."}
Right: the second pair is redundant, the first is needed.
:::

:::answer
Left: `a - b - ( c - d )`. Right: `( a - b ) - c - d`.
:::

:::machine{#mv-same-side spec="cd-03-ex-same-side" depth="quick"}
:::
::::

::::example{#ex-need-only view="row" level="gate" title="A grammar that refuses them" adds="writing the rule into the grammar" depth="quick"}
Change `E → E + T |⁠ T`, `T → T * F |⁠ F`, `F → ( E ) |⁠ id` so that only needed pairs are made.

:::step{why="A pair around id is never needed, so a bracket must hold an operator."}
Write `( E + T )` or `( T * F )` in place of `( E )`.
:::

:::step{why="As a factor on the left of *, only a sum needs a pair."}
`T → T * F |⁠ ( E + T ) |⁠ id`
:::

:::step{why="On the right of * a product needs one too."}
`F → ( E + T ) |⁠ ( T * F ) |⁠ id`
:::

:::step{why="Alone or beside + nothing needs a pair on the left. On the right of + stands T, which can hold a sum in a pair."}
`E → E + T |⁠ T * F |⁠ id`
:::

:::answer
These three lines. Each variable says what may stand there **without** a pair, and puts a pair around the rest.
:::

:::machine{#mv-need-only spec="cd-03-ex-need-only" depth="quick"}
:::
::::

:::note{#note-91 title="1991: more than one right answer" depth="quick"}
Other grammars do it too. Ours changes right sides only.
:::

:::pyq{id="cse-1991-b-10-b" view="row" title="The same for minus and divide" tests="ex-need-only,fig-brackets" depth="quick"}
:::
:::practice{id="nx-cd-03-04-q05" view="row" title="How many pairs are redundant?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Test a grammar with the smallest string, one more item, and one string it must refuse.
- An empty list and a list with commas need two variables.
- One variable for each kind of thing: statement, list, expression.
- `L → L ; S |⁠ S`: between. `L → L S |⁠ S`: each statement ends itself.
- A body is one statement; a block is a bracket with a list.
- A pair of brackets is needed when the operator inside is weaker, or equal on the wrong side.
:::

Next: [FIRST and FOLLOW](lesson:first-follow), the two sets every parser table is made of.
