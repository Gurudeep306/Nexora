---
id: ambiguity
subject: cd
chapter: grammars-for-parsing
title: Ambiguous grammars and the dangling else
order: 1
prerequisites: [phases]
pyq_topics: [cd/parsing]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every tree count, every shortest string and every repair is worked out by _checks/cd/ch03_lessons.py, ch03_examples.py and ch03_tricks.py."
  - "PYQs: src/gate/questions.json (cd/parsing, toc/cfg); every key derived again in _checks/cd/ch03_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, chapter 4; Cooper and Torczon, Engineering a Compiler, chapter 3."
updated: "2026-12-24"
---

“I saw the man with the telescope.” Who has the telescope? The words are clear and the sentence is correct, and still it says two things. Between people you simply ask back.

A compiler cannot ask back. It gets `8 - 3 - 2` and must produce one answer. This chapter is about writing rules so exact that every program has one meaning, and this lesson shows how rules can fail at that.

:::why{#why-ambiguity}
- **The problem:** the scanner delivers a row of words. The compiler must know which words belong together, or it calculates the wrong thing.
- **The obvious way:** describe the language in plain sentences. “An expression is a number, or two expressions with a minus between them.”
- **Where it hurts:** by this sentence `8 - 3 - 2` may be read as (8 - 3) - 2 = 3 or as 8 - (3 - 2) = 7. Both readings obey the rule.
- **The idea:** write the rules as a **grammar**, and check that every program can be built in only one way. If a program can be built in two, repair the rules.
:::

:::viz{#story-telescope-viz spec="cd-story-telescope" mode="animate"}
:::

:::terms{#terms-ambiguity}
- **Grammar:** a list of rules that builds all correct programs and nothing else.
- **Rule:** `E → E - E` reads “an E may be an E, a minus and another E”. A bar `|` means “or”.
- **Variable:** a name that still has to be replaced, such as `E`.
- **Token:** a finished word from the scanner, such as `id` or `-`. It is never replaced.
- **Derivation:** the replacements one after another, from the start variable to the finished row of tokens.
- **Parse tree:** the same thing as a picture. Each variable stands above what replaced it.
:::

:::machine{#fig-values spec="cd-03-two-values" depth="quick"}
:::

After this lesson you can prove a grammar ambiguous with one short string, and take the second tree
away without losing a string. Counting trees is taught in [parse trees and ambiguity](lesson:toc/ambiguity).

:::note{#words title="Two words" depth="quick"}
We say **variable** where exam papers write “non-terminal”, and **token** for a terminal: the scanner
hands the parser tokens such as `id`, `+` and `if`.
:::

## Build one string by hand

Take the two rules `E → E - E` and `E → num`, and build `8 - 3 - 2`.

1. Start with `E`. It must become something with a minus: `E - E`.
2. One of the two E's must bring the second minus. **Which one?** Nothing tells you.
3. Choose the left one: `E - E - E`, where the first two belong together. The numbers go in: (8 - 3) - 2 = **3**.
4. Go back and choose the right one. The row looks the same: `E - E - E`. But now the last two belong together: 8 - (3 - 2) = **7**.

The row of tokens is the same both times. The **tree** is different, and the machine calculates from the tree, lowest part first. So one line of code would have two values, depending on a choice nobody wrote down.

That is all “ambiguous” means: at some place the rules leave a choice open that changes the tree. The next section shows how to find such a string quickly.

:::world{#world-ambiguity}
- **C and Java:** their rules for `if` without `else` are written with care, so that an `else` has one owner.
- **`a - b - c` in every common language:** is defined to group from the left, exactly to close the choice you just met.
- **Yacc and Bison:** warn about “shift/reduce conflicts” when a grammar leaves such a choice open.
- **Maths notation:** people argue on the internet about `6 / 2(1 + 2)`, because no agreed rule says how strongly the missing `*` binds.
:::

## Find a string with two trees

**Picture it:** you suspect that a road sign can be read in two ways. You do not need to study all signs in the country.

Find **one** driver whom it sends to two places, and your point is proved. For a grammar that driver is one short string.

**Spot it:** “construct all parse trees”, “is the grammar ambiguous?”, “has two leftmost derivations”.

A grammar is **ambiguous** when one string has two parse trees. So one string is the whole proof.
Take a short one and cut it: which piece belongs to which variable of the first rule?

:::machine{#fig-two-trees spec="cd-03-two-trees" depth="quick"}
:::

**Rule:** two trees, two leftmost derivations and two rightmost derivations of a string are the same
proof. One leftmost and one rightmost derivation prove nothing: they can draw the same tree.

::::example{#ex-declaration level="easy" title="Two roads to one declaration" depth="quick"}
`D → T id |⁠ int id`, `T → int |⁠ float`. Which string has two parse trees?

:::step{why="Only the two rules of D give a choice for the same tokens."}
Compare `T id` with `int id`.
:::

:::step{why="T can become int, so both rules reach the same two tokens."}
`int id` comes from `D → T id` and from `D → int id`.
:::

:::answer
`int id`. The grammar is ambiguous although no variable is recursive. `float id` has one tree.
:::
::::

:::trick{#trick-cut title="Cut the string, do not draw" depth="quick"}
Write the first rule over the string and mark where its tokens can match. Keep the cuts whose pieces the variables can make.

- **Works when:** every piece has one tree. Then trees = cuts.
- **Fails when:** a piece has two trees itself: multiply.
- **Example:** `S → a S b S |⁠ b S a S |⁠ ε` on `b a b a`: the first S is ε or `a b`. Two cuts, two trees.
:::
:::trick{#trick-two-empty title="Two neighbours that can both vanish" depth="quick"}
Two variables side by side can both become ε and both make the token `t`. Then `t` alone has two trees: it belongs to the first or to the second.

- **Works when:** both can make the same token and ε.
- **Fails when:** they share no token. `S → A B`, `A → a A |⁠ ε`, `B → b B |⁠ ε` has one tree for every string.
- **Example:** `S → A A`, `A → a |⁠ ε`: the string `a` has two trees.
:::

::::example{#ex-count-cuts view="row" level="easy" title="In front first, or behind first" adds="two recursive rules whose order is free" depth="quick"}
`S → a S |⁠ S b |⁠ ε`. What is the shortest string with two parse trees?

:::step{why="ε needs S → ε, a needs one use of aS, and b one use of Sb."}
`ε`, `a` and `b` have one tree each.
:::

:::step{why="One rule writes the a, the other the b, and nothing says which comes first."}
`a b`: use `a S` and then `S b`, or `S b` and then `a S`.
:::

:::answer
`a b`, with 2 trees.
:::

:::machine{#mv-count-cuts spec="cd-03-ex-count-cuts" depth="quick"}
:::
::::

::::example{#ex-first-token view="row" level="easy" title="Every rule has its own first token" adds="how to argue that a grammar has one tree for each string" depth="quick"}
`S → a S b S |⁠ c`. Is it ambiguous?

:::step{why="One rule starts with a and the other with c."}
The next token of the string names the rule for every S.
:::

:::step{why="There is no step with a choice, so nothing can differ."}
Two different leftmost derivations cannot exist.
:::

:::answer
**No.** Different first tokens and no ε-rule: one tree for every string.
:::

:::machine{#mv-first-token spec="cd-03-ex-first-token" depth="quick"}
:::
::::

::::example{#ex-second-home view="row" level="medium" title="One b, two owners" adds="the dangling else without its keywords" depth="quick"}
`S → a S |⁠ a S b S |⁠ c`. How many trees has `a a c b c`?

:::step{why="The first token is a, and two rules start with a."}
Try both rules for the first `a`.
:::

:::step{why="Then the rest a c b c must come from S, with its own b."}
`S → a S`: the b belongs to the second a.
:::

:::step{why="Then the S before the b is a c."}
`S → a S b S`: the b belongs to the first a.
:::

:::answer
**2** trees. Read a as `if`, b as `else` and c as a statement: this is the dangling else.
:::

:::machine{#mv-second-home spec="cd-03-ex-second-home" depth="quick"}
:::
::::

::::example{#ex-index view="row" level="medium" title="What does the index belong to?" adds="an operator written behind its operand" depth="quick"}
`E → E + E |⁠ E [ E ] |⁠ id`. How many trees has `id + id [ id ]`?

:::step{why="The index can be written last, around the whole sum."}
`E → E [ E ]` at the top: it means `(id + id)[id]`.
:::

:::step{why="Or the sum is written last, and only its second part has an index."}
`E → E + E` at the top: it means `id + (id[id])`.
:::

:::answer
**2** trees. The brackets `[ ]` close the index, but nothing says what stands in front of them.
:::

:::machine{#mv-index spec="cd-03-ex-index" depth="quick"}
:::
::::

::::example{#ex-arguments view="row" level="gate" title="A harmless list with five trees" adds="ambiguity in a list, where the value does not change" depth="quick"}
`L → L , L |⁠ id`. How many trees has a list of four names? Does it matter?

:::step{why="Any of the three commas can be at the top. It leaves lists of 1 and 3, 2 and 2, or 3 and 1."}
$1 \cdot 2 + 1 \cdot 1 + 2 \cdot 1 = 5$
:::

:::step{why="All five trees hold the same names in the same order."}
The list means the same each time, but a parser still meets a choice at every comma.
:::

:::answer
**5** trees. The grammar is ambiguous, so it is not LL(1) and not LR(1). `L → L , id |⁠ id` repairs it.
:::

:::machine{#mv-arguments spec="cd-03-ex-arguments" depth="quick"}
:::
::::

:::machine{#task-find spec="cd-03-find-two" depth="quick"}
:::

:::pyq{id="cse-2026-1-cs-15" view="row" title="S → aSbS | bS | ε" tests="trick-cut,fig-two-trees" depth="quick"}
:::
:::pyq{id="it-2005-cs-83-1" view="row" title="Which string has a second tree?" tests="ex-arguments" depth="quick"}
:::
:::pyq{id="it-2005-cs-83-2" view="row" title="How many trees has it?" tests="ex-arguments" depth="quick"}
:::
:::pyq{id="cse-2002-b-70-a" view="row" title="All the trees of i + j * k" tests="trick-cut" depth="quick"}
:::
:::pyq{id="cse-2001-b-66-b" view="row" title="All the trees of abab" tests="trick-cut,fig-two-trees" depth="quick"}
:::
:::pyq{id="cse-1997-a-55-b" view="row" title="The smallest string with two trees" tests="fig-two-trees" depth="quick"}
:::
:::practice{id="nx-cd-03-01-q01" view="row" title="Which string proves it?" depth="quick"}
:::
:::practice{id="nx-cd-03-01-q02" view="row" title="Count the trees by cutting" depth="quick"}
:::

## Spot an ambiguous grammar at sight

**Picture it:** a doctor sees some illnesses from the doorway. The full examination comes only when the look says nothing. Ambiguous grammars also show themselves: a variable that can grow at both of its ends leaves open which end grew first.

**Spot it:** four small grammars, “which is/are ambiguous?”

Do not list strings for every option. Look at where a variable **comes back**. Three signs give a
grammar away:

1. It comes back at both ends of one rule: `S → S S`, `E → E + E`.
2. It comes back at the left end in one rule and at the right end in another: `S → a S |⁠ S b`.
3. It can turn back into itself: `A → B`, `B → A`.

:::machine{#fig-signs spec="cd-03-signs" depth="quick"}
:::

**Rule:** a sign on a **useful** variable means ambiguous. Useful: the start can reach it, and it can
finish as a string of tokens. No sign means “not decided yet”.

::::example{#ex-lists level="medium" title="Three grammars for one list" depth="quick"}
Which are ambiguous? I: `S → S ; S |⁠ x`. II: `S → x ; S |⁠ x`. III: `S → S ; x |⁠ x ; S |⁠ x`.

:::step{why="S stands at both ends of one rule."}
I is ambiguous: `x ; x ; x` can be cut at either semicolon.
:::

:::step{why="S comes back only at the right end."}
II has no sign. The number of x's says how often each rule is used: one tree.
:::

:::step{why="S comes back on the left in one rule and on the right in another."}
III is ambiguous: `x ; x` comes from both long rules.
:::

:::answer
**I and III.** All three make the same lists.
:::
::::

:::trick{#trick-signs title="Look only at the ends of the rules" depth="quick"}
Cover the middle of every rule. Does its own variable show at both ends, in one rule or in two? Then mark “ambiguous”.

- **Works when:** the variable is useful.
- **Fails when:** it never finishes. In `S → a |⁠ A`, `A → A b A` the sign is there, but A makes no string and `a` has one tree.
- **Example:** `S → S a S |⁠ b`: S at both ends, so `b a b a b` has two trees.
:::
:::trick{#trick-chain title="No sign: test the shortest strings and a chain" depth="quick"}
Test the two shortest strings, and one that uses the longest rule twice.

- **Works when:** one of them has two trees: a proof.
- **Fails when:** all have one tree. In `S → a a S |⁠ a a a S |⁠ b` the first double is `a a a a a b`.
- **Example:** `S → A B`, `A → a |⁠ a b`, `B → b c |⁠ c`: `a b c` has two trees.
:::

::::example{#ex-across-rules view="row" level="easy" title="Left in one rule, right in another" adds="the second sign, and its shortest witness" depth="quick"}
Is `S → 0 S |⁠ S 1 |⁠ 0 1` ambiguous? Give a string.

:::step{why="0 S grows at the right end of the rule, S 1 at the left end."}
The sign is there, and S is useful because of `0 1`.
:::

:::step{why="Use both growing rules once, in either order, around 0 1."}
`0 0 1 1` = `0 (0 1) 1`.
:::

:::answer
**Yes:** `0 0 1 1` has two trees.
:::

:::machine{#mv-across-rules spec="cd-03-ex-across-rules" depth="quick"}
:::
::::

::::example{#ex-useless-sign view="row" level="medium" title="The sign on a useless variable" adds="when the sign proves nothing" depth="quick"}
`S → b S |⁠ a |⁠ A`, `A → A c A`. Is it ambiguous? What if `A → d` is added?

:::step{why="Each A leaves two new A's and there is no rule to stop."}
A never becomes a string. So no parse tree uses A.
:::

:::step{why="Only S → b S | a is left, and b or a names the rule."}
As given: every string has one tree. **Not** ambiguous.
:::

:::step{why="Now A finishes, and it stands at both ends of its rule."}
With `A → d`: `d c d c d` has two trees.
:::

:::answer
No, and then yes. This is why the 1999 question below answers “not enough information”.
:::

:::machine{#mv-useless-sign spec="cd-03-ex-useless-sign" depth="quick"}
:::
::::

::::example{#ex-spread-sign view="row" level="medium" title="The sign spread over two variables" adds="following the ends through another variable" depth="quick"}
Is `E → T + E |⁠ T`, `T → T * E |⁠ id` ambiguous?

:::step{why="T → T * E starts with T and ends with E, and E → T turns that E into T."}
Follow the ends of `T * E`: T on the left, and T on the right through E.
:::

:::step{why="T at both ends is the first sign, spread over two rules."}
Test a chain of three: `id * id * id`.
:::

:::answer
**Yes.** Either `*` can be at the top. `T → T * id |⁠ id` closes the way back.
:::

:::machine{#mv-spread-sign spec="cd-03-ex-spread-sign" depth="quick"}
:::
::::

::::example{#ex-no-sign view="row" level="gate" title="No recursion, two trees" adds="an ambiguous grammar with no sign at all" depth="quick"}
Is `S → A B`, `A → a |⁠ a b`, `B → b c |⁠ c` ambiguous?

:::step{why="Nothing is recursive, so there is no sign. The language is finite, so list it."}
Four pairs: `a·bc`, `a·c`, `ab·bc`, `ab·c`.
:::

:::step{why="The b can end A or start B."}
`a·bc` and `ab·c` are both `a b c`.
:::

:::answer
**Yes:** `a b c`. For two variables side by side, ask whether a token can move over the border.
:::

:::machine{#mv-no-sign spec="cd-03-ex-no-sign" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-19" view="row" title="Which of the four is ambiguous?" tests="trick-signs,fig-signs" depth="quick"}
:::
:::pyq{id="cse-2003-cs-51" view="row" title="S → aSb | SS | ε" tests="trick-signs" depth="quick"}
:::
:::pyq{id="cse-1999-a-40" view="row" title="Recursive on the left and on the right" tests="ex-useless-sign" depth="quick"}
:::
:::practice{id="nx-cd-03-01-q03" view="row" title="Which are ambiguous?" depth="quick"}
:::
:::practice{id="nx-cd-03-01-q04" view="row" title="The shortest witness" depth="quick"}
:::

## The dangling else

**Picture it:** “If it rains, if you have time, call me, otherwise write.” When do you write: when it rains but you have no time, or when it does not rain?

The word “otherwise” hangs in the air, and in a program it hangs in the same place.

**Spot it:** a rule for `if` without `else` and one with it; “which if does the else belong to?”

Two ifs and one else: the else fits both. The grammar allows both trees, so the program has two
meanings.

:::machine{#fig-else spec="cd-03-else" depth="quick"}
:::

**Rule:** an else belongs to the **nearest if that has none**. In the grammar: between `if` and
`else` only a **matched** statement may stand, one in which every if already has its else.

:::definition{#def-matched term="Matched and open statements" depth="quick"}
`S → M |⁠ U`. Matched: `M → if M else M |⁠ x`. Open: `U → if S |⁠ if M else U`.
:::

::::example{#ex-count-readings level="gate" title="Three ifs, two elses" depth="quick"}
`S → if S |⁠ if S else S |⁠ x`. How many parse trees has `if if if x else x else x`?

:::step{why="Both elses stand after all three ifs, so each can reach every if."}
Two of the three ifs get an else.
:::

:::step{why="The first else must take the inner one of the two, or the pairs would cross."}
Which two are chosen fixes the whole tree: $\binom{3}{2} = 3$.
:::

:::answer
**3** trees. With the nearest-if rule one is left: the first if stays without an else.
:::
::::

:::trick{#trick-choose title="Choose the ifs that get an else" depth="quick"}
$k$ ifs in a row, then one statement, then $m$ elses: the number of trees is $\binom{k}{m}$.

- **Works when:** all ifs come before the first else.
- **Fails when:** an if stands behind the else. `if x else if x` has 2 ifs, 1 else and only 1 tree.
- **Example:** `if if if x else x` has $\binom{3}{1} = 3$ trees.
:::
:::trick{#trick-middle title="Check what stands between if and else" depth="quick"}
Look only at the part between `if` and `else`. Can it **end** with an if that has no else? Then a second tree is left.

- **Works when:** you follow every rule that ends with a statement.
- **Fails when:** you check only the `if` rules. `while S` ends with a statement too.
- **Example:** `if M else S` with `M → if M else M |⁠ x` is safe. `if S else S` is not.
:::

::::example{#ex-else-if view="row" level="easy" title="An else-if chain" adds="ifs and elses that leave no choice" depth="quick"}
How many trees has `if x else if x else x` with the ambiguous grammar?

:::step{why="Only one if stands before the first else."}
The first else belongs to the first if.
:::

:::step{why="The first if already has its else."}
The second else belongs to the second if.
:::

:::answer
**1** tree. An else-if ladder is safe. Only an if directly inside an if is dangerous.
:::

:::machine{#mv-else-if spec="cd-03-ex-else-if" depth="quick"}
:::
::::

::::example{#ex-three-ifs view="row" level="medium" title="One else, three homes" adds="what the program does in each reading" depth="quick"}
`if a then if b then if c then P else Q`. For a true, b false and c true, in which readings does Q run?

:::step{why="The else can join any of the three ifs."}
Three readings: else of a, of b or of c.
:::

:::step{why="a is true, so an else of a is skipped. b is false, so an else of b runs. An else of c is never reached, because b is false."}
Q runs only in the reading “else of b”.
:::

:::answer
In **one** of three readings. A real compiler takes the nearest if, c, so nothing runs.
:::

:::machine{#mv-three-ifs spec="cd-03-ex-three-ifs" depth="quick"}
:::
::::

::::example{#ex-while-between view="row" level="medium" title="A while between two ifs" adds="another statement that can stay open at its end" depth="quick"}
`S → while S |⁠ if S |⁠ if S else S |⁠ x`. How many trees has `if while if x else x`?

:::step{why="The body of the while is the last thing in it, so the while ends where its body ends."}
An else after the body can belong to the inner if.
:::

:::step{why="Or the while ends after x, and the else belongs to the outer if."}
Both readings use the same tokens.
:::

:::answer
**2** trees. A repair needs `while M` in M and `while U` in U.
:::

:::machine{#mv-while-between spec="cd-03-ex-while-between" depth="quick"}
:::
::::

::::example{#ex-end-if view="row" level="gate" title="Change the language instead" adds="a cure that changes the syntax, not only the grammar" depth="quick"}
`S → if S fi |⁠ if S else S fi |⁠ x`. Is it ambiguous? Is it a repair of the old grammar?

:::step{why="Each if is closed by its own fi, as an opening bracket by a closing one."}
The parser always knows to which if an else belongs. One tree for each string.
:::

:::step{why="Every if statement now ends with fi, so the old program if x is not in the language."}
The language changed, so it is another language and not a repair.
:::

:::answer
Not ambiguous, but **no repair** of the old grammar. Ada and the Unix shell chose this way.
:::

:::machine{#mv-end-if spec="cd-03-ex-end-if" depth="quick"}
:::
::::

:::machine{#task-unmatched spec="cd-03-write-unmatched" depth="quick"}
:::

:::pyq{id="cse-1996-a-35" view="row" title="Why is if-then-else ambiguous?" tests="fig-else,trick-choose" depth="quick"}
:::
:::practice{id="nx-cd-03-01-q05" view="row" title="How many readings?" depth="quick"}
:::

## What repairing changes, and what it does not

**Picture it:** a sign says “Exit left or right to the same hall”. You repair it by removing one arrow, not by closing the hall. Everyone still arrives. Only the doubt is gone. A repaired grammar must also let every old program through.

**Spot it:** “the disambiguated version of G”, “an equivalent unambiguous grammar”.

A repair removes trees, never strings.

:::machine{#fig-same spec="cd-03-same-strings" depth="quick"}
:::

**Rule:** L(repaired) = L(given), with one tree for each string.

::::example{#ex-is-repair level="medium" title="Which one is a repair?" depth="quick"}
Repair `S → a S |⁠ S a |⁠ a`. Is I: `S → a S |⁠ a` right? Is II: `S → a a S |⁠ a`?

:::step{why="I adds one a at a time. The number of a's fixes the tree."}
I makes the same strings with one tree each.
:::

:::step{why="II adds two a's at a time, so it makes only odd lengths."}
II loses `a a`, which the given grammar makes.
:::

:::answer
Only **I**. II has one tree per string too, but for another language.
:::
::::

:::trick{#trick-three-strings title="Test the shortest, the next and a chain" depth="quick"}
Given two grammars and “equivalent?”: compare the shortest string, the next one, and a chain with three operators or items.

- **Works when:** one grammar misses a string.
- **Fails when:** they part later. `E → id - id - id |⁠ id - id |⁠ id` stops there.
- **Example:** `L → L ; s |⁠ s` and `L → s ; L |⁠ ε`: `s` is in the first only.
:::

:::trap{#trap-generator title="A parser generator can choose for you" depth="quick"}
With a line such as `%left '+'` Yacc picks one tree. The **grammar** stays ambiguous.
:::

::::example{#ex-lost-empty view="row" level="easy" title="The empty string is lost" adds="ε as the string that goes missing" depth="quick"}
`S → S S |⁠ a |⁠ ε`. A student writes `S → a S |⁠ a`. Is it a repair?

:::step{why="The given grammar has S → ε."}
Shortest string first: ε is in the language.
:::

:::step{why="Each rule of the student writes at least one a."}
The new grammar cannot make ε.
:::

:::answer
**No.** `S → a S |⁠ ε` is right: any number of a's, one tree each.
:::

:::machine{#mv-lost-empty spec="cd-03-ex-lost-empty" depth="quick"}
:::
::::

::::example{#ex-nested-pairs view="row" level="medium" title="Pairs, repaired" adds="repairing S → S S with one rule" depth="quick"}
Repair `S → S S |⁠ a S b |⁠ ε`.

:::step{why="S → S S lets a row of pairs be grouped in any way."}
See what a string is: a row of pairs `a … b`, with pairs inside.
:::

:::step{why="Name the first pair, then the rest of the row. Now nothing is left to choose."}
`S → a S b S |⁠ ε`
:::

:::answer
`S → a S b S |⁠ ε`. For `a b a b` the first a must close at the first b.
:::

:::machine{#mv-nested-pairs spec="cd-03-ex-nested-pairs" depth="quick"}
:::
::::

::::example{#ex-two-repairs view="row" level="gate" title="Two repairs, two meanings" adds="equal languages with different values" depth="quick"}
`E → E - E |⁠ N`. I: `E → E - N |⁠ N`. II: `E → N - E |⁠ N`. Which are repairs? What is `7 - 3 - 1`?

:::step{why="Both make one or more numbers with minus signs between them, with one tree each."}
Both are repairs: L(I) = L(II) = L(G).
:::

:::step{why="I builds from the left, II from the right."}
I gives (7 − 3) − 1 = 3. II gives 7 − (3 − 1) = 5.
:::

:::answer
Both are repairs, but only **I** means what C means.
:::

:::machine{#mv-two-repairs spec="cd-03-ex-two-repairs" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-9" view="row" title="A grammar and its repaired version" tests="fig-same" depth="quick"}
:::
:::practice{id="nx-cd-03-01-q06" view="row" title="Which is a repair?" depth="quick"}
:::

:::note{#no-algorithm title="Not always possible" depth="quick"}
No algorithm decides ambiguity for every grammar, and a few languages have no repair.
:::

:::summary{#summary title="On one screen" depth="quick"}
- One string with two parse trees proves ambiguity. Compare leftmost with leftmost.
- Cut the string at the first rule. Each cut with legal pieces starts a tree.
- Signs: a useful variable at both ends of a rule, left in one rule and right in another, or turning into itself.
- An else belongs to the nearest if that has none. Between if and else only a matched statement.
- A repair keeps the language and leaves one tree for each string.
:::

Next: [precedence and associativity](lesson:precedence).
