---
id: grammars
subject: toc
chapter: context-free-grammars
title: What does this grammar generate?
order: 1
prerequisites: [strings-languages]
pyq_topics: [toc/cfg]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every language, count and step is worked out by _checks/toc/ch06_lessons.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg); every key derived again in _checks/toc/ch06_pyq.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 2; Hopcroft, Motwani and Ullman, chapter 5."
updated: "2026-12-22"
---

You put a gift into a small box, that box into a bigger one, and that one into a bigger one still. Whoever unpacks it meets the lids in exactly the opposite order. No machine with a fixed number of states can follow this for any number of boxes. One rule of a grammar can.

:::why{#why-grammars}
- **The problem:** in programs and in language, things stand **inside** each other: a bracket in a bracket, a loop in a loop. The end must match the beginning.
- **The obvious way:** a finite automaton that remembers how many are open.
- **Where it hurts:** there may be any number of them, and the last chapter showed that no fixed number of states is enough.
- **The idea:** do not check from left to right. **Build** the string from the outside to the inside. One rule writes the opening and the closing sign **in the same step**, so they can never come apart.
:::

:::viz{#story-boxes-viz spec="toc-06-story-boxes" mode="animate"}
:::

:::terms{#terms-grammars}
- **Rule $S \to aSb$:** wherever S stands, you may write a, S, b in its place.
- **Variable, terminal:** a capital letter that will still be replaced, and a symbol that stays.
- **Derivation:** the row of steps from S to a finished string.
- **Sentential form:** what you have in between, still with variables in it.
- **Leftmost derivation:** you always replace the first variable. **Rightmost:** always the last one.
- **To generate:** a grammar generates all strings that some derivation can reach.
:::

:::world{#world-grammars}
- **Programming languages:** the manual of a language describes a loop as `while ( condition ) statement`, where the statement may be a loop again.
- **HTML and JSON:** lists in lists and tags in tags, each closed in the right order.
- **Formulas:** a formula in brackets is a formula again. That sentence is already a grammar.
- **Where the idea comes from:** Noam Chomsky used such rules in the 1950s to describe sentences of human languages.
:::

**The way through this chapter:** first read and write grammars, then ask if a string has more than one meaning, then tidy up a grammar, and at the end a table by which a computer tests any string.

## Replace a variable, again and again

**One string from beginning to end.** The rules are $S \to aSb$ and $S \to \varepsilon$, and we want `aabb`:

- Begin with $S$.
- Use the first rule: $aSb$. The outer pair is there.
- Use it again on the S inside: $aaSbb$. The second pair is inside the first.
- Use the second rule: S disappears, and `aabb` is left.

Start with `S`. Replace one variable by one of its right sides. Stop when no variable is left. What
remains is a string of the language.

:::machine{#fig-first spec="toc-06-first-grammar" depth="quick"}
:::

The two ends grow in the same step, so they always match. **A variable in the middle is what lets a
grammar compare two parts of a string.**

Compare that with the grammars of chapter 4. There a rule wrote on one side only, $A \to aB$, and nothing tied the end to the beginning.

:::definition{#cfg-def term="CFG (context-free grammar)" depth="quick"}
Four things: $(V, T, P, S)$. The variables $V$, the terminals $T$, the rules $P$ and the start
variable $S$.

**Context-free** means that every left side is one single variable. So it can be replaced wherever
it stands.
:::

:::trap{#trap-eps title="Try the shortest strings first" depth="quick"}
Ask which strings of length 0, 1 and 2 are possible. One rule `S → ε` more or less changes the
answer, and usually removes two options.
:::

::::example{#ex-forms view="row" level="easy" title="Form or string?" adds="telling a line of a derivation from a finished string" depth="quick"}
`S → aSb |⁠ c`. Which of `aaSbb`, `aacbb`, `aSbb` and `c` can appear in a derivation, and which of them are in the language?

:::step{why="One use of the first rule adds an a and a b together."}
Every form has equal a's and b's around one S or one c. So `aSbb` never appears.
:::

:::step{why="Only a form without variables is a string of the language."}
`aaSbb` appears, but it is not in the language. It still holds S.
:::

:::answer
`aaSbb`, `aacbb` and `c` appear. Only `aacbb` and `c` are in the language.
:::

:::machine{#mv-forms spec="toc-06-ex-forms" depth="quick"}
:::
::::

::::example{#ex-rightmost view="row" level="medium" title="Write the rightmost derivation" adds="working from the right end" depth="quick"}
`S → aAS |⁠ a`, `A → SbA |⁠ ba`. Give the rightmost derivation of `aabbaa`.

:::step{why="The last variable goes first, so finish S at the right end."}
`S ⇒ aAS ⇒ aAa`
:::

:::step{why="A must become abba: an S, a b, and ba from the inner A. That A is the rightmost variable."}
`aAa ⇒ aSbAa ⇒ aSbbaa`
:::

:::step{why="Only one variable is left."}
`aSbbaa ⇒ aabbaa`
:::

:::answer
`S ⇒ aAS ⇒ aAa ⇒ aSbAa ⇒ aSbbaa ⇒ aabbaa`: 5 steps. The leftmost derivation has 5 steps too.
:::

:::machine{#mv-rightmost spec="toc-06-ex-rightmost" depth="quick"}
:::
::::

::::example{#ex-neither view="row" level="gate" title="Leftmost, rightmost or neither?" adds="a derivation that follows no fixed order" depth="quick"}
With `S → AB`, `A → aA |⁠ a`, `B → bB |⁠ b`, what is the derivation `S ⇒ AB ⇒ AbB ⇒ aAbB ⇒ aabB ⇒ aabb`?

:::step{why="The leftmost variable of AB is A, but B was replaced."}
The step `AB ⇒ AbB` is not leftmost.
:::

:::step{why="The rightmost variable of AbB is B, but A was replaced."}
The step `AbB ⇒ aAbB` is not rightmost.
:::

:::answer
**Neither.** It is still a correct derivation, and it has the same parse tree as the leftmost one.
:::

:::machine{#mv-neither spec="toc-06-ex-neither" depth="quick"}
:::
::::

## Which language does it generate?

**Picture it:** a machine for toys. You do not look at a hundred toys. You look at what each part of the machine adds: this one always puts two wheels on, that one paints as long as it likes.

**Spot it:** a few rules, and four sets such as $\{a^n b^n \mid n \ge 1\}$ to choose from.

Do not expand at random. Read one variable at a time, the innermost first, and name its **shape**.

:::table{#shapes title="Four shapes, with n ≥ 1" depth="quick"}
| Rules | Shape and strings |
|:--|:--|
| `X → aX \|⁠ a` | **free:** $a^n$ |
| `X → aXb \|⁠ ab` | **nested:** $a^n b^n$ |
| `S → XY` | **side by side:** X, then Y |
| `S → X \|⁠ Y` | **choice:** X or Y |
:::

:::machine{#fig-shapes spec="toc-06-shapes" depth="quick"}
:::

::::example{#ex-language level="medium" title="A new copy every time" depth="quick"}
What does `S → aSB |⁠ aB`, `B → bB |⁠ b` generate?

:::step{why="Innermost first. B is free."}
B makes one or more b's.
:::

:::step{why="Each use of an S rule writes one a and leaves one B behind."}
After $n$ uses: $a^n$ and then $n$ copies of B. Each copy chooses its own length.
:::

:::answer
$\{a^n b^m \mid m \ge n \ge 1\}$. The B's need **not** be equal to each other.
:::
::::

:::trick{#trick-ends title="Read the end first, then the tail" depth="quick"}
In `A → Aα |⁠ β` the string **starts** with β and the α's follow. In `A → αA |⁠ β` the α's come first and β **ends** it.

- **Works when:** A stands once in the rule, at one end of it.
- **Fails when:** A stands in the middle. `S → aSb |⁠ c` ties the two sides: `acbb` is not generated.
- **Example:** `S → Sab |⁠ b` makes `b`, `bab`, `babab`, … that is $b(ab)^*$.
:::

::::example{#ex-step-two view="row" level="easy" title="One letter, two at a time" adds="the step size of a rule over one letter" depth="quick"}
What does `S → aaS |⁠ a` generate?

:::step{why="S can end only with its last rule."}
The shortest string is `a`.
:::

:::step{why="Each use of S → aaS adds two a's."}
The other lengths are 3, 5, 7, …
:::

:::answer
All strings of a's of **odd** length: $a(aa)^*$.
:::

:::machine{#mv-step-two spec="toc-06-ex-step-two" depth="quick"}
:::
::::

::::example{#ex-two-centres view="row" level="medium" title="Two different centres" adds="several ways to end the nest" depth="quick"}
What does `S → aSb |⁠ aa |⁠ bb` generate?

:::step{why="It adds one a and one b each time."}
After $n$ rounds of the first rule: $a^n S b^n$.
:::

:::step{why="The centre is written once, so it alone decides who has more."}
`aa` ends as $a^{n+2} b^n$, and `bb` as $a^n b^{n+2}$.
:::

:::answer
$\{a^i b^j \mid |i - j| = 2\}$. The difference is **exactly** 2, on either side.
:::

:::machine{#mv-two-centres spec="toc-06-ex-two-centres" depth="quick"}
:::
::::

::::example{#ex-mirror-swap view="row" level="gate" title="A mirror that swaps the letters" adds="equal counts that are still not enough" depth="quick"}
What does `S → 0S1 |⁠ 1S0 |⁠ ε` generate? Is it every string with as many 0's as 1's?

:::step{why="The first and last symbol always differ, and so does every pair inside."}
Read from the right end, the second half is the first half with 0 and 1 swapped.
:::

:::step{why="It has two of each symbol, but its two ends are equal."}
`0110` is not generated.
:::

:::answer
Strings whose second half is the **swapped mirror** of the first, such as `0011` and `0101`. Not all balanced strings: `0110` is missing.
:::

:::machine{#mv-mirror-swap spec="toc-06-ex-mirror-swap" depth="quick"}
:::
::::

::::example{#ex-states view="row" level="gate" title="A variable that remembers" adds="a variable that remembers what was read" depth="quick"}
What does `S → bS |⁠ aX`, `X → aX |⁠ bX |⁠ ε` generate?

:::step{why="S cannot end by itself. Its only way out is aX."}
From S come b's, until one a is written.
:::

:::step{why="X writes both letters and can also end."}
After that a, anything may follow.
:::

:::answer
All strings over {a, b} with **at least one a**. S means “no a yet”, X means “seen one”.
:::

:::machine{#mv-states spec="toc-06-ex-states" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-9" view="row" title="Two choices at the start" tests="shapes,ex-language" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-10" view="row" title="abScT, and T is free" tests="ex-language" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-16" view="row" title="aS, bS or nothing" tests="trap-eps,shapes" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-42" view="row" title="Two grammars, “and” against “or”" tests="trap-eps,shapes" depth="quick"}
:::
:::pyq{id="cse-2009-cs-12" view="row" title="The same symbol on both ends" tests="trap-eps,shapes" depth="quick"}
:::
:::pyq{id="it-2008-it-34" view="row" title="AA or B" tests="shapes" depth="quick"}
:::
:::pyq{id="cse-1995-a-45" view="row" title="Which definitions give xⁿyⁿ?" tests="shapes,trap-eps" depth="quick"}
:::

:::note{#note-08-34 title="About IT 2008" depth="quick"}
The grammar also makes the string `1`, and no option includes it. Option B matches everything else,
so mark B.
:::
:::practice{id="nx-toc-06-01-q01" view="row" title="A free middle inside a nest" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q02" view="row" title="A marker in the centre" depth="quick"}
:::

## Find the condition on the exponents

**Picture it:** a shop bill. Every menu 1 has one drink and one cake, every menu 2 has one drink and two cakes. From the numbers of drinks and cakes you can work out how often each menu was sold.

**Spot it:** “the grammar generates $a^i b^j c^k$. What is the relation between $i$, $j$ and $k$?”

Do not list strings. Give each rule a counter and ask **what one use adds** to each exponent.

:::machine{#fig-exponents spec="toc-06-exponents" depth="quick"}
:::

**Rule:** write each exponent as a sum of uses, then remove the counters.

::::example{#ex-exponents level="gate" title="Two nested rules, one letter pair" depth="quick"}
`S → aSb |⁠ aSbb |⁠ ε` makes $a^i b^j$. What is the condition?

:::step{why="Let x and y be the uses of the first and the second rule."}
$i = x + y$ and $j = x + 2y$.
:::

:::step{why="x and y count how often a rule is used, so both must be 0 or more."}
$y = j - i \ge 0$ and $x = 2i - j \ge 0$.
:::

:::answer
$i \le j \le 2i$.
:::
::::

:::trick{#trick-edges title="Use one rule alone: that is an edge" depth="quick"}
Use only the first recursive rule, then only the second. Each gives an **edge** of the condition, and mixing them fills the space between.

- **Works when:** the rules differ by one symbol, so no value is jumped over.
- **Fails when:** they differ by more. `S → aSb |⁠ aSbbb |⁠ ε` has the edges $j = i$ and $j = 3i$, but never makes `abb`.
- **Example:** `S → aSb |⁠ aaSb |⁠ ε`: the edges are $i = j$ and $i = 2j$, so $j \le i \le 2j$.
:::

::::example{#ex-double view="row" level="easy" title="One against two" adds="a rule that writes two of one letter" depth="quick"}
Which condition does `S → aSbb |⁠ ε` put on $a^i b^j$?

:::step{why="One use adds one a and two b's, and nothing else adds letters."}
$n$ uses give $n$ a's and $2n$ b's.
:::

:::answer
$j = 2i$. There is only one rule that grows, so it is an equality.
:::

:::machine{#mv-double spec="toc-06-ex-double" depth="quick"}
:::
::::

::::example{#ex-at-least view="row" level="medium" title="A second rule that adds only a’s" adds="a free letter turns = into ≥" depth="quick"}
Which condition does `S → aaSb |⁠ T`, `T → aT |⁠ ε` put on $a^i b^j$?

:::step{why="This rule ties two a's to one b."}
$n$ uses of `S → aaSb` give $2n$ a's and $n$ b's.
:::

:::step{why="T → aT writes an a without a b."}
T adds any number of a's, so $i = 2j +$ something.
:::

:::answer
$i \ge 2j$. A rule that adds one letter alone turns = into ≥.
:::

:::machine{#mv-at-least spec="toc-06-ex-at-least" depth="quick"}
:::
::::

::::example{#ex-half view="row" level="gate" title="Two b’s for one c" adds="a rule that pays one for two, so a count must be even" depth="quick"}
Which condition does `S → aSc |⁠ T`, `T → bbTc |⁠ ε` put on $a^i b^j c^k$?

:::step{why="S writes one c for each a. T writes one c for each two b's."}
The c's number $i + j/2$.
:::

:::step{why="The only rule with b's writes two at a time."}
$j$ is even.
:::

:::answer
$2k = 2i + j$, with $j$ even. In short: $k = i + j/2$.
:::

:::machine{#mv-half spec="toc-06-ex-half" depth="quick"}
:::
::::

::::example{#ex-start-value view="row" level="gate" title="The last rule moves the condition" adds="the last rule sets the starting difference" depth="quick"}
Which condition does `S → aSb |⁠ abb` put on $a^i b^j$?

:::step{why="abb is the only way to end."}
Start at $i = 1$, $j = 2$: the difference $j - i$ is 1.
:::

:::step{why="S → aSb adds one to each side."}
The difference stays 1 in every string.
:::

:::answer
$j = i + 1$ and $i \ge 1$. The string `b` fits $j = i + 1$ but is **not** generated.
:::

:::machine{#mv-start-value spec="toc-06-ex-start-value" depth="quick"}
:::
::::

:::pyq{id="cse-2017-2-cs-16" view="row" title="One free part, one nested part" tests="fig-exponents,trap-eps" depth="quick"}
:::
:::pyq{id="it-2006-cs-34" view="row" title="Extra b’s after every pair" tests="ex-exponents" depth="quick"}
:::
:::pyq{id="cse-2000-b-7-b" view="row" title="The condition on i and j" tests="ex-exponents" depth="quick"}
:::
:::pyq{id="cse-1998-b-66-a" view="row" title="A core with a surplus" tests="ex-exponents" depth="quick"}
:::
:::pyq{id="cse-1997-a-55-a" view="row" title="Four letters, four counters" tests="fig-exponents,ex-exponents" depth="quick"}
:::

:::note{#note-06-34 title="About GATE 2000 and IT 2006" depth="quick"}
Both print the same grammar, and the key is $j \ge i$. Strictly, `b` alone is not generated, because
extra b's come only after some a. The exact condition is $j \ge i \ge 1$, or both 0.
:::
:::practice{id="nx-toc-06-01-q03" view="row" title="One c for a, two for b" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q04" view="row" title="How many strings with five b’s?" depth="quick"}
:::

## Grows in the middle, yet regular

**Picture it:** you string beads on both ends of a thread. If all beads are the same, nobody can see at the end which ones came on the left. Then only the number counts.

**Spot it:** a rule like `S → 0S0`, and options that say “regular” and “not regular”.

A nested rule does not decide the matter. Ask: **do the two ends have to be compared?**

:::machine{#fig-ends spec="toc-06-both-ends" depth="quick"}
:::

**Rule:** a CFG over **one letter** always gives a regular language. With two
letters, look for rules that let one end grow alone.

::::example{#ex-regular level="gate" title="It looks like palindromes" depth="quick"}
`S → aSa |⁠ aSb |⁠ bSa |⁠ bSb |⁠ a |⁠ b`. Is the language regular?

:::step{why="All four pairs of ends are allowed, so the left end says nothing about the right end."}
Each step adds any two symbols. The last step puts any one symbol in the middle.
:::

:::answer
Every string of **odd length**. Regular: a DFA with 2 states.
:::
::::

:::trick{#trick-lengths title="One letter: write only the lengths" depth="quick"}
Start with the length of the last rule. Add what one use of the repeating rule adds. A fixed step means **regular**.

- **Works when:** all terminals are the same letter and each rule has at most one variable.
- **Fails when:** a rule has two variables. In `S → aSS |⁠ a` one use writes one a, but the extra S needs one too: 1, 3, 5, … and not 1, 2, 3.
- **Example:** `S → aaaS |⁠ aa`: 2, 5, 8, … that is length 2 mod 3, a DFA with 3 states.
:::

::::example{#ex-same-letter view="row" level="easy" title="The same letter on both sides" adds="one letter: left and right cannot be told apart" depth="quick"}
Is the language of `S → aSa |⁠ ε` regular?

:::step{why="With one letter nobody can see on which side an a was written. Each use adds two."}
Only the length counts: 0, 2, 4, …
:::

:::answer
**Yes:** $(aa)^*$. `S → aaS |⁠ ε` gives the same strings without a middle.
:::

:::machine{#mv-same-letter spec="toc-06-ex-same-letter" depth="quick"}
:::
::::

::::example{#ex-loose-ends view="row" level="medium" title="Each side can also grow alone" adds="a nested rule that adds nothing" depth="quick"}
Is the language of `S → aSb | aS | Sb | ε` regular?

:::step{why="aS and Sb each grow one side."}
a's can be added alone, and so can b's.
:::

:::step{why="The counts are free. The rule aSb adds nothing new."}
Every string $a^i b^j$ is generated.
:::

:::answer
**Yes:** $a^* b^*$. One nested rule does not make a language non-regular.
:::

:::machine{#mv-loose-ends spec="toc-06-ex-loose-ends" depth="quick"}
:::
::::

::::example{#ex-all-pairs view="row" level="medium" title="All four pairs of ends" adds="every pair of ends allowed, so only the length is left" depth="quick"}
Is the language of `S → 0S0 | 0S1 | 1S0 | 1S1 | ε` regular?

:::step{why="All four pairs 00, 01, 10 and 11 are allowed."}
The two ends say nothing about each other.
:::

:::step{why="Every rule adds two symbols."}
Only the length is fixed: 0, 2, 4, …
:::

:::answer
**Yes:** all strings of **even length**. Leave out `0S1` and `1S0` and it becomes even palindromes, which are not regular.
:::

:::machine{#mv-all-pairs spec="toc-06-ex-all-pairs" depth="quick"}
:::
::::

::::example{#ex-marked-middle view="row" level="gate" title="One marker changes the answer" adds="a marker in the middle makes the length count again" depth="quick"}
Is the language of `S → 0S0 | 0S1 | 1S0 | 1S1 | c` regular? With `S → ε` in place of `S → c` it was.

:::step{why="Each step adds one symbol on each side, and c ends it."}
The strings are $x c y$ with $|x| = |y|$, x and y over {0, 1}.
:::

:::step{why="Without c nobody could see where the middle is. The c shows it."}
The equal length is now a real condition.
:::

:::step{why="It would have to remember how many symbols came before c."}
No finite machine can test it.
:::

:::answer
**No.** $\{x c y \mid |x| = |y|\}$ is context-free, but not regular.
:::

:::machine{#mv-marked-middle spec="toc-06-ex-marked-middle" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-29" view="row" title="A nest around a free middle" tests="ex-regular,trap-eps" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-5" view="row" title="S → 0S0 | 00" tests="fig-ends,trap-eps" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q05" view="row" title="Which of these are regular?" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q06" view="row" title="How many DFA states?" depth="quick"}
:::

## Which of these strings is generated?

**Picture it:** somebody shows you a toy and asks if your machine made it. First look for something your machine never does. Only if you find nothing, try to build it.

**Spot it:** a grammar and four strings.

Count first: a relation between the letters often removes two strings. Then search from the top,
always replacing the first variable, and drop a line as soon as it disagrees with the string.

:::machine{#fig-search spec="toc-06-search" depth="quick"}
:::

::::example{#ex-peel level="medium" title="Peel both ends" depth="quick"}
`S → aSa |⁠ bSb |⁠ aa`. Which of `abba`, `baab`, `aabb` is generated?

:::step{why="Every rule fixes both ends, so go from the string back to S."}
`baab`: peel b and b. `aa` is left, and `S → aa` makes it.
:::

:::step{why="The others must fail somewhere."}
`abba`: peel a and a. `bb` is left, and no rule makes it. `aabb`: its ends differ.
:::

:::answer
Only `baab`.
:::
::::

:::trick{#trick-reject title="Let the counts reject, not accept" depth="quick"}
Find a count that no rule can break, and strike out every option that breaks it. Derive only what is left.

- **Works when:** every rule keeps the relation.
- **Fails when:** a string passes the count and you accept it at once. `S → aSb |⁠ SS |⁠ ε` never makes `ba`, although its counts are equal.
- **Example:** `S → aSb |⁠ aS |⁠ ε` keeps #a ≥ #b, so `abb` is out without a derivation.
:::

::::example{#ex-prefix view="row" level="easy" title="Never more closed than open" adds="checking every prefix, not only the total" depth="quick"}
`S → aSb |⁠ SS |⁠ ε`. Which of `aababb` and `abba` is generated?

:::step{why="aSb puts something inside one pair, SS puts two parts side by side."}
Read a as “open” and b as “close”.
:::

:::step{why="After abb there are two b's and only one a: a b closes nothing."}
`abba` fails at its third symbol.
:::

:::answer
`aababb` is generated. `abba` is not, although its counts are equal.
:::

:::machine{#mv-prefix spec="toc-06-ex-prefix" depth="quick"}
:::
::::

::::example{#ex-track view="row" level="medium" title="Walk instead of search" adds="one variable at the end: walk, do not search" depth="quick"}
`S → aS |⁠ bA`, `A → aA |⁠ bS |⁠ ε`. Which of `babab` and `abab` is generated?

:::step{why="Each step writes one symbol, and the symbol decides the rule."}
Read the string once, from left to right.
:::

:::step{why="It ends in A, and A can vanish. So it is generated."}
`babab` goes S, A, A, S, S, A.
:::

:::step{why="It ends in S, and S cannot vanish."}
`abab` goes S, S, A, A, S.
:::

:::answer
Only `babab`. A string is generated when its number of **b's is odd**.
:::

:::machine{#mv-track spec="toc-06-ex-track" depth="quick"}
:::
::::

::::example{#ex-pieces view="row" level="gate" title="Peel from the outside" adds="two sides that grow alone from a marker" depth="quick"}
`S → abS |⁠ Sba |⁠ c`. Is `abcbaba` generated? Is `ababcab`?

:::step{why="c is written last, so it separates the front from the back."}
Cut the string at the c.
:::

:::step{why="The front must be a chain of ab, the back a chain of ba."}
`abcbaba` is `ab`, c, `baba`: it fits.
:::

:::step{why="Its back is ab, not ba."}
`ababcab` does not fit.
:::

:::answer
`abcbaba` is generated, `ababcab` is not. Front and back need **not** have the same length.
:::

:::machine{#mv-pieces spec="toc-06-ex-pieces" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-46" view="row" title="Two grammars for an array declaration" tests="fig-search" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-34" view="row" title="The one it cannot make" tests="fig-search" depth="quick"}
:::
:::pyq{id="it-2008-it-78" view="row" title="Four strings of length 7" tests="fig-search,ex-peel" depth="quick"}
:::
:::pyq{id="it-2007-cs-48" view="row" title="Six strings of x and y" tests="fig-search" depth="quick"}
:::
:::pyq{id="cse-2007-cs-78" view="row" title="Count, then derive" tests="fig-search" depth="quick"}
:::
:::pyq{id="it-2006-cs-4" view="row" title="Not a palindrome" tests="ex-peel" depth="quick"}
:::

:::note{#note-07-48 title="About IT 2007" depth="quick"}
As printed, with `B → yBB`, only (iii) and (iv) are generated and no option fits. The key C belongs
to the usual grammar for equal counts, with `B → xBB`. Use that rule.
:::
:::practice{id="nx-toc-06-01-q07" view="row" title="Pick the generated string" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q08" view="row" title="Two S’s in every bracket" depth="quick"}
:::

## Which count relation always holds?

**Picture it:** a pair of scales. If every rule puts the same weight on both sides, the scales are level at the end, no matter which rules were used and how often.

**Spot it:** statements about $n_a(w)$ and $n_b(w)$, “for every string” or “there is a string”.

:::machine{#fig-plane spec="toc-06-balance" depth="quick"}
:::

**Rule:** count uses of rules, not strings. One string can prove “there is”. Only the rules can prove
“for every”.

::::example{#ex-counts level="gate" title="Every S ends as one a" depth="quick"}
`S → SbS |⁠ a`. How are $n_a$ and $n_b$ related?

:::step{why="The number of a's at the end is the number of S's, because each S ends by writing exactly one a."}
One use of `S → SbS` adds one b and one more S.
:::

:::step{why="The derivation starts with one S, and every use adds one more."}
After $x$ uses: $x$ b's and $x + 1$ S's, so $x + 1$ a's.
:::

:::answer
$n_a = n_b + 1$ in every string.
:::
::::

:::trick{#trick-value title="Give S a value and test every rule" depth="quick"}
Take the shortest string and work out #a − #b. That is the value of S. Put it into every other rule. If each gives the same value, it holds for **every** string.

- **Works when:** all rules agree on the value.
- **Fails when:** one rule gives another value. Add `S → aS` below and it gives 2, so only $\ge$ is left.
- **Example:** `S → SbS |⁠ a`: S = 1 from `a`, and `SbS` gives 1 − 1 + 1 = 1. So #a = #b + 1 always.
:::

::::example{#ex-strict view="row" level="easy" title="At least one more" adds="the last rule makes the relation strict" depth="quick"}
Which relation always holds in `S → aS |⁠ aSb |⁠ a`?

:::step{why="It comes from the last rule, which every string needs."}
The shortest string `a` has one a more than b's.
:::

:::step{why="No rule adds a b without an a."}
The lead never shrinks.
:::

:::answer
#a > #b in every string.
:::

:::machine{#mv-strict spec="toc-06-ex-strict" depth="quick"}
:::
::::

::::example{#ex-between view="row" level="medium" title="Two limits at once" adds="an upper and a lower limit from two rules" depth="quick"}
Which relations always hold in `S → aSb |⁠ aSbb |⁠ ε`?

:::step{why="Even the rule with the fewest b's adds one for each a."}
#b is never below #a.
:::

:::step{why="The rule with the most b's adds two for each a."}
#b is never above 2 · #a.
:::

:::answer
#a ≤ #b ≤ 2 · #a. Test both limits when the options offer only one of them.
:::

:::machine{#mv-between spec="toc-06-ex-between" depth="quick"}
:::
::::

::::example{#ex-parity view="row" level="medium" title="Even, wherever they stand" adds="a relation about even and odd, and asking it backwards" depth="quick"}
What is always true of the a's in `S → aSa | bS | Sb | ε`? Is that also enough for a string to be generated?

:::step{why="Each rule adds two a's or none."}
#a is always even.
:::

:::step{why="After the b's are gone, a string with an even number of a's has an a at each end. So nothing can stop you."}
Peel off b's at both ends, then a pair of a's, and go on.
:::

:::answer
#a is always even, and here **every** string with an even number of a's is generated.
:::

:::machine{#mv-parity spec="toc-06-ex-parity" depth="quick"}
:::
::::

::::example{#ex-weights view="row" level="gate" title="Three variables, three values" adds="a value for each variable, not only for S" depth="quick"}
`S → aB |⁠ bA`, `A → a |⁠ aS`, `B → b |⁠ bS`. Compare #a and #b in every string from S, A and B.

:::step{why="The short rules a, b and aB give these values."}
Guess #a − #b: A = 1, B = −1, S = 0.
:::

:::step{why="If every rule of a variable gives the same value, all its strings have it."}
Test the other rules: `bA` gives 0, `aS` gives 1, `bS` gives −1.
:::

:::answer
S: #a = #b. A: one a more. B: one b more. But `aabb` is **not** generated: the values reject, they never accept.
:::

:::machine{#mv-weights spec="toc-06-ex-weights" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-42" view="row" title="Twice as many, or never fewer?" tests="ex-counts,fig-plane" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-42" view="row" title="Three letters, three rules" tests="ex-counts" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q09" view="row" title="Which are always true?" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q10" view="row" title="The most b’s with five a’s" depth="quick"}
:::

## Three blocks: who is paired with whom?

**Picture it:** three groups at a dance. One group is as large as the other two together, so it has a partner for everyone. Draw a line between partners. If lines cross, a nest cannot do it.

**Spot it:** a condition such as $k = i + j$ on $a^i b^j c^k$.

The letter that is the **sum** has to pay for both others. Draw an arc from every symbol to its
partner. Each arc is one use of a rule.

:::machine{#fig-blocks3 spec="toc-06-three-blocks" depth="quick"}
:::

**Rule:** arcs inside each other are one nest inside another. Arcs next to each other are two
variables side by side. **Crossing** arcs have no context-free grammar.

::::example{#ex-blocks3 level="gate" title="The sum is at the front" depth="quick"}
Write a grammar for $\{a^i b^j c^k \mid i = j + k\}$.

:::step{why="The a's touch the b's first, so the b's take the inner a's."}
Inner nest: `X → aXb |⁠ ε`
:::

:::step{why="The c's stand outside the b's, so their a's stand outside too."}
Outer nest: `S → aSc |⁠ X`
:::

:::answer
`S → aSc |⁠ X`, `X → aXb |⁠ ε`. For `aaabcc`: two outer arcs and one inner arc.
:::
::::

:::trick{#trick-far title="Far pair outside, near pair inside" depth="quick"}
Find the two blocks that stand farthest apart and are paired. Write that rule first, for S. The nearer pair goes in the middle.

- **Works when:** the arcs nest or stand side by side.
- **Fails when:** they cross. For $a^n b^m c^n d^m$ the first rule `S → aSc` leaves no place for the d’s, and no other rule helps.
- **Example:** $a^n b^m c^m d^n$: a with d outside, b with c inside: `S → aSd |⁠ X`, `X → bXc |⁠ ε`.
:::
::::example{#ex-free-third view="row" level="easy" title="Two tied, one free" adds="a block tied to nobody" depth="quick"}
Write a grammar for $\{a^n b^n c^m \mid n, m \ge 0\}$.

:::step{why="They are neighbours, and their counts are tied."}
Nest a and b: `X → aXb |⁠ ε`
:::

:::step{why="Its count is tied to nobody."}
Let c run freely: `Y → cY |⁠ ε`
:::

:::answer
`S → XY`, `X → aXb |⁠ ε`, `Y → cY |⁠ ε`.
:::

:::machine{#mv-free-third spec="toc-06-ex-free-third" depth="quick"}
:::
::::

::::example{#ex-double-pay view="row" level="medium" title="The a’s pay double" adds="one letter that is worth two" depth="quick"}
Write a grammar for $\{a^i b^j c^k \mid k = 2i + j\}$.

:::step{why="The a's stand outside, so their two c's each stand outside too."}
Outer nest: `S → aScc |⁠ X`
:::

:::step{why="The b's take the c's that are left in the middle."}
Inner nest: `X → bXc |⁠ ε`
:::

:::answer
`S → aScc |⁠ X`, `X → bXc |⁠ ε`. For `abccc`: the a takes the last two c's.
:::

:::machine{#mv-double-pay spec="toc-06-ex-double-pay" depth="quick"}
:::
::::

::::example{#ex-jump-over view="row" level="gate" title="Jump over the middle" adds="a pair with free letters of two kinds between" depth="quick"}
Write a grammar for $\{a^i b^j c^k \mid k \ge i\}$.

:::step{why="Each a needs its own c, with everything else between them."}
Pairs first: `S → aSc |⁠ T`
:::

:::step{why="They stand to the right of all b's, so they are written before the b's, from the right."}
Extra c's next: `T → Tc |⁠ B`
:::

:::step{why="No condition touches them."}
Then the b's: `B → bB |⁠ ε`
:::

:::answer
`S → aSc |⁠ T`, `T → Tc |⁠ B`, `B → bB |⁠ ε`.
:::

:::machine{#mv-jump-over spec="toc-06-ex-jump-over" depth="quick"}
:::
::::

::::example{#ex-four view="row" level="gate" title="Four blocks, one sum" adds="four blocks, and a choice of which one runs out" depth="quick"}
Write a grammar for $\{a^i b^j c^k d^l \mid i + j = k + l\}$.

:::step{why="a and d are the outermost blocks."}
Pair a's with d's: `S → aSd |⁠ X |⁠ Y`
:::

:::step{why="One of the two blocks runs out first. The other then pairs with the next block inside."}
No a's left: `X → bXd |⁠ Z`. No d's left: `Y → aYc |⁠ Z`.
:::

:::step{why="Only b's and c's are left, and they are neighbours."}
Close with `Z → bZc |⁠ ε`.
:::

:::answer
`S → aSd |⁠ X |⁠ Y`, `X → bXd |⁠ Z`, `Y → aYc |⁠ Z`, `Z → bZc |⁠ ε`.
:::

:::machine{#mv-four spec="toc-06-ex-four" depth="quick"}
:::
::::

:::practice{id="nx-toc-06-01-q13" view="row" title="The sum is in the middle" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q14" view="row" title="How many strings of length 8?" depth="quick"}
:::

## Write a grammar for a condition

**Picture it:** two rows of people pair up from the inside. Those who are left over all stand on one side. So first write the pairs, then the rest.

**Spot it:** “which grammar generates $\{a^i b^j \mid i \ne j\}$?”

Build the matched core with one nested variable. Then add the surplus on **one** side, and at least
one symbol of it. “Or” becomes a choice at the start.

:::machine{#fig-core spec="toc-06-core-and-surplus" depth="quick"}
:::

::::example{#ex-write level="medium" title="At least twice as many b’s" depth="quick"}
Write a grammar for $\{a^i b^j \mid j \ge 2i\}$.

:::step{why="The core carries the smallest allowed ratio."}
`S → aSbb`
:::

:::step{why="“At least” allows a surplus of 0."}
End the core with free b's: `S → B`, `B → bB |⁠ ε`.
:::

:::answer
`S → aSbb |⁠ B`, `B → bB |⁠ ε`. Test it: ε, `b` and `abb` are in, `ab` is not.
:::
::::

:::machine{#try-more-b spec="toc-06-try-more-b" depth="quick"}
:::
:::trick{#trick-surplus title="Read the sign, choose the ending" depth="quick"}
Build the equal core. For $\ge$ end it with a variable that may stop at ε. For $>$ it must write at least one symbol. For $\ne$ choose $>$ or $<$ at the start.

- **Works when:** the surplus has no upper limit.
- **Fails when:** the condition has two sides, as in $i \le j \le 2i$. A free ending makes `abbb`, which is too much. Use two core rules, `aSb` and `aSbb`.
- **Example:** $i \ge j$: `S → aSb |⁠ A`, `A → aA |⁠ ε`.
:::

::::example{#ex-same-ends view="row" level="easy" title="Starts and ends with the same letter" adds="the shortest strings need rules of their own" depth="quick"}
Write a grammar for all strings over {a, b} whose first and last symbol are equal.

:::step{why="They must be equal, so one rule writes both."}
Fix both ends: `S → aXa |⁠ bXb`
:::

:::step{why="Nothing is asked of it."}
Free the middle: `X → aX |⁠ bX |⁠ ε`
:::

:::step{why="One symbol is its own first and last. The other rules start at length 2."}
Add `S → a |⁠ b`.
:::

:::answer
`S → aXa | bXb | a | b`, `X → aX |⁠ bX |⁠ ε`. This language is even regular.
:::

:::machine{#mv-same-ends spec="toc-06-ex-same-ends" depth="quick"}
:::
::::

::::example{#ex-middle-a view="row" level="medium" title="An a in the middle" adds="fixing the centre instead of the ends" depth="quick"}
Write a grammar for all strings of odd length over {a, b} whose **middle** symbol is a.

:::step{why="The two sides need equal length, and nothing more."}
Use all four pairs of ends: `aSa | aSb | bSa | bSb`.
:::

:::step{why="The last symbol written stands in the middle."}
End with `S → a`.
:::

:::answer
`S → aSa | aSb | bSa | bSb | a`.
:::

:::machine{#mv-middle-a spec="toc-06-ex-middle-a" depth="quick"}
:::
::::

::::example{#ex-equal view="row" level="gate" title="As many a’s as b’s, in any order" adds="any order of letters: cutting where the count returns to 0" depth="quick"}
Write a grammar for all strings with #a = #b.

:::machine{#mv-equal spec="toc-06-ex-equal" depth="quick"}
:::

:::step{why="The two ends cancel each other, so the rest is balanced again."}
Different ends: `S → aSb |⁠ bSa`
:::

:::step{why="Counted from the left, #a − #b returns to 0 somewhere inside, and there the string can be cut."}
Equal ends, as in `abba`: `S → SS`
:::

:::step{why="The empty string is balanced too."}
Close with `S → ε`.
:::

:::answer
`S → aSb | bSa | SS | ε`. Without `SS` the string `abba` is lost.
:::
::::

::::example{#ex-not-palindrome view="row" level="gate" title="Everything that is not a palindrome" adds="writing a grammar for a “not”" depth="quick"}
Write a grammar for all strings over {a, b} that are **not** palindromes.

:::step{why="They agree so far, so the mistake must still come."}
Equal ends: `S → aSa |⁠ bSb`
:::

:::step{why="This pair breaks the palindrome."}
Different ends: `S → aXb |⁠ bXa`
:::

:::step{why="One mistake is enough. The inside no longer matters."}
Then anything: `X → aX |⁠ bX |⁠ ε`
:::

:::answer
`S → aSa | bSb | aXb | bXa`, `X → aX |⁠ bX |⁠ ε`. One wrong pair is enough.
:::

:::machine{#mv-not-palindrome spec="toc-06-ex-not-palindrome" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-84" view="row" title="Which grammar gives i ≠ j?" tests="fig-core,trap-eps" depth="quick"}
:::
:::pyq{id="cse-1998-b-66-b" view="row" title="Two blocks, joined by “or”" tests="fig-core,ex-write" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q11" view="row" title="At least twice as many a’s" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q15" view="row" title="More a’s than b’s" depth="quick"}
:::

## How many steps does the derivation take?

**Picture it:** a bill in a shop where every use of a rule costs one coin, also the rules that write nothing.

**Spot it:** “the length of the derivation of $a^l b^m$”.

One step is one use of a rule. The order of the steps does not matter.

:::machine{#fig-steps spec="toc-06-count-steps" depth="quick"}
:::

**Rule:** add the uses of every rule. An ε-rule and a rule such as `S → A` write nothing, but each
use is still a step.

::::example{#ex-steps level="medium" title="A formula for the figure" depth="quick"}
With the same grammar, how many steps make $a^l b^m$ with $l > m$?

:::step{why="Charge each step to the symbols it writes."}
$m$ steps write a pair. $l - m$ steps write one a. One step ends with ε.
:::

:::answer
$m + (l - m) + 1 = l + 1$ steps. For `aaaabb`: 5.
:::
::::

:::trick{#trick-one-each title="One symbol for each step" depth="quick"}
If every rule writes exactly one terminal, the number of steps **is** the length. Add 1 for each use of an ε-rule or a unit rule.

- **Works when:** no rule writes two terminals.
- **Fails when:** one does. With `S → aSb |⁠ ε`, `aabb` takes 3 steps and not 5.
- **Example:** `S → aS |⁠ bS |⁠ ε`: a string of length 6 takes 6 + 1 = 7 steps.
:::

::::example{#ex-linear view="row" level="easy" title="One symbol a step" adds="the extra step for ε" depth="quick"}
How many steps does `S → aS |⁠ bS |⁠ ε` need for a string of length $n$?

:::step{why="The first two rules write one symbol each."}
$n$ steps write the symbols.
:::

:::step{why="Only S → ε ends the derivation."}
One more step removes S.
:::

:::answer
$n + 1$ steps.
:::

:::machine{#mv-linear spec="toc-06-ex-linear" depth="quick"}
:::
::::

::::example{#ex-joins view="row" level="medium" title="Pay for the joins too" adds="steps that only place two parts side by side" depth="quick"}
`S → SS |⁠ aSb |⁠ ab`. How many steps does `abaabb` need?

:::step{why="Each pair is one use of aSb or ab."}
3 steps write the 3 pairs.
:::

:::step{why="There are two parts side by side: ab and aabb."}
1 step is `S → SS`.
:::

:::answer
4 steps. In general: number of pairs + number of joins.
:::

:::machine{#mv-joins spec="toc-06-ex-joins" depth="quick"}
:::
::::

::::example{#ex-two-s view="row" level="gate" title="Every pair leaves two variables" adds="counting how many variables must vanish" depth="quick"}
How many steps does `S → aSbS |⁠ ε` need for a string with $n$ a's?

:::step{why="Only the first rule writes, and it writes one a."}
$n$ steps write.
:::

:::step{why="Each use of the first rule turns one S into two, and all of them must vanish."}
$n + 1$ steps are `S → ε`.
:::

:::answer
$n + (n + 1) = 2n + 1$ steps. The shape of the string does not matter.
:::

:::machine{#mv-two-s spec="toc-06-ex-two-s" depth="quick"}
:::
::::

::::example{#ex-expression view="row" level="gate" title="Steps for an expression" adds="unit rules in the count" depth="quick"}
`E → E+T |⁠ T`, `T → T*F |⁠ F`, `F → i`. How many steps for `i+i*i`?

:::step{why="There are three i's."}
3 steps are `F → i`.
:::

:::step{why="E → E+T and T → T*F once each."}
2 steps write the operators.
:::

:::step{why="The first i must come down from E to F. The product must come down from T to F at its left end."}
3 steps are unit rules: `E → T` once, `T → F` twice.
:::

:::answer
3 + 2 + 3 = **8** steps. The unit rules are easy to forget.
:::

:::machine{#mv-expression spec="toc-06-ex-expression" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-85" view="row" title="Steps for a string with l ≠ m" tests="ex-steps,fig-steps" depth="quick"}
:::
:::practice{id="nx-toc-06-01-q12" view="row" title="Pairs outside, c’s inside" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Shortest strings first: length 0, 1 and 2 remove most options.
- Shapes: `X → aX` is free, `X → aXb` is nested, `XY` is side by side, `|` is a choice.
- Exponents: one counter per rule, then remove the counters. Steps: add all uses, ε-rules too.
- Over one letter, every context-free language is regular.
- Membership: count, then search from the top and drop a line at the first wrong symbol.
- Count relations: give S a value and test every rule.
- Three blocks: far pair outside, near pair inside. Crossing pairs have no grammar.
:::

Next: [parse trees and ambiguity](lesson:ambiguity).
