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

Two people write a message together, one symbol at a time. After each symbol the writer says who goes on. A note on the wall tells each of them what they may write and to whom they may pass the pen.
That note is a grammar.

:::why{#why-regular-grammars}
- **The problem:** an automaton **checks** a string that is already there. Often you want rules that **make** the right strings, as the rules of a language make sentences.
- **The obvious way:** list examples and hope that everyone sees the pattern.
- **Where it hurts:** examples end, the language does not. And two readers may see two patterns.
- **The idea:** write rules of the form “this name may be replaced by that”. If each rule writes a symbol and hands over to one other name, a name behaves exactly like a **state**, and a rule like an **arrow**.
:::

:::viz{#story-pen-viz spec="toc-04-story-pen" mode="animate"}
:::

:::terms{#terms-regular-grammars}
- **Variable (non-terminal):** a name such as S or A that is still going to be replaced. Written with a capital letter.
- **Terminal:** a real symbol of the string, such as a or 0. It stays.
- **Rule (production) $S \to aA$:** S may be replaced by a, followed by A.
- **Start variable:** the one you begin with, mostly S.
- **$\mid$:** “or”. $S \to aA \mid b$ is two rules on one line.
- **To derive, to generate:** to use rules until no variable is left.
:::

:::world{#world-regular-grammars}
- **Language manuals:** the names and numbers of a programming language are often printed as such rules.
- **Text generators:** a chain of “after this word one of those may follow” makes simple sentences.
- **The next step:** if a rule may put symbols on both sides of a variable, it can match brackets. That is the grammar of chapter 6.
:::

## Grammar to machine, and back

**Picture it:** the pen goes from hand to hand. Who holds it now is the state. What they write is the symbol on the arrow.

**Spot it:** transitions $\delta(A,a)=B$ on one side and rules $A \to aB$ on the other.

In a **right-linear** grammar the variable stands at the right end: $A \to aB$. Read it as an arrow on
a from A to B. $A \to \varepsilon$ makes A accepting. $A \to a$ goes to one extra accepting state, and $A \to B$ is an $\varepsilon$-arrow.

:::regex{#fig-machine spec="toc-04-grammar-machine" depth="quick"}
:::

**Make one string by hand** with $S \to 0S \mid 1A$ and $A \to 0A \mid \varepsilon$:

- S writes 0 and keeps the pen: $0S$.
- S writes 1 and passes it to A: $01A$.
- A writes 0 and keeps it: $010A$. Then A stops: `010`.

The machine with the states S and A runs through `010` in the same way: S, S, A, A, and A accepts.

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

:::step{why="A right-linear rule is an arrow read forwards: from, symbol, to."}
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

::::example{#ex-convert-expression view="row" level="easy" title="From an expression to rules" adds="a star becomes a variable that calls itself" depth="quick"}
Write a right-linear grammar for $a(a+b)^*$.

:::step{why="The first a is written once, so it needs its own variable."}
$S \to aA$
:::

:::step{why="The star is a variable that calls itself and may stop."}
$A \to aA \mid bA \mid \varepsilon$
:::

:::answer
$S \to aA$, $\;A \to aA \mid bA \mid \varepsilon$
:::

:::regex{#fig-convert-expression spec="toc-04-ex-convert-expression" depth="quick"}
:::
::::

::::example{#ex-convert-chain view="row" level="medium" title="A rule with two symbols" adds="a rule with two symbols needs a state between" depth="quick"}
Turn $S \to abS \mid b$ into a machine. How many states does it need?

:::step{why="One arrow reads one symbol, so `ab` needs a state in the middle."}
S to M on a, M to S on b.
:::

:::step{why="$S \to b$ ends the string."}
An arrow on b to a new accepting state.
:::

:::answer
3 states, without a dead state. It accepts $(ab)^*b$.
:::

:::regex{#fig-convert-chain spec="toc-04-ex-convert-chain" depth="quick"}
:::
::::

::::example{#ex-convert-left view="row" level="medium" title="A left-linear grammar" adds="a left-linear grammar grows at its end" depth="quick"}
What does $S \to Sa \mid b$ make?

:::step{why="S stands at the left, so every use adds an a at the **end**."}
S, then Sa, then Saa.
:::

:::step{why="The only way to stop writes the first symbol."}
b goes to the front.
:::

:::answer
$ba^*$. Written backwards the rules would make $a^*b$.
:::

:::regex{#fig-convert-left spec="toc-04-ex-convert-left" depth="quick"}
:::
::::

::::example{#ex-convert-unit view="row" level="gate" title="A rule without a symbol" adds="a rule without a symbol is an ε-arrow" depth="quick"}
Which language does $S \to aS \mid A$, $\;A \to bA \mid \varepsilon$ make?

:::step{why="$S \to A$ reads nothing: it is an $\varepsilon$-arrow from S to A."}
You may change from S to A at any time, but never back.
:::

:::step{why="Before the change only a's are written, after it only b's."}
$a^*$, then $b^*$.
:::

:::answer
$a^*b^*$. Without the $\varepsilon$-arrow the rules are $S \to aS \mid bA \mid \varepsilon$, $A \to bA \mid \varepsilon$.
:::

:::regex{#fig-convert-unit spec="toc-04-ex-convert-unit" depth="quick"}
:::
::::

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

**Picture it:** you know the pen rules, and you want to say what kind of message comes out. Ask each writer: “what do I know about the message when the pen reaches me?”

**Spot it:** a few rules and four descriptions in words or set notation.

Say what each variable **remembers**, as you do for a state. The variable at the end of the string is the
state the machine is in.

:::regex{#fig-language spec="toc-04-grammar-language" depth="quick"}
:::

::::example{#ex-language level="medium" title="Give each variable a meaning" depth="quick"}
$S \to 0S \mid 1A$, $\;A \to 0A \mid 1B$, $\;B \to 0B \mid \varepsilon$. What does it make?

:::step{why="Every rule with 0 keeps its variable, and every rule with 1 names the next one."}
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

::::example{#ex-lang-last view="row" level="easy" title="Where can it stop?" adds="the rule that stops decides the last symbol" depth="quick"}
What does $S \to aS \mid bS \mid a$ make?

:::step{why="S may write anything and call itself again."}
A free part: $(a+b)^*$.
:::

:::step{why="The only rule that stops writes an a."}
The last symbol is a.
:::

:::answer
All strings that end with a.
:::

:::regex{#fig-lang-last spec="toc-04-ex-lang-last" depth="quick"}
:::
::::

::::example{#ex-lang-even view="row" level="medium" title="Two variables that take turns" adds="two variables that take turns" depth="quick"}
What does $S \to aA \mid bS \mid \varepsilon$, $\;A \to aS \mid bA$ make?

:::step{why="Both rules with a name the other variable, and both rules with b keep it."}
a changes it. b keeps it.
:::

:::step{why="Only S may stop, and S is where it began."}
The a's come in pairs.
:::

:::answer
All strings with an even number of a's.
:::

:::regex{#fig-lang-even spec="toc-04-ex-lang-even" depth="quick"}
:::
::::

::::example{#ex-lang-first-last view="row" level="gate" title="A start that never returns" adds="a start that no rule returns to" depth="quick"}
What does $S \to aA$, $\;A \to aA \mid bA \mid b$ make?

:::step{why="No rule leads back to S."}
The a of S is written once, at the front.
:::

:::step{why="A writes anything, and it stops with b."}
Free middle, fixed end.
:::

:::answer
$a(a+b)^*b$: starts with a and ends with b.
:::

:::regex{#fig-lang-first-last spec="toc-04-ex-lang-first-last" depth="quick"}
:::
::::

::::example{#ex-lang-remember view="row" level="gate" title="Three variables that remember an ending" adds="a variable that knows how the string ends" depth="quick"}
What does $S \to aA \mid bS$, $\;A \to aA \mid bB$, $\;B \to aA \mid bS \mid \varepsilon$ make?

:::step{why="The arrows into a variable show which symbols were read last."}
A is reached only by a. B is reached only by b from A.
:::

:::step{why="The variable tells how the string ends."}
A: ends in a. B: ends in `ab`. S: neither.
:::

:::step{why="Only B may stop."}
The whole string ends in `ab`.
:::

:::answer
$(a+b)^*ab$
:::

:::regex{#fig-lang-remember spec="toc-04-ex-lang-remember" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-46" view="row" title="Two grammars over x, y, z" tests="ex-language" depth="quick"}
:::
:::pyq{id="cse-2004-cs-88" view="row" title="Three variables in a ring" tests="fig-language" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q02" view="row" title="What does A remember?" depth="quick"}
:::

## How many states does its DFA need?

**Picture it:** a runner on a round track. The runner starts, does some laps, and leaves by the exit. The length of the run is: way to the exit, plus some full laps.

**Spot it:** a grammar with **one terminal** and “minimum number of states of the DFA”.

With only a's, a string is only a length. Substitute the rules until one loop is left: how many a's does
a round add, and what is the shortest string?

:::regex{#fig-ring spec="toc-04-ring" depth="quick"}
:::

**Rule:** if the lengths are $r, r+k, r+2k, \dots$ the smallest DFA has $\max(k, r+1)$ states.

::::example{#ex-ring level="gate" title="Substitute, then count" depth="quick"}
$S \to aP \mid aQ$, $\;P \to aS \mid \varepsilon$, $\;Q \to aR$, $\;R \to aaS$. How many states does the
smallest DFA need?

:::step{why="A round is a path from S back to S, and its length is the number of a's on it."}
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

::::example{#ex-ring-odd view="row" level="easy" title="Odd lengths" adds="read r and k from the rules" depth="quick"}
$S \to aaS \mid a$. How many states does the smallest DFA need?

:::step{why="A round adds 2, and the exit adds 1."}
Lengths 1, 3, 5, …
:::

:::step{why="$r = 1$ and $k = 2$."}
$\max(2, 1+1) = 2$
:::

:::answer
2 states.
:::

:::regex{#fig-ring-odd spec="toc-04-ex-ring-odd" depth="quick"}
:::
::::

::::example{#ex-ring-no-chain view="row" level="medium" title="The exit fits into the ring" adds="a short exit costs no extra state" depth="quick"}
$S \to aaaS \mid aa$. How many states does the smallest DFA need?

:::step{why="Lengths 2, 5, 8, …"}
$r = 2$ and $k = 3$.
:::

:::step{why="Lengths 0, 1, 2 are three states, and length 3 behaves like length 0."}
The chain is already part of the ring.
:::

:::answer
$\max(3, 2+1) = 3$ states.
:::

:::regex{#fig-ring-no-chain spec="toc-04-ex-ring-no-chain" depth="quick"}
:::
::::

::::example{#ex-ring-chain view="row" level="gate" title="A chain before the ring" adds="a long exit costs a chain" depth="quick"}
$S \to aaS \mid aaaa$. How many states does the smallest DFA need?

:::step{why="Lengths 4, 6, 8, …"}
$r = 4$ and $k = 2$.
:::

:::step{why="Lengths 0 and 2 are even too, but they must be rejected."}
They cannot share a state with 4. A chain comes first.
:::

:::answer
$\max(2, 4+1) = 5$ states, not 2.
:::

:::regex{#fig-ring-chain spec="toc-04-ex-ring-chain" depth="quick"}
:::
::::

::::example{#ex-ring-zero view="row" level="gate" title="The empty string stops it" adds="ε as the exit, through three variables" depth="quick"}
$S \to aP \mid \varepsilon$, $\;P \to aQ$, $\;Q \to aaS$. How many states does the smallest DFA need?

:::step{why="There is only one path back to S, and its rules write 1, 1 and 2 a's."}
$1 + 1 + 2 = 4$ a's in one round.
:::

:::step{why="The exit adds nothing."}
Lengths 0, 4, 8, …: $r = 0$ and $k = 4$.
:::

:::answer
$\max(4, 0+1) = 4$ states. The start is the accepting state.
:::

:::regex{#fig-ring-zero spec="toc-04-ex-ring-zero" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-39" view="row" title="Two paths back to S" tests="ex-ring,fig-ring" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q03" view="row" title="A long exit" depth="quick"}
:::

## Is the language regular at all?

**Picture it:** you put on layers in the cold, a shirt, a jumper, a coat, and take off just as many at home. Somebody has to remember how many there were. If no such debt grows, a
finite memory is enough.

**Spot it:** two grammars and “which of them generates a regular language?”

Look at what stands **behind** the variable each time a rule calls itself. If symbols pile up there and
must match the front, a finite machine cannot keep count.

:::regex{#fig-owed spec="toc-04-owed" depth="quick"}
:::

The **shape of the rules can only prove “regular”**. A grammar that is not linear may still make a regular
language. Always write the language down.

::::example{#ex-regular level="gate" title="It looks bad, and it is regular" depth="quick"}
Is the language of $S \to aSa \mid \varepsilon$ regular?

:::step{why="The shape of a rule does not decide it. The language does."}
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

::::example{#ex-owed-one-side view="row" level="easy" title="Both symbols on one side" adds="the same symbols, on one side or around" depth="quick"}
Is the language of $S \to abS \mid \varepsilon$ regular? And of $S \to aSb \mid \varepsilon$?

:::step{why="Only symbols behind S can pile up and must match those in front."}
First grammar: nothing. Second: a b for every a.
:::

:::step{why="The b's behind must match the a's in front."}
A finite machine cannot count them.
:::

:::answer
The first is regular: $(ab)^*$. The second makes $a^nb^n$ and is not.
:::

:::regex{#fig-owed-one-side spec="toc-04-ex-owed-one-side" depth="quick"}
:::
::::

::::example{#ex-owed-double view="row" level="medium" title="Two behind, one in front" adds="equal counts, but another place" depth="quick"}
Is $S \to aSbb \mid \varepsilon$ regular? And $S \to abbS \mid \varepsilon$?

:::step{why="Both add one a and two b's in each round."}
The counts are the same, so counts alone do not decide.
:::

:::step{why="Behind S the b's wait until the end, and the machine would have to count them."}
Behind S they pile up. In front they are written at once.
:::

:::answer
$a^nb^{2n}$ is not regular. $(abb)^*$ is.
:::

:::regex{#fig-owed-double spec="toc-04-ex-owed-double" depth="quick"}
:::
::::

::::example{#ex-owed-middle view="row" level="gate" title="A marker in the middle" adds="a marker in the middle breaks regularity" depth="quick"}
$S \to aSa \mid aa$ is regular. Is $S \to aSa \mid b$ regular too?

:::step{why="In the first grammar all symbols are a's, so only the total length counts."}
$aa, aaaa, \dots$: $aa(aa)^*$.
:::

:::step{why="In the second one the b shows where the middle is."}
Now the a's on both sides must be equal: $a^nba^n$.
:::

:::answer
No. The b in the middle makes the two sides comparable.
:::

:::regex{#fig-owed-middle spec="toc-04-ex-owed-middle" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-17" view="row" title="Two small grammars" tests="fig-owed" depth="quick"}
:::
:::pyq{id="it-2007-cs-49" view="row" title="while and expr" tests="fig-owed,ex-regular" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q04" view="row" title="Which languages are regular?" depth="quick"}
:::
:::practice{id="nx-toc-04-04-q05" view="row" title="Left and right together" depth="quick"}
:::

## Now write one

Give every variable a meaning before you write its rules.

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
