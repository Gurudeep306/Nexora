---
id: strings-languages
subject: toc
chapter: foundations
title: Strings, languages and the operations on them
order: 1
prerequisites: []
pyq_topics: [toc/regular]
est_minutes: 30
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, set and cut is worked out by _checks/toc/ch01_lessons.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch01_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapters 0 and 1; Hopcroft, Motwani and Ullman, chapter 1."
updated: "2026-12-22"
---

Open any sign-up page and type a mobile number with nine digits. The page says no at once. It has never
seen you, it does not know your number, and it is still right. How can a program that knows nothing about
you judge what you typed?

:::why{#why-strings-languages}
- **The problem:** computers judge text all day. Is this a mobile number? Is this a correct C program? Is this a safe web address? Each answer is a yes or a no.
- **The obvious way:** keep a list of all good texts and look the new one up.
- **Where it hurts:** there are 4,000,000,000 possible mobile numbers, and there is no end to the number of correct C programs. No list can hold them.
- **The idea:** describe the good texts by a **rule**, and build a small machine that checks the rule. This whole subject asks which rules a machine can check, and how strong the machine must be.
:::

:::viz{#story-field-viz spec="toc-01-story-field" mode="animate"}
:::

:::terms{#terms-strings-languages}
- **Symbol:** one sign that can be typed: a letter, a digit, a bracket.
- **Alphabet:** the list of symbols you allow, written $\Sigma$. For a phone number it is the ten digits.
- **String:** symbols written one after another, such as `98765`.
- **Length:** how many symbols a string has. `98765` has length 5.
- **Language:** any collection of strings you decide to call good. English is one, and so is “all ten-digit numbers”.
- **Machine:** here always an idea on paper, a fixed set of simple steps that reads a string and answers yes or no.
:::

:::world{#world-strings-languages}
- **Form fields:** the pattern behind a phone or e-mail field describes a language, and the page tests if your text is in it.
- **Compilers:** the first thing a compiler decides is whether your file is in the language “correct programs”.
- **Search in an editor:** a search pattern stands for a set of strings, and the editor marks every place where one of them appears.
- **DNA:** a gene can be written as a string over the four letters A, C, G and T, and searched like text.
:::

**The road through this course.** Each step gives the machine a little more power, because the step before failed at something:

1. **No memory but its state:** finite automata and regular expressions. Enough for a phone number.
2. **A stack added:** grammars and pushdown automata. Needed as soon as brackets must match.
3. **An endless tape added:** the Turing machine, which can do whatever any computer can do.
4. **The wall:** questions that no program will ever answer, however fast computers become.

All of it is written in the words of this chapter, so we start with them.

## A language is a set of strings

We build three things, one on top of the other. Take only two symbols, a and b, so that you can write everything down:

- **Symbols:** the alphabet is $\Sigma = \{a, b\}$.
- **Strings:** of length 1 there are `a` and `b`. Of length 2 there are `aa`, `ab`, `ba`, `bb`. Each new place doubles the number.
- **A language:** now choose. “Strings that end with b” keeps `b`, `ab`, `bb` and throws away `a`, `aa`, `ba`.

Nothing more is hidden in the word. A language needs no meaning and no grammar book, only a clear yes or no for every string.

In short: from the **alphabet** you build **strings**, and a **language** is any set of strings you choose to keep. Try the ones GATE likes:

:::strings{#fig-languages spec="toc-01-languages" depth="quick"}
:::

$\Sigma^k$ is all strings of length $k$, so it has $\lvert\Sigma\rvert^k$ strings. $\Sigma^*$ is all
strings of every length. A language is a part of $\Sigma^*$.

**Reading $\Sigma^k$:** the small number says how many places to fill. With two symbols and three places
that is $2 \cdot 2 \cdot 2 = 8$ strings. The star in $\Sigma^*$ means “any number of places”.

One string looks strange at first. If somebody presses *Send* and has typed nothing, the form still gets
a string, and its length is 0. It needs a name, because every machine must also answer for it.

:::definition{#string-def term="The empty string ε" depth="quick"}
$\varepsilon$ is the string with no symbols: $\lvert\varepsilon\rvert = 0$.
Joining it changes nothing: $\varepsilon w = w\varepsilon = w$. It is not a symbol, and it is not the
empty set.
:::

:::trick{#read-sets title="Read set notation with small numbers" depth="quick"}
Put 0, 1 and 2 for the count and write the strings. Three strings show the pattern, and you can test the options with them.

- **Works when:** one letter, such as $n$, sets every count.
- **Fails when:** the counts are free, as in $a^ib^jc^k$ with $i = j$ or $j = k$. Equal values hide `abcc`, so try unequal ones.
- **Example:** $\{a^nb^n \mid n \ge 0\}$ gives $\varepsilon$, `ab`, `aabb`.
:::

## Three ways to combine languages

Real rules are put together from small ones. An e-mail address is a name, then `@`, then a site. So we need a way to
say “first something from here, then something from there”, and a way to say “again and again”.

- Think of two boxes of word cards. **Joining** the boxes means: draw one card from the first, one from the second, and lay them side by side.
- With $\{a, ab\}$ and $\{\varepsilon, b\}$ the cards give `a`, `ab`, `ab` and `abb`. Two draws gave the same string, and a set keeps it once.

**Join:** $L_1L_2$ takes one string from $L_1$, then one from $L_2$.

:::strings{#fig-join spec="toc-01-join" depth="quick"}
:::

So $\lvert L_1L_2\rvert \le \lvert L_1\rvert \cdot \lvert L_2\rvert$. Two pairs can give the same string.

**Repeating** is joining a box with itself. How often? You decide, and each choice has a name:

:::definition{#star-def term="Power and star" depth="quick"}
**Power:** $L^k$ joins exactly $k$ strings of $L$, and $L^0 = \{\varepsilon\}$.

**Star:** any number of strings, zero included: $L^* = L^0 \cup L^1 \cup L^2 \cup \cdots$

**Plus:** at least one string: $L^+ = L^1 \cup L^2 \cup \cdots$
:::

You may pick a different string of $L$ each time. $\{a, b\}^2$ is `aa`, `ab`, `ba`, `bb`, not only
`aa` and `bb`.

Why does $L^0$ hold $\varepsilon$ and not nothing? Drawing zero cards is allowed, and what lies on the table is then the empty
string. It is also the only choice that keeps $L^0L = L$ true.

## Count substrings, prefixes and suffixes

**Picture it:** you type `exa` in a search box and the word `exam` lights up. The box looked at every piece of the word that has
no gaps. How many pieces are there to look at?

**Spot it:** “how many substrings can be formed from a string of length $n$?”

A **substring** is what you see through a window with no gaps. A **prefix** is a window fixed at the
start, a **suffix** one fixed at the end.

:::strings{#fig-substrings spec="toc-01-substrings" depth="quick"}
:::

**Count them for `exam`,** with $n = 4$, one window size at a time:

- Size 1: `e`, `x`, `a`, `m`. That is 4.
- Size 2: `ex`, `xa`, `am`. The window starts one place less often: 3.
- Size 3: `exa`, `xam`: 2. Size 4: `exam`: 1.
- Together $4 + 3 + 2 + 1 = 10$.

In general a window of length $k$ fits in $n - k + 1$ places. Adding this for $k = 1$ to $n$ is adding all numbers from 1 to $n$.

**Rule:** $\frac{n(n+1)}{2}$ non-empty substrings when all symbols differ, and one more for
$\varepsilon$. There are $n + 1$ prefixes and $n + 1$ suffixes.

::::example{#ex-substrings level="easy" title="The same letter again and again" depth="quick"}
How many different non-empty substrings does `aaaaa` have?

:::step{why="The formula counts places. Here every place of one length shows the same string."}
Length 1 gives only `a`, length 2 only `aa`, and so on up to `aaaaa`.
:::

:::answer
**5**, one for each length. The formula would say 15.
:::
::::

:::trap{#trap-places title="Places or strings?" depth="quick"}
If symbols can repeat, count different strings, not places. Then check whether $\varepsilon$ is
counted: the two readings differ by exactly 1.
:::
:::trick{#two-blocks title="Two blocks of letters: multiply" depth="quick"}
In a string $a^mb^n$, every substring keeps some of the a's and some of the b's. So there are $(m+1)(n+1)$ different substrings, with $\varepsilon$.

- **Works when:** the string is one block of a letter, then one block of another.
- **Fails when:** a letter comes back later. `aabaa` would give $3 \cdot 2 \cdot 3 = 18$, and the answer is 12.
- **Example:** `aaabbbb` has $4 \cdot 5 = 20$.
:::

::::example{#ex-sub-eps view="row" level="easy" title="Non-empty, or with ε?" adds="one word in the question changes the count by exactly 1" depth="quick"}
How many substrings does `gate` have? And how many **non-empty** ones?

:::step{why="All letters differ, so every window gives a new string."}
4 + 3 + 2 + 1 = 10 windows of length 1 to 4.
:::

:::step{why="ε is a substring of every string."}
Add 1 when the question does not say non-empty.
:::

:::answer
**11**, and **10** non-empty.
:::

:::strings{#fig-ex-sub-eps spec="toc-01-ex-gate" depth="quick"}
:::
::::

::::example{#ex-sub-gap view="row" level="medium" title="Inside, or only in order?" adds="a substring has no gaps" depth="quick"}
Which of `aab`, `abb` and `bab` are substrings of `aabab`?

:::step{why="A substring of length 3 is a window of 3 neighbours."}
The windows are `aab`, `aba` and `bab`.
:::

:::step{why="abb can be picked out in order, but only by skipping a letter."}
`abb` is a subsequence, not a substring.
:::

:::answer
`aab` and `bab`.
:::

:::strings{#fig-ex-sub-gap spec="toc-01-ex-aabab" depth="quick"}
:::
::::

::::example{#ex-sub-period view="row" level="gate" title="The same two letters, again and again" adds="after a repeat, each length gives only as many strings as the period" depth="quick"}
How many different substrings does `abab` have, with $\varepsilon$? And $(ab)^{10}$?

:::step{why="A window can start on a or on b, and the rest is then fixed."}
Each length below the full one gives 2 strings.
:::

:::step{why="The full length has one window."}
`abab`: $1 + 2 \cdot 3 + 1 = 8$.
:::

:::step{why="With length 20, the lengths 1 to 19 give 2 strings each."}
$1 + 2 \cdot 19 + 1 = 40$.
:::

:::answer
**8** and **40**.
:::

:::strings{#fig-ex-sub-period spec="toc-01-ex-abab" depth="quick"}
:::
::::

::::example{#ex-sub-back view="row" level="gate" title="From the count to the length" adds="solve the formula for n" depth="quick"}
A string of different letters has 56 substrings, with $\varepsilon$. How long is it?

:::step{why="The formula counts the non-empty ones, so take ε away first."}
$\frac{n(n+1)}{2} = 55$, so $n(n+1) = 110$.
:::

:::step{why="n and n + 1 are neighbours, and only one such pair has the product 110."}
$10 \cdot 11 = 110$.
:::

:::answer
**10**
:::
::::

:::pyq{id="cse-1994-a-15" view="row" title="Substrings of a string of length n" tests="fig-substrings,trap-places" depth="quick"}
:::
:::pyq{id="cse-1998-a-23" view="row" title="The same count, asked again" tests="fig-substrings,trap-places" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q01" view="row" title="Only length 3 or more" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q02" view="row" title="A prefix, a suffix, or both" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q03" view="row" title="Different substrings of aaabb" depth="quick"}
:::

## The empty set and the empty string

**Picture it:** two boxes stand on a table. One has no card in it. The other has one card, and the card is blank. They look
alike from far away, and they behave in opposite ways.

**Spot it:** $\varnothing$ (GATE also prints $\Phi$) inside an expression with joins and stars.

- $\varnothing$ is the box with **no card**. Joining needs one card from **each** box, so joining with it gives nothing at all.
- $\{\varepsilon\}$ is the box with **one blank card**. You can draw it, and it adds no symbol, so joining with it changes nothing.

:::strings{#fig-empty spec="toc-01-empty" depth="quick"}
:::

**Rule:** $L\varnothing = \varnothing L = \varnothing$, but $L\{\varepsilon\} = \{\varepsilon\}L = L$. They act
like 0 and 1 in multiplication.

And the star of the empty box? Star allows zero draws. You do not open the box at all, and the empty string lies on the table.
So $\varnothing^* = \{\varepsilon\}$: one string, not none. It is the case that costs the most marks.

::::example{#ex-empty level="easy" title="Clear the brackets one at a time" depth="quick"}
Simplify $(\{\varepsilon\} \cup \varnothing)\,\{a, b\}\,\varnothing^*$.

:::step{why="A union with nothing changes nothing."}
$\{\varepsilon\} \cup \varnothing = \{\varepsilon\}$
:::

:::step{why="Star always allows zero strings, and joining zero strings gives ε."}
$\varnothing^* = \varnothing^0 = \{\varepsilon\}$
:::

:::answer
$\{\varepsilon\}\{a, b\}\{\varepsilon\} = \{a, b\}$
:::
::::

:::trap{#trap-empty-star title="∅* is not empty" depth="quick"}
$\varnothing^* = \{\varepsilon\}$ has **one** string. But $\varnothing^+ = \varnothing$, because plus needs at least
one string to join.
:::
:::trick{#zero-one title="Write 0 and 1" depth="quick"}
Write 0 for $\varnothing$ and 1 for $\{\varepsilon\}$. Joining is multiplying, union is adding, and $0^* = 1^* = 1$.

- **Works when:** you clear products and stars with these two sets.
- **Fails when:** you add. $1 + 1$ is 1, not 2, and $1 + a$ stays $\{\varepsilon, a\}$.
- **Example:** $\varnothing a^* \cup \{\varepsilon\}b$ is $0 \cdot a^* + 1 \cdot b = b$.
:::

::::example{#ex-empty-three view="row" level="easy" title="Union, join, star" adds="a union keeps what a join destroys" depth="quick"}
How many strings are in $\varnothing \cup \{\varepsilon\}$, in $\varnothing\{\varepsilon, a\}$ and in $\varnothing^*$?

:::step{why="A union keeps everything that is in one of the sets."}
$\varnothing \cup \{\varepsilon\} = \{\varepsilon\}$: one string.
:::

:::step{why="A join needs a first half, and there is none."}
$\varnothing\{\varepsilon, a\} = \varnothing$: zero.
:::

:::step{why="Zero pieces are always allowed under a star."}
$\varnothing^* = \{\varepsilon\}$: one.
:::

:::answer
**1, 0 and 1.**
:::

:::strings{#fig-ex-empty-three spec="toc-01-ex-nothing-union" depth="quick"}
:::
::::

::::example{#ex-empty-keep view="row" level="medium" title="ε in the second set" adds="ε in one set keeps the other set inside the product" depth="quick"}
Find $\{a, b\}\{\varepsilon, a\}$. Is $\{a, b\}$ a part of it?

:::step{why="ε from the second set adds nothing."}
This gives `a` and `b` back.
:::

:::step{why="The a from the second set is written behind each string."}
This gives `aa` and `ba`.
:::

:::answer
$\{a, b, aa, ba\}$, and **yes**. In general $L \subseteq LM$ when $\varepsilon \in M$.
:::

:::strings{#fig-ex-empty-keep spec="toc-01-ex-keep-old" depth="quick"}
:::
::::

::::example{#ex-empty-undo view="row" level="gate" title="Which set was joined?" adds="a join with one letter can be undone" depth="quick"}
$\{a\}L = \{a, ab\}$. Find $L$. Can $\{a\}L$ ever be $\{\varepsilon, a\}$?

:::step{why="Every string of the product is a, then a string of L."}
Take the first `a` away: $\varepsilon$ and `b`.
:::

:::step{why="Every product string has the letter a in front."}
$\varepsilon$ can never be in it.
:::

:::answer
$L = \{\varepsilon, b\}$, and **no**.
:::

:::strings{#fig-ex-empty-undo spec="toc-01-ex-undo-a" depth="quick"}
:::
::::

::::example{#ex-empty-plus view="row" level="gate" title="Star, plus, and nothing" adds="plus of {ε} is not empty, plus of ∅ is" depth="quick"}
Simplify $(\varnothing^* \cup \varnothing)^+$ and $\varnothing^+\,\{a\}^*$.

:::step{why="∅* is {ε}, and a union with ∅ adds nothing."}
$\varnothing^* \cup \varnothing = \{\varepsilon\}$, and joining $\varepsilon$ with itself gives $\varepsilon$.
:::

:::step{why="Plus needs a piece, and ∅ has none."}
$\varnothing^+ = \varnothing$, and $\varnothing$ destroys the join.
:::

:::answer
$\{\varepsilon\}$ and $\varnothing$.
:::
::::

:::pyq{id="cse-2013-cs-8" view="row" title="An expression with ∅ and a star" tests="fig-empty,ex-empty,trap-empty-star" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q04" view="row" title="Three small sets, one expression" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q05" view="row" title="True for every language?" depth="quick"}
:::

## Joining does not match the counts

**Picture it:** one friend buys $n$ samosas and $n$ teas. Another buys $n$ teas and $n$ biscuits. Nobody would think that the two bought equally
much. On paper, the same letter $n$ makes us believe it.

**Spot it:** two sets that both use the letter $n$, and a claim about their product.

The $n$ in each set is chosen inside that set. Two sets, two free choices.

**Try it on values.** Take $\{a^n \mid n \ge 0\}$ and $\{b^n \mid n \ge 0\}$:

- From the first set draw `aa`. Here $n$ was 2.
- From the second draw `bbb`. Here $n$ was 3, and that is allowed.
- Joined: `aabbb`. So the product is “some a's, then some b's”, not “equally many”.

:::strings{#fig-dials spec="toc-01-dials" depth="quick"}
:::

**Rule:** before you join, rename: write $a^i$ from the first set and $b^j$ from the second.

::::example{#ex-dials level="medium" title="One count tied, one free" depth="quick"}
Describe $\{a^nb^n \mid n \ge 0\}\,\{b^n \mid n \ge 0\}$.

:::step{why="The first set ties its own a's and b's. The second set has its own number."}
Take $a^ib^i$, then $b^j$. Joined: $a^i\,b^{i+j}$.
:::

:::step{why="j can be 0 or anything larger, so the only thing left is a comparison."}
The number of b's is $i + j$, which is at least $i$.
:::

:::answer
All $a^ib^k$ with $k \ge i$. For example `abb` is in, and `aab` is not.
:::
::::

:::trick{#take-shortest title="Break the claim with one short string" depth="quick"}
Take the shortest string of one set and a longer one of the other. If the claim ties the counts, this string breaks it.

- **Works when:** each set has its own count.
- **Fails when:** you take $\varepsilon$ from a set that starts at $n = 1$. `a` is not in $\{a^n \mid n \ge 1\}\{b^n \mid n \ge 1\}$, but `abb` is.
- **Example:** $\varepsilon \cdot$ `b` $=$ `b` shows $a^*b^* \ne \{a^nb^n\}$.
:::

::::example{#ex-dial-pick view="row" level="easy" title="Set both numbers yourself" adds="to show a string is in a product, name both halves" depth="quick"}
Is `abbbb` in $\{a^n \mid n \ge 0\}\{b^n \mid n \ge 0\}$?

:::step{why="The first half holds only a’s and the second only b’s, so the cut is where they meet."}
`a` and `bbbb`.
:::

:::step{why="Each half has its own n."}
`a` is $a^1$ and `bbbb` is $b^4$.
:::

:::answer
**Yes.** The two values of $n$ may differ.
:::

:::strings{#fig-ex-dial-pick spec="toc-01-ex-dials-23" depth="quick"}
:::
::::

::::example{#ex-dial-one view="row" level="medium" title="Counts that start at 1" adds="a lower limit in each set moves into the product" depth="quick"}
Which of $\varepsilon$, `a`, `ab`, `abb` are in $\{a^n \mid n \ge 1\}\{b^n \mid n \ge 1\}$?

:::step{why="The shortest product string joins the shortest string of each set."}
The shortest product string is `ab`.
:::

:::step{why="ε and a have no b, and the second set must give at least one."}
$\varepsilon$ and `a` are out. `abb` is `a`, then `bb`.
:::

:::answer
`ab` and `abb`. The product is $a^+b^+$.
:::

:::strings{#fig-ex-dial-one spec="toc-01-ex-from-one" depth="quick"}
:::
::::

::::example{#ex-dial-same view="row" level="gate" title="The same letter in both sets" adds="with one letter the counts add, and the cut is hidden" depth="quick"}
Which lengths are missing from $\{a^{2n} \mid n \ge 0\}\{a^{3n} \mid n \ge 0\}$?

:::step{why="The two counts are free, so the length is 2i + 3j."}
$0, 2, 3, 4 = 2+2, 5 = 2+3, 6, \dots$
:::

:::step{why="From 2 on, one 3 makes an odd length and 2s fill the rest."}
Every length from 2 on appears. Length 1 does not.
:::

:::answer
Only **length 1**.
:::

:::strings{#fig-ex-dial-same spec="toc-01-ex-two-three" depth="quick"}
:::
::::

::::example{#ex-dial-three view="row" level="gate" title="Tied inside, free outside" adds="a count stays tied only inside its own set" depth="quick"}
Describe $\{a^n \mid n \ge 0\}\{b^nc^n \mid n \ge 0\}$ and give a string that shows it is not $\{a^nb^nc^n\}$.

:::step{why="The two sets choose their counts independently, so they need two names."}
$a^i$, then $b^jc^j$.
:::

:::step{why="Any string with two different counts is outside the other set, and the smallest is easiest to check."}
$i = 1$, $j = 0$ gives `a`.
:::

:::answer
$\{a^ib^jc^j \mid i, j \ge 0\}$, and the string `a`.
:::
::::

:::pyq{id="cse-2014-2-cs-15" view="row" title="Two claims about one product" tests="fig-dials,ex-dials" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q06" view="row" title="How many strings in the product?" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q07" view="row" title="Both sets are matched inside" depth="quick"}
:::

## Is this string in L*?

**Picture it:** a floor of length 7 and tiles of a few fixed lengths. Can you cover it without cutting a tile? You lay the first, then the
next, and if the end does not fit you take one up and try another.

**Spot it:** a small set $L$ and “which of these strings are in $L^*$?”

Cut the string into pieces from $L$, with nothing left over. If a cut gets stuck, back up and try
another piece. **One good cut is enough; to say no, every cut must fail.**

**One by hand:** the pieces are `a`, `ab`, `ba`, and the string is `aba`.

- Start with `a`. Left over: `ba`, which is a piece. Done, the answer is yes.
- Start with `ab` instead. Left over: `a`, also a piece. A second good cut, but the first was already enough.

:::strings{#fig-cut spec="toc-01-cut" depth="quick"}
:::

Why must every cut fail before you say no? The string is in $L^*$ if **somebody** can cut it. Your first try going wrong shows only
that your first try was wrong.

:::trick{#forced-cut title="Is the cut forced?" depth="quick"}
If no piece begins another, only one piece fits at each place. Cut once from the left. The first time you are stuck, the answer is no.

- **Works when:** no piece of $L$ is the beginning of another.
- **Fails when:** one is. With $\{a, ab, ba\}$, `aab` gets stuck after `a · a`, yet `a · ab` works.
- **Example:** see the eleven symbols below.
:::

:::trick{#cut-from-right title="Or cut from the right" depth="quick"}
Pieces begin each other? Check the ends. If no piece ends another, cut from the right end, and that cut is forced.

- **Works when:** no piece of $L$ is the end of another.
- **Fails when:** one is, as with $\{a, ab, ba\}$. Then try every cut.
- **Example:** with $\{a, ab\}$, cut `abaab` from the right: `ab · a · ab`.
:::

::::example{#ex-cut level="gate" title="Eleven symbols, one pass" depth="quick"}
$L = \{aa, ba, abb\}$. Is `aabaabbaabb` in $L^*$?

:::step{why="aa, ba and abb: none of them begins another, so there is never a choice."}
The cut is forced.
:::

:::step{why="With a forced cut, only one piece fits at each place."}
`aa · ba · abb · aa`, and then `bb` is left.
:::

:::answer
No piece starts with `bb`, so the string is **not** in $L^*$.
:::
::::

::::example{#ex-cut-zero view="row" level="easy" title="Zero pieces count too" adds="ε is in every star, with no piece at all" depth="quick"}
$L = \{ab\}$. Which of $\varepsilon$, `ab`, `aab` and `abab` are in $L^*$?

:::step{why="Star allows zero pieces."}
$\varepsilon$ is in, although it is not in $L$.
:::

:::step{why="The only piece is ab, so the string must start with it."}
`ab` and `ab · ab` work. `aab` starts with `aa`, so nothing fits.
:::

:::answer
$\varepsilon$, `ab` and `abab`.
:::

:::strings{#fig-ex-cut-zero spec="toc-01-ex-cut-ab" depth="quick"}
:::
::::

::::example{#ex-cut-words view="row" level="medium" title="Say L* in words" adds="describe the star once, and no cut is needed" depth="quick"}
$L = \{aa, ab, ba, bb\}$. Which of `abbaab`, `abb` and `bbbb` are in $L^*$?

:::step{why="L has every string of length 2."}
Any string of even length can be cut into pairs.
:::

:::step{why="Every piece adds 2 to the length."}
An odd length is never reached.
:::

:::answer
`abbaab` and `bbbb`. $L^*$ is all strings of **even length**.
:::

:::strings{#fig-ex-cut-words spec="toc-01-ex-cut-even" depth="quick"}
:::
::::

::::example{#ex-cut-spare view="row" level="medium" title="A piece you can leave out" adds="a piece made from the others changes nothing" depth="quick"}
$L = \{a, aa, ab\}$. Find the smallest $M \subset L$ with $M^* = L^*$.

:::step{why="A piece that the others can build adds no string."}
`aa` is `a · a`, so drop it.
:::

:::step{why="A piece must stay when some string needs it."}
Only `a` gives the string `a`. Only `ab` brings a b.
:::

:::answer
$M = \{a, ab\}$.
:::

:::strings{#fig-ex-cut-spare spec="toc-01-ex-cut-spare" depth="quick"}
:::
::::

::::example{#ex-cut-many view="row" level="gate" title="How many ways to cut?" adds="one string can have several cuts and is still one string" depth="quick"}
$L = \{a, b, ab\}$. In how many ways can `abab` be cut into pieces of $L$?

:::step{why="The first ab is one piece or two."}
2 ways.
:::

:::step{why="The second ab is free in the same way."}
No piece crosses the middle, because `ba` is not in $L$. So $2 \cdot 2$.
:::

:::answer
**4** cuts, but `abab` is **one** string of $L^*$.
:::
::::

:::pyq{id="cse-2012-cs-25" view="row" title="Four strings, three pieces" tests="forced-cut,ex-cut" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q08" view="row" title="Pieces that begin each other" depth="quick"}
:::
:::practice{id="nx-toc-01-01-q09" view="row" title="Count the strings of length 6" depth="quick"}
:::

## Now make one

So far you were given the pieces and asked about the strings. Designing goes the other way, and it shows whether the idea is really yours.

Work backwards: here is $L^*$, find $L$. If your set is wrong, you get the shortest string it gets
wrong.

:::strings{#try-make spec="toc-01-make" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\varepsilon$ is a string, $\varnothing$ is a set with no strings, $\{\varepsilon\}$ is a set with one.
- $L\varnothing = \varnothing$, $L\{\varepsilon\} = L$, $\varnothing^* = \{\varepsilon\}$.
- Substrings of $n$ different symbols: $\frac{n(n+1)}{2}$, plus 1 with $\varepsilon$. Prefixes: $n + 1$.
- Joining two sets: rename the counts first, because they are not tied.
- In $L^*$? Cut from the left. To say no, every cut must fail.
- $L^0 = \{\varepsilon\}$ for every $L$. And $\varepsilon \in L^+$ exactly when $\varepsilon \in L$.
:::

Next: [powers, laws and counting](lesson:language-laws), the questions that ask about whole languages at once.
