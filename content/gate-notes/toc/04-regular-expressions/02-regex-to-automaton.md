---
id: regex-to-automaton
subject: toc
chapter: regular-expressions
title: From an expression to a machine
order: 2
prerequisites: [regex, epsilon-nfa]
pyq_topics: [toc/regular]
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every expression, count and machine is worked out by _checks/toc/ch04_lessons.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch04_pyqs.py."
  - "Thompson, Regular expression search algorithm, CACM 11(6), 1968. The construction here shares one state in a concatenation."
updated: "2026-12-22"
---

You type a search pattern, and a moment later the computer has read a whole book with it. It cannot read a recipe as you do. It needs circles and arrows. Who draws them?
A rule so simple that a program follows it.

:::why{#why-regex-to-automaton}
- **The problem:** people like to write expressions, and computers can run automata. Something must translate.
- **The obvious way:** think about each expression and draw a clever machine.
- **Where it hurts:** that needs an idea every time. A program has no ideas, and a pattern can be long.
- **The idea:** an expression is built from small parts with three operations. So build one tiny machine for each symbol, and give **one fixed way to join machines** for each operation. Then the machine grows exactly as the expression did.
:::

:::viz{#story-track-viz spec="toc-04-story-track" mode="animate"}
:::

:::terms{#terms-regex-to-automaton}
- **ε-arrow:** a move that reads nothing. It is the piece of track that joins two machines.
- **Operator:** one of the three signs: union, concatenation, star.
- **Inside out:** begin with the innermost bracket and work towards the whole expression.
- **Thompson's construction:** the set of joining rules, named after Ken Thompson, who published it in 1968 for searching in text.
- **What may still come:** all endings that would complete the string read so far.
:::

:::world{#world-regex-to-automaton}
- **Pattern search:** Thompson used it in a text editor, and search tools still work with this idea.
- **Scanner generators:** you hand them expressions for names and numbers, and they hand you a finished automaton.
- **Not everywhere:** some programming languages match by trying one way after the other. For a few patterns this gets extremely slow, and the automaton does not.
:::

## Thompson's construction

**Picture it:** a box of toy railway track. Every piece has one plug in front and one behind. So any two pieces fit together, and whole layouts fit together as single pieces do.

**Spot it:** “construct an NFA for…”, or a drawn NFA full of $\varepsilon$-arrows.

An **NFA** may have several arrows for one symbol, and $\varepsilon$-arrows that read nothing. It accepts
when at least one path ends in an accepting state. Build from the inside of the expression outwards.

**Build $(ab)^*$ from its parts:**

1. One small machine for a: start, arrow a, end. The same for b.
2. *Then:* the end of the first and the start of the second become one state. Now it reads `ab`.
3. *Again:* an ε-arrow from the end back to the start. Now it also reads `abab`.
4. *Or not at all:* an ε-arrow past everything. Now it reads $\varepsilon$ too.

:::regex{#fig-thompson spec="toc-04-thompson" depth="quick"}
:::

**Rule:** a symbol costs 2 states, each two-way union 2 more, each star 2 more. Joining two parts end
to end saves one state.

You never have to look inside a part again. It has one way in and one way out, and that is all the next step needs.

:::trap{#trap-star title="A star needs two extra arrows" depth="quick"}
The arrow **back** allows another round. The arrow **past** allows no round. Without the arrow past,
$r^*$ becomes $r^+$ and $\varepsilon$ is lost.
:::

::::example{#ex-thompson level="medium" title="Count the states" depth="quick"}
How many states does this construction use for $(ab)^*b$?

:::step{why="Each symbol has 2 states, and joining them shares one."}
$ab$: $2 + 2 - 1 = 3$ states.
:::

:::step{why="The star adds a new start and a new end."}
$(ab)^*$: $3 + 2 = 5$ states.
:::

:::answer
Joining the last $b$ adds $2 - 1 = 1$. So **6 states**, with one start and one accepting state.
:::
::::

:::trick{#trick-state-sum title="Count without drawing" depth="quick"}
Add the symbols, the unions and the stars, and double the sum. Take away 1 for each joining.

- **Works when:** the construction shares a state when it joins two parts, as here.
- **Fails when:** your book joins with an $\varepsilon$-arrow. Then nothing is taken away: $(ab)^*b$ has 8 states, not 6.
- **Example:** $(ab)^*b$ has 3 symbols, 1 star and 2 joinings: $2 \cdot 4 - 2 = 6$.
:::

:::note{#note-textbook title="Your book may count more" depth="quick"}
Some books join two parts with an $\varepsilon$-arrow and keep both states. The language is the same. The
smallest DFA is a different question: there you may merge states.
:::
::::example{#ex-thompson-union view="row" level="easy" title="A choice" adds="what a union costs" depth="quick"}
How many states does the construction use for $a+b$?

:::step{why="Each symbol is a small machine with 2 states."}
2 states for a and 2 for b.
:::

:::step{why="A union adds a new start before both and a new end behind both."}
The union adds 2 more.
:::

:::answer
6 states and 4 $\varepsilon$-arrows.
:::

:::regex{#fig-thompson-union spec="toc-04-ex-thompson-union" depth="quick"}
:::
::::

::::example{#ex-thompson-star view="row" level="easy" title="A loop" adds="the four ε-arrows of a star, one by one" depth="quick"}
Which four $\varepsilon$-arrows does the construction add for $a^*$?

:::step{why="A star needs a new start and a new end around the machine for a."}
Arrows in and out: start to a, and a to end.
:::

:::step{why="The way back allows more rounds, and the way past allows none."}
One back from the end of a to its beginning, one past it from start to end.
:::

:::answer
In, out, back and past. The machine has 4 states.
:::

:::regex{#fig-thompson-star spec="toc-04-ex-thompson-star" depth="quick"}
:::
::::

::::example{#ex-thompson-join view="row" level="medium" title="A joining before a choice" adds="a joining shares a state, also in front of a union" depth="quick"}
How many states does the construction use for $a(b+a)$?

:::step{why="The bracket comes first: a union of two symbols."}
$2 + 2 + 2 = 6$ states.
:::

:::step{why="Joining a in front shares one state."}
$2 + 6 - 1 = 7$.
:::

:::answer
7 states. Every accepted string has length 2.
:::

:::regex{#fig-thompson-join spec="toc-04-ex-thompson-join" depth="quick"}
:::
::::

::::example{#ex-thompson-nested view="row" level="gate" title="A star inside a star" adds="the construction never shortens for you" depth="quick"}
How many states does the construction use for $(a^*+b)^*$, and is the inner star needed?

:::step{why="A symbol costs 2 states, and every union and every star adds 2 more."}
$a^*$: 4. Union with b: $4 + 2 + 2 = 8$. Outer star: 10.
:::

:::step{why="The construction never shortens. It copies what you write."}
$(a+b)^*$ makes the same strings with $6 + 2 = 8$ states.
:::

:::answer
10 states. The inner star is not needed, so shorten the expression first.
:::

:::regex{#fig-thompson-nested spec="toc-04-ex-thompson-nested" depth="quick"}
:::
::::

:::practice{id="nx-toc-04-02-q01" view="row" title="States for (a+b)*ab" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q02" view="row" title="One arrow is missing" depth="quick"}
:::

## Which machine fits?

**Picture it:** four keys, one lock. You do not measure the keys. You try each one, and the wrong ones stop turning very soon.

**Spot it:** one expression and four drawn machines, or one machine and four expressions.

Do not turn the expression into a machine. **Run short strings and drop every machine that gives a
wrong answer.** Use strings the expression makes, and strings it nearly makes.

:::regex{#fig-which spec="toc-04-which-machine" depth="quick"}
:::

::::example{#ex-which level="gate" title="Choose strings that separate" depth="quick"}
You must recognise a machine for $b^*ab^*$ among four. Which strings do you try first?

:::step{why="The shortest string of the language uses no star."}
`a` must be accepted.
:::

:::step{why="Each star may write a symbol while the other stays empty."}
`ba` and `ab` must be accepted.
:::

:::step{why="The expression writes exactly one a, so no a and two a's are both wrong."}
$\varepsilon$ and `aa` must be rejected.
:::

:::answer
Five strings: `a`, `ba`, `ab`, $\varepsilon$ and `aa`. Most wrong machines fail on one of them.
:::
::::

:::trick{#trick-start title="Look at the start state first" depth="quick"}
Can the expression make $\varepsilon$? In a DFA the start state accepts exactly then. This drops options before you run anything.

- **Works when:** the machine has no $\varepsilon$-arrow at the start.
- **Fails when:** an $\varepsilon$-arrow leads from the start to an accepting state. Then $\varepsilon$ is accepted, although the start state has no double circle.
- **Example:** for $(a+b)^*b$ drop every DFA whose start state accepts.
:::

::::example{#ex-which-pairs view="row" level="easy" title="Test the empty string first" adds="ε alone can drop a machine" depth="quick"}
Which of the four machines accepts $(ab)^*$? Choose your test strings before you play the figure.

:::regex{#fig-which-pairs spec="toc-04-ex-which-pairs" depth="quick"}
:::

:::step{why="The star allows zero rounds."}
$\varepsilon$ must be accepted. This drops every machine whose start does not accept.
:::

:::step{why="`a` is only half a round, and `ab` is a full one."}
`a` must be rejected and `ab` accepted.
:::

:::answer
Q. The strings $\varepsilon$, `a` and `ab` drop the other three.
:::
::::

::::example{#ex-which-runs view="row" level="medium" title="One star forgets a symbol" adds="test each fixed order from the wrong side too" depth="quick"}
Which of the four machines accepts $aa^*b^*$? Choose your test strings before you play the figure.

:::regex{#fig-which-runs spec="toc-04-ex-which-runs" depth="quick"}
:::

:::step{why="The first a is not under a star."}
$\varepsilon$ must be rejected and `a` accepted.
:::

:::step{why="The order is fixed: no a behind a b."}
`ab` must be accepted, `aba` and `b` rejected.
:::

:::answer
R. It is the only one that is right on $\varepsilon$, `a`, `b`, `ab` and `aba`.
:::
::::

::::example{#ex-which-last view="row" level="gate" title="Contains, starts or ends?" adds="one string that separates three look-alike conditions" depth="quick"}
Which of the four machines accepts $(a+b)^*a$? Choose your test strings before you play the figure.

:::regex{#fig-which-last spec="toc-04-ex-which-last" depth="quick"}
:::

:::step{why="Three conditions look alike: starts with a, contains a, ends with a."}
`a` satisfies all three, so it drops nothing.
:::

:::step{why="With the a at one end only, the look-alike conditions give different answers."}
`ba` ends with a but does not start with it. `ab` starts with it but does not end with it.
:::

:::answer
S. The strings $\varepsilon$, `ba` and `ab` drop the other three.
:::
::::

:::pyq{id="it-2007-cs-72" view="row" title="Which DFA is R?" tests="ex-which,fig-which" depth="quick"}
:::
:::pyq{id="it-2007-cs-71" view="row" title="Which NFA is R?" tests="ex-which,fig-which" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q03" view="row" title="Read an NFA from its table" depth="quick"}
:::
:::pyq{id="cse-2023-cs-9" view="row" title="An ε-NFA for identifiers" tests="ex-which,trap-star" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q05" view="row" title="Which strings get through?" depth="quick"}
:::

## Straight to the smallest DFA

**Picture it:** you follow a recipe with a finger on the line. If somebody asks “what is still to do?”, you read from your finger to the end. Two cooks at different places with the same rest to do
are at the same point.

**Spot it:** “the minimum number of states of a DFA for this expression”.

Skip the NFA. Ask after each symbol: **what may still come?** The answer is again an expression. Two
prefixes with the same answer share one state, so the DFA is the smallest from the beginning.

**By hand for $a(a+b)$:**

- At the start still to come: $a(a+b)$. That is state 1.
- After a: $a+b$. State 2. After b at the start: nothing can help. State 3, the dead one.
- After a and one more symbol: $\varepsilon$, we may stop. State 4.

:::regex{#fig-direct spec="toc-04-direct" depth="quick"}
:::

**Rule:** the smallest complete DFA has one state for each different answer. “Nothing” is an answer too: the dead state.

::::example{#ex-direct level="gate" title="Count the different answers" depth="quick"}
How many states does the smallest complete DFA for $b^*a(a+b)$ have?

:::step{why="Before the first a, a b changes nothing."}
Start: $b^*a(a+b)$. After b the same is still to come. After a only $a+b$ is.
:::

:::step{why="$a+b$ writes exactly one symbol, and nothing may follow it."}
From $a+b$ any symbol leaves $\varepsilon$. From $\varepsilon$ any symbol leaves nothing.
:::

:::answer
Four answers: the whole expression, $a+b$, $\varepsilon$ and nothing. So 4 states.
:::
::::

:::trick{#trick-lower title="The shortest string gives a lower limit" depth="quick"}
If the shortest string has length n, the smallest DFA has at least $n+1$ states. Drop every smaller option.

- **Works when:** you use it to drop options.
- **Fails when:** you take it as the answer. $ab(a+b)^*$ needs 4 states, not 3, because of the dead state.
- **Example:** $(a+b)^*aba$ needs at least 4 states, and 4 are enough.
:::

::::example{#ex-direct-word view="row" level="easy" title="A single word" adds="a single word needs two states more than its length" depth="quick"}
How many states does the smallest complete DFA for the one string `ab` have?

:::step{why="Prefixes with different endings still to come need different states."}
After $\varepsilon$: `ab`. After a: b. After `ab`: only $\varepsilon$.
:::

:::step{why="Every other prefix can never be saved."}
One more answer: nothing.
:::

:::answer
4 states. A single word of length n needs $n+2$.
:::

:::regex{#fig-direct-word spec="toc-04-ex-direct-word" depth="quick"}
:::
::::

::::example{#ex-direct-ends view="row" level="easy" title="Only the last symbol counts" adds="a smallest DFA with no dead state" depth="quick"}
How many states does the smallest DFA for $(a+b)^*b$ have?

:::step{why="After a the whole expression may still come. That is the start again."}
No new state for a.
:::

:::step{why="After b you may also stop."}
$(a+b)^*b + \varepsilon$ is a new answer, and it leads to these two again.
:::

:::answer
2 states and no dead state: every string can still be saved.
:::

:::regex{#fig-direct-ends spec="toc-04-ex-direct-ends" depth="quick"}
:::
::::

::::example{#ex-direct-pairs view="row" level="medium" title="A star that needs a dead state" adds="a drawing may hide the dead state" depth="quick"}
How many states does the smallest complete DFA for $(ab)^*$ have?

:::step{why="After a, a b must follow and then the star goes on."}
New answer: $b(ab)^*$. A b after it leads back to the start.
:::

:::step{why="A wrong symbol can never be repaired."}
b at the start and `aa` give nothing: the dead state.
:::

:::answer
3 states. A drawing that leaves out the dead state shows only 2.
:::

:::regex{#fig-direct-pairs spec="toc-04-ex-direct-pairs" depth="quick"}
:::
::::

::::example{#ex-direct-second view="row" level="gate" title="Second from the end" adds="a place counted from the end doubles the states" depth="quick"}
How many states does the smallest DFA for $(a+b)^*a(a+b)$ have?

:::step{why="The string may end at any time, so the last **two** symbols matter."}
Four endings: `aa`, `ab`, `ba`, `bb`. The start behaves like `bb`.
:::

:::step{why="Two endings share a state only if the same strings may follow."}
`aa` accepts now and after one more symbol. `ab` accepts now, `ba` after one more, `bb` neither. All differ.
:::

:::answer
4 states. For the n-th symbol from the end it is $2^n$.
:::

:::regex{#fig-direct-second spec="toc-04-ex-direct-second" depth="quick"}
:::
::::

::::example{#ex-direct-both-ends view="row" level="gate" title="Starts and ends with a" adds="the first symbol decides, then only the latest counts" depth="quick"}
How many states does the smallest complete DFA for $a + a(a+b)^*a$ have?

:::step{why="The first symbol decides whether there is any hope."}
b first: nothing. That is the dead state.
:::

:::step{why="After the first a only the latest symbol matters."}
Latest is a: you may stop. Latest is b: an a must still come.
:::

:::answer
4 states: start, latest a, latest b, dead.
:::

:::regex{#fig-direct-both-ends spec="toc-04-ex-direct-both-ends" depth="quick"}
:::
::::

:::practice{id="nx-toc-04-02-q04" view="row" title="Smallest DFA for a(a+b)*b" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q06" view="row" title="Two ways to begin" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q07" view="row" title="Which prefixes share a state?" depth="quick"}
:::

## Now build one

Write under every circle what may still come. If two circles have the same text, you have drawn one too many.

Use the same question for each state: what may still come?

:::machine{#try-dfa spec="toc-04-try-dfa" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Thompson: work from the inside out. Each part has one start and one accepting state.
- States: 2 for a symbol, 2 more for a union, 2 more for a star, 1 less for each joining.
- A star needs an arrow back and an arrow past.
- Which machine: run $\varepsilon$, the shortest string, then each star used once.
- One wrong answer drops a machine. Agreeing on a few strings proves nothing.
- Smallest DFA: one state for each different answer to “what may still come?”
:::

Next: [go back from a machine to an expression](lesson:automaton-to-regex).
