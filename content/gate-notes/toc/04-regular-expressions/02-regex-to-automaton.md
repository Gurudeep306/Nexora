---
id: regex-to-automaton
subject: toc
chapter: regular-expressions
title: From an expression to a machine
order: 2
prerequisites: [regex, dfa]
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

Every regular expression can be turned into an NFA by a rule you can do half asleep: one small machine
for each symbol, and a fixed way to join machines for each operator. GATE then asks the reverse: which
drawn machine fits this expression?

## Thompson's construction

**Spot it:** “construct an NFA for…”, or a drawn NFA full of $\varepsilon$-arrows.

An **NFA** may have several arrows for one symbol, and $\varepsilon$-arrows that read nothing. It accepts
when at least one path ends in an accepting state. Build from the inside of the expression outwards.

:::regex{#fig-thompson spec="toc-04-thompson" depth="quick"}
:::

**Rule:** a symbol costs 2 states, each two-way union 2 more, each star 2 more. Joining two parts end
to end saves one state.

:::trap{#trap-star title="A star needs two extra arrows" depth="quick"}
The arrow **back** allows another round. The arrow **past** allows no round. Without the arrow past,
$r^*$ becomes $r^+$ and $\varepsilon$ is lost.
:::

::::example{#ex-thompson level="medium" title="Count the states" depth="quick"}
How many states does this construction use for $(ab)^*b$?

:::step{why="Start inside: two symbols joined end to end."}
$ab$: $2 + 2 - 1 = 3$ states.
:::

:::step{why="The star adds a new start and a new end."}
$(ab)^*$: $3 + 2 = 5$ states.
:::

:::answer
Joining the last $b$ adds $2 - 1 = 1$. So **6 states**, with one start and one accepting state.
:::
::::

:::note{#note-textbook title="Your book may count more" depth="quick"}
Some books join two parts with an $\varepsilon$-arrow and keep both states. The language is the same. The
smallest DFA is a different question: there you may merge states.
:::
:::practice{id="nx-toc-04-02-q01" view="row" title="States for (a+b)*ab" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q02" view="row" title="One arrow is missing" depth="quick"}
:::

## Which machine fits?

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

:::step{why="Use each star alone, once in front and once behind."}
`ba` and `ab` must be accepted.
:::

:::step{why="Now break the condition in the smallest way."}
$\varepsilon$ and `aa` must be rejected.
:::

:::answer
Five strings: `a`, `ba`, `ab`, $\varepsilon$ and `aa`. Most wrong machines fail on one of them.
:::
::::

:::pyq{id="it-2007-cs-72" view="row" title="Which DFA is R?" tests="ex-which,fig-which" depth="quick"}
:::
:::pyq{id="it-2007-cs-71" view="row" title="Which NFA is R?" tests="ex-which,fig-which" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q03" view="row" title="Read an NFA from its table" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q04" view="row" title="Smallest DFA for a(a+b)*b" depth="quick"}
:::
:::practice{id="nx-toc-04-02-q05" view="row" title="Which strings get through?" depth="quick"}
:::

## Now build one

Go straight from the expression to a DFA. Ask of each state: what may still come?

:::machine{#try-dfa spec="toc-04-try-dfa" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Thompson: work from the inside out. Each part has one start and one accepting state.
- States: 2 for a symbol, 2 more for a union, 2 more for a star, 1 less for each joining.
- A star needs an arrow back and an arrow past.
- Which machine: run $\varepsilon$, the shortest string, then each star used once.
- One wrong answer drops a machine. Agreeing on a few strings proves nothing.
:::

Next: [go back from a machine to an expression](lesson:automaton-to-regex).
