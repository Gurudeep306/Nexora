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

In a museum some doors need a ticket, and some stand open. A visitor has used exactly one ticket. In which rooms may they be now? You must think of
the open doors twice: before the ticket was used, and after.

:::why{#why-epsilon-nfa}
- **The problem:** you have a good machine for part one of a rule and another for part two, and you want one machine for “first this, then that”.
- **The obvious way:** redraw everything. Bend the last arrows of the first machine to the right places in the second.
- **Where it hurts:** with five arrows it is annoying, with fifty it goes wrong. And a program should be able to do it without thinking.
- **The idea:** leave both machines as they are and connect them with an **open door**: an arrow that costs no symbol. It is written ε, like the empty string, as nothing is read.
:::

:::viz{#story-museum-viz spec="toc-03-story-museum" mode="animate"}
:::

:::terms{#terms-epsilon-nfa}
- **ε-arrow (ε-move):** a move that reads no symbol. You may take it, and you need not.
- **ε-NFA:** an NFA that may have such arrows.
- **ε-closure of a room:** the room itself, and all rooms you can reach through open doors only.
- **Closing a set:** adding everything that is free from any state in it.
:::

:::world{#world-epsilon-nfa}
- **Search patterns:** a widely used method builds one small machine for each part of the pattern and glues them with ε-arrows. That is the next chapter.
- **Optional parts:** “the area code may be missing” is one ε-arrow past the area code.
- **Repeats:** “and again from the start” is one ε-arrow back.
:::

## An arrow that reads nothing

Three states in a row: p loops on a, q loops on b, r loops on a. Between them stand open doors, p to q and q to r.

- Before any symbol is read, the machine can be in p, or slip to q, or on to r. So $\{p, q, r\}$ are all live.
- It reads b. Only q has a b-arrow, so all others die. From q it may slip to r again: $\{q, r\}$.
- It reads a. Only r can do that: $\{r\}$.

So `ba` is accepted: no a's, one b, one a.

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

**Picture it:** the museum guard writes the list of possible rooms. After each ticket the guard moves everybody who had the right ticket, and then checks which
doors stand open from there.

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

:::step{why="The ε-arrows form a chain: p to q, then q to s."}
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

::::example{#ex-one-way view="row" level="easy" title="ε-arrows point one way" adds="the closure follows arrows forwards only" depth="quick"}
p →(ε) q →(ε) r, and r loops on a. Write the ε-closure of each state.

:::step{why="A closure holds the state itself and all that ε-arrows reach forwards."}
$E(p) = \{p, q, r\}$, $E(q) = \{q, r\}$, $E(r) = \{r\}$
:::

:::step{why="After an a only r can be live, and nothing leads back."}
The set after `a` is $\{r\}$.
:::

:::answer
Sizes 3, 2 and 1. A state is always in its own closure.
:::

:::machine{#fig-ex-one-way spec="toc-03-ex-one-way" depth="quick"}
:::
::::

::::example{#ex-longer-is-shorter view="row" level="medium" title="More arrows, fewer symbols" adds="count symbols, not arrows" depth="quick"}
Two ways lead from p to the accepting state s: p →(ε) q →(ε) r →(a) s, and p →(a) t →(b) s. What is the length of the shortest accepted string?

:::step{why="ε-arrows add nothing to the string."}
The first way has 3 arrows but reads only `a`.
:::

:::step{why="The second way has 2 arrows and reads `ab`."}
Its string has length 2.
:::

:::answer
1. The way with more arrows gives the shorter string.
:::

:::machine{#fig-ex-longer-is-shorter spec="toc-03-ex-longer-is-shorter" depth="quick"}
:::
::::

::::example{#ex-survivors view="row" level="gate" title="How many strings keep a state alive?" adds="counting with the empty set" depth="quick"}
p loops on a, p →(ε) q, q loops on b. For how many strings of length 4 is the live set **not** empty?

:::step{why="After a b only q is live, and q cannot read a."}
The set dies exactly when an a comes after a b.
:::

:::step{why="So the strings that survive are a’s followed by b’s."}
Choose how many a’s: 0, 1, 2, 3 or 4.
:::

:::answer
5 of the 16 strings. Once the set is empty, it stays empty.
:::

:::machine{#fig-ex-survivors spec="toc-03-ex-survivors" depth="quick"}
:::
::::

:::pyq{id="cse-2017-2-cs-39" view="row" title="After aba, starting from q₂" tests="ex-hat,trap-close" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q01" view="row" title="The size of one closure" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q02" view="row" title="Two symbols, three closures" depth="quick"}
:::

## The language of a small ε-NFA

**Picture it:** a small machine is like a short riddle. Try the few shortest answers, and most of the time the pattern jumps out after five or six.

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

::::example{#ex-three-loops view="row" level="easy" title="Three loops in a row" adds="ε between loops fixes the order of the letters" depth="quick"}
p loops on 0, q on 1, r on 2, with p →(ε) q →(ε) r. Only r accepts. Is `0022` accepted? Is `10`?

:::step{why="You may leave p and q without reading anything."}
`0022`: stay in p for `00`, slide through q, read `22` in r.
:::

:::step{why="No arrow goes back."}
`10`: after the 1 the machine is in q or r, and neither reads 0.
:::

:::answer
`0022` yes, `10` no. The language is $0^*1^*2^*$.
:::

:::machine{#fig-ex-three-loops spec="toc-03-ex-three-loops" depth="quick"}
:::
::::

::::example{#ex-ring-moves view="row" level="medium" title="Move the ring, change the language" adds="which end of the ε-arrow accepts decides about ε" depth="quick"}
p →(a) q →(b) r →(ε) p, start p. Compare the language when only r accepts with the language when only p accepts.

:::step{why="Every full round reads `ab` and passes r, then p."}
After one or more rounds both choices accept.
:::

:::step{why="Only the empty string is left. It stands on p and never on r."}
ε is accepted only when p accepts.
:::

:::answer
r accepts: $(ab)^+$. p accepts: $(ab)^*$.
:::

:::machine{#fig-ex-ring-moves spec="toc-03-ex-ring-moves" depth="quick"}
:::
::::

::::example{#ex-two-and-three view="row" level="gate" title="Rounds of 2 and 3" adds="two rings through one state give almost every length" depth="quick"}
Over $\{a\}$: p →(a) q, q →(a) p, q →(ε) r, r →(a) t, t →(a) p. p is the start and the only accepting state. What is the complement?

:::step{why="Every accepted string is made of full rounds from p to p."}
One round reads 2 symbols, p q p. The other reads 3, p q r t p.
:::

:::step{why="One round has length 2 or 3, so the lengths are the sums of 2’s and 3’s."}
0, 2, 3, 4, 5, 6 and all later ones. Only 1 is missing.
:::

:::answer
The complement is $\{a\}$, a single string.
:::

:::machine{#fig-ex-two-and-three spec="toc-03-ex-two-and-three" depth="quick"}
:::
::::

:::pyq{id="cse-2012-cs-12" view="row" title="The complement, over one letter" tests="fig-list" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q03" view="row" title="Two rings behind one start" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q04" view="row" title="What is left out?" depth="quick"}
:::

## Remove the ε-arrows

**Picture it:** a town closes its free ferries. To keep all journeys possible, it gives every old trip “ferry, then bus” its own direct bus line. The stops stay the
same, and only the lines are new.

**Spot it:** “an equivalent NFA **without** ε-transitions”, or a table to complete.

Keep every state. For each state and symbol ask: where can I be if I may slide, read this one symbol, and
slide again?

**One line by hand:** p slips to q for free, and q reads a into r. So from p you could always read an a and be in r. Draw that arrow p to r on a, and
nobody misses the ε-arrow.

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

::::example{#ex-tail-slide view="row" level="easy" title="A slide at the end" adds="a state can lose its last arrow and be dropped" depth="quick"}
p →(a) q →(ε) r, and only r accepts. Remove the ε-arrow. Which states are still needed?

:::step{why="q can slide to an accepting state."}
q gets a ring.
:::

:::step{why="p on a: read a into q, then slide to r."}
p goes to $\{q, r\}$ on a.
:::

:::step{why="q and r have no arrows and both accept, so they do the same."}
Keep q and drop r.
:::

:::answer
Two states: p →(a) q, and q accepts.
:::

:::machine{#fig-ex-tail-slide spec="toc-03-ex-tail-slide" depth="quick"}
:::
::::

::::example{#ex-double-slide view="row" level="medium" title="Two slides in a row" adds="the closure goes further than one ε-arrow" depth="quick"}
p →(ε) q →(ε) r, r →(a) r and r →(b) s. Only s accepts. Where does p go on b after the ε-arrows are removed?

:::step{why="Slide as far as possible: p, q, r."}
$E(p) = \{p, q, r\}$
:::

:::step{why="Only r reads b."}
p on b goes to s. So do q and r.
:::

:::answer
To $\{s\}$. The rows of p, q and r become the same.
:::

:::machine{#fig-ex-double-slide spec="toc-03-ex-double-slide" depth="quick"}
:::
::::

::::example{#ex-count-arrows view="row" level="gate" title="Count the arrows that come out" adds="one table answers a counting question" depth="quick"}
p loops on a, q on b, r on a, with p →(ε) q →(ε) r. Remove the ε-arrows. How many arrows does the new NFA have, counting one for each state, symbol and target?

:::step{why="Each row is: close, read a, close."}
p: $\{p, q, r\}$. q: $\{r\}$. r: $\{r\}$. That is 5.
:::

:::step{why="Each row is: close, read b, close."}
p: $\{q, r\}$. q: $\{q, r\}$. r: none. That is 4.
:::

:::answer
9 arrows, from 3 loops and 2 ε-arrows. All three states accept.
:::

:::machine{#fig-ex-count-arrows spec="toc-03-ex-count-arrows" depth="quick"}
:::
::::

:::practice{id="nx-toc-03-02-q07" view="row" title="The first row without ε" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q08" view="row" title="Which states get a ring?" depth="quick"}
:::

## Join machines with ε-arrows

**Picture it:** two model railways. To run them one after the other, you put one piece of track from the last station of the first to the first station of the second.

**Spot it:** “a machine for $L_1 \cup L_2$, $L_1L_2$ or $L^*$ by adding only ε-transitions”.

Keep the old arrows. Add ε-arrows and move the rings.

:::machine{#fig-join spec="toc-03-join" depth="quick"}
:::

**Rule:** each join adds this.

Why do the first rings disappear? Reaching the end of part one is no longer the end of the journey. The open door still allows an empty second part, if the second
machine accepts ε by itself.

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

:::step{why="$\varepsilon \in L(N)$, so the second part may be empty."}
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

::::example{#ex-union-count view="row" level="easy" title="How many states has the union?" adds="adding up the cost of a union" depth="quick"}
M has 3 states and accepts only `aa`. N has 1 state and accepts $b^*$. Build the union with a new start. How many states and ε-arrows?

:::step{why="Both machines are kept whole."}
$3 + 1 = 4$ states.
:::

:::step{why="One new start, with one ε-arrow to each old start."}
1 state and 2 ε-arrows more.
:::

:::answer
5 states, 2 ε-arrows. The union rejects `aab`: a run cannot change from M to N.
:::

:::machine{#fig-ex-union-count spec="toc-03-ex-union-count" depth="quick"}
:::
::::

::::example{#ex-two-bridges view="row" level="medium" title="Two rings need two bridges" adds="every accepting state of the first machine gets an arrow" depth="quick"}
M accepts `a` in state q and `b` in state r. N is one state t with a loop on b. Build $L(M)L(N)$.

:::step{why="The first part may end in q or in r."}
Add ε from q to t **and** from r to t.
:::

:::step{why="The string must go on into N."}
Take the rings off q and r. Only t accepts.
:::

:::answer
$(a + b)b^*$. With one bridge, every string that begins with the other letter is lost.
:::

:::machine{#fig-ex-two-bridges spec="toc-03-ex-two-bridges" depth="quick"}
:::
::::

::::example{#ex-plus-star view="row" level="gate" title="Plus or star?" adds="the new start state is there only for ε" depth="quick"}
M accepts $\{ab\}$ with 3 states. What must be added for $L^+$, one or more times? And for $L^*$?

:::step{why="To repeat, go back from the ring to the start."}
One ε-arrow, from r to p. This gives $L^+ = (ab)^+$.
:::

:::step{why="The star also needs ε, which is not in $L^+$."}
A new start that accepts, with an ε-arrow to p.
:::

:::answer
$L^+$: 1 arrow and no state. $L^*$: 1 state and 2 arrows.
:::

:::machine{#fig-ex-plus-star spec="toc-03-ex-plus-star" depth="quick"}
:::
::::

:::pyq{id="cse-1996-b-60" view="row" title="L₁L₂, then its star" tests="ex-join,fig-join" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q05" view="row" title="The shortcut that breaks the star" depth="quick"}
:::
:::practice{id="nx-toc-03-02-q06" view="row" title="How many arrows to add?" depth="quick"}
:::

## Now build one

Use at least one open door. It should save you arrows, not add them.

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
