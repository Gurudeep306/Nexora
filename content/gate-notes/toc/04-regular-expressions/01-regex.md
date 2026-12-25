---
id: regex
subject: toc
chapter: regular-expressions
title: Read, write and compare expressions
order: 1
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 45
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every expression, count and machine is worked out by _checks/toc/ch04_lessons.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch04_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 1.3."
updated: "2026-12-22"
---

At a tea stall you hear orders all day: “one tea and a biscuit”, “one coffee”, “one tea and three biscuits”. Every order is different, and still you could write
all of them on one line: *a tea or a coffee, then any number of biscuits.*

:::why{#why-regex}
- **The problem:** you want to tell a computer which strings you mean: all phone numbers, all file names ending in `.pdf`.
- **The obvious way:** draw a finite automaton, as in the last chapters.
- **Where it hurts:** nobody can type a drawing into a search box. And even a simple rule needs many circles and arrows.
- **The idea:** write the strings as a **recipe on one line**. Three words are enough for it: *or*, *then*, *again*. It says exactly as much as a finite automaton can, no more and no less.
:::

:::viz{#story-tea-viz spec="toc-04-story-tea" mode="animate"}
:::

:::terms{#terms-regex}
- **Union $r+s$, “or”:** one from here or one from there. It has nothing to do with adding numbers.
- **Concatenation $rs$, “then”:** first something from r, straight after it something from s.
- **Star, “again”:** $r^*$ is r as often as you like, also not at all.
- **To match, to make:** an expression *makes* a string if some way through the recipe writes it. We also say the string *matches*.
- **Free part:** a piece such as $(0+1)^*$ that can make anything, so it asks for nothing.
- **Witness:** one string that proves two expressions differ.
:::

:::world{#world-regex}
- **Search in editors and terminals:** `grep` and the search box with “regex” switched on take exactly such recipes, in another spelling.
- **Forms on the web:** an input field can carry a `pattern`, and the browser refuses text that does not match.
- **Compilers:** names, numbers and keywords of a language are described by expressions.
- **Careful:** many programming tools add extras, such as “the same word again”. Those go beyond what this lesson and a finite automaton can do.
:::

## Three operations

Start with the stall. Write t for tea, c for coffee, b for a biscuit:

- *A tea or a coffee* is $t+c$. It makes `t` and `c`.
- *Then a biscuit* is $(t+c)b$. It makes `tb` and `cb`.
- *Any number of biscuits* is $(t+c)b^*$. It makes `t`, `tb`, `tbb`, `cbbb`, and so on without end.

One line for infinitely many orders. All expressions are built like this, from small to large.

An expression is built from single symbols with three operations: **union** $+$, **concatenation**
(one after the other) and **star** $*$.

:::regex{#fig-operators spec="toc-04-operators" depth="quick"}
:::

:::definition{#regex-def term="Regular expression" depth="quick"}
$\varnothing$, $\varepsilon$ and every symbol are expressions. If $r$ and $s$ are expressions, so are
$(r+s)$, $(rs)$ and $r^*$. Star binds first, then concatenation, then union, so $a+bc^*$ means
$a+(b(c^*))$. Some papers write $\cup$ or $\mid$ for $+$, and $r^+$ for $rr^*$.
:::

**Why does the order of binding matter?** In $ab^*$ only the b repeats: `a`, `ab`, `abb`. In $(ab)^*$ the pair repeats: $\varepsilon$, `ab`, `abab`. One pair of
brackets makes two different languages.

Star means zero or more rounds, and **each round may choose again**. So $(a+b)^*$ makes `ab`, but
$a^*+b^*$ does not.

## Which language is this?

**Picture it:** a form with fixed words and empty lines: “Dear ____, I ____ you ____ tomorrow.” Whatever is written on the lines, the fixed words are always there. They tell
you what kind of letter it is.

**Spot it:** one expression and four sentences that describe it.

Cross out the parts that make anything, such as $(0+1)^*$. **What is left is the condition.** Then test
your sentence on the shortest strings.

For $(0+1)^*00(0+1)^*$: both ends are free, and `00` in the middle is fixed. So it says “somewhere there is a `00`”. For $(0+1)^*00$ the free part behind is missing. Now `00` must be the end.

:::regex{#fig-read spec="toc-04-read" depth="quick"}
:::

::::example{#ex-read level="easy" title="Fixed symbols between free parts" depth="quick"}
Describe $(0+1)^*1(0+1)^*0$ in words.

:::step{why="Free parts say nothing, so only the fixed symbols matter."}
A fixed 1 somewhere, and a fixed 0 at the very end.
:::

:::step{why="The shortest string shows whether the fixed parts may touch."}
With both free parts empty you get `10`.
:::

:::answer
All strings that contain a 1 and end with 0.
:::
::::

:::trick{#trick-shortest title="Shortest string first" depth="quick"}
Let every star run zero times. The string that is left must fit the sentence. If it does not, drop the sentence.

- **Works when:** the sentences differ on short strings.
- **Fails when:** two sentences agree there. `00` fits “exactly two 0s” and “at least two 0s”. Then a longer string, `000`, decides.
- **Example:** $(0+1)^*1(0+1)^*0$ leaves `10`, so “at least two 1s” is wrong at once.
:::

::::example{#ex-read-order view="row" level="easy" title="A fixed order of stars" adds="two stars in a row fix an order" depth="quick"}
Describe $a^*b^*$ in words.

:::step{why="Two stars one behind the other fix an order. Nothing can come back."}
First all a's, then all b's.
:::

:::step{why="Behind the first b only more b's can follow."}
No b stands directly before an a, so `ba` never appears.
:::

:::answer
All strings without `ba` inside. $\varepsilon$, `aa` and `b` belong to it, because either star may be empty.
:::

:::regex{#fig-read-order spec="toc-04-ex-read-order" depth="quick"}
:::
::::

::::example{#ex-read-pairs view="row" level="medium" title="Two at a time" adds="a star can count: one round writes two of a symbol" depth="quick"}
Describe $b^*(ab^*ab^*)^*$ in words.

:::step{why="One round of the outer star writes two fixed a's, and each inner star adds only b's."}
Each round brings exactly two a's, and any number of b's.
:::

:::step{why="Any number of rounds means any multiple of that count."}
0, 2, 4, … a's. The $b^*$ in front lets b's come before the first a.
:::

:::answer
All strings with an even number of a's, also none.
:::

:::regex{#fig-read-pairs spec="toc-04-ex-read-pairs" depth="quick"}
:::
::::

::::example{#ex-read-length view="row" level="medium" title="Pairs of free symbols" adds="free symbols still fix the length" depth="quick"}
Describe $((a+b)(a+b))^*a$ in words.

:::step{why="A round writes two free symbols, so it says nothing about which ones."}
The star part makes every string of even length.
:::

:::step{why="The star part has even length, and the fixed a behind it adds one symbol."}
Even length plus one a at the end.
:::

:::answer
All strings of odd length that end with a.
:::

:::regex{#fig-read-length spec="toc-04-ex-read-length" depth="quick"}
:::
::::

::::example{#ex-read-follow view="row" level="gate" title="What must follow a 1?" adds="a block ties one symbol to the next" depth="quick"}
Describe $(0+10)^*$ in words.

:::step{why="A 1 exists only inside the block `10`."}
Every 1 brings a 0 directly behind it.
:::

:::step{why="The reverse needs a proof too: every such string must split into the two blocks."}
Cut `10` at each 1. Everything left is a single 0.
:::

:::answer
All strings in which every 1 is directly followed by a 0. So no `11`, and the last symbol is not 1.
:::

:::regex{#fig-read-follow spec="toc-04-ex-read-follow" depth="quick"}
:::
::::

::::example{#ex-read-short view="row" level="gate" title="The extra + a" adds="why some answers carry an extra short string" depth="quick"}
Why does $a(a+b)^*a + a$ need its last part?

:::step{why="The first part writes two fixed a's, so its shortest string has length 2."}
It makes every string of length 2 or more that starts and ends with a.
:::

:::step{why="The first part always writes two separate a's, so it misses the string of length 1."}
`a` starts with a and ends with a, but one symbol cannot fill two places.
:::

:::answer
The language is “starts and ends with a”, and the $+\,a$ adds the one string of length 1.
:::

:::regex{#fig-read-short spec="toc-04-ex-read-short" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-15" view="row" title="Two fixed 0s" tests="ex-read,fig-read" depth="quick"}
:::
:::pyq{id="it-2008-it-5" view="row" title="Exactly two 1s" tests="ex-read" depth="quick"}
:::
:::pyq{id="it-2005-cs-5" view="row" title="Finite or infinite?" tests="fig-operators" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q01" view="row" title="What does it avoid?" depth="quick"}
:::

## Write one for a condition

**Picture it:** you explain a necklace over the phone. You do not list all beads. You say “first some blue ones, then again and again a red one with a white one behind it”.

**Spot it:** “which expression represents the set of all strings with…”

Take one long string from the language. Cut it at the symbol the condition talks about. Each kind of
block becomes one piece, and a repeating block gets the star.

**By hand, “an even number of 1s”.** Take `0010110010`. What happens between the 1s? They come in pairs: first `1`, some 0s, then `1`. So the blocks are

- a lone `0`, and
- a pair of 1s with 0s between them: $10^*1$.

Any order, any number of blocks: $(0+10^*1)^*$.

:::regex{#fig-write spec="toc-04-write" depth="quick"}
:::

:::trap{#trap-lost title="A wrong option loses one short string" depth="quick"}
Options often miss strings that start with 0, end with 0, or have no 1 at all. Test $\varepsilon$, `0`,
`1`, `01` and `10` on every option.
:::

::::example{#ex-write level="medium" title="Every a is followed by bb" depth="quick"}
Write an expression over $\{a,b\}$ in which every a is directly followed by two b's.

:::step{why="Every a must bring its own two b's, and other b's are free."}
A block is a lone b, or an a that brings its two b's: `abb`.
:::

:::step{why="Blocks may come in any order, so each round chooses again."}
Union inside, star outside.
:::

:::answer
$(b+abb)^*$. It makes $\varepsilon$, `b` and `abb`, and it cannot make `ab`.
:::
::::

:::trick{#trick-glue title="Glue the demand to its symbol" depth="quick"}
If every a needs something beside it, make one block of both. Then star the union of that block and the free symbols.

- **Works when:** every a has the same demand, and it is met on one side.
- **Fails when:** the last a is excused. For “no two a's together”, $(b+ab)^*$ loses `a`. Add $(\varepsilon+a)$ at the end.
- **Example:** every 1 has a 0 directly before it: $(0+01)^*$.
:::

:::trick{#trick-how-many title="Exactly, at least, at most" depth="quick"}
Start from “exactly two a's”: $b^*ab^*ab^*$. For “at least”, make the gaps $(a+b)^*$. For “at most”, write each a as $(\varepsilon+a)$.

- **Works when:** the condition counts one symbol up to a fixed number.
- **Fails when:** it asks for a remainder. An even number of a's needs a star over pairs: $(b+ab^*a)^*$.
- **Example:** at most one a is $b^*(\varepsilon+a)b^*$.
:::

:::table{#patterns title="Patterns to know on sight" depth="quick"}
| Strings over $\{0,1\}$ that… | Expression |
|:--|:--|
| end with 01 | $(0+1)^*01$ |
| do not contain 01 | $1^*0^*$ |
| have no two 1s together | $(0+10)^*(\varepsilon+1)$ |
| have exactly two 1s | $0^*10^*10^*$ |
| have an even number of 1s | $(0+10^*1)^*$ |
| have length divisible by 3 | $((0+1)(0+1)(0+1))^*$ |
| have 1 as third symbol from the end | $(0+1)^*1(0+1)(0+1)$ |
| start and end with the same symbol | $0+1+0(0+1)^*0+1(0+1)^*1$ |
:::

::::example{#ex-write-ends view="row" level="easy" title="Fix both ends" adds="two demands at two places, with a free middle" depth="quick"}
Write an expression over $\{a,b\}$ for “starts with a and ends with b”.

:::step{why="Two symbols are fixed at two different places."}
Write them down: a in front and b behind.
:::

:::step{why="Nothing is said about the middle."}
The middle is free: $(a+b)^*$.
:::

:::answer
$a(a+b)^*b$. The shortest string is `ab`.
:::

:::regex{#fig-write-ends spec="toc-04-ex-write-ends" depth="quick"}
:::
::::

::::example{#ex-write-second-last view="row" level="easy" title="A place counted from the end" adds="a place counted from the end needs free symbols behind it" depth="quick"}
Write an expression for “the second symbol from the end is 0”.

:::step{why="The second symbol from the end has exactly one symbol behind it."}
0, then one free symbol: $0(0+1)$.
:::

:::step{why="In front of it anything may stand."}
$(0+1)^*$ goes first.
:::

:::answer
$(0+1)^*0(0+1)$. For the n-th symbol from the end, $n-1$ free symbols stand behind.
:::

:::regex{#fig-write-second-last spec="toc-04-ex-write-second-last" depth="quick"}
:::
::::

::::example{#ex-write-at-most view="row" level="medium" title="At most two 1s" adds="“at most” means a symbol that may be missing" depth="quick"}
Write an expression for “at most two 1s”.

:::step{why="“At most two” is “exactly two” with some of the 1s left out."}
$0^*\,1\,0^*\,1\,0^*$, and each 1 may be missing.
:::

:::step{why="“May be missing” is a union with $\varepsilon$."}
Replace each 1 by $(\varepsilon+1)$.
:::

:::answer
$0^*(\varepsilon+1)0^*(\varepsilon+1)0^*$
:::

:::regex{#fig-write-at-most spec="toc-04-ex-write-at-most" depth="quick"}
:::
::::

::::example{#ex-write-one-ab view="row" level="gate" title="Exactly one ab" adds="count the changes, not the symbols" depth="quick"}
Write an expression for the strings over $\{a,b\}$ that contain `ab` exactly once.

:::step{why="Each `ab` is a change from a's to b's. Only one such change is allowed."}
The string has a's, then b's, with at least one of each: $aa^*bb^*$.
:::

:::step{why="Before it b's are allowed, and after it a's, because `ba` is free."}
b's in front, a's behind.
:::

:::answer
$b^*aa^*bb^*a^*$. Test: `bab` and `aba` are in, `abab` is out.
:::

:::regex{#fig-write-one-ab spec="toc-04-ex-write-one-ab" depth="quick"}
:::
::::

::::example{#ex-write-both view="row" level="gate" title="At least one of each" adds="“both appear” becomes one place where the string changes" depth="quick"}
Write an expression for the strings over $\{a,b\}$ that contain an a and a b.

:::step{why="If both symbols appear, the string changes from one to the other somewhere."}
`ab` or `ba` stands somewhere inside.
:::

:::step{why="Around that place everything is free."}
$(a+b)^*$ on both sides.
:::

:::answer
$(a+b)^*(ab+ba)(a+b)^*$. No counting is needed.
:::

:::regex{#fig-write-both spec="toc-04-ex-write-both" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-7" view="row" title="Odd number of 1s" tests="fig-write,trap-lost" depth="quick"}
:::

:::note{#note-2020 title="About GATE 2020" depth="quick"}
As printed, no option is perfect. D makes only strings with an odd number of 1s, but it cannot make
`01`. B misses `10`, C misses `01`, and A makes `1111`, which has an even number. D is the accepted key.
:::
:::pyq{id="cse-2016-1-cs-18" view="row" title="Both 00 and 11" tests="ex-write" depth="quick"}
:::
:::pyq{id="cse-2010-cs-39" view="row" title="Even number of 1s" tests="fig-write,trap-lost" depth="quick"}
:::
:::pyq{id="cse-1998-a-56-b" view="row" title="Exactly k 1s after every 0" tests="ex-write" depth="quick"}
:::
:::pyq{id="cse-1998-b-74-a" view="row" title="Identifiers up to six long" tests="fig-operators" depth="quick"}
:::
:::pyq{id="cse-1997-a-44" view="row" title="No 100 inside" tests="ex-write,trap-lost" depth="quick"}
:::
:::pyq{id="cse-1995-a-9" view="row" title="A letter first" tests="fig-operators" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q02" view="row" title="Every 1 needs a 0 behind it" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q03" view="row" title="Even length, two ways" depth="quick"}
:::

## Shorten it first

**Picture it:** a road description that says “walk zero steps, then go left, or fly to the Moon”. Strike out what changes nothing and what is impossible. The way is still the same.

**Spot it:** an expression with $\varnothing$, with $\varepsilon$ inside a star, or with a star inside a star.

Work from the inside outwards. $\varnothing$ kills a concatenation and vanishes from a union.
$\varepsilon$ vanishes from a concatenation.

:::regex{#fig-shorten spec="toc-04-simplify" depth="quick"}
:::

**Rule:** $\varnothing^* = \varepsilon^* = \varepsilon$. A star always allows zero rounds, even when no round is possible.

::::example{#ex-shorten level="medium" title="Two lines instead of five" depth="quick"}
Shorten $(\varepsilon+a)^*(a+\varnothing b)$.

:::step{why="Zero rounds already make ε, so ε inside a star adds nothing."}
$(\varepsilon+a)^* = a^*$
:::

:::step{why="∅ in a concatenation leaves no string, and ∅ in a union adds none."}
$a+\varnothing b = a+\varnothing = a$
:::

:::answer
$a^*a$, which is one or more a's.
:::
::::

:::trick{#trick-swallow title="Drop what the others can build" depth="quick"}
Under a star, remove every piece of the union that the other pieces can build together.

- **Works when:** the star covers the whole union.
- **Fails when:** you remove a short piece because a longer one contains it. $(a+ab)^*$ is not $(ab)^*$, which loses `a`.
- **Example:** $(0+1+01+110)^* = (0+1)^*$.
:::

::::example{#ex-short-dead view="row" level="easy" title="What ∅ does" adds="∅ kills a concatenation, and its star is ε" depth="quick"}
Shorten $\varnothing a + b\varnothing^*$.

:::step{why="A concatenation needs a string from each part, and $\varnothing$ has none."}
$\varnothing a = \varnothing$, and it vanishes from the union.
:::

:::step{why="A star may do zero rounds."}
$\varnothing^* = \varepsilon$, so $b\varnothing^* = b$.
:::

:::answer
$b$
:::

:::regex{#fig-short-dead spec="toc-04-ex-short-dead" depth="quick"}
:::
::::

::::example{#ex-short-eps view="row" level="easy" title="ε beside one or more" adds="“none” and “one or more” together are a star" depth="quick"}
Shorten $\varnothing^* + aa^*$.

:::step{why="A star may always do zero rounds."}
$\varnothing^* = \varepsilon$
:::

:::step{why="$aa^*$ is one or more a's. Only the case with none is missing."}
$\varepsilon$ is exactly that case.
:::

:::answer
$a^*$
:::

:::regex{#fig-short-eps spec="toc-04-ex-short-eps" depth="quick"}
:::
::::

::::example{#ex-short-inner view="row" level="medium" title="Stars under a star" adds="one outer star makes every inner star useless" depth="quick"}
Shorten $((a^*)^*+b)^*$.

:::step{why="Rounds of rounds are just rounds."}
$(a^*)^* = a^*$
:::

:::step{why="The outer star already repeats, so the inner star adds no string."}
Remove the star over a as well.
:::

:::answer
$(a+b)^*$: every string over $\{a,b\}$.
:::

:::regex{#fig-short-inner spec="toc-04-ex-short-inner" depth="quick"}
:::
::::

::::example{#ex-short-extra view="row" level="medium" title="A block that can be built" adds="a block that other blocks can build adds nothing" depth="quick"}
Shorten $(a+ab+b+bba)^*$.

:::step{why="The blocks a and b alone can already build both."}
`ab` is an a-round and then a b-round. `bba` is three rounds.
:::

:::step{why="The two long blocks add nothing. The short blocks stay."}
Drop `ab` and `bba`.
:::

:::answer
$(a+b)^*$
:::

:::regex{#fig-short-extra spec="toc-04-ex-short-extra" depth="quick"}
:::
::::

::::example{#ex-short-long view="row" level="gate" title="Five rules in one line" adds="several rules in one expression, and in which order" depth="quick"}
Shorten $(a^*b^*)^*(\varepsilon+\varnothing b) + aa$.

:::step{why="A concatenation with $\varnothing$ makes no string, and $\varepsilon$ changes nothing."}
$\varnothing b = \varnothing$, so the second bracket is $\varepsilon$ and vanishes.
:::

:::step{why="In each round one of the two stars may stay empty."}
$(a^*b^*)^* = (a+b)^*$.
:::

:::step{why="A union with everything is everything."}
`aa` is already inside.
:::

:::answer
$(a+b)^*$
:::

:::regex{#fig-short-long spec="toc-04-ex-short-long" depth="quick"}
:::
::::

:::practice{id="nx-toc-04-01-q08" view="row" title="What is left of it?" depth="quick"}
:::

## Equal, contained or different?

**Picture it:** two cooks write the recipe for the same bread in different words. You bake both. Different bread, different recipe. The same bread a few times makes you trust them,
and only the reason why makes you sure.

**Spot it:** “equivalent”, “denotes the same set as”, or $\subset$ between two expressions.

Feed the shortest strings to both. **One witness settles “different”.** For “equal”, use an identity
you know, or show that each side can copy the rounds of the other.

:::regex{#fig-same spec="toc-04-same" depth="quick"}
:::

Identities worth knowing by heart:

- $(r^*)^* = r^*$ and $(\varepsilon+r)^* = r^*$
- $(r+s)^* = (r^*s^*)^* = (r^*+s^*)^* = (r^*s)^*r^*$
- $(rs)^*r = r(sr)^*$

::::example{#ex-same level="gate" title="Two stars, one language?" depth="quick"}
Is $(a+ab)^*$ the same as $a^*(ab)^*$?

:::step{why="The left side may choose again in each round. The right side fixes an order."}
Look for a string that has an a-block after an `ab`-block: `aba`.
:::

:::step{why="A witness counts only if exactly one side makes it."}
Left: `ab`, then `a`. Right: after `ab` only more `ab` may follow, so no.
:::

:::answer
Different. $a^*(ab)^*$ is a proper subset, with witness `aba`.
:::
::::

:::trick{#trick-singles title="One big star: test single symbols" depth="quick"}
If the whole expression is a star, ask only whether it makes each symbol alone. If it does, it makes every string.

- **Works when:** the star covers the whole expression.
- **Fails when:** it does not. $a^*b^*$ makes `a` and `b`, but not `ba`.
- **Example:** $(a^*+ba^*)^*$ makes `a` and `b`, so it is $(a+b)^*$.
:::

:::trick{#trick-backwards title="Write the order backwards" depth="quick"}
One side fixes an order of blocks, the other is free. Put the blocks in the opposite order, and you have a witness.

- **Works when:** the fixed order cannot make that string in another way.
- **Fails when:** a star in the middle makes it. $a^*(ba)^*b^*$ does make `ba`. Its witness is `baa`.
- **Example:** $(0+11)^*$ against $0^*(11)^*$: take `110`.
:::

::::example{#ex-same-union view="row" level="easy" title="A star over a union" adds="choosing once is not choosing in every round" depth="quick"}
Is $a^*+b^*$ the same as $(a+b)^*$?

:::step{why="Left: choose once, then repeat. Right: repeat, and choose in every round."}
Look for a string that needs two different choices.
:::

:::answer
Different. `ab` is only on the right. The left side is a proper subset.
:::

:::regex{#fig-same-union spec="toc-04-ex-same-union" depth="quick"}
:::
::::

::::example{#ex-same-shift view="row" level="medium" title="Move the brackets" adds="two different cuts of the same string prove equality" depth="quick"}
Is $(ab)^*a$ the same as $a(ba)^*$?

:::step{why="Two rounds on each side write the same symbols, only cut at other places."}
`ab ab a` and `a ba ba`: both are `ababa`.
:::

:::step{why="The cuts stand at other places, but the string is the same for every number of rounds."}
This is the identity $(rs)^*r = r(sr)^*$ with $r = a$, $s = b$.
:::

:::answer
Equal.
:::

:::regex{#fig-same-shift spec="toc-04-ex-same-shift" depth="quick"}
:::
::::

::::example{#ex-same-neither view="row" level="medium" title="Neither inside the other" adds="“neither contains the other” needs two witnesses" depth="quick"}
How are $a^*b^*$ and $b^*a^*$ related?

:::step{why="One witness shows that the first is not inside the second."}
`ab` is only on the left.
:::

:::step{why="The other direction needs its own witness."}
`ba` is only on the right.
:::

:::answer
Neither contains the other. They share only the strings of one symbol and $\varepsilon$.
:::

:::regex{#fig-same-neither spec="toc-04-ex-same-neither" depth="quick"}
:::
::::

::::example{#ex-same-first view="row" level="gate" title="Find the first a" adds="“some a” may be replaced by “the first a”" depth="quick"}
Is $(a+b)^*a(a+b)^*$ the same as $b^*a(a+b)^*$?

:::step{why="The left side says: an a somewhere. Any a may take that role."}
Choose the first one.
:::

:::step{why="In front of the first a only b's can stand."}
The free part in front may shrink to $b^*$ and nothing is lost.
:::

:::answer
Equal: both mean “contains an a”. The second one points at a fixed a, so a DFA can follow it.
:::

:::regex{#fig-same-first spec="toc-04-ex-same-first" depth="quick"}
:::
::::

::::example{#ex-same-ends view="row" level="gate" title="Blocks that end the same way" adds="an outer star whose rounds all end alike" depth="quick"}
Is $(a^*b)^*$ the same as $\varepsilon + (a+b)^*b$?

:::step{why="Each round on the left ends with b."}
A string that is not empty ends with b.
:::

:::step{why="A string that ends with b can be cut behind every b, and nothing is left over."}
Each piece is some a's and one b: one round.
:::

:::answer
Equal. The left side is $(a+b)^*$ only if you add $a^*$ behind it.
:::

:::regex{#fig-same-ends spec="toc-04-ex-same-ends" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-73" view="row" title="Another way to write R" tests="fig-same" depth="quick"}
:::
:::pyq{id="it-2004-it-7" view="row" title="Which one is not (a+b+c)*?" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-2003-cs-14" view="row" title="Two orders of the same star" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-4" view="row" title="A star inside a star" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-1998-a-9" view="row" title="A inside B, or equal?" tests="ex-same" depth="quick"}
:::
:::pyq{id="cse-1996-a-8" view="row" title="Two of these four" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-xvii" view="row" title="Which identities hold?" tests="fig-same" depth="quick"}
:::
:::pyq{id="cse-1991-a-3-xiii" view="row" title="Three expressions, one inside another" tests="ex-same" depth="quick"}
:::

:::note{#note-old title="About 2007 and 1992" depth="quick"}
In 2007 options C and D are printed the same, and C is the key. In 1992 option B has lost its outer
star: read $(r^*s^*)^*$.
:::
:::practice{id="nx-toc-04-01-q04" view="row" title="Another form of (a+ba)*" depth="quick"}
:::

## What does it miss?

**Picture it:** you test a new keypad and press first all single keys, then all pairs, then all threes. The first combination that does not work is the shortest one.

**Spot it:** “shortest string not in the language”, or “which set does not contain 1101?”

Go length by length and stop at the first string that cannot be made. To test one string, mark every
symbol of the expression that could have made the latest symbol. No mark left means no match.

:::regex{#fig-miss spec="toc-04-shortest-out" depth="quick"}
:::

::::example{#ex-miss level="medium" title="Find the first gap" depth="quick"}
Find the shortest string over $\{a,b\}$ that $a^*(ba)^*b^*$ cannot make.

:::step{why="Each star may be empty, so short strings come easily."}
Length 0 and 1 are fine. Length 2: `aa`, `ab`, `ba`, `bb` are all fine.
:::

:::step{why="After (ba)* only b's may follow, so one more a cannot be written."}
`baa` needs an a after `ba` that is not part of another `ba`.
:::

:::answer
Length 3, for example `baa`.
:::
::::

:::trick{#trick-runs title="Count the runs" depth="quick"}
With k stars over single symbols that take turns, the first gap has length k. It alternates and begins with the symbol of the second star.

- **Works when:** each star covers one symbol, and neighbours differ.
- **Fails when:** a star covers a block. $a^*(ba)^*b^*$ makes every alternating string, and its first gap is `baa`.
- **Example:** $a^*b^*a^*$ has three stars. It first misses `bab`.
:::

::::example{#ex-miss-one view="row" level="easy" title="Two stars side by side" adds="a union of two stars gives up one symbol at once" depth="quick"}
What is the length of the shortest string over $\{a,b\}$ that $a^*+b^*$ cannot make?

:::step{why="Each side makes strings of one symbol only."}
$\varepsilon$, `a` and `b` are made.
:::

:::step{why="The first string with two different symbols is a gap."}
At length 2 `aa` and `bb` are fine, `ab` is not.
:::

:::answer
Length 2, for example `ab`.
:::

:::regex{#fig-miss-one spec="toc-04-ex-miss-one" depth="quick"}
:::
::::

::::example{#ex-miss-fits view="row" level="medium" title="Does this string fit?" adds="testing one given string by cutting it into blocks" depth="quick"}
Does `10111` belong to $(10+11)^*1$?

:::step{why="Every block has two symbols. The last 1 stands alone."}
Cut from the left in pairs: `10`, `11`, `1`.
:::

:::step{why="Each pair must be one of the blocks."}
Both are, and one 1 is left for the end.
:::

:::answer
Yes. `101101` does not fit: after `10` and `11` the pair `01` is no block.
:::

:::regex{#fig-miss-fits spec="toc-04-ex-miss-fits" depth="quick"}
:::
::::

::::example{#ex-miss-union view="row" level="gate" title="Out of both parts" adds="a gap of a union must be a gap of both sides" depth="quick"}
Find the shortest string that $a^*b^* + b^*a^*$ cannot make.

:::step{why="A gap of a union must be a gap of **both** parts."}
The first part misses strings with `ba`. The second misses strings with `ab`.
:::

:::step{why="The shortest string with both lets them overlap in one symbol."}
`ba` and `ab` can share a symbol: `aba` and `bab`.
:::

:::answer
Length 3: `aba` or `bab`.
:::

:::regex{#fig-miss-union spec="toc-04-ex-miss-union" depth="quick"}
:::
::::

::::example{#ex-miss-word view="row" level="gate" title="The gap is the condition" adds="the first gap tells you the condition" depth="quick"}
Find the shortest string that $(b+ab+aab)^*(\varepsilon+a+aa)$ cannot make.

:::step{why="Each round ends with b, so a's from two rounds never touch."}
Inside: at most 2 before a b. At the end: at most 2.
:::

:::step{why="No bracket can join two groups of a's without a b between them."}
The first string that fails has three a's together.
:::

:::answer
`aaa`, length 3. The expression means “no three a's in a row”.
:::

:::regex{#fig-miss-word spec="toc-04-ex-miss-word" depth="quick"}
:::
::::

:::pyq{id="cse-2014-3-cs-15" view="row" title="Length of the shortest gap" tests="fig-miss,ex-miss" depth="quick"}
:::
:::pyq{id="cse-1998-a-12" view="row" title="Where does 1101 not fit?" tests="fig-miss" depth="quick"}
:::

:::note{#note-1998 title="About 1998" depth="quick"}
Option D cannot make `1101` either: it can end only in 0 or be empty. The accepted key is C.
:::
:::practice{id="nx-toc-04-01-q05" view="row" title="The first string it misses" depth="quick"}
:::

## Count matching strings

**Picture it:** two clubs in a school. How many pupils are in at least one? Add the two lists, and then take away those who stand on both, because you counted them twice.

**Spot it:** “the number of strings of length at most 5 which are in r but not in s”.

Make one row for each length. Count each expression by its shape, then **take away the overlap once**.
The overlap is nearly always $\varepsilon$, the single symbols, and the strings of one symbol.

:::regex{#fig-count spec="toc-04-count" depth="quick"}
:::

**Rule:** there are $2^{n+1}-1$ binary strings of length at most $n$.

::::example{#ex-count level="gate" title="In one of the two" depth="quick"}
How many strings of length at most 4 are in $a^*b$ or in $ab^*$?

:::step{why="One star and one fixed symbol give one string for each length from 1."}
$a^*b$ has 4 strings and $ab^*$ has 4 strings.
:::

:::step{why="A string in both would be counted twice."}
Both make `ab`, and nothing else is common.
:::

:::answer
$4 + 4 - 1 = 7$.
:::
::::

:::trick{#trick-per-length title="Know the count per length" depth="quick"}
For length n: one star and fixed symbols give 1 string, $a^*b^*$ gives $n+1$, and $(a+b)^*$ gives $2^n$.

- **Works when:** each string can be made in only one way.
- **Fails when:** both stars hold the same symbol. $a^*a^*$ has 1 string of each length, not $n+1$.
- **Example:** $a^*b^*$ up to length 3 makes $1+2+3+4 = 10$ strings.
:::

::::example{#ex-count-fixed-end view="row" level="easy" title="One symbol is fixed" adds="one fixed place halves the count of each length" depth="quick"}
How many strings of length at most 3 does $(a+b)^*a$ make?

:::step{why="For length n the last symbol is fixed and $n-1$ symbols are free."}
$2^{n-1}$ strings: 1, 2 and 4.
:::

:::answer
$1 + 2 + 4 = 7$. There is none of length 0.
:::

:::regex{#fig-count-fixed-end spec="toc-04-ex-count-fixed-end" depth="quick"}
:::
::::

::::example{#ex-count-place view="row" level="medium" title="Where does the b stand?" adds="count the places of one special symbol" depth="quick"}
How many strings of length at most 4 does $a^*ba^*$ make?

:::step{why="Everything but one symbol is an a, so only the place of the b matters."}
For length n there are n places.
:::

:::answer
$1 + 2 + 3 + 4 = 10$.
:::

:::regex{#fig-count-place spec="toc-04-ex-count-place" depth="quick"}
:::
::::

::::example{#ex-count-outside view="row" level="medium" title="Count the other side" adds="count the simple side and take it away from all" depth="quick"}
How many strings over $\{a,b\}$ of length at most 4 are **not** in $a^*b^*$?

:::step{why="A string inside is a's and then b's, so the place of the change fixes it."}
For length n choose where the b's begin: $n+1$ ways. $1+2+3+4+5 = 15$.
:::

:::step{why="The strings outside are all strings without the ones inside."}
There are $2^5 - 1 = 31$ strings of length at most 4.
:::

:::answer
$31 - 15 = 16$.
:::

:::regex{#fig-count-outside spec="toc-04-ex-count-outside" depth="quick"}
:::
::::

::::example{#ex-count-overlap view="row" level="gate" title="An overlap that grows" adds="an overlap that grows with the length" depth="quick"}
How many strings of length at most 3 are in $a^*b^*$ or in $b^*a^*$?

:::step{why="Each side makes $1+2+3+4 = 10$ strings."}
Together 20, but some were counted twice.
:::

:::step{why="The overlap is not one string. Here it grows with the length."}
$\varepsilon$, three strings of a's and three of b's: 7.
:::

:::answer
$10 + 10 - 7 = 13$.
:::

:::regex{#fig-count-overlap spec="toc-04-ex-count-overlap" depth="quick"}
:::
::::

::::example{#ex-count-neither view="row" level="gate" title="In neither of two" adds="“neither, nor” turned into one condition" depth="quick"}
How many strings of length at most 3 are neither in $(a+b)^*a$ nor in $a(a+b)^*$?

:::step{why="Over two symbols, a string that is not empty and does not end with a ends with b."}
Not ending with a and not starting with a: it starts and ends with b, or it is empty.
:::

:::step{why="These are all strings up to length 3 that fit the condition."}
$\varepsilon$, `b`, `bb`, and `bab`, `bbb`.
:::

:::answer
$1 + 1 + 1 + 2 = 5$.
:::

:::regex{#fig-count-neither spec="toc-04-ex-count-neither" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-51" view="row" title="In neither r nor s" tests="fig-count,ex-count" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-52" view="row" title="Length 4 or less" tests="ex-count,ex-read" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q06" view="row" title="What a three-part star misses" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q10" view="row" title="In both expressions" depth="quick"}
:::

## Count strings of one length

**Picture it:** a wall of a fixed length is to be tiled with short and long tiles. Look at the **last** tile. It is short or long, and in front of it stands a shorter wall that you have
already counted.

**Spot it:** “how many strings of length 10”, too long to list, and a star over blocks.

Look at the **last block**. Take it away and a shorter string of the same kind is left. So each count is a
sum of earlier counts.

:::regex{#fig-blocks spec="toc-04-blocks" depth="quick"}
:::

**Rule:** for $(u+v)^*$, $f(n) = f(n-|u|) + f(n-|v|)$ with $f(0) = 1$, if no string can be cut into blocks in two ways.

::::example{#ex-blocks level="gate" title="Blocks of two and three" depth="quick"}
How many strings of length 7 does $(00+111)^*$ make?

:::step{why="The last block is 00 or 111, so look back 2 and 3."}
$f(n) = f(n-2) + f(n-3)$, and $f(0) = 1$, $f(1) = 0$, $f(2) = 1$.
:::

:::step{why="Each value uses only earlier ones, so no string has to be listed."}
$f(3) = 1$, $f(4) = 1$, $f(5) = 2$, $f(6) = 2$
:::

:::answer
$f(7) = f(5) + f(4) = 3$.
:::
::::

:::trick{#trick-same-length title="Blocks of one size: use a power" depth="quick"}
If all m blocks have length k, a string of length n has $n/k$ blocks. So there are $m^{n/k}$ strings, or none if k does not divide n.

- **Works when:** the blocks are different and equally long.
- **Fails when:** their lengths differ. $(a+ab)^*$ makes 5 strings of length 4. Look back from the last block instead.
- **Example:** $(aa+ab+ba)^*$ makes $3^3 = 27$ strings of length 6, and none of length 7.
:::

::::example{#ex-blocks-equal view="row" level="easy" title="Two blocks of the same length" adds="blocks of equal length are free choices" depth="quick"}
How many strings of length 6 does $(ab+ba)^*$ make?

:::step{why="Every block has length 2, so a string of length 6 has three blocks."}
Each block is a free choice between two.
:::

:::answer
$2^3 = 8$. For length 5 or 7 there is none.
:::

:::regex{#fig-blocks-equal spec="toc-04-ex-blocks-equal" depth="quick"}
:::
::::

::::example{#ex-blocks-one-three view="row" level="medium" title="Blocks of one and three" adds="look back by the length of each block" depth="quick"}
How many strings of length 6 does $(0+100)^*$ make?

:::step{why="The last block is 0 or `100`, so look back 1 and 3."}
$f(n) = f(n-1) + f(n-3)$, with $f(0) = f(1) = f(2) = 1$.
:::

:::step{why="Each value adds the counts one place and three places back."}
$f(3) = 2$, $f(4) = 3$, $f(5) = 4$
:::

:::answer
$f(6) = f(5) + f(3) = 6$.
:::

:::regex{#fig-blocks-one-three spec="toc-04-ex-blocks-one-three" depth="quick"}
:::
::::

::::example{#ex-blocks-late view="row" level="medium" title="A long block starts late" adds="a long block changes nothing until it fits" depth="quick"}
How many strings of length 7 does $(1+0001)^*$ make?

:::step{why="The long block needs four symbols, so nothing changes before length 4."}
$f(0)$ to $f(3)$ are all 1.
:::

:::step{why="From length 4 on the long block fits, so $f(n-4)$ is added."}
$f(4) = 2$, $f(5) = 3$, $f(6) = 4$
:::

:::answer
$f(7) = f(6) + f(3) = 5$.
:::

:::regex{#fig-blocks-late spec="toc-04-ex-blocks-late" depth="quick"}
:::
::::

::::example{#ex-blocks-twice view="row" level="gate" title="When the sum is wrong" adds="the sum is wrong when a string has two cuts" depth="quick"}
How many strings of length 4 does $(0+00)^*$ make?

:::step{why="The rule would give $f(2) = f(1) + f(0) = 2$, and a list of length 2 shows if that is true."}
There is only one string, `00`.
:::

:::step{why="`00` can be cut as 0, 0 or as `00`. It was counted twice."}
The rule needs one way of cutting, so do not use it here. Shorten first.
:::

:::answer
$(0+00)^* = 0^*$, so there is 1 string of each length.
:::

:::regex{#fig-blocks-twice spec="toc-04-ex-blocks-twice" depth="quick"}
:::
::::

:::practice{id="nx-toc-04-01-q07" view="row" title="Blocks of length 1 and 2" depth="quick"}
:::
:::practice{id="nx-toc-04-01-q09" view="row" title="No two 1s together" depth="quick"}
:::

## Now write one

Take one long string of the language on paper first, and cut it into blocks. The blocks give you the expression.

Any correct answer passes. A wrong one gets the shortest string it gets wrong.

:::regex{#try-write spec="toc-04-try-different-ends" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Star first, then concatenation, then union. Every round of a star chooses again.
- Read: ignore the free parts. The fixed symbols are the condition.
- Write: cut a string at the special symbol, one piece for each kind of block, star the repeating one.
- Shorten: $\varnothing r = \varnothing$, $\varepsilon r = r$, $\varnothing^* = \varepsilon$. A star swallows inner stars.
- Compare: $\varepsilon$ and short strings first. One witness proves “different”.
- Missing string: go length by length and stop at the first gap.
- Count up to a length: one row each, overlap away once. Count one length: look back from the last block.
:::

Next: [turn an expression into a machine](lesson:regex-to-automaton).
