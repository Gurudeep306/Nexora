---
id: epsilon-nfa
subject: toc
chapter: nfa-and-minimisation
title: ε-moves and ε-closure
order: 2
prerequisites: [nfa]
pyq_topics: [toc/regular]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 1.2."
updated: "2026-12-22"
---

An ε-arrow lets the machine move without reading a symbol. That small freedom is what makes it easy to
join machines. By the end of this lesson you can compute $\hat\delta$ without a slip and snap two
machines together.

## An arrow that reads nothing

:::machine{#fig-free spec="toc-03-free-moves" depth="quick"}
:::

The machine may take an ε-arrow or leave it. So it is on both sides of the arrow at once.

:::definition{#closure-def term="ε-closure" depth="quick"}
The ε-closure of a state is **the state itself** and every state you reach from it by ε-arrows alone,
one or many.

$\hat\delta(q, w)$ is the set of live states after the whole string $w$, starting from $q$.
:::

ε-moves add comfort, not power. Every ε-NFA has an NFA without ε and a DFA for the same language.

## The live set, with ε-arrows

**Spot it:** a transition table with an ε column, and “$\hat\delta(q, w)$ is…”.

The rhythm is **close, move, close**. Close the start, then for each symbol move and close again.

:::machine{#fig-close spec="toc-03-closure" depth="quick"}
:::

:::trap{#trap-close title="The closure at both ends" depth="quick"}
Close **before the first symbol** and **after the last one**. Most wrong options in GATE are the right
set without one of these two closures.
:::

::::example{#ex-hat level="medium" title="Close, move, close" depth="quick"}
Find $\hat\delta(p, ab)$.

|  | ε | a | b |
|:-:|:-:|:-:|:-:|
| → p | q | r | – |
| q | s | – | q |
| r | p | – | – |
| s | – | s | – |

:::step{why="Follow ε again and again: p to q, then q to s."}
Close p: $\{p, q, s\}$.
:::

:::step{why="Only p and s have an a-arrow. Then r leads back to p by ε."}
Read a: $\{r, s\}$. Close: $\{p, q, r, s\}$.
:::

:::step{why="Only q has a b-arrow. Then q leads to s by ε."}
Read b: $\{q\}$. Close: $\{q, s\}$.
:::

:::answer
$\hat\delta(p, ab) = \{q, s\}$
:::
::::

:::trick{#trick-ring title="States on an ε-ring are one state" depth="quick"}
If ε-arrows lead from p to q **and back**, the two are always live together. Write them as one name.

- **Works when:** you can go round the ring by ε-arrows alone.
- **Fails when:** the ε-arrow goes one way. With p to q only, q can be live without p.
- **Example:** p →(ε) q →(ε) p, and q →(a) r. Then p has the same moves as q, so $\hat\delta(p, a) = \{r\}$.
:::

:::pyq{id="cse-2017-2-cs-39" view="row" title="After aba, starting from q₂" tests="ex-hat,trap-close" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q01" view="row" title="The size of one closure" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q02" view="row" title="Two symbols, three closures" depth="quick"}
:::

## The language of a small ε-NFA

**Spot it:** a machine with two to four states, and “the language” or “the complement of the language”.

Walk each ε-arrow once to see what is free. Then test the shortest strings in order, until the pattern
shows. For the complement, list what is missing.

:::machine{#fig-list spec="toc-03-list" depth="quick"}
:::

::::example{#ex-ring level="medium" title="A ring with one free arrow" depth="quick"}
p →(ε) q, q →(a) r, r →(b) p. The start is p, and only q accepts. What is the complement?

:::step{why="Shortest strings first. ε is free from p to q."}
$\varepsilon$ yes, `a` no, `b` no, `ab` yes, `abab` yes.
:::

:::step{why="Every trip round the ring reads one a and then one b."}
The language is $(ab)^*$.
:::

:::answer
The complement: every string that starts with b, ends with a, or has two equal symbols side by side.
:::
::::

:::trick{#trick-lengths title="One letter: write only the lengths" depth="quick"}
Over $\{a\}$ a string **is** its length. List the accepted lengths, look for the step, and write the missing lengths for the complement.

- **Works when:** the alphabet has one letter.
- **Fails when:** there are two letters. `ab` and `ba` have the same length, and a machine can accept only one of them.
- **Example:** in the first tab of the figure the lengths are 1, 3, 5, so the complement is the even lengths.
:::

:::pyq{id="cse-2012-cs-12" view="row" title="The complement, over one letter" tests="fig-list" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q03" view="row" title="Two rings behind one start" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q04" view="row" title="What is left out?" depth="quick"}
:::

## Remove the ε-arrows

**Spot it:** “an equivalent NFA **without** ε-transitions”, or a table to complete.

Keep every state. For each state and symbol ask: where can I be if I may slide, read this one symbol, and
slide again?

:::machine{#fig-remove spec="toc-03-remove-eps" depth="quick"}
:::

**Rule:** the number of states does not change. A state gets a ring when its closure holds a ring.

::::example{#ex-remove level="medium" title="Two states, one slide" depth="quick"}
p loops on b, and has an ε-arrow to q. q →(a) p. Only q accepts. Remove the ε-arrow.

:::step{why="Slide first: from p you may already stand on q."}
p on a: $\{p, q\}$, by sliding to q, reading a into p, and sliding again. p on b: $\{p, q\}$.
:::

:::step{why="q has no free move and no b-arrow."}
q on a: p, then slide, so $\{p, q\}$. q on b: $\varnothing$.
:::

:::answer
p accepts too, because its closure holds q. The start accepts, so $\varepsilon$ is still accepted.
:::
::::

:::trick{#trick-once title="Slide before, not after" depth="quick"}
For fewer arrows, slide only **before** the symbol. Then drop every state that no symbol enters.

- **Works when:** the rings are set by closure as well, and you keep the start state.
- **Fails when:** you skip the closure for the rings too. Then strings that end with a slide are lost.
- **Example:** $S$ →(ε) p and $S$ →(ε) q are two old starts. If no symbol enters p or q, both can go.
:::

:::practice{id="nx-toc-03-02-q07" view="row" title="The first row without ε" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q08" view="row" title="Which states get a ring?" depth="quick"}
:::

## Join machines with ε-arrows

**Spot it:** “a machine for $L_1 \cup L_2$, $L_1L_2$ or $L^*$ by adding only ε-transitions”.

Keep the old arrows. Add ε-arrows and move the rings.

:::machine{#fig-join spec="toc-03-join" depth="quick"}
:::

**Rule:** each join adds this.

- **Union:** a new start with ε to both old starts. All rings stay.
- **Concatenation:** no new state. ε from each ring of the first machine to the start of the second. Only the
  second keeps rings.
- **Star:** a new accepting start with ε to the old start, and ε from each ring back to the old start.

::::example{#ex-join level="medium" title="When the first part may be empty" depth="quick"}
M has one accepting state p with a loop on a. N has one accepting state q with a loop on b. Build a
machine for $L(M)\,L(N)$.

:::step{why="p is the only accepting state of the first machine."}
Add ε from p to q, and take the ring off p.
:::

:::step{why="Check strings that use one part."}
$\varepsilon$ and `aa` are still accepted: the machine slides to q for free at the end.
:::

:::answer
Two states, one ε-arrow, and only q accepts. The language is $a^*b^*$.
:::
::::

:::trick{#trick-first-part title="Test the first part alone" depth="quick"}
Run the shortest string of $L_1$ on the machine for $L_1L_2$. If it is accepted, a ring was left on the first machine.

- **Works when:** $\varepsilon \notin L_2$.
- **Fails when:** $L_2$ contains ε. Then the first part alone **should** be accepted.
- **Example:** $b^*a$ then $ab^*$: `a` must be rejected, and `aa` accepted.
:::

:::pyq{id="cse-1996-b-60" view="row" title="L₁L₂, then its star" tests="ex-join,fig-join" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q05" view="row" title="The shortcut that breaks the star" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q06" view="row" title="How many arrows to add?" depth="quick"}
:::

## Now build one

:::machine{#try-eps spec="toc-03-try-eps" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The ε-closure of q always contains q.
- $\hat\delta$: **close, move, close**, up to and including the last symbol.
- No ε: slide, read, slide. Same states, and new rings by closure.
- Small machine: list the shortest strings, then name the pattern or its complement.
- Union and star need a new start. Concatenation needs no new state.
- In a concatenation the first machine **loses** its rings.
:::

Next: [turn any NFA into a DFA](lesson:subset-construction).
