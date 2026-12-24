---
id: decision-table
subject: toc
chapter: undecidability
title: "Decidable or not: the full table"
order: 5
prerequisites: [rice, cyk]
pyq_topics: [toc/tm]
est_minutes: 55
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapters 4 and 5."
  - "Equality of deterministic PDAs: G. Senizergues, 1997. Regularity of a deterministic PDA's language: R. E. Stearns, 1967."
updated: "2026-12-22"
---

You can ask a pocket calculator, a colleague and a stranger the same question: “will you ever say something wrong?” With the calculator you can find out. With the stranger you cannot. The question is the same. What counts is **whom** you ask about.

:::why{#why-decision-table}
- **The problem:** the same questions, such as “is it empty?”, are asked about finite automata, grammars and Turing machines, and the answers differ.
- **The obvious way:** learn the table by heart.
- **Where it hurts:** under pressure you mix up two cells, and each cell can cost marks.
- **The idea:** for each cell, ask **how** you would find the answer. If there is a way that surely ends, it is decidable. Usually you turn the question into “is this language empty?”.
:::

:::viz{#story-ask-viz spec="toc-10-story-ask" mode="animate"}
:::

:::terms{#terms-decision-table}
- **Membership:** is this one string in the language?
- **Emptiness:** is there no string at all in it?
- **Finiteness:** does it have only finitely many strings?
- **Equality:** do two machines have the same language?
- **Subset:** is each string of the first also in the second?
- **CFG:** a context-free grammar.
- **LBA:** a machine that only has the cells of its input.
- **Decider:** a machine that always stops.
:::

:::world{#world-decision-table}
- **Search patterns:** a tool can check whether two regular expressions mean the same. That is the DFA column.
- **Grammars of programming languages:** no tool can say for **every** grammar whether it is ambiguous. So tools ask for a narrower kind, such as LR, which is never ambiguous.
- **Programs:** no tool compares two arbitrary programs. That is the last column.
:::

## Three columns, two extremes

**Why emptiness is easy for a grammar.** Mark each variable that can end in letters. Then mark those that lead to marked ones, until nothing changes. If S is marked, there is a string. There are only finitely many variables, so this ends.

For a **DFA** everything on the list is decidable: you can always build the product or the complement
and look at the graph. For a **Turing machine** everything on it is undecidable.

So only the middle column needs thought. A **CFG** gives three yes answers, and the rest are no.

## Membership, emptiness, finiteness, equality and the rest

**Picture it:** three maps. The first shows a small town, and you can walk every street. The third shows a town that grows while you walk. The second lies between them, and some questions can be answered from its plan.

**Spot it:** a list of problems on DFAs, CFGs and Turing machines, and “which are undecidable?”

:::machine{#fig-table spec="toc-10-table" depth="quick"}
:::

**Rule for a CFG:** membership, emptiness and finiteness are decidable. All strings, equality,
subset, empty intersection, regular and ambiguous are not.

::::example{#ex-table level="gate" title="Four problems, one minute" depth="quick"}
Which are decidable? (1) A CFG is ambiguous. (2) $L(G)$ is infinite. (3) Two NFAs are equal. (4) A Turing machine accepts $w$.

:::step{why="The same question can have another answer in another column."}
(1) CFG, ambiguity: no. (2) CFG, finiteness: yes.
:::

:::step{why="An NFA belongs to the DFA column."}
(3) Yes. (4) Turing machine: no.
:::

:::answer
**(2) and (3).**
:::
::::

:::trick{#always-yes title="Is the answer the same every time?" depth="quick"}
“$L$ is regular. Is $\overline{L}$ regular?” The answer is **always yes**. A program that prints yes decides it.

- **Works when:** the class is closed under the operation, or the answer can be read off the rules.
- **Fails when:** you use it backwards. “$L$ is finite. Is $\overline{L}$ finite?” The class is not closed, but the answer is always no: decidable.
- **Example:** “Is the union of two CFLs a CFL?” Always yes: decidable.
:::
:::trick{#trick-split title="One language or two?" depth="quick"}
For grammars, ask how many languages must be **compared**. One grammar, one simple test: decidable. Two against each other: undecidable.

- **Works when:** the question cannot be split into tests on one grammar at a time.
- **Fails when:** it can. “Is $L(G_1) \cup L(G_2)$ empty?” names two grammars, but it is two emptiness tests: decidable.
- **Example:** $L(G_1) = L(G_2)$, $L(G_1) \subseteq L(G_2)$ and $L(G_1) \cap L(G_2) = \emptyset$ compare: all undecidable.
:::
:::trap{#trap-one-instance title="Hard in general, easy for you" depth="quick"}
“Undecidable” means that no single program answers for **every** input. You may still settle one given grammar by hand.
:::
::::example{#ex-regular-grammars level="easy" title="Two regular grammars" view="row" adds="the word grammar does not decide the column" depth="quick"}
“Do two right-linear grammars generate the same language?” Decidable?

:::step{why="The form of the rules decides the class: right-linear rules generate only regular languages."}
A right-linear grammar is an NFA in another form. So it is the DFA column.
:::

:::step{why="Two languages are equal exactly when no string is in one and not in the other."}
Equality: build the DFA of the difference and test emptiness.
:::

:::answer
**Decidable.** The word grammar alone does not put a question in the CFG column.
:::
::::

::::example{#ex-longer-than level="medium" title="A string longer than 100" view="row" adds="a test for one kind of string is a cut with a regular language" depth="quick"}
“Does the CFG $G$ generate a string longer than 100?” Decidable?

:::step{why="“Longer than 100” is a regular condition, so both conditions together make a cut."}
The strings longer than 100 are a regular language $R$. The question is whether $L(G) \cap R$ is non-empty.
:::

:::step{why="Once the class of the cut is known, the question is plain emptiness in that class."}
A CFL cut with a regular language is a CFL. Emptiness of a CFL is decidable.
:::

:::answer
**Decidable.** So is any test “does $L(G)$ have a string with this regular property?”
:::

:::machine{#fig-longer-than spec="toc-10-ex-longer-than" depth="quick"}
:::
::::

::::example{#ex-hidden-rows level="gate" title="Three rows in disguise" view="row" adds="rows of the table in other words" depth="quick"}
$G$ is a CFG. (a) Is $\overline{L(G)}$ empty? (b) Is $L(G) \cup L(G)^R$ empty? (c) Does $G$ miss at least one string? Which are decidable?

:::step{why="The table has no row for the complement, but it has one for “all strings”."}
(a) The complement is empty exactly when $L(G) = \Sigma^*$: undecidable.
:::

:::step{why="Neither the union nor the reversal can add a string to an empty language."}
(b) A union is empty when both parts are, and $L^R$ is empty when $L$ is. So it asks whether $L(G)$ is empty: decidable.
:::

:::step{why="A decider for a question also decides its opposite, by swapping yes and no."}
(c) Missing a string is the opposite of generating all of them: undecidable, like (a).
:::

:::answer
Only **(b)**. Put the question into the words of the table before you answer.
:::

:::machine{#fig-hidden-rows spec="toc-10-ex-hidden-rows" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-15" view="row" title="Two grammars and a regex" tests="ex-table,regex-side" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-12" view="row" title="Two DFAs, two PDAs" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-2018-cs-36" view="row" title="Four problems, I to IV, with an NFA" tests="fig-table,always-yes" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-41" view="row" title="R, G and M" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-17" view="row" title="NFAs, CFGs and a TM" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-35" view="row" title="Four problems on one CFG" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-2013-cs-41" view="row" title="A CFG, a TM and two automata" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-2012-cs-24" view="row" title="Closed under complement?" tests="always-yes" depth="quick"}
:::
:::pyq{id="cse-2008-cs-10" view="row" title="Four problems, I to IV" tests="always-yes,fig-table" depth="quick"}
:::
:::pyq{id="cse-2007-cs-6" view="row" title="CFGs and FSAs" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-9" view="row" title="P1 and P2" tests="fig-table" depth="quick"}
:::
:::pyq{id="cse-1997-a-45" view="row" title="Which one is not decidable?" tests="ex-table" depth="quick"}
:::
:::pyq{id="cse-1996-a-9" view="row" title="Which statement is false?" tests="fig-table" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q01" view="row" title="Six problems on grammars" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q02" view="row" title="Count the decidable ones" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q05" view="row" title="A question that answers itself" depth="quick"}
:::

## A regex beside the grammar, and the machines in between

**Picture it:** a tool that solves exactly one task: “is this box empty?” Try to change your question so that it becomes this one. If you can do it, you are done.

**Spot it:** one CFG with a regular expression, a linear bounded automaton, a **deterministic** PDA, “a machine that always halts”.

:::machine{#fig-more spec="toc-10-more" depth="quick"}
:::

**Rule:** deterministic PDA: all but intersection. LBA or decider: membership only.

::::example{#ex-mixed level="gate" title="Four mixed questions" depth="quick"}
Which are decidable? (1) $L(G) \subseteq L(R)$. (2) $L(R) \subseteq L(G)$. (3) An LBA accepts $w$. (4) An LBA accepts nothing.

:::step{why="One language lies inside another exactly when no string of it is outside the other."}
(1) asks for a string of $L(G)$ outside $L(R)$. That is a CFL cut with a regular language. Decidable.
:::

:::step{why="The method works only if the language on the right has a complement that a PDA can handle."}
(2) needs the complement of $L(G)$, which need not be a CFL. With $R = \Sigma^*$ it asks for all strings. Undecidable.
:::

:::step{why="For an LBA only membership is decidable."}
(3) yes, (4) no.
:::

:::answer
**(1) and (3).**
:::
::::

:::trick{#regex-side title="Can it become emptiness?" depth="quick"}
With a grammar $G$ and a regex $R$, ask whether the question says “some cut of $L(G)$ with a **regular** language is empty”. If so, it is decidable.

- **Works when:** only $L(R)$ has to be complemented: $L(G) \subseteq L(R)$, or $L(G) \cap L(R) = \emptyset$.
- **Fails when:** $L(G)$ would have to be complemented: $L(G) = L(R)$ and $L(R) \subseteq L(G)$. With $R = \Sigma^*$ they ask for all strings: undecidable.
- **Example:** “Does every string of $L(G)$ end in `b`?” is $L(G) \subseteq (a+b)^*b$: decidable.
:::

:::trick{#other-classes title="Does it always answer? Is it closed?" depth="quick"}
A machine that always answers gives you **membership**. To get more, it must also have a decidable emptiness test.

- **Works when:** the machine is an LBA or a decider (membership only), or a deterministic PDA (everything but intersection).
- **Fails when:** you let “always halts” do more. Whether a decider accepts **anything** is undecidable, although every single string can be tested.
- **Example:** “Does this LBA accept `0011`?” Decidable. “Does it accept any string?” Undecidable.
:::

::::example{#ex-dpda-dfa level="easy" title="A deterministic PDA and a DFA" view="row" adds="a deterministic PDA can be compared with a DFA" depth="quick"}
“Do the deterministic PDA $P$ and the DFA $A$ accept the same language?” Decidable?

:::step{why="Two languages are equal exactly when both of these sets are empty."}
Take the strings in $L(P)$ but not in $L(A)$, and those in $L(A)$ but not in $L(P)$.
:::

:::step{why="Emptiness is decidable for a CFL, so both differences have to be context-free."}
A deterministic CFL has a complement of the same kind. So each part is a CFL cut with a regular language: test emptiness.
:::

:::answer
**Decidable.** With an ordinary PDA the second part fails, and it is undecidable.
:::
::::

::::example{#ex-lba-count level="medium" title="How long can an LBA run?" view="row" adds="the number of steps after which an LBA must be looping" depth="quick"}
An LBA has 3 states, 2 tape symbols and an input of length 4. It may use only these 4 cells. After how many steps are you sure that it loops?

:::step{why="An LBA never leaves the cells of its input, so its configurations are finite in number."}
Count the configurations by state, head place and contents: $3 \cdot 4 \cdot 2^4 = 192$.
:::

:::step{why="After a repeated configuration a deterministic machine goes through the same steps for ever."}
If the LBA is still running after 192 steps, a configuration has come twice.
:::

:::answer
After **192** steps. This is why membership is decidable for an LBA.
:::

:::machine{#fig-lba-count spec="toc-10-ex-lba-count" depth="quick"}
:::
::::

::::example{#ex-finite-regex level="gate" title="When the regex is finite" view="row" adds="when the regex is finite the hard question becomes easy" depth="quick"}
$L(G) = L(R)$ is undecidable. What if you are told that $L(R)$ is **finite**?

:::step{why="L(R) is finite here, so an infinite L(G) cannot be equal to it."}
Finiteness of a CFL is decidable. If $L(G)$ is infinite, the answer is no.
:::

:::step{why="Two finite languages can be compared string by string."}
List the strings of both and compare.
:::

:::answer
**Decidable.** The hard case needs an $R$ with infinitely many strings, such as $\Sigma^*$.
:::

:::machine{#fig-finite-regex spec="toc-10-ex-finite-regex" depth="quick"}
:::
::::

:::practice{id="nx-toc-10-05-q03" view="row" title="One grammar, one regex" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q04" view="row" title="Beyond the three columns" depth="quick"}
:::
:::practice{id="nx-toc-10-05-q06" view="row" title="One of each" depth="quick"}
:::

## Fill it in from memory

:::machine{#try-table spec="toc-10-try-table" depth="quick"}
:::

::::proof{#why-universal of="the row L = Σ* for a CFG" depth="deep"}
Write a whole run of $M$ on $w$ as one string: configuration, separator, next configuration, and so
on. A string fails to be a halting run if the start is wrong, the end is wrong, or one step is wrong.

A PDA can guess which of these faults is present and check it with one stack, if every second
configuration is written backwards. So the strings that are **not** halting runs form a CFL.

That CFL is all of $\Sigma^*$ exactly when $M$ never halts on $w$. A decider for $L(G) = \Sigma^*$ would
decide halting.
::::

:::summary{#summary title="On one screen" depth="quick"}
- DFA, NFA, regex, regular grammar: everything is decidable.
- CFG, PDA: membership, emptiness, finiteness. Nothing else in the table.
- Turing machine: nothing in the table.
- LBA and machines that always halt: membership only.
- Deterministic PDA: also all strings, equality and regular.
- $L(G) \subseteq L(R)$ and $L(G) \cap L(R) = \emptyset$ are decidable, $L(G) = L(R)$ is not.
- A question whose answer is always yes is decidable.
:::

Next, beyond the syllabus: [Post’s dominoes](lesson:post-correspondence), where the two-grammar rows come from.
