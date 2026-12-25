---
id: countability
subject: toc
chapter: undecidability
title: "Countable and uncountable"
order: 1
prerequisites: [strings-languages]
pyq_topics: [toc/tm]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 4.2."
updated: "2026-12-22"
---

A hotel has endless rooms: 1, 2, 3 and so on. All are taken, and a new guest comes. The host asks everybody to move one room up, and room 1 is free. Even a bus with endless guests finds a place. But there is one group that **no** hotel can take, however cleverly the host moves people.

:::why{#why-countability}
- **The problem:** is there a language that no machine can recognise? How do you prove something about all machines at once?
- **The obvious way:** search for a difficult language and show that every machine fails.
- **Where it hurts:** machines have endless tricks. You cannot go through them one by one.
- **The idea:** do not look at any machine. **Count.** All machines fit into the hotel. The languages do not. So some languages are left without a machine.
:::

:::viz{#story-hotel-viz spec="toc-10-story-hotel" mode="animate"}
:::

:::terms{#terms-countability}
- **Countable:** its members fit in one list, so each gets a number 1, 2, 3 and so on.
- **Uncountable:** no list holds them all.
- **Diagonal:** the first sign of the first row, the second of the second, and so on.
- **To flip:** to turn yes into no and no into yes.
- **$\mathbb{N}$:** the numbers 0, 1, 2 and so on.
- **Finite description:** a text that ends. Every program is one.
- **To encode:** to write something as a number or a string.
:::

:::world{#world-countability}
- **Every file is a number:** a program, a song and a photo are rows of 0s and 1s with an end. So all possible files fit in one list.
- **Most decimal numbers have no program:** there are uncountably many numbers between 0 and 1, but only a list of programs. For most of them nobody can write a program that prints their digits.
:::

**Where we are:** Chapter 9 built the strongest machine there is. This chapter shows that it, too, has a limit, first by counting, then with real questions from programming.

## Can you put it in a list?

**By hand, with three rows.** Each language answers yes (1) or no (0) for each string:

- Language 1: **1** 0 1. Language 2: 0 **0** 1. Language 3: 1 1 **1**.
- The diagonal is 1, 0, 1. Flip it: 0, 1, 0.
- It differs from language 1 in the first place, from 2 in the second, from 3 in the third. So it is a new one.

A set is **countable** when its members can be written in one list, first, second, third, so that
every member turns up at some finite place. The list may go on for ever.

:::machine{#fig-diagonal spec="toc-10-diagonal" depth="quick"}
:::

The strings fit in a list. The languages do not. Whatever list you offer, flip the diagonal and you
hold a language that is not in it.

## Which of these sets is countable?

**Picture it:** a library that holds only books with a last page. Everything that such a book can describe stands on its shelves, in order. What would need an endless book is not there.

**Spot it:** “set of all strings”, “all languages”, “all regular languages”, “all C programs”.

Ask one question: **is each member described by one finite string?** A machine, a grammar and a
program are finite strings. A language in general is an infinite set of strings, and has no such
description.

:::machine{#try-diagonal spec="toc-10-try-diagonal" depth="quick"}
:::

**Rule:** described by a finite string: countable. Any language at all: uncountable.

::::example{#ex-count-sets level="easy" title="Four sets in four lines" depth="quick"}
Over $\{0,1\}$: all strings, all CFLs, all RE languages, all languages that are not RE. Which are countable?

:::step{why="A finite name for each member puts the whole set in one list, name by name."}
A string is its own name. A CFL is named by a grammar, and an RE language by a Turing machine. All three are countable.
:::

:::step{why="If what is left could be listed, that list and the list of RE languages in turns would list all languages."}
All languages are uncountable, and the RE ones are countable. What is left must be uncountable.
:::

:::answer
The first three. The languages that are **not RE** are uncountable.
:::
::::

:::trick{#trick-subtract title="Subtract the sets you know" depth="quick"}
“Non-regular”, “not RE”, “infinite”: read the word as **all languages minus a set you know**. Uncountable minus countable stays uncountable.

- **Works when:** you start from all languages, and the part taken away is countable.
- **Fails when:** the starting set is itself countable. “CFLs that are not regular” also has a “not” in it, but it is part of the CFLs: countable.
- **Example:** languages that no PDA accepts: all minus the CFLs, so uncountable.
:::
::::example{#ex-one-letter-languages level="easy" title="All languages over one letter" view="row" adds="the diagonal needs strings, not letters: one letter is enough" depth="quick"}
Is the set of all languages over $\{a\}$ countable?

:::step{why="With one letter a string is just its length."}
A language over $\{a\}$ is a set of lengths: any subset of $0, 1, 2, \dots$
:::

:::step{why="The diagonal needs a list of strings, not two letters."}
List the languages, and flip the answer of language $i$ on $a^i$. The new language is not in the list.
:::

:::answer
**Uncountable.** The size of the alphabet does not matter.
:::

:::machine{#fig-one-letter-languages spec="toc-10-ex-one-letter-languages" depth="quick"}
:::
::::

::::example{#ex-subsets-of-regular level="medium" title="Inside one small language" view="row" adds="a simple language can still have uncountably many subsets" depth="quick"}
Take $0^*1^*$. Consider all its subsets, its regular subsets, and its finite subsets. Which of these three sets are countable?

:::step{why="The subsets of an infinite list are never countable, however simple the list is."}
$0^*1^*$ is an infinite list of strings. So its subsets are as many as the subsets of $0, 1, 2, \dots$: uncountable.
:::

:::step{why="Finite descriptions are strings, and all strings fit in one list."}
A regular subset has a regular expression. A finite subset can be written out.
:::

:::answer
The regular subsets and the finite subsets. **All subsets** is uncountable, although $0^*1^*$ looks harmless.
:::

:::machine{#fig-subsets-of-regular spec="toc-10-ex-subsets-of-regular" depth="quick"}
:::
::::

::::example{#ex-length-bound level="gate" title="A bound on the length" view="row" adds="finite sets joined one after another stay countable; a lower bound on length does not help" depth="quick"}
$U$ is the set of languages over $\{0,1\}$ whose strings all have length at most $n$, for some $n$. $V$ is the set of languages with no string shorter than 5. Countable?

:::step{why="A set joined from one finite set for each n can be listed, set after set."}
Up to length $n$ there are finitely many strings, so finitely many languages. $U$ joins one finite set for each $n$. Its members are the finite languages.
:::

:::step{why="One yes or no for each of infinitely many strings is an endless row of free choices."}
Every string of length 5 or more may be in or out. That is an infinite list of free choices.
:::

:::answer
$U$ is **countable** and $V$ is **uncountable**.
:::

:::machine{#fig-length-bound spec="toc-10-ex-length-bound" depth="quick"}
:::
::::

:::pyq{id="cse-2019-cs-34" view="row" title="Four sets, S1 to S4" tests="ex-count-sets,trick-subtract" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-16" view="row" title="A set and its power set" tests="fig-diagonal" depth="quick"}
:::
:::pyq{id="cse-1997-a-19" view="row" title="The one that is not countable" tests="ex-count-sets" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q01" view="row" title="Five sets over one alphabet" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q02" view="row" title="Take one set away from another" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q03" view="row" title="The place of a string in the list" depth="quick"}
:::

## Fractions, finite subsets, functions

**Picture it:** a chessboard without end. Row by row you never get to the second row. Walk along slanted lines instead, and each square has its turn.

**Spot it:** “rational numbers”, “finite subsets of $\mathbb{N}$”, “functions from $\mathbb{N}$ to $\{0,1\}$”.

Such a set can look too big to list. Count the **choices** that make one member. A pair is two choices, and
all pairs fit in one list if you walk along slanted lines.

:::machine{#fig-pairs spec="toc-10-pairs" depth="quick"}
:::

**Rule:** finitely many choices from a countable set: countable. Endlessly many choices with two or more
options each: uncountable.

::::example{#ex-choices level="medium" title="Three sets of numbers" depth="quick"}
Which are countable: triples of natural numbers, finite subsets of $\mathbb{N}$, all subsets of $\mathbb{N}$?

:::step{why="Finitely many choices, each from a countable set, fit in one finite string."}
A triple is 3 choices. A finite subset is a finite number of choices. Both can be written as a finite string of digits and commas.
:::

:::step{why="The number of members depends on how many free choices one member needs."}
A yes or no for each of $0, 1, 2, \dots$: endlessly many choices.
:::

:::answer
The first two. **All subsets** is uncountable.
:::
::::

:::trick{#trick-domain title="For functions, look at the domain" depth="quick"}
“Functions from $X$ to $Y$”: a function is one choice for each member of $X$. So $X$ decides.

- **Works when:** $Y$ is countable. $X$ finite: countable. $X$ infinite and $Y$ has two or more members: uncountable.
- **Fails when:** $Y$ is not countable. Functions from $\{0,1\}$ to the real numbers have a finite domain and are uncountable.
- **Example:** $\{0,1\} \to \mathbb{N}$ is a pair of numbers: countable. $\mathbb{N} \to \{0,1\}$ is an endless row of bits: uncountable.
:::

::::example{#ex-pair-number level="easy" title="The number of one pair" view="row" adds="how to work out a place in the list" depth="quick"}
Pairs $(a, b)$ are listed by $a + b$, and by $a$ within one sum. $(0,0)$ has number 0. What is the number of $(3, 2)$?

:::step{why="Pairs are numbered line by line, so every earlier line is complete before the sum 5 begins."}
The sums 0 to 4 have $1 + 2 + 3 + 4 + 5 = 15$ pairs, with numbers 0 to 14.
:::

:::step{why="On a line the first number grows by one each time, so it says how many pairs come before."}
On the line with sum 5 the pairs are $(0,5), (1,4), (2,3), (3,2), \dots$ So three pairs come before it.
:::

:::answer
$15 + 3 =$ **18**.
:::

:::machine{#fig-pair-number spec="toc-10-ex-pair-number" depth="quick"}
:::
::::

::::example{#ex-three-functions level="medium" title="Three sets of functions" view="row" adds="an infinite domain is harmless when there is only one value" depth="quick"}
How big is the set of functions from $\{1,2,3\}$ to $\{0,1\}$, from $\{1,2,3\}$ to $\mathbb{N}$, and from $\mathbb{N}$ to $\{7\}$?

:::step{why="With a finite domain a function is a finite row of values."}
The first has $2^3 = 8$ functions. The second is the set of all triples: infinite and countable.
:::

:::step{why="An infinite domain gives many functions only when some input has at least two possible values."}
Every number must go to 7, so there is no choice at all.
:::

:::answer
**8**, **countably infinite**, and **1**. An infinite domain needs two values before it is dangerous.
:::

:::machine{#fig-three-functions spec="toc-10-ex-three-functions" depth="quick"}
:::
::::

::::example{#ex-sequences level="gate" title="Endless rows of bits" view="row" adds="an infinite object can still have a finite description" depth="quick"}
Consider infinite sequences of 0s and 1s: (i) with finitely many 1s, (ii) that repeat a block for ever from some place on, (iii) all of them. Which sets are countable?

:::step{why="Sequences with a finite description can be listed by their descriptions."}
(i) Write down the places of the 1s: a finite list. (ii) Write the start and the block: two finite strings.
:::

:::step{why="Without a finite description for each sequence, the diagonal argument works."}
In (iii) every place is a free choice. The diagonal gives a sequence that any list misses.
:::

:::answer
**(i) and (ii)** are countable, (iii) is not. Case (ii) is the regular languages over one letter in other words.
:::

:::machine{#fig-sequences spec="toc-10-ex-sequences" depth="quick"}
:::
::::

:::pyq{id="cse-2018-cs-27" view="row" title="P, Q, R and S" tests="ex-choices,trick-domain" depth="quick"}
:::
:::pyq{id="cse-1994-a-3-9" view="row" title="A subset of a countable set" tests="ex-choices" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q06" view="row" title="Four sets of functions" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q07" view="row" title="Find the pair from its number" depth="quick"}
:::

## Numbers that encode strings and machines

**Picture it:** a lock with several wheels. Each prime is one wheel, and its power says where the wheel stands. The one number holds all of them.

**Spot it:** prime numbers $p_i$, a product such as $\prod p_i^{g(a_i)}$, and “which number is a code?”

A string can be packed into one number. The first letter sets the power of 2, the second the power
of 3, and so on. Factor the number and the string comes back.

:::machine{#fig-code spec="toc-10-list-code" depth="quick"}
:::

**Rule:** primes in order with no gap, and every power must itself be a code.

::::example{#ex-decode level="medium" title="Unpack one number" depth="quick"}
Letters: x has code 2, y has 3, z has 4. Which list of strings is $2^{36} \cdot 3^{8}$?

:::step{why="The outer powers, on the primes 2, 3, 5 and so on, are the codes of the strings."}
2 and 3, no gap. So there are two strings, with codes 36 and 8.
:::

:::step{why="Each power is itself the code of one string, so it splits in the same way."}
$36 = 2^2 \cdot 3^2$ is `xx`. $8 = 2^3$ is `y`.
:::

:::answer
The list is ⟨`xx`, `y`⟩.
:::
::::

:::trick{#kill-codes title="Three crosses, from the outside in" depth="quick"}
Cross out an option when a prime is **skipped outside**, **skipped inside** a power, or an inner power is **no letter**.

- **Works when:** the options are numbers already split into primes, and one of them is a code.
- **Fails when:** you stop after the first check. $2^{5}$ skips no prime, but $5$ skips $2$ and $3$ inside, so it is not a code.
- **Example:** in our code $2^{10} \cdot 3^{4}$ falls, because $10 = 2 \cdot 5$ skips 3 inside.
:::
::::example{#ex-encode level="easy" title="The other way round" view="row" adds="going from the strings to the number" depth="quick"}
With x = 2, y = 3, z = 4, what is the code of the list ⟨`z`, `x`⟩?

:::step{why="The code of a list is built from the codes of its strings."}
`z` is $2^4 = 16$ and `x` is $2^2 = 4$.
:::

:::step{why="The code of a list stores the code of each string as the power of the next prime."}
First string on the prime 2, second on the prime 3.
:::

:::answer
$2^{16} \cdot 3^{4}$.
:::

:::machine{#fig-encode spec="toc-10-ex-encode" depth="quick"}
:::
::::

::::example{#ex-broken-code level="medium" title="Where does it break?" view="row" adds="the outside can be fine while the inside is broken" depth="quick"}
Same letters. Is $2^{8} \cdot 3^{6} \cdot 5^{4}$ the code of a list?

:::step{why="The outer primes tell how many strings there are, and a skipped prime already means no."}
2, 3, 5: no prime is skipped. So there would be three strings.
:::

:::step{why="A power is allowed only when it is the code of a string itself."}
$8 = 2^3$ is `y`, and $4 = 2^2$ is `x`. But $6 = 2^1 \cdot 3^1$, and no letter has code 1.
:::

:::answer
**No.** The second string cannot be read.
:::

:::machine{#fig-broken-code spec="toc-10-ex-broken-code" depth="quick"}
:::
::::

::::example{#ex-small-lists level="gate" title="Count the small codes" view="row" adds="counting codes by starting from the smallest" depth="quick"}
Same letters. How many non-empty lists have a code below 1000?

:::step{why="Small codes give small powers, so only the smallest ones can stay under the bound."}
The smallest string codes are 4 for `x`, 8 for `y`, 16 for `z` and 36 for `xx`.
:::

:::step{why="A list with one string uses only the prime 2."}
$2^4 = 16$ and $2^8 = 256$ are below 1000. $2^{16}$ is not.
:::

:::step{why="The smallest list of two strings has the smallest code, 4, on both primes."}
$2^4 \cdot 3^4 = 1296$ is already too big.
:::

:::answer
**2** lists: ⟨`x`⟩ and ⟨`y`⟩.
:::

:::machine{#fig-small-lists spec="toc-10-ex-small-lists" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-39" view="row" title="Three equal powers" tests="ex-decode,kill-codes" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q04" view="row" title="Which number is a list?" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q05" view="row" title="Codes below 100" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Countable means it fits in one list, finite or not.
- All strings, programs, machines and grammars: countable. So are the regular, context-free, recursive and RE languages.
- All languages: uncountable, by the diagonal.
- Non-regular, non-CFL, non-RE languages: uncountable.
- One member made by finitely many choices: countable. By endlessly many: uncountable.
- Prime codes: no prime skipped outside, none skipped inside, every inner power is a letter.
:::

Next: [the halting problem](lesson:halting), the diagonal turned on machines themselves.
