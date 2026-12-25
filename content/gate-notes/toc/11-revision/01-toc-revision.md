---
id: toc-revision
subject: toc
chapter: revision
title: "The whole subject on one page"
order: 1
prerequisites: [is-it-regular, is-it-context-free, chomsky-hierarchy, decision-table]
pyq_topics: []
est_minutes: 110
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and questions. Every answer is worked out by _checks/toc/ch11_practice.py and ch11_lessons.py."
  - "The closure table comes from _checks/toc/_closure.py and the decidability table from _checks/toc/_decidability.py, with a reason for each cell."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, and Hopcroft, Motwani and Ullman, Introduction to Automata Theory, Languages, and Computation."
updated: "2026-12-22"
---

Before a long walk you look at the whole map once more. You know each place already. What you want now is to see how they hang together, and to find the right path quickly when somebody drops you somewhere.

:::why{#why-toc-revision}
- **The problem:** in the exam no question says which chapter it comes from.
- **The obvious way:** read all your notes again.
- **Where it hurts:** there are 40 lessons, and you have an hour. Reading feels good, but it does not show what you have forgotten.
- **The idea:** see the subject as **one** story, then keep two tables and one path. Find the gaps with mixed questions, and go back only to those lessons.
:::

:::viz{#story-journey-viz spec="toc-11-story-journey" mode="animate"}
:::

:::terms{#terms-toc-revision}
- **Class:** all languages that one kind of machine can handle.
- **Closed:** the operation never leads out of the class.
- **Decidable:** some machine always stops with the right yes or no.
- **RE:** a machine says yes when the answer is yes, and may stay silent otherwise.
- **To climb:** to go to the next larger class, until you find one that is closed.
:::

:::world{#world-toc-revision}
- **States only:** search in a text, a ticket gate, a traffic light.
- **One stack:** brackets, HTML tags, the grammar of a programming language.
- **A tape:** every program there is.
- **No machine at all:** a button that says whether any program will ever stop.
:::

**How to use this page:** you have about an hour. Spend the first part on the two tables and the path, and the rest on the mixed tests. Whatever goes wrong there has a link to its lesson.

## Read the question, pick the tool

**Picture it:** a doctor does not begin with the whole medical book. One word of the patient decides which question comes next.

Find the words on the left in the question. Do the thing on the right first.

:::table{#first-moves title="First moves" depth="quick"}
| The question says | First move |
|:--|:--|
| minimum number of states | [count what must be remembered](lesson:dfa-design) |
| NFA, then a set of states | [follow all live states together](lesson:subset-construction) |
| which expression is equal | [test ε and the shortest strings](lesson:regex) |
| is it regular? | [look for a count without a limit](lesson:is-it-regular) |
| what does the grammar generate? | [write the five shortest strings](lesson:grammars) |
| is it context-free? | [draw the arcs](lesson:is-it-context-free) |
| always in which class? | [climb to a class that is closed](lesson:decidable-recognisable) |
| which are decidable? | [name the machine, then the row](lesson:decision-table) |
| A reduces to B | [the hardness goes forwards](lesson:reductions) |
:::

## The closure table

**Picture it:** a playground with a fence. You take two children who are inside and let them play. If the ball never goes over the fence, the class is closed. The **no** cells are the holes in the fence.

**Spot it:** “which of these is always context-free?”, or $\overline{L}$, ∩ and − between two classes.

Learn only the **no** cells. Everything else is yes. Play it column by column, then try it from memory.

:::machine{#fig-closure spec="toc-11-closure" depth="quick"}
:::

**Rule:** if a class is not closed, climb to the next larger class that is.

::::example{#ex-closure level="gate" title="A difference of two classes" depth="quick"}
$L_1$ is recursive and $L_2$ is context-free. What is the smallest class certain to hold $L_1 - L_2$?

:::step{why="A difference hides a complement."}
$L_1 - L_2 = L_1 \cap \overline{L_2}$.
:::

:::step{why="CFLs are not closed under complement, but context-sensitive languages are."}
$\overline{L_2}$ is context-sensitive, so it is recursive too.
:::

:::answer
**Recursive:** an intersection of two recursive languages.
:::
::::

:::trick{#keep-class title="Meet a regular language, keep the class" depth="quick"}
$L \cap R$ and $L - R$ stay in the class of $L$ when $R$ is regular. No climbing is needed.

- **Works when:** the regular language is the second one, after ∩ or −.
- **Fails when:** it comes first. $\Sigma^* - L$ is the complement of $L$, and CFLs are not closed under it.
- **Example:** a CFL minus a regular language is context-free.
:::

:::trick{#all-or-nothing title="Put in ∅ and Σ*" depth="quick"}
To break “if the result is regular, so is $L$”, let the other language be $\varnothing$ or $\Sigma^*$. They swallow $L$.

- **Works when:** the claim holds for every choice of the other language.
- **Fails when:** the claim fixes both results. If $L_1 \cup L_2$ and $L_1 \cap L_2$ are regular, use $a^nb^n$ and its complement.
- **Example:** $\varnothing \cap L = \varnothing$ is regular for every $L$.
:::

::::example{#ex-cl-meet view="row" level="easy" title="One regular language in the pair" adds="meeting a regular language keeps the class" depth="quick"}
$L_1$ is context-free. Is $L_1 \cap L_2$ always context-free when $L_2$ is regular? And when $L_2$ is context-free?

:::step{why="A DFA has no stack of its own, so it can run beside the PDA."}
Regular: yes.
:::

:::step{why="Two PDAs would need two stacks."}
Context-free: no. $a^nb^nc^m$ and $a^mb^nc^n$ meet in $a^nb^nc^n$.
:::

:::answer
**Yes**, then **no**.
:::

:::machine{#fig-ex-cl-meet spec="toc-11-ex-meet" depth="quick"}
:::
::::

::::example{#ex-cl-finite view="row" level="medium" title="One string more" adds="a finite change never changes the class" depth="quick"}
$L \cup \{ab\}$ is regular. Must $L$ be regular?

:::step{why="Only the string ab can differ between the union and L."}
$L$ is $L \cup \{ab\}$, or the same without `ab`.
:::

:::step{why="A regular language minus a finite one is regular."}
Both choices are regular.
:::

:::answer
**Yes.** The same holds for each class in the table.
:::
::::

::::example{#ex-cl-join view="row" level="medium" title="A union that is safe" adds="a no in the table can turn into a yes when one side is regular" depth="quick"}
$D$ is deterministic context-free and $R$ is regular. Is $D \cup R$ deterministic context-free?

:::step{why="The row for union says no, but it speaks about two DCFLs."}
Use De Morgan: $D \cup R = \overline{\overline{D} \cap \overline{R}}$.
:::

:::step{why="DCFLs are closed under complement and under ∩ with a regular language."}
Each step stays deterministic context-free.
:::

:::answer
**Yes.**
:::

:::machine{#fig-ex-cl-join spec="toc-11-ex-join" depth="quick"}
:::
::::

::::example{#ex-cl-back view="row" level="gate" title="Read a rule backwards" adds="closure says nothing about the operands" depth="quick"}
$L_1$ and $L_1 \cap L_2$ are both regular. Must $L_2$ be regular?

:::step{why="Closure goes from the operands to the result, not back."}
Look for an $L_1$ that hides $L_2$.
:::

:::step{why="∅ hides everything."}
$\varnothing \cap L_2 = \varnothing$ for every $L_2$, even $a^nb^n$.
:::

:::answer
**No.** $L_2$ need not even be RE.
:::
::::

::::example{#ex-cl-differ view="row" level="gate" title="Two differences of one pair" adds="the order inside a difference decides the class" depth="quick"}
$L_1$ is recursive and $L_2$ is RE. Which of $L_2 - L_1$ and $L_1 - L_2$ is always RE?

:::step{why="A − B is A without the strings of B, so it is A ∩ the complement of B."}
$L_2 \cap \overline{L_1}$ and $L_1 \cap \overline{L_2}$
:::

:::step{why="Only the complement of a recursive language is safe."}
The first is an intersection of two RE languages.
:::

:::step{why="Σ* is recursive, so it is a fair choice for L₁."}
$\Sigma^* - L_2 = \overline{L_2}$ may not be RE.
:::

:::answer
Only $L_2 - L_1$.
:::

:::machine{#fig-ex-cl-differ spec="toc-11-ex-differ" depth="quick"}
:::
::::

:::practice{id="nx-toc-11-01-q01" view="row" title="Which are always RE?" depth="quick"}
:::

## Which class? One path for every language

**Picture it:** you try keys on a lock and begin with the smallest. As soon as one fits, you stop.

**Spot it:** a language in set notation or in words, and “the smallest class that contains it”.

Ask six questions in a fixed order. **The first yes is the answer.** So you never have to prove more than
one no at a time.

:::machine{#fig-path spec="toc-11-path" depth="quick"}
:::

::::example{#ex-path level="gate" title="One condition more" depth="quick"}
Find the class of $\{a^ib^jc^k : i = j\}$, and of the same set with $j = k$ added.

:::step{why="Only one pair is compared, and the change from a to b says when to pop."}
The first set needs one stack and no guess.
:::

:::step{why="All three counts are equal, and the stack is empty when the c's arrive."}
The second set is $a^nb^nc^n$. The input's own cells are enough.
:::

:::answer
Deterministic context-free, then context-sensitive.
:::
::::

:::trick{#count-comparisons title="Count the comparisons" depth="quick"}
Count the blocks that must be compared without a limit. None: regular. One: one stack. Two that cross or share a block: context-sensitive.

- **Works when:** the language is made of blocks with conditions on their lengths.
- **Fails when:** the pairs are nested. $a^mb^nc^nd^m$ has two comparisons, and one stack does both.
- **Example:** $a^nb^nc^n$ needs $a = b$ and $b = c$: not context-free.
:::

:::trick{#one-letter title="One letter: regular or not context-free" depth="quick"}
Over one letter, context-free and regular are the same. So look at the lengths: if they repeat from some point on, regular. If not, not even context-free.

- **Works when:** the alphabet has one letter.
- **Fails when:** it has two. $a^nb^n$ is context-free and not regular.
- **Example:** $a^{n^2}$ is not context-free, and $a^{2n+1}$ is regular.
:::

::::example{#ex-pa-mod view="row" level="easy" title="Equal, or equal remainders?" adds="a remainder needs a fixed amount of memory" depth="quick"}
Find the class of $\{a^ib^j \mid i \equiv j \pmod 3\}$ and of $\{a^ib^j \mid i = j\}$.

:::step{why="The class follows from how much must be remembered after the a’s."}
First set: one of 3 remainders. Second set: the whole number $i$.
:::

:::answer
**Regular**, then **deterministic context-free**.
:::

:::machine{#fig-ex-pa-mod spec="toc-11-ex-mod" depth="quick"}
:::
::::

::::example{#ex-pa-marker view="row" level="medium" title="A marker in the middle" adds="a marker takes the guess away" depth="quick"}
Find the class of $\{wcw^R\}$ and of $\{ww^R\}$ for $w \in \{a, b\}^*$.

:::step{why="A machine without a guess must see when to stop pushing."}
With c: when c comes. Without it: nobody says.
:::

:::step{why="Only a guess can find a middle that is not marked."}
The second needs a machine that guesses.
:::

:::answer
**Deterministic context-free**, then **context-free only**.
:::

:::machine{#fig-ex-pa-marker spec="toc-11-ex-marker" depth="quick"}
:::
::::

::::example{#ex-pa-arcs view="row" level="medium" title="Two pairs of blocks" adds="nested arcs fit one stack, crossing arcs do not" depth="quick"}
Find the class of $a^mb^nc^nd^m$ and of $a^mb^nc^md^n$.

:::step{why="Arcs between partner blocks show the order in which they must be matched."}
First: b–c lies inside a–d. Second: a–c crosses b–d.
:::

:::step{why="A stack gives back the newest block first."}
That is right for nested arcs only.
:::

:::answer
**Deterministic context-free**, then **context-sensitive**.
:::

:::machine{#fig-ex-pa-arcs spec="toc-11-ex-arcs" depth="quick"}
:::
::::

::::example{#ex-pa-copy view="row" level="gate" title="The complement is easier" adds="a language and its complement can sit in different classes" depth="quick"}
$C = \{ww \mid w \in \{a, b\}^*\}$ is not context-free. What about $\overline{C}$?

:::step{why="To be outside C, one fault is enough. A guess can find it."}
An odd length, or a place where the two halves differ.
:::

:::step{why="Such a string of even length is x y, both of odd length, with different middle letters."}
Two counts, one after the other: one stack.
:::

:::answer
$\overline{C}$ is **context-free**. It is not deterministic, or $C$ would be too.
:::

:::machine{#fig-ex-pa-copy spec="toc-11-ex-copy" depth="quick"}
:::
::::

::::example{#ex-pa-prime view="row" level="gate" title="Prime lengths" adds="over one letter there is nothing between regular and context-sensitive" depth="quick"}
Find the class of $\{a^p \mid p \text{ is prime}\}$.

:::step{why="One letter: context-free would mean regular."}
A regular set of lengths repeats from some point on.
:::

:::step{why="Between two primes there are gaps of any size."}
The lengths never repeat: not regular, not context-free.
:::

:::step{why="Divisions can be tried inside the input."}
No extra cells are needed.
:::

:::answer
**Context-sensitive.**
:::

:::machine{#fig-ex-pa-prime spec="toc-11-ex-prime" depth="quick"}
:::
::::

::::example{#ex-pa-empty view="row" level="gate" title="Some word, or no word" adds="finding one word can end, checking that there is none cannot" depth="quick"}
Which is RE: the machines $M$ with $L(M) \ne \varnothing$, or those with $L(M) = \varnothing$?

:::step{why="One accepted word is a proof, and a search finds it if it exists."}
Run $M$ on all words in turns: RE.
:::

:::step{why="If both were RE, both would be recursive."}
Rice’s theorem says they are not.
:::

:::answer
Only $L(M) \ne \varnothing$.
:::

:::machine{#fig-ex-pa-empty spec="toc-11-ex-empty" depth="quick"}
:::
::::

:::practice{id="nx-toc-11-01-q02" view="row" title="Match four languages with their classes" depth="quick"}
:::

## The decidability table

**Picture it:** you ask about three kinds of people. The first tells you everything, the last nothing for certain. Only with those in the middle do you have to think.

**Spot it:** “which of these problems are decidable?”, with grammars and machines mixed.

Two columns need no thought: everything about a DFA is decidable, and nothing here about a Turing machine is.
Look at the columns in between.

:::machine{#fig-decidable spec="toc-11-decidable" depth="quick"}
:::

::::example{#ex-decidable level="gate" title="Same words, other machine" depth="quick"}
Is it decidable whether $L(M) = \Sigma^*$, when $M$ is a DFA, a deterministic PDA, or any PDA?

:::step{why="Both machines can be complemented, and emptiness is decidable for both."}
For a DFA and a deterministic PDA: yes.
:::

:::step{why="A PDA that guesses cannot be complemented. It can accept all strings that are not a halting run."}
For any PDA: no.
:::

:::answer
Decidable, decidable, undecidable.
:::
::::

:::trap{#trap-steps title="A limit on the steps" depth="quick"}
“Halts on $w$ within 1000 steps” is decidable for every machine. Run it for 1000 steps and look.
:::

:::trick{#run-on-one title="One given word? Run it" depth="quick"}
If the question gives you the word and the machine always halts, run it and look. That is a decision.

- **Works when:** the machine always halts, or can only be in finitely many configurations, as an LBA.
- **Fails when:** it may run for ever. For any Turing machine, “is $w$ in $L$” is undecidable.
- **Example:** “Does this LBA accept `abba`?” is decidable, but “does it accept anything?” is not.
:::

:::trick{#flip-to-empty title="“Every string” is “the complement is empty”" depth="quick"}
Swap the machine’s answers, then ask if anything is left.

- **Works when:** the class has complements **and** its emptiness is decidable: DFA and deterministic PDA.
- **Fails when:** one of the two is missing. A CFG has no complement, and emptiness of an LBA is undecidable.
- **Example:** “Does this DPDA accept $\Sigma^*$?” is decidable.
:::

::::example{#ex-de-equal view="row" level="easy" title="Do two expressions agree?" adds="equality of regular languages is emptiness of the strings where they differ" depth="quick"}
Is it decidable whether two regular expressions describe the same language?

:::step{why="Both can be turned into DFAs, and a pair of states can follow both at once."}
Accept when exactly one of them accepts.
:::

:::step{why="Equal means that this machine accepts nothing."}
Emptiness of a DFA is a search in a graph.
:::

:::answer
**Decidable.**
:::

:::machine{#fig-ex-de-equal spec="toc-11-ex-equal" depth="quick"}
:::
::::

::::example{#ex-de-loops view="row" level="medium" title="Three questions about one grammar" adds="“finite” can be read from the grammar, “everything” cannot" depth="quick"}
$G$ is a CFG. Which are decidable: $L(G) = \varnothing$, $L(G)$ is finite, $L(G) = \Sigma^*$?

:::step{why="Marking the variables that can produce a string always comes to an end."}
Emptiness: decidable.
:::

:::step{why="In a clean grammar, the language is infinite exactly when a variable produces itself with something around it."}
Finiteness: decidable.
:::

:::step{why="A missing string can be the history of a halting Turing machine."}
$\Sigma^*$: undecidable.
:::

:::answer
The **first two**.
:::

:::machine{#fig-ex-de-loops spec="toc-11-ex-loops" depth="quick"}
:::
::::

::::example{#ex-de-subset view="row" level="gate" title="Which side is the grammar?" adds="the two directions of ⊆ are different questions" depth="quick"}
$G$ is a CFG and $R$ is regular. Which are decidable: $L(G) \subseteq R$, $R \subseteq L(G)$?

:::step{why="A subset question is an emptiness question."}
$L(G) \subseteq R$ means $L(G) \cap \overline{R} = \varnothing$. This is a CFL again.
:::

:::step{why="In the other direction the complement falls on the grammar."}
With $R = \Sigma^*$ it asks $L(G) = \Sigma^*$.
:::

:::answer
Only $L(G) \subseteq R$.
:::
::::

::::example{#ex-de-lba view="row" level="gate" title="A bounded tape" adds="a limit on the space decides one word, not all words" depth="quick"}
$M$ is a linear bounded automaton. Which are decidable: “$M$ accepts $w$”, “$M$ accepts some word”?

:::step{why="With |w| cells there are finitely many configurations."}
Run $M$. If a configuration comes back, it loops. Decidable.
:::

:::step{why="Words can be as long as needed to hold a whole halting history."}
Asking for any such word is the halting problem.
:::

:::answer
Only “$M$ accepts $w$”.
:::

:::machine{#fig-ex-de-lba spec="toc-11-ex-lba" depth="quick"}
:::
::::

::::example{#ex-de-left view="row" level="gate" title="Does the head ever move left?" adds="a machine that never goes back is only a finite automaton" depth="quick"}
Is it decidable whether a Turing machine $M$ ever moves its head left on input $w$? Each step moves left or right.

:::step{why="Until its first left move, M never sees a cell again."}
After the input it reads only blanks, so only its state matters.
:::

:::step{why="With q states, some state must repeat soon."}
Run $\lvert w\rvert + q + 1$ steps. No left move so far means none later.
:::

:::answer
**Decidable**, although it is a question about a Turing machine.
:::
::::

:::practice{id="nx-toc-11-01-q03" view="row" title="Count the decidable problems" depth="quick"}
:::

## Three mixed tests

**Picture it:** you do not learn to swim by reading about it. A wrong answer here costs nothing, and it shows you exactly where to go back.

**Spot it:** nothing here names the chapter. Name it yourself before you calculate.

Each test has 5 questions of 1 mark and 5 of 2 marks, in 27 minutes: GATE's own pace. Go round once for the
quick ones, then come back.

::::example{#ex-name level="easy" title="Three questions, three chapters" depth="quick"}
Name the tool only. (1) How many parse trees has `aaaa`? (2) $L$ and $\overline{L}$ are both RE. (3) A CFG and a
regular expression generate the same language.

:::step{why="Trees are counted by splitting at the root. Two RE halves make a decider."}
(1) Ambiguity: count the splits. (2) Recursive languages.
:::

:::step{why="“Same language” with an expression for all strings is the question about every string."}
(3) The decidability table, column CFG.
:::

:::answer
Ambiguity, recursive against RE, and the decidability table.
:::
::::

:::trick{#short-first title="Let short strings choose" depth="quick"}
Write $\varepsilon$ and the two shortest strings of the language. Cross out each option that gets one of them wrong.

- **Works when:** the options are languages, expressions, grammars or machines.
- **Fails when:** the options part only at long strings. “$a^nb^n$ with $n \le 100$” and “$a^nb^n$” agree up to length 200, and have different classes.
- **Example:** $\varepsilon$ alone tells $a^*b$ from $a^*b^*$.
:::

::::example{#ex-mx-four view="row" level="easy" title="Divisible by 4" adds="a power of 2 needs only the last bits" depth="quick"}
How many states has the smallest DFA for binary numbers divisible by 4 (with $\varepsilon$ as 0)?

:::step{why="A DFA is counted by what it must remember."}
4 remainders, but remainders 1 and 3 behave the same.
:::

:::step{why="Only the number of 0s at the end counts, up to two."}
States: “ends in 00 or nothing yet”, “ends in one 0”, “ends in 1”.
:::

:::answer
**3**, not 4.
:::

:::machine{#fig-ex-mx-four spec="toc-11-ex-four" depth="quick"}
:::
::::

::::example{#ex-mx-between view="row" level="medium" title="What does it generate?" adds="two rules with one variable give a range, not one number" depth="quick"}
$S \to aSb \mid aSbb \mid \varepsilon$. Which language is this, and is `aabbb` in it?

:::step{why="Each step adds one a, and one or two b’s."}
With $n$ steps: $n$ a’s and between $n$ and $2n$ b’s.
:::

:::step{why="Every number between can be reached."}
`aabbb`: one step of each kind.
:::

:::answer
$\{a^nb^m \mid n \le m \le 2n\}$, and **yes**.
:::

:::machine{#fig-ex-mx-between spec="toc-11-ex-between" depth="quick"}
:::
::::

::::example{#ex-mx-complement view="row" level="gate" title="Swap the answers of an NFA" adds="go through the DFA before you complement" depth="quick"}
$N$ is an NFA with 5 states for $L$. How many states are always enough for a DFA of $\overline{L}$? Is it enough to swap the accepting states of $N$?

:::step{why="An NFA accepts if one run accepts, so swapped answers can accept the same string."}
No swap in the NFA.
:::

:::step{why="The subset construction gives a complete DFA, and there the swap is safe."}
$2^5$ states.
:::

:::answer
**32**, and **no**.
:::
::::

::::example{#ex-mx-forms view="row" level="gate" title="Steps in Chomsky normal form" adds="count rules by what they do to the length" depth="quick"}
$G$ is in Chomsky normal form. How many steps does a derivation of a string of length 8 have? How many leaves with letters has its tree?

:::step{why="Each A → BC makes the string one variable longer."}
From 1 variable to 8: 7 steps.
:::

:::step{why="Each A → a turns one variable into a letter."}
8 steps, one for each leaf.
:::

:::answer
**15** steps and **8** leaves.
:::
::::

::::mock{#test-1 title="Test 1" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-01-q04" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q05" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q06" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q07" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q08" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q09" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q10" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q11" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q12" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q13" view="row" title="Question 10" depth="quick"}
:::
::::

::::mock{#test-2 title="Test 2" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-01-q14" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q15" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q16" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q17" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q18" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q19" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q20" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q21" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q22" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q23" view="row" title="Question 10" depth="quick"}
:::
::::

::::mock{#test-3 title="Test 3" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-01-q24" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q25" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q26" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q27" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q28" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q29" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q30" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q31" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q32" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-01-q33" view="row" title="Question 10" depth="quick"}
:::
::::

:::summary{#summary title="On one screen" depth="quick"}
- Regular: closed under everything in the table except subset.
- DCFL: complement, ∩ regular and h⁻¹. CFL: all except ∩, complement, difference and subset.
- Recursive: all except h(L) and subset. RE: all except complement, difference and subset.
- Smallest class: six questions in order, and the first yes wins.
- CFG: membership, emptiness and finiteness are decidable. A deterministic PDA adds every string, equality and regular.
- An always-halting machine or an LBA: only membership. Any Turing machine: nothing in the table.
- A difference is an intersection with a complement. A step limit makes a question decidable.
:::

Next: [every trick on one page](lesson:toc-tricks), and a test where they fail.
