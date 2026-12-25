---
id: decidable-recognisable
subject: toc
chapter: turing-machines
title: Recursive and recursively enumerable languages
order: 3
prerequisites: [turing-machine]
pyq_topics: [toc/pumping, toc/tm]
est_minutes: 80
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Closure facts come from one table with a reason per cell, _checks/toc/_closure.py."
  - "PYQs: src/gate/questions.json (toc/pumping, toc/tm); every key derived again in _checks/toc/ch09_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapters 3 and 4; Hopcroft, Motwani and Ullman, chapters 8 and 9."
updated: "2026-12-22"
---

You have lost your key somewhere on a beach without end. If you find it, you know. But if you have searched for ten years and not found it, do you know that it is not there? You never know. A **yes** can be shown. A **no** cannot.

:::why{#why-decidable-recognisable}
- **The problem:** a Turing machine can run for ever. Then you sit in front of it and do not know whether to wait.
- **The obvious way:** wait a certain time, and then say no.
- **Where it hurts:** perhaps the yes would have come one second later. No fixed time is safe.
- **The idea:** keep two kinds of languages apart. For the first a machine always answers, yes or no. For the second it answers only when the answer is yes.
:::

:::viz{#story-beach-viz spec="toc-09-story-beach" mode="animate"}
:::

:::terms{#terms-decidable-recognisable}
- **Recursive** or **decidable:** some machine always stops and answers rightly.
- **RE** (recursively enumerable) or **recognisable:** some machine says yes exactly when the answer is yes. Otherwise it may stay silent.
- **Undecidable:** not recursive. It may still be RE.
- **Complement $\overline{L}$:** the opposite question.
- **To enumerate:** to print all strings of a language one after the other.
- **Certificate:** a hint with which a yes can be checked quickly.
- **Total function:** it has a value for every input.
:::

:::world{#world-decidable-recognisable}
- **Testing a program:** a test can show that there is an error. That no test fails does not show that there is none.
- **Looking up a password:** trying all words finds it if it is in the list. If the words never end, you can never say “it is not there”.
- **A spell checker** always answers. Its language is decidable, and even finite.
:::

## Two kinds of yes

**Two shopkeepers:** the first looks into a **finished list** and says yes or no. The second reads a list that is still being printed. If your name comes, the answer is yes. If it has not come yet, nothing follows.

:::definition{#rec-re term="Recursive and RE" depth="quick"}
**Recursive (decidable):** some machine says yes on L, no outside L, and always halts.

**Recursively enumerable, RE (recognisable):** some machine says yes on L and on nothing else. Outside L it
may run for ever.
:::

Every recursive language is RE. Not every RE language is recursive: “M halts on w” is the standard example,
because you can run M and wait, but you never know when to stop waiting.

:::trap{#trap-not title="“Not recursive” is not “not RE”" depth="quick"}
Undecidable means not recursive. Such a language may still be RE. Read which of the two words the option uses.
:::

## L and its complement

**Picture it:** two people search, one for a proof that you are right, the other for a proof that you are wrong. One of the two proofs exists. So let both work at the same time, and one of them will call.

**Spot it:** L and $\overline{L}$ in one question, or “which pair is impossible?”

:::machine{#fig-both spec="toc-09-both-sides" depth="quick"}
:::

**Rule:** L and $\overline{L}$ both RE means **both are recursive**. Only three pairs exist.

:::table{#pairs title="The only possible pairs" depth="quick"}
| L | its complement |
|:--|:--|
| recursive | recursive |
| RE, not recursive | not RE |
| not RE | not RE, or RE and not recursive |
:::

::::example{#ex-both level="gate" title="One set, two halves" depth="quick"}
$H$ is RE and not recursive. $L = \{0w \mid w \in H\} \cup \{1w \mid w \notin H\}$. Is L RE?

:::step{why="Strings that start with 1 ask the silent question."}
A machine for L would also recognise $\overline{H}$, which is not RE. So L is not RE.
:::

:::step{why="In the complement, the two halves change places."}
$\overline{L}$ asks about $\overline{H}$ on strings that start with 0. So it is not RE either.
:::

:::answer
Neither L nor $\overline{L}$ is RE.
:::
::::

:::trick{#trick-wait title="Wait for a yes on each side" depth="quick"}
If the answer is yes, will I see it one day? And if it is no? Two times yes: recursive. Only the first: RE.

- **Works when:** for a “never” you can name a known hard question, such as “runs for ever”.
- **Fails when:** a step limit is in the question. “M halts on w within 100 steps” is recursive.
- **Example:** “M halts on w”: a yes shows itself, a no does not. RE, not recursive.
:::

::::example{#ex-few-missing view="row" level="easy" title="All strings but five" adds="a finite complement settles everything" depth="quick"}
Exactly five strings are missing from L. Nobody tells you which. Is L recursive?

:::step{why="It has only five strings, and every finite language is regular."}
$\overline{L}$ is finite, so it is regular.
:::

:::step{why="Regular languages are closed under complement."}
So L is regular.
:::

:::answer
Yes, even regular. That we do not know the five strings changes nothing.
:::
::::

::::example{#ex-three-parts view="row" level="medium" title="Three RE languages share all strings" adds="more than two sides work the same way" depth="quick"}
A, B and C are RE. Every string is in exactly one of them. Is A recursive?

:::step{why="Exactly one of the three machines will say yes."}
Run all three in turns until one answers.
:::

:::step{why="The answer of B or C is a no for A."}
So A always gets an answer.
:::

:::answer
Yes, and so are B and C: $\overline{A} = B \cup C$ is RE.
:::

:::machine{#fig-ex-three-parts spec="toc-09-three-parts" depth="quick"}
:::
::::

::::example{#ex-nonempty view="row" level="gate" title="Does M accept anything?" adds="search over all strings and all running times" depth="quick"}
$N = \{\langle M \rangle \mid L(M) \ne \varnothing\}$ is not recursive. What can you say about N and $\overline{N}$?

:::step{why="A yes can be found: one accepted string is enough."}
Run M on ε, 0, 1, 00, … in turns, and start one more in each round. So N is RE.
:::

:::step{why="N is RE. If its complement were RE too, N would be recursive."}
$\overline{N}$, “M accepts nothing”, is not RE.
:::

:::answer
N is RE, $\overline{N}$ is not even RE.
:::

:::machine{#fig-ex-nonempty spec="toc-09-nonempty" depth="quick"}
:::
::::

:::pyq{id="cse-2022-cs-13" view="row" title="Four claims about subsets and complements" tests="pairs,fig-both" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-35" view="row" title="Which pair is impossible?" tests="pairs" depth="quick"}
:::
:::pyq{id="cse-2008-cs-13" view="row" title="Both sides are RE" tests="fig-both" depth="quick"}
:::
:::pyq{id="cse-2005-cs-56" view="row" title="Two languages, two complements" tests="pairs" depth="quick"}
:::
:::pyq{id="cse-2003-cs-54" view="row" title="A bit that chooses the question" tests="ex-both" depth="quick"}
:::
:::pyq{id="cse-2002-a-39" view="row" title="Which class keeps its complements?" tests="pairs" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q01" view="row" title="Two machines, one move each" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q02" view="row" title="L is not RE. What about the other side?" depth="quick"}
:::

## Closure of recursive and RE languages

**Picture it:** boxes with two lamps, green for yes and red for no. With a recursive language one of them always lights. With an RE language only the green one can be trusted.

**Spot it:** “closed under”, or $L_1 - L_2$ with recursive and RE languages.

Wire the old machines into a new box. If you can always light its lamps from theirs, the class is closed.

:::machine{#fig-closure spec="toc-09-closure" depth="quick"}
:::

**Rule:** recursive: closed under union, intersection, complement, difference, concatenation, star. RE: all of
these **except complement and difference**.

One surprise: replace letters by strings, and allow erasing (a **homomorphism**). RE stays closed. **Recursive does
not**: erasing can delete the step count that made the question decidable. Going backwards ($h^{-1}$) is safe for both.

::::example{#ex-closure level="medium" title="A difference is a hidden complement" depth="quick"}
$R$ is recursive, $E$ is RE and not recursive. Which of $E - R$ and $R - E$ must be RE?

:::step{why="A − B is A ∩ B̄, so the class of B̄ decides."}
$E - R = E \cap \overline{R}$. The complement of $R$ is recursive, so this is RE.
:::

:::step{why="The complement of E is not RE, so nothing is promised."}
$R - E = R \cap \overline{E}$. Take $R = \Sigma^*$ and you get $\overline{E}$ itself.
:::

:::answer
Only $E - R$ must be RE.
:::
::::

:::trick{#trick-bar title="Look for the hidden bar" depth="quick"}
Write $A - B$ as $A \cap \overline{B}$. A bar over a language that is only RE breaks the promise.

- **Works when:** the barred language is RE and not recursive.
- **Fails when:** the barred language is recursive. Its complement is recursive, so nothing breaks.
- **Example:** $E - R$ stays RE. $R - E$ does not.
:::

::::example{#ex-cut-two view="row" level="easy" title="Where does the first part end?" adds="concatenation asks for the cut" depth="quick"}
A = {`ab`, `aba`}, B = {`b`, `bab`}. How many cuts must a decider for $A \cdot B$ try on a word of length 4? Is `abab` in $A \cdot B$?

:::step{why="The cut may also stand at either end."}
$4 + 1 = 5$ cuts
:::

:::step{why="Both tests must say yes for the same cut."}
`ab·ab` fails, `aba·b` fits.
:::

:::answer
5 cuts, and `abab` is in. Finitely many tests that all halt: recursive languages are closed under concatenation.
:::

:::machine{#fig-ex-cut-two spec="toc-09-cut-two" depth="quick"}
:::
::::

::::example{#ex-cut-star view="row" level="medium" title="Cut a word into many pieces" adds="for the star, the number of cuts is not known" depth="quick"}
In how many ways can a word of 6 letters be cut into nonempty pieces? Is `abaab` in $\{ab, aba\}^*$?

:::step{why="Between two letters there is a cut or there is none."}
5 gaps: $2^5 = 32$ ways
:::

:::step{why="`aba` leaves ab, which is a piece. Starting with `ab` leaves aab, and that fails."}
`aba·ab` works.
:::

:::answer
32 ways, and yes. The figure needs one look per place instead of all 32.
:::

:::machine{#fig-ex-cut-star spec="toc-09-cut-star" depth="quick"}
:::
::::

::::example{#ex-endless-union view="row" level="gate" title="A union without an end" adds="closed under union means finitely many" depth="quick"}
$L_1, L_2, L_3, \ldots$ are all recursive. Is $L_1 \cup L_2 \cup L_3 \cup \ldots$ always recursive?

:::step{why="One string is a finite set, and every finite set can be decided."}
Every set of one string is recursive.
:::

:::step{why="Every language is the union of its strings."}
So the union can be the halting problem, or worse.
:::

:::answer
No, it need not even be RE. Closure promises something for two languages, so for any **finite** number.
:::
::::

:::pyq{id="cse-2018-cs-7" view="row" title="The set of all RE languages is…" tests="fig-closure" depth="quick"}
:::
:::pyq{id="cse-2013-cs-17" view="row" title="Four statements on power and closure" tests="fig-closure" depth="quick"}
:::
:::pyq{id="cse-2010-cs-17" view="row" title="Which one is not guaranteed?" tests="ex-closure" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q03" view="row" title="What must stay RE?" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q04" view="row" title="Cutting an RE set out of a recursive one" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q12" view="row" title="Union and intersection are recursive" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q13" view="row" title="After erasing letters" depth="quick"}
:::

## Mixing regular, CFL, recursive and RE

**Picture it:** you pour a small bucket into a larger one. What you hold now fits into the larger one. So look for the smallest bucket that takes both and does not leak.

**Spot it:** $L_1$ regular, $L_2$ context-free, $L_3$ recursive, and four combinations.

Two steps. First replace every complement by its class. Then **climb**: find the smallest class that holds both
operands and is closed under the operation.

:::machine{#fig-mix spec="toc-09-mix" depth="quick"}
:::

**Rule:** with a **regular** partner, union, intersection and “minus regular” stay in the class of the other language.

::::example{#ex-mix level="gate" title="Two traps in one line" depth="quick"}
$L_1$ is context-free, $L_2$ is recursive. What is certain about $\overline{L_1} \cap L_2$?

:::step{why="CFLs are not closed under complement, but recursive languages are."}
$\overline{L_1}$ need not be context-free, but it is recursive, because every CFL is.
:::

:::step{why="Both sides are recursive, and recursive is closed under intersection."}
recursive ∩ recursive
:::

:::answer
It is recursive. “Context-free” is not certain.
:::
::::

:::trick{#trick-dangers title="Larger class, three dangers" depth="quick"}
Take the larger of the two classes. Doubt it only if you see CFL ∩ CFL, a bar over a CFL, or a bar over RE.

- **Works when:** the classes are regular, CFL, recursive and RE, with ∪, ∩, · and bars.
- **Fails when:** a **deterministic** CFL is there. Even the union of two need not be a DCFL.
- **Example:** regular ∪ recursive: recursive. CFL · CFL: CFL. CFL ∩ CFL: danger.
:::

::::example{#ex-union-re view="row" level="easy" title="Regular with RE" adds="the weaker machine sets the class" depth="quick"}
$L_1$ is regular, $L_2$ is RE. Which class is certain for $L_1 \cup L_2$?

:::step{why="A DFA is also a Turing machine, so L₁ is RE as well."}
Both are RE, and RE is closed under union.
:::

:::answer
RE. Recursive is not certain: take $L_1 = \varnothing$.
:::

:::machine{#fig-ex-union-re spec="toc-09-union-re" depth="quick"}
:::
::::

::::example{#ex-regular-minus-cfl view="row" level="medium" title="Regular minus context-free" adds="the order of a difference changes the class" depth="quick"}
R is regular, C is context-free. Which of $C - R$ and $R - C$ is certainly context-free?

:::step{why="The bar falls on R, and stays regular."}
$C - R = C \cap \overline{R}$: context-free.
:::

:::step{why="The bar falls on C, and CFLs are not closed under complement."}
$R - C = R \cap \overline{C}$. With $R = \Sigma^*$ this is $\overline{C}$.
:::

:::answer
Only $C - R$. $R - C$ is certainly context-sensitive, so recursive too.
:::

:::machine{#fig-ex-regular-minus-cfl spec="toc-09-regular-minus-cfl" depth="quick"}
:::
::::

::::example{#ex-backwards view="row" level="gate" title="From the result back to the parts" adds="closure cannot be read backwards" depth="quick"}
$L_1 \cup L_2$ and $L_1$ are regular. Must $L_2$ be regular? And if $L_1 \cap L_2 = \varnothing$ as well?

:::step{why="The union is then Σ* whatever L₂ is, so it hides L₂."}
$L_1 = \Sigma^*$. Then $L_2$ can be any language.
:::

:::step{why="Without overlap nothing is hidden."}
$L_2 = (L_1 \cup L_2) - L_1$, a difference of regular languages.
:::

:::answer
First: no. Second: yes, $L_2$ is regular.
:::
::::

:::pyq{id="cse-2025-2-cs-20" view="row" title="Match the class with its closure" tests="fig-mix" depth="quick"}
:::
:::pyq{id="cse-2023-cs-14" view="row" title="Intersection in four classes" tests="fig-mix" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-18" view="row" title="Four languages, four combinations" tests="ex-mix" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-3" view="row" title="A CFL and an RE language" tests="ex-mix" depth="quick"}
:::
:::pyq{id="cse-2006-cs-33" view="row" title="Which statement is false?" tests="fig-mix" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q05" view="row" title="The smallest class you can promise" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q06" view="row" title="Four classes, four claims" depth="quick"}
:::

## Listing a language, and listing it in order

**Picture it:** in a waiting room numbers are called out, and yours is 40. Called in any order, it may always come next. Called in rising order, you know as soon as you hear 41 that yours will not come.

**Spot it:** “enumerates”, “lists the strings”, “in lexicographic order”.

:::machine{#fig-print spec="toc-09-printers" depth="quick"}
:::

A machine that prints L is called an **enumerator** for L.

**Rule:** a list in any order means **RE**. A list in length order means **recursive**.

::::example{#ex-print level="medium" title="When may you stop looking?" depth="quick"}
A printer lists L in length order. Is `0110` in L?

:::step{why="Every later string is at least as long as the last one printed."}
Wait until `0110` appears, or a string of length 5 appears.
:::

:::step{why="If L is finite, the printer may fall silent before that. But every finite language is regular."}
So L is recursive in both cases.
:::

:::answer
The wait always ends, so the question is decided.
:::
::::

:::trick{#trick-stop title="Ask when you may stop waiting" depth="quick"}
In a list, look for the moment after which your string can no longer come. If there is one, the language is recursive.

- **Works when:** the list is in length order.
- **Fails when:** it is in dictionary order: a, aa, aaa, … never lets b come.
- **Example:** printed so far: ab, ba, aaa. Then bb will never come.
:::

::::example{#ex-decider-prints view="row" level="easy" title="From a decider to a list" adds="the way from recursive back to an ordered list" depth="quick"}
A decider accepts the strings over $\{a, b\}$ with an even number of a’s. It is used to print them in length order. How many strings are tested before 5 are printed?

:::step{why="The strings are tested in length order, and a, ab, ba and aaa have an odd number of a’s."}
Printed: ε, b, aa, bb, aab.
:::

:::answer
The fifth is `aab`, the **9th** string tested. A decider always gives an ordered list.
:::

:::machine{#fig-ex-decider-prints spec="toc-09-decider-prints" depth="quick"}
:::
::::

::::example{#ex-taking-turns view="row" level="medium" title="From a yes-machine to a list" adds="the order of printing is the order of answers" depth="quick"}
M says yes to `a` after 2 moves, to `b` after 4 and to `aa` after 1. It loops on ε. In round k the k-th of ε, a, b, aa starts, and all make one move. In which order are the strings printed?

:::step{why="A string started in round s that needs m moves comes in round s + m − 1."}
a: round 3. b: round 6. aa: round 4.
:::

:::answer
`a`, `aa`, `b`. Every string of L comes, but not in length order.
:::

:::machine{#fig-ex-taking-turns spec="toc-09-taking-turns" depth="quick"}
:::
::::

::::example{#ex-two-lists view="row" level="gate" title="Two lists, one difference" adds="translate the lists into classes first" depth="quick"}
$P$ is printed in length order, $Q$ in any order. Which of $P \cap Q$, $Q - P$ and $P - Q$ must be RE?

:::step{why="Length order means recursive, any order means RE."}
P is recursive, Q is RE.
:::

:::step{why="A difference hides a bar."}
$Q - P = Q \cap \overline{P}$: RE. $P - Q = P \cap \overline{Q}$: no promise.
:::

:::answer
$P \cap Q$ and $Q - P$.
:::
::::

:::pyq{id="cse-2004-cs-89" view="row" title="Pairs taken from a list" tests="fig-print,ex-print" depth="quick"}
:::
:::pyq{id="cse-2003-cs-15" view="row" title="Listed in lexicographic order" tests="ex-print" depth="quick"}
:::

:::note{#note-03-15 title="About GATE 2003" depth="quick"}
Read “lexicographic” as length order: shorter strings first. In plain dictionary order, infinitely many strings
(a, aa, aaa, …) can stand before b, and the wait need not end.
:::
:::practice{id="nx-toc-09-03-q07" view="row" title="Which lists let you say no?" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q14" view="row" title="Print only what is longer" depth="quick"}
:::

## Computable functions and their graphs

**Picture it:** a price list. If you can work out each price, you can check whether “tea: 20” is right. And if you can check every entry, you can find the price of tea by trying 1, 2, 3 and so on.

**Spot it:** a function $f$, and a language such as $\{x\#f(x)\}$.

:::machine{#fig-graph spec="toc-09-graph" depth="quick"}
:::

**Rule:** for a function defined on **every** input: $f$ computable ⟺ its graph is recursive.

::::example{#ex-graph level="medium" title="Only a yes-machine for the graph" depth="quick"}
$f$ is defined everywhere, and you have a machine that only says yes for $x\#f(x)$. Can you compute $f(x)$?

:::step{why="One candidate may keep the machine silent, so never wait for a single one."}
Run it on every $x\#y$ in turns: one move each, then two moves each, and so on.
:::

:::step{why="f(x) exists, so exactly one candidate gets a yes."}
Wait for that yes and print its $y$.
:::

:::answer
Yes. So for such an $f$, “the graph is RE” already gives “the graph is recursive”.
:::
::::

:::trick{#trick-total title="Defined everywhere? Then RE is enough" depth="quick"}
For a function defined on every input, three things are the same: $f$ computable, graph RE, graph recursive.

- **Works when:** the question says “total”, or gives a value for every input.
- **Fails when:** $f$ may be undefined. Then the graph can be RE and not recursive.
- **Example:** $f(x) = 0$ only when program x halts. The graph is as hard as halting.
:::

::::example{#ex-test-pair view="row" level="easy" title="Use f to test a pair" adds="comparing is easier than computing" depth="quick"}
f doubles the length: $f(1^n) = 1^{2n}$. Is $111\#11111$ in the graph of f?

:::step{why="The left part has 3 strokes, and f doubles the length."}
$f(111) = 111111$, six strokes.
:::

:::step{why="The pair is in the graph only if the right part equals f(111)."}
Five strokes: different.
:::

:::answer
No. A computable f always gives such a test, so its graph is recursive.
:::
::::

::::example{#ex-inverse view="row" level="medium" title="Run a function backwards" adds="search for the input instead of the output" depth="quick"}
$f(x) = x^2$ on 0, 1, 2, … You are given 25 and told that it is a value of f. How do you find x, and how many values do you try?

:::step{why="These are f(0) to f(5), and the last one is the given value."}
0, 1, 4, 9, 16, 25
:::

:::answer
After 6 tries: $x = 5$. So the inverse of a computable one-to-one function is computable, **where it is defined**.
:::

:::machine{#fig-ex-inverse spec="toc-09-inverse" depth="quick"}
:::
::::

::::example{#ex-growing-values view="row" level="gate" title="Outputs that only grow" adds="growing outputs make the range recursive" depth="quick"}
f is computable, total, and $f(0) < f(1) < f(2) < \ldots$ Is the set of its values recursive, or only RE?

:::step{why="A search alone gives a yes, never a no."}
Any computable f: the set of values is RE.
:::

:::step{why="Here a value larger than y ends the wait."}
Is 20 a square? 0, 1, 4, 9, 16, 25: no.
:::

:::answer
Recursive. It is the same idea as a list in length order.
:::

:::machine{#fig-ex-growing-values spec="toc-09-growing-values" depth="quick"}
:::
::::

:::pyq{id="cse-2017-1-cs-39" view="row" title="f is computable if and only if…" tests="fig-graph,ex-graph" depth="quick"}
:::

:::note{#note-17-39 title="About GATE 2017" depth="quick"}
The key is A, so mark A. The example above shows that B is true as well, because the question says that $f$ is
total. A is the stronger statement.
:::
:::practice{id="nx-toc-09-03-q08" view="row" title="The set of all outputs" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q09" view="row" title="When f may be undefined" depth="quick"}
:::

## Decidable although nobody knows the answer

**Picture it:** two sealed envelopes. One says yes, the other no, and one of them is right. The right answer is lying on the table, even if you do not know in which envelope.

**Spot it:** “nobody knows yet whether…”, or a set about the digits of $\pi$.

:::machine{#fig-switch spec="toc-09-nobody-knows" depth="quick"}
:::

“Decidable” asks whether a decider **exists**, not whether we can point to it. One fixed yes or no can always
be built into a machine.

::::example{#ex-switch level="medium" title="A set that depends on π" depth="quick"}
$L = \{1^n \mid \pi$ has at least $n$ successive 7s somewhere in its digits$\}$. Is L regular?

:::step{why="A run of n sevens contains a run of n − 1 sevens."}
So L has no holes: it is all of $1^*$, or it stops at some largest $n$.
:::

:::answer
Both are regular. Nobody knows which one it is, and L is regular anyway.
:::
::::

:::trick{#trick-cases title="Solve it once for yes, once for no" depth="quick"}
Suppose the unknown fact is true and name the class of L. Then suppose it is false. The larger class is certain.

- **Works when:** the fact is one fixed yes or no, the same for every input.
- **Fails when:** the fact changes with the input, as in “program x halts”.
- **Example:** L is $\Sigma^*$ or ∅. Both are regular, so L is regular.
:::

::::example{#ex-finite-unknown view="row" level="easy" title="A finite set nobody can list" adds="finite is enough, even if the set is unknown" depth="quick"}
L is the set of all winning first moves in chess. Nobody knows them. Is L regular?

:::step{why="There are 20 first moves in chess."}
L has at most 20 strings.
:::

:::answer
Yes. **Every** finite set is regular. A DFA for it exists, although we cannot say which one it is.
:::
::::

::::example{#ex-two-cases view="row" level="medium" title="Two cases, two classes" adds="the two cases may give different classes" depth="quick"}
$L = \Sigma^*$ if a certain unsolved claim is true, and $L = a^nb^n$ if it is false. What is certain: regular, context-free, recursive?

:::step{why="L is Σ* in the first case and aⁿbⁿ in the second."}
True: regular. False: context-free, not regular.
:::

:::step{why="Certain is only what holds in both cases."}
Take the larger class.
:::

:::answer
Context-free and recursive are certain. Regular is not.
:::

:::machine{#fig-ex-two-cases spec="toc-09-two-cases" depth="quick"}
:::
::::

::::example{#ex-digits-of-pi view="row" level="gate" title="Exactly at place n" adds="compare a question per input with one fixed question" depth="quick"}
$A = \{1^n \mid$ digit n of $\pi$ after the point is 9$\}$. $B = \{1^n \mid \pi$ has n successive 9s somewhere$\}$. Which is recursive?

:::step{why="For A the answer changes with n, but it can be computed."}
Print $\pi$ up to digit n and look.
:::

:::step{why="For B a search may never end. But B has no holes."}
B is $1^*$ or stops at some largest n.
:::

:::answer
Both: A by **computing**, B by the two cases.
:::

:::machine{#fig-ex-digits-of-pi spec="toc-09-digits-of-pi" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-13" view="row" title="A language built on P = NP" tests="fig-switch" depth="quick"}
:::
:::pyq{id="cse-1994-b-41-a" view="row" title="Blocks of 5s in π" tests="ex-switch" depth="quick"}
:::

:::note{#note-94-41 title="Why GATE 1994 is different" depth="quick"}
There a block is **maximal**: exactly $x$ fives, with other digits around it. Then holes are possible. You can
search the digits and wait, so S is RE, and nothing more is known.
:::
:::practice{id="nx-toc-09-03-q10" view="row" title="Is there life on Mars?" depth="quick"}
:::

## Subsets of RE languages, and NP

**Picture it:** a white sheet is as simple as can be. What you can cut out of it is as complicated as you like.

**Spot it:** “every subset of…”, or “a language in NP”.

A subset can be anything. $\Sigma^*$ is regular, and **every** language is a subset of it. NP is the opposite
case: only finitely many certificates have to be tried, so the search ends.

:::machine{#fig-cert spec="toc-09-certificates" depth="quick"}
:::

::::example{#ex-subset level="easy" title="Smaller is not simpler" depth="quick"}
H is RE and not recursive. Name a regular set above H and a regular set inside it.

:::step{why="Being a subset says nothing about the pattern of what was left out."}
$H \subseteq \Sigma^*$, and $\varnothing \subseteq H$.
:::

:::answer
So H sits between two regular languages, and neither of them makes it recursive.
:::
::::

:::trick{#trick-subset title="“Every subset”: try Σ*" depth="quick"}
$\Sigma^*$ is regular and has **all** languages as subsets. So “every subset of a … language is …” is false.

- **Works when:** the class holds an infinite language such as $\Sigma^*$.
- **Fails when:** the sentence says “finite”. Every subset of a finite set is finite, so regular.
- **Example:** “every subset of a regular set is regular” fails: $a^nb^n$ is inside $\Sigma^*$.
:::

::::example{#ex-inside-a-star view="row" level="easy" title="Inside one small regular set" adds="one letter is already enough for every class" depth="quick"}
Every language in the figure is a subset of $a^*$. Which of these can a subset of $a^*$ be: not regular, not context-free, not recursive, not RE?

:::step{why="The set can hold aⁿ exactly when a question about n has the answer yes."}
The set is then as hard as the question.
:::

:::answer
All four. A small alphabet does not make a language easy.
:::

:::machine{#fig-ex-inside-a-star spec="toc-09-inside-a-star" depth="quick"}
:::
::::

::::example{#ex-no-certificate view="row" level="medium" title="The price of a no" adds="a yes may come early, a no needs all of them" depth="quick"}
Is there a subset of $\{3, 5, 6\}$ with sum 10? How many subsets are checked, and how many would it be for 20 numbers?

:::step{why="Each number is in or out."}
$2^3 = 8$ subsets, and none has sum 10.
:::

:::step{why="For a no, every one must be tried."}
$2^{20} = 1048576$
:::

:::answer
No, after 8 checks. 20 numbers need about a million. It is slow and still a decider.
:::

:::machine{#fig-ex-no-certificate spec="toc-09-no-certificate" depth="quick"}
:::
::::

::::example{#ex-co-np view="row" level="gate" title="The complement of an NP language" adds="decidable survives a bar that NP may not" depth="quick"}
L is in NP. Which is certain for $\overline{L}$: in NP, recursive, RE?

:::step{why="L is recursive, and recursive is closed under complement."}
$\overline{L}$ is recursive, so also RE.
:::

:::step{why="A no for L has no single certificate: all must fail."}
“$\overline{L}$ is in NP” is an open question.
:::

:::answer
Recursive and RE.
:::
::::

:::pyq{id="cse-2015-2-cs-21" view="row" title="NP and decidable" tests="fig-cert" depth="quick"}
:::
:::pyq{id="cse-2008-cs-48" view="row" title="Which statement is false?" tests="ex-subset" depth="quick"}
:::
:::practice{id="nx-toc-09-03-q11" view="row" title="Subsets, finite sets and NP" depth="quick"}
:::

## Now build a decider

Ask for every situation: where does the machine say **no**?

Both answers are needed. A machine that only says yes is not enough here.

:::machine{#try-decider spec="toc-09-try-decider" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- L and $\overline{L}$ both RE: both recursive. RE but not recursive: $\overline{L}$ is **not RE**.
- RE is not closed under complement and difference. Recursive fails only when letters are erased.
- Mixing: complement first, then climb to the smallest class that is closed.
- Listed in any order: RE. Listed in length order: recursive.
- $f$ defined everywhere: computable ⟺ its graph is recursive.
- One unknown yes or no never makes a language undecidable.
- A subset can be worse than the set. Everything in NP is recursive.
:::

Next: [the whole map of classes](lesson:chomsky-hierarchy)
