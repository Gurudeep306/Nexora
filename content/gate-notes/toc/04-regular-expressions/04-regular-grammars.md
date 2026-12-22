---
id: regular-grammars
subject: toc
chapter: regular-expressions
title: Regular grammars
order: 4
prerequisites: [regex, nfa]
pyq_topics: [toc/cfg, toc/regular]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every expression, count and machine is worked out by _checks/toc/ch04_lessons.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch04_pyqs.py."
  - "Facts checked against Hopcroft, Motwani and Ullman, Introduction to Automata Theory, and Sipser, chapter 2."
updated: "2026-12-22"
---

A regular grammar is a finite machine written as rules. A variable is a state, a rule is an arrow. Once
you see that, four kinds of GATE question become questions about a small machine.

## Grammar to machine, and back

**Spot it:** transitions $\delta(A,a)=B$ on one side and rules $A \to aB$ on the other.

In a **right-linear** grammar the variable stands at the right end: $A \to aB$. Read it as an arrow on
a from A to B. $A \to \varepsilon$ makes A accepting. $A \to a$ goes to one extra accepting state, and $A \to B$ is an $\varepsilon$-arrow.

:::regex{#fig-machine spec="toc-04-grammar-machine" depth="quick"}
:::

In a **left-linear** grammar, $A \to Ba$, the string grows at its right end behind the variable. The arrow
runs from B to A, and the start variable is the state that accepts.

:::trap{#trap-mix title="Do not mix the two sides" depth="quick"}
$S \to aA \mid \varepsilon$ with $A \to Sb$ uses both sides. It makes $a^nb^n$, which no finite machine
accepts. A regular grammar keeps to one side in all its rules.
:::

::::example{#ex-convert level="easy" title="From arrows to rules" depth="quick"}
P is the start state. $\delta(P,0)=P$, $\delta(P,1)=Q$, $\delta(Q,0)=Q$, $\delta(Q,1)=P$, and Q accepts.
Write the grammar.

:::step{why="Each arrow is one rule: from, symbol, to."}
$P \to 0P \mid 1Q$ and $Q \to 0Q \mid 1P$
:::

:::step{why="Only an accepting state may stop."}
Add $Q \to \varepsilon$.
:::

:::answer
$P \to 0P \mid 1Q$, $\;Q \to 0Q \mid 1P \mid \varepsilon$: an odd number of 1s.
:::
::::

::::example{#ex-turn level="medium" title="From left-linear to right-linear" depth="quick"}
Write a right-linear grammar for $S \to Ab$, $\;A \to Aa \mid a$.

:::step{why="In a left-linear grammar an arrow runs from the variable on the right to the one on the left."}
start to A on a, A to A on a, A to S on b, and S accepts.
:::

:::step{why="Now read the same arrows forwards: from, symbol, to."}
$T \to aA$, $\;A \to aA \mid bS$, $\;S \to \varepsilon$
:::

:::answer
$T \to aA$, $\;A \to aA \mid b$ with start variable T. Both make $aa^*b$.
:::
::::

:::trick{#trick-mirror title="Mirror the rules, mirror the strings" depth="quick"}
Write every rule of a left-linear grammar backwards. The new grammar is right-linear and easy to read. Then read its strings backwards.

- **Works when:** you turn the strings back at the end.
- **Fails when:** you forget that. $S \to Ab$, $A \to Aa \mid a$ makes `ab`, but the mirrored rules make `ba`.
- **Example:** $S \to S0 \mid 1$ mirrored is $S \to 0S \mid 1$, which makes $0^*1$. So the answer is $10^*$.
:::

:::pyq{id="it-2004-it-41" view="row" title="Rules for a two-state machine" tests="ex-convert" depth="quick"}
:::

:::note{#note-2004 title="About IT 2004" depth="quick"}
$\delta(B,a)$ is printed twice. Read the first one as $\delta(B,b)=B$. Then option B fits exactly.
:::
:::practice{id="nx-toc-04-04-q01" view="row" title="Which grammar is this machine?" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q06" view="row" title="The same language, built forwards" depth="quick"}
:::

## Which language does it make?

**Spot it:** a few rules and four descriptions in words or set notation.

Say what each variable **remembers**, as you do for a state. The variable at the end of the string is the
state the machine is in.

:::regex{#fig-language spec="toc-04-grammar-language" depth="quick"}
:::

::::example{#ex-language level="medium" title="Give each variable a meaning" depth="quick"}
$S \to 0S \mid 1A$, $\;A \to 0A \mid 1B$, $\;B \to 0B \mid \varepsilon$. What does it make?

:::step{why="Ask which symbol changes the variable."}
0 never changes it. Each 1 moves on: S, then A, then B.
:::

:::step{why="Only B can stop, and B has no rule with 1."}
So exactly two 1s must be written.
:::

:::answer
All binary strings with exactly two 1s: $0^*10^*10^*$.
:::
::::

:::trick{#trick-loop-exit title="Loops with a star, then the exit" depth="quick"}
Read $A \to rA \mid s$ as $r^*s$ at once. For $A \to Ar \mid s$ it is $sr^*$.

- **Works when:** every other rule of A is an exit that does not come back to A.
- **Fails when:** A has two loops and you star them one by one. $A \to aA \mid bA \mid c$ is $(a+b)^*c$, not $a^*b^*c$.
- **Example:** $S \to abS \mid bA$, $A \to aA \mid \varepsilon$ makes $(ab)^*ba^*$.
:::

:::pyq{id="it-2007-cs-46" view="row" title="Two grammars over x, y, z" tests="ex-language" depth="quick"}
:::
:::pyq{id="cse-2004-cs-88" view="row" title="Three variables in a ring" tests="fig-language" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q02" view="row" title="What does A remember?" depth="quick"}
:::

## How many states does its DFA need?

**Spot it:** a grammar with **one terminal** and “minimum number of states of the DFA”.

With only a's, a string is only a length. Substitute the rules until one loop is left: how many a's does
a round add, and what is the shortest string?

:::regex{#fig-ring spec="toc-04-ring" depth="quick"}
:::

**Rule:** if the lengths are $r, r+k, r+2k, \dots$ the smallest DFA has $\max(k, r+1)$ states.

::::example{#ex-ring level="gate" title="Substitute, then count" depth="quick"}
$S \to aP \mid aQ$, $\;P \to aS \mid \varepsilon$, $\;Q \to aR$, $\;R \to aaS$. How many states does the
smallest DFA need?

:::step{why="Follow each path back to S and count the a's."}
Through P: 2. Through Q and R: $1 + 1 + 2 = 4$. The only exit is $S \to aP \to a$, length 1.
:::

:::step{why="A round of 4 is two rounds of 2, so it adds nothing new."}
Lengths 1, 3, 5, and so on: $r = 1$ and $k = 2$.
:::

:::answer
$\max(2, 1+1) = 2$ states: odd and even.
:::
::::

:::trick{#trick-drop-loop title="Drop the longer round trip" depth="quick"}
If one round trip is a multiple of another, cross it out. It adds no new length.

- **Works when:** the longer trip is a multiple of the shorter one.
- **Fails when:** it is not. Trips of 2 and 3 with the exit $\varepsilon$ make every length except 1. That DFA has 3 states, not 2.
- **Example:** $S \to aaS \mid aaaaS \mid \varepsilon$ makes the even lengths, so 2 states.
:::

:::pyq{id="it-2005-cs-39" view="row" title="Two paths back to S" tests="ex-ring,fig-ring" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q03" view="row" title="A long exit" depth="quick"}
:::

## Is the language regular at all?

**Spot it:** two grammars and “which of them generates a regular language?”

Look at what stands **behind** the variable each time a rule calls itself. If symbols pile up there and
must match the front, a finite machine cannot keep count.

:::regex{#fig-owed spec="toc-04-owed" depth="quick"}
:::

The **shape of the rules can only prove “regular”**. A grammar that is not linear may still make a regular
language. Always write the language down.

::::example{#ex-regular level="gate" title="It looks bad, and it is regular" depth="quick"}
Is the language of $S \to aSa \mid \varepsilon$ regular?

:::step{why="Write the language before you judge the rule."}
Each use adds one a on each side: $a^na^n = a^{2n}$.
:::

:::step{why="Both sides use the same symbol, so nothing separates the front from the back."}
Only the total length matters: $(aa)^*$.
:::

:::answer
Regular, although the rule has symbols on both sides. With a b in the middle it is not.
:::
::::

:::trick{#trick-one-terminal title="One terminal means regular" depth="quick"}
If a context-free grammar writes only a's, its language is regular, whatever the rules look like. Tick it and go on.

- **Works when:** exactly one terminal appears in the whole grammar.
- **Fails when:** a second terminal appears, even once. $S \to aSa \mid b$ makes $a^nba^n$, which is not regular.
- **Example:** $S \to aSa \mid aa$ makes all even lengths from 2: regular.
:::

:::pyq{id="cse-2016-2-cs-17" view="row" title="Two small grammars" tests="fig-owed" depth="quick"}
:::
:::pyq{id="it-2007-cs-49" view="row" title="while and expr" tests="fig-owed,ex-regular" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q04" view="row" title="Which languages are regular?" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q05" view="row" title="Left and right together" depth="quick"}
:::

## Now write one

Use one line for each variable. Both right-linear and left-linear answers are accepted.

:::regex{#try-grammar spec="toc-04-try-grammar" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Variable = state. $A \to aB$ is an arrow on a from A to B. $A \to \varepsilon$ means A accepts.
- Left-linear: $A \to Ba$ is an arrow from B to A, and the start variable accepts.
- All rules right-linear, or all left-linear: the language is regular. Mixed: no promise.
- Language: say what each variable remembers.
- One symbol only: lengths $r, r+k, \dots$ need $\max(k, r+1)$ states.
- A rule that is not linear can still make a regular language. Write the language down first.
:::

Next: [what keeps a language regular](lesson:closure-regular).
