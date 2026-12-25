---
id: scanner
subject: cd
chapter: lexical-analysis
title: "How a scanner is built"
order: 2
prerequisites: [tokens]
pyq_topics: [cd/lexical]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cut and count is made by a longest-match scanner written in _checks/cd/_lib02.py."
  - "PYQs: src/gate/questions.json (cd/lexical, toc/regular); every key derived again in _checks/cd/ch02_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools, sections 3.2, 3.5 and 3.8."
updated: "2026-12-24"
---

You can cut a line by eye now. But a language has dozens of kinds of words, and a program may have a million characters. Who writes the code that does the cutting?

Mostly nobody does. You write a list such as “a name is a letter, then letters and digits”, and a tool named **Lex** turns the list into a finished scanner. This lesson opens that scanner and shows what runs inside.

:::why{#why-scanner}
- **The problem:** about 30 keywords, 40 operators, names, numbers, strings and comments. For each character the scanner must know which of them are still possible.
- **The obvious way:** write it by hand: `if` the character is `<` then look at the next one, `else if` it is a digit, and so on.
- **Where it hurts:** hundreds of cases that disturb each other. Add `<<=` to the language, and you must find every place that thinks about `<`.
- **The idea:** say only **what** each word looks like. One machine then follows all descriptions at the same time, and two simple rules settle every dispute.
:::

:::viz{#story-race-viz spec="cd-story-race" mode="animate"}
:::

:::terms{#terms-scanner}
- **Regular expression:** a short way to write a pattern. `a*` means any number of a's, also none. `a|b` means a or b. `digit+` means one or more digits.
- **Match:** a rule matches a text when the whole text fits its pattern.
- **State:** where a machine stands. It sums up all it must remember of what it has read.
- **DFA:** a machine that has exactly one next state for each character. It never has to guess.
- **NFA:** a machine that may have several next states at once. Easier to draw, slower to run.
- **Buffer:** a piece of memory that holds a part of the file.
:::

## From a list to a running scanner

Let us build a tiny scanner for three kinds of words. The rules, in this order:

1. keyword: `if`
2. name: a letter, then letters or digits
3. number: one or more digits

Now it reads `iffy 42`. All three rules start together at the first character.

| Read so far | keyword | name | number | Last whole match |
|---|---|---|---|---|
| `i` | still hoping | matches | dead | name `i` |
| `if` | matches | matches | dead | keyword `if` |
| `iff` | dead | matches | dead | name `iff` |
| `iffy` | dead | matches | dead | name `iffy` |
| `iffy` and a blank | dead | dead | dead | name `iffy` |

All rules are dead, so the word ends at the last whole match: the name `iffy`. Now the scanner starts again behind it.

Two decisions were made on the way, and you would have made the same ones:

- After `if` it did **not** stop, though the keyword was complete. A longer word might come, and it did. This is **longest match**.
- At `if` two rules matched the same two letters. Had the word ended there, the keyword would have won, because it stands **first** in the list.

:::intuition{#int-one-machine title="Why one machine is enough" depth="quick"}
Eighty rules side by side sound slow. But the set of rules that are still alive is all you must remember, and there are only finitely many such sets. Make each set a state. Then one table lookup per character does it all.
:::

:::world{#world-scanner}
- **Lex and Flex:** Lex was written at Bell Labs in the 1970s. Flex is the free version found on most Linux systems.
- **GCC and Clang:** use scanners written by hand, mainly for speed and good error messages. The two rules inside are the same.
- **`grep`:** finds lines that fit a regular expression, with automata of the same kind.
:::

## Longest match cuts the input

**Picture it:** runners start together and drop out one by one. You do not stop the race when the first one passes a flag. You wait until nobody runs any more, and then look who passed the **last** flag. There the word ends.

**Spot it:** token patterns, one input string, and “which sequence of tokens is produced?” or “how many tokens?”.

All rules read at the same time. The scanner remembers the last place where some rule had a **whole** match. When every rule is dead, it cuts there and starts again.

:::machine{#fig-longest spec="cd-02-longest" depth="quick"}
:::

:::trick{#trick-last-letter title="Look for the last possible end" depth="quick"}
If a pattern must end with one letter, only the places of that letter can be its end. Try the last one first.

- **Works when:** each pattern ends with a fixed letter, as in $(b|c)^*a$.
- **Fails when:** a pattern may end with several letters, as in $a(b|c)^*$. Then read it letter by letter until it dies.
- **Example:** $(b|a)^*c$ on `bbaacabc` cannot pass the first c, so it ends there.
:::

:::trick{#trick-digit-start title="Chunks that begin with a digit" depth="quick"}
With only names and numbers: count the chunks between blanks. Add 1 for each chunk that starts with a digit and contains a letter.

- **Works when:** a name is a letter with letters and digits, and a number is digits only.
- **Fails when:** numbers may contain letters, as `0x1F` or `2e5`, or when a name must not contain digits.
- **Example:** `x1 23mm 78` has 3 chunks and one extra: 4 tokens.
:::

::::example{#ex-longest level="medium" title="A race of three rules" depth="quick"}
Rules in this order: P is $ab$, Q is $a^*b$, R is $b(a|b)^*c$. Which tokens does `abaab` give?

:::step{why="P matches ab. Q matches ab too. R needs a b first."}
P and Q both have length 2: the earlier rule P wins. `ab` is cut off.
:::

:::step{why="P dies at the second a. Q reads aa and then b."}
From `aab`: Q has length 3.
:::

:::answer
P Q
:::
::::

:::machine{#fig-firstcut spec="cd-02-firstcut" depth="quick"}
:::

::::example{#ex-no-blank view="row" level="easy" title="No blank is needed" adds="a token ends where its rule dies, not at a blank" depth="quick"}
Rules: number is digit+, name is letter(letter|digit)*. How many tokens has `12ab3`?

:::step{why="The number rule reads 1 and 2 and dies at a."}
`12`
:::

:::step{why="A name may hold digits behind its first letter."}
`ab3`
:::

:::answer
2 tokens
:::

:::machine{#fig-ex-no-blank spec="cd-02-longest-id" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="medium" title="A long match hides two short ones" adds="one rule may swallow the whole input" depth="quick"}
T1 is $a(b|c)^*$, T2 is $b^*c$, T3 is $(a|b)^*a$. Which tokens do `abcbbc` and `bbabc` give?

:::step{why="Behind the first a, T1 accepts every b and c."}
`abcbbc` is one T1.
:::

:::step{why="T1 cannot begin with b. T2 dies at the a without a c. T3 ends at the only a."}
`bbabc`: T3 takes `bba`, then T2 takes `bc`.
:::

:::answer
T1, and T3 T2.
:::

:::machine{#fig-ex-three spec="cd-02-longest-three" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="gate" title="Reading far for nothing" adds="how much a scanner may have to give back" depth="quick"}
S is $a$ and T is $a^*b$. The input is `aaa`. Which tokens come out, and how many characters are read in all?

:::step{why="T hopes for a b until the input ends. Then only S has a match, of length 1."}
The first token S costs 3 reads, and 2 characters go back.
:::

:::step{why="The same happens again from the second and the third a."}
$3 + 2 + 1 = 6$ reads
:::

:::answer
S S S with 6 reads. For $n$ letters it is $n(n+1)/2$.
:::

:::machine{#fig-ex-back spec="cd-02-longest-back" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-25" view="row" title="Names and numbers that touch" tests="trick-digit-start" depth="quick"}
:::
:::pyq{id="cse-2018-cs-37" view="row" title="Three patterns on bbaacabc" tests="trick-last-letter" depth="quick"}
:::
:::practice{id="nx-cd-02-02-q01" view="row" title="Which tokens come out?" depth="quick"}
:::
:::practice{id="nx-cd-02-02-q02" view="row" title="Count names and numbers" depth="quick"}
:::

## When two rules match the same text

**Picture it:** two guests hold a ticket for the same seat. The usher needs a rule that never fails, so the first name on the list gets it. A scanner needs such a rule too, because every keyword also looks like a name.

**Spot it:** a keyword and a name rule in one list, or “the order of the rules”.

`if` is a keyword, and it also fits the pattern of a name. Both matches have length 2. Now the **order** decides.

:::machine{#fig-order spec="cd-02-order" depth="quick"}
:::

:::trick{#trick-length-first title="Length first, order only in a tie" depth="quick"}
Compare lengths. Only when two rules have the same length, take the one that is listed first.

- **Works when:** the scanner works like Lex.
- **Fails when:** the question says that the **first** matching rule wins. Then a short match of an earlier rule beats a longer one.
- **Example:** `iffy` is a name even when the keyword rule stands first, because 4 beats 2.
:::

::::example{#ex-order level="easy" title="if and iffy" depth="quick"}
The keyword rule is listed first. What are `if` and `iffy`?

:::step{why="Both rules match 2 characters."}
`if`: a tie, so the keyword.
:::

:::step{why="The keyword rule stops after 2 characters. The name rule reads 4."}
`iffy`: a name.
:::

:::answer
Keyword and name. If the name rule were first, `if` would be a name, and no program could ever use the keyword.
:::
::::

::::example{#ex-order-sign view="row" level="easy" title="The shorter operator stands first" adds="a case where the order changes nothing" depth="quick"}
The rule for `<` is listed before the rule for `<=`. How is `<=` cut?

:::step{why="The lengths are 1 and 2. There is no tie."}
The longer rule wins.
:::

:::answer
One token `<=`. The order of these two rules never matters.
:::

:::machine{#fig-ex-order-sign spec="cd-02-order-sign" depth="quick"}
:::
::::

::::example{#ex-order-late view="row" level="medium" title="A rule that can never win" adds="how to find a useless rule" depth="quick"}
Rules in this order: name is letter+, then the keyword `do`, then number. What does `do5` give?

:::step{why="do matches the name rule and the keyword rule with length 2, and the name rule is first."}
name
:::

:::step{why="5 is no letter."}
number
:::

:::answer
name, number. The keyword rule is useless here: everything it matches is matched by an earlier rule with the same length.
:::

:::machine{#fig-ex-order-late spec="cd-02-order-hex" depth="quick"}
:::
::::

::::example{#ex-lex-actions view="row" level="medium" title="What a Lex action counts" adds="the code behind a rule runs once for each token" depth="quick"}
A Lex program has the rules `[0-9]+ { n++; }`, then `[a-z]+ ;`, then `. ;`. The dot fits any character, and `;` alone does nothing. What is n after `12ab3 45`?

:::step{why="Longest match takes 12, then ab, then 3, then the blank, then 45."}
Five pieces: `12`, `ab`, `3`, a blank, `45`
:::

:::step{why="The dot also fits a digit, but only one. For 3 it is a tie, and the number rule is first."}
The number rule fires for `12`, `3` and `45`.
:::

:::answer
n = 3. It counts numbers, not digits. With the dot rule first, `3` would be lost: n = 2.
:::

:::machine{#fig-ex-lex-actions spec="cd-02-actions" depth="quick"}
:::
::::

::::example{#ex-order-table view="row" level="gate" title="One rule in place of thirty" adds="keywords by table lookup keep the DFA small" depth="quick"}
A language has 32 keywords. A scanner writer keeps one rule for names and looks each name up in a table of keywords. Is the result the same as with 32 keyword rules in front?

:::step{why="The name rule finds the longest word in both cases."}
The cut is the same.
:::

:::step{why="In a tie the keyword wins, and the table does the same."}
The kind is the same.
:::

:::answer
Yes. The DFA only becomes much smaller. Most real compilers do this.
:::
::::

:::practice{id="nx-cd-02-02-q03" view="row" title="Order against length" depth="quick"}
:::

## The automaton of a token

**Picture it:** a door with a code lock. It does not remember your whole typing, only how far you are: nothing yet, first digit right, second digit right, open.

A word needs no more memory than that. These few places are the states of an automaton.

**Spot it:** a pattern such as letter(letter | digit)*, and four automata, or “which machine is needed for lexical analysis?”.

Tokens are regular. So a pattern becomes an NFA, and the NFA becomes a DFA that the scanner runs. You know both steps from [NFA to DFA](lesson:toc/subset-construction).

:::regex{#fig-name spec="cd-02-name" depth="quick"}
:::

:::trick{#trick-three-probes title="Three probes for a name" depth="quick"}
Test each machine with `D`, `LL` and `LDL` (L a letter, D a digit). A name machine refuses the first and accepts the other two.

- **Works when:** a name is one letter and then any mix of letters and digits.
- **Fails when:** the digits must come last. Then `LDL` must be refused.
- **Example:** two separate loops, one for letters and one for digits, fail on `LDL`.
:::

::::example{#ex-regular level="easy" title="Why a finite automaton is enough" depth="quick"}
Which is no job for a scanner: names, real numbers, matching brackets, comments up to the next `*/`?

:::step{why="Each of the others is described by a regular expression."}
Names, numbers and such comments are regular.
:::

:::step{why="Brackets to any depth must be counted."}
Matching brackets need a stack.
:::

:::answer
Matching brackets. That is the work of the parser.
:::
::::

::::example{#ex-name-dfa view="row" level="easy" title="The DFA of a name" adds="states with and without the dead state" depth="quick"}
How many states has the smallest DFA for letter(letter | digit)*?

:::step{why="Before the first letter and after it, different things may follow."}
2 states
:::

:::step{why="A digit at the start can never be repaired, and a complete DFA needs an arrow for it."}
1 dead state
:::

:::answer
3 with the dead state, 2 without it. The figure starts from the NFA with ε-arrows.
:::

:::machine{#fig-ex-name-dfa spec="cd-02-name-dfa" depth="quick"}
:::
::::

::::example{#ex-two-loops view="row" level="medium" title="Two loops are not one loop" adds="the shortest string that tells two name machines apart" depth="quick"}
Machine 2 reads a letter, then only letters **or** only digits. Which shortest string shows that it is wrong?

:::step{why="All strings of length 1 and 2 are still accepted: L, LL, LD."}
Length 3 is needed.
:::

:::step{why="Behind the digit a letter must come."}
`LDL` is a name, and machine 2 is stuck.
:::

:::answer
`LDL`, for example `a1b`. `LLD` shows it too.
:::

:::machine{#fig-ex-two-loops spec="cd-02-name-wrong" depth="quick"}
:::
::::

::::example{#ex-number view="row" level="gate" title="Numbers with a fraction" adds="a state that waits for a digit behind the point" depth="quick"}
A number is digits, and perhaps a point with at least one digit behind it. How many states has its smallest complete DFA?

:::step{why="Nothing read; whole number; point read, digit missing; fraction."}
4 useful states
:::

:::step{why="A point at the start, or a second point, can never be repaired."}
1 dead state
:::

:::answer
5 states. After `4.` the machine is not in an accepting state.
:::

:::regex{#fig-ex-number spec="cd-02-number" depth="quick"}
:::
::::

:::machine{#fig-number-make spec="cd-02-number-make" depth="quick"}
:::

:::pyq{id="cse-2023-cs-9" view="row" title="Which NFA accepts identifiers?" tests="trick-three-probes" depth="quick"}
:::
:::pyq{id="cse-2011-cs-19" view="row" title="The machine a scanner needs" tests="ex-regular" depth="quick"}
:::
:::pyq{id="cse-1995-a-9" view="row" title="The expression of an identifier" tests="ex-name-dfa" depth="quick"}
:::
:::practice{id="nx-cd-02-02-q04" view="row" title="Which strings are accepted?" depth="quick"}
:::
:::practice{id="nx-cd-02-02-q05" view="row" title="States for a number" depth="quick"}
:::

## Input buffer and sentinels

**Picture it:** you do not run to the shop for each spoon of sugar. You bring a bag, and open the next one when it is empty.

And to notice that the bag ends, you need not count spoons: a red paper at the bottom tells you. That paper is the **sentinel**.

**Spot it:** “two buffers”, “sentinel”, or “why is input read in blocks?”.

One disk request per character would be far too slow. So the scanner fills **two halves** in turn, and a token may cross the border.

:::machine{#fig-buffer spec="cd-02-buffer" depth="quick"}
:::

**Rule:** $n$ characters cost $2(n+1)$ tests without a sentinel. With one they cost $n + 2$, and 2 more for each new half.

:::trick{#trick-sentinel title="One test in place of two" depth="quick"}
Without a sentinel each character needs two questions: is the half finished, and which character is it? The sentinel answers both at once.

- **Works when:** the sentinel is a character that no program contains.
- **Fails when:** it can also be real input. Then every hit needs more tests, and a half could seem finished too early.
- **Example:** 10 characters, halves of 4: 22 tests without, 16 with.
:::

::::example{#ex-buffer level="medium" title="Count the tests" depth="quick"}
A program has 1000 characters, and each half holds 300. How many tests are saved by a sentinel?

:::step{why="Two tests for each character and for the end."}
$2 \cdot 1001 = 2002$
:::

:::step{why="New halves are filled after 300, 600 and 900 characters."}
$1000 + 2 + 2 \cdot 3 = 1008$
:::

:::answer
994, nearly half.
:::
::::

::::example{#ex-buffer-small view="row" level="easy" title="Small halves eat the gain" adds="the end of the input exactly at a border" depth="quick"}
`a=b` with halves of 3 characters. How many tests are made with a sentinel?

:::step{why="One test for each of the 3 characters."}
3
:::

:::step{why="The half is used up: 2 tests. The new half begins with the end mark: 2 tests."}
$3 + 2 + 2 = 7$
:::

:::answer
7 tests. Without a sentinel it would be 8, so the gain is small.
:::

:::machine{#fig-ex-buffer-small spec="cd-02-buffer-6" depth="quick"}
:::
::::

::::example{#ex-buffer-cross view="row" level="medium" title="A name that crosses the border" adds="why one half alone is not enough" depth="quick"}
Halves of 4 characters, input `n=count;`. The name starts in half 1 and ends in half 2. Why is nothing lost?

:::step{why="n = c o fills half 1, and u n t ; fills half 2."}
`co` and `unt` lie in different halves.
:::

:::step{why="Only the other half is filled again, never the one that holds the start of the token."}
Both parts are still there when the name ends.
:::

:::answer
The start of a token is safe as long as the token with its lookahead is no longer than one half.
:::

:::machine{#fig-ex-buffer-cross spec="cd-02-buffer-cross" depth="quick"}
:::
::::

::::example{#ex-buffer-disk view="row" level="gate" title="How many disk requests?" adds="blocks against single characters" depth="quick"}
A program of 10 000 characters is read with halves of 4096 characters. How many times is a half filled?

:::step{why="Every filling brings at most 4096 characters."}
$\lceil 10\,000 / 4096 \rceil = 3$
:::

:::answer
3, in place of 10 000 single requests.
:::
::::

:::practice{id="nx-cd-02-02-q06" view="row" title="Tests with a sentinel" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Longest match first. In a tie, the rule listed first.
- Read until every rule is dead, cut at the last whole match, put the rest back.
- Keywords stand before the name rule, or are looked up in a table.
- Tokens are regular: pattern, NFA, DFA. Brackets belong to the parser.
- Two halves, filled in turn. A sentinel saves nearly half of the tests.
:::

Next: [grammars, and strings with two trees](lesson:ambiguity).
