---
id: product-and-complement
subject: toc
chapter: nfa-and-minimisation
title: Product, complement and containment
order: 4
prerequisites: [dfa-design]
pyq_topics: [toc/regular]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 1.1 and 4.1."
updated: "2026-12-22"
---

A new password must contain a digit **and** a capital letter. Two people check it. One looks only for digits, the other only for capitals. Both read along, letter by
letter. At the end you ask both. How would you build one machine that does their work?

:::why{#why-product-and-complement}
- **The problem:** real rules are joined with *and*, *or* and *not*. You have a machine for each small rule.
- **The obvious way:** read the string twice, once with each machine.
- **Where it hurts:** the input may come only once, key by key. And the result is not a machine, so you cannot minimise it or compare it with another.
- **The idea:** let both machines read **at the same time**, and write down the pair of their states. The pair is a state of one new machine. For *not*, keep the machine and turn its answers round.
:::

:::viz{#story-password-viz spec="toc-03-story-password" mode="animate"}
:::

:::terms{#terms-product-and-complement}
- **Pair $(p, q)$:** the first machine is in p, the second in q, at the same moment.
- **Product machine:** the machine whose states are such pairs.
- **Intersection $\cap$:** in both. **Union $\cup$:** in at least one. **Difference:** in the first and not in the second.
- **Complement $\overline{L}$:** all strings that are not in $L$.
- **Subset $\subseteq$:** every string of the first language is also in the second.
:::

:::world{#world-product-and-complement}
- **Access rules:** “has a ticket and is over 18” is an intersection. “Everyone except those on the list” is a complement.
- **Checking a program against a rule:** model checkers put a system and the forbidden behaviour side by side, and search for a state where both can happen.
- **Comparing two filters:** is the new spam rule stricter than the old one? That is a subset question.
:::

## Two fingers, one pair

M asks if the number of a's is even. N asks if the string ends in b. Let both read `abab`:

- Start: M is in e (even), N in x (no b at the end). The pair is (e, x).
- a: (o, x). b: (o, y). a: (e, x). b: (e, y).
- Both parts accept at the end, so `abab` passes *and*. There are only $2 \cdot 2 = 4$ pairs, however long the string is.

:::machine{#fig-together spec="toc-03-together" depth="quick"}
:::

Each finger obeys its own machine. **A state of the new machine is a pair**: where the first finger is,
and where the second is.

## Build the product machine

**Picture it:** two clocks on one wall, one with 2 marks and one with 3. One look at the wall tells you both. The wall as a whole can look in $2 \cdot 3 = 6$ ways.

**Spot it:** two DFAs, and “the automaton for $L(M) \cap L(N)$”, or “the product automaton”.

Start both together. Add a pair only when it **appears**.

:::machine{#fig-product spec="toc-03-product" depth="quick"}
:::

**Rule:** at most $m \cdot n$ pairs. For all three languages the arrows are the same.

| Language | A pair accepts when |
|---|---|
| $L(M) \cap L(N)$ | both parts accept |
| $L(M) \cup L(N)$ | at least one part accepts |
| $L(M) - L(N)$ | the first accepts, the second does not |

:::trap{#trap-pairs title="Reached pairs only, then minimise" depth="quick"}
$m \cdot n$ is a limit, not the answer. Drop pairs no string reaches. For the **minimal** DFA, merge too.
:::

::::example{#ex-union level="medium" title="From four pairs to two states" depth="quick"}
M: ends in a. N: ends in b. Each has 2 states. How many has the minimal DFA for the union?

:::step{why="After any symbol, exactly one of the two accepts."}
Reached pairs: (no, no) at the start, (yes, no) after a, (no, yes) after b.
:::

:::step{why="Both later pairs accept, and lead only to accepting pairs."}
They are equivalent. Merge them.
:::

:::answer
2 states: every string except $\varepsilon$.
:::
::::

:::trick{#trick-words title="Say both conditions in words first" depth="quick"}
Read each small DFA as a sentence. If both cannot be true together, the intersection is empty: 1 state.

- **Works when:** each machine is small enough to name.
- **Fails when:** they only sound opposite. “Starts with a” and “ends with b” both hold for `ab`.
- **Example:** “even length” and “odd length” never meet.
:::

::::example{#ex-one-table-three view="row" level="easy" title="One table, three languages" adds="only the rings change" depth="quick"}
M: an even number of a’s. N: ends in b. All 4 pairs are reached. How many of them accept for “and”, for “or” and for “M but not N”?

:::step{why="The pairs are (even or odd) with (ends in b or not)."}
Each of the four combinations is one pair.
:::

:::step{why="One pair has both rings, three have at least one, and one has a ring in M only."}
And: 1. Or: 3. M but not N: 1.
:::

:::answer
1, 3 and 1. The arrows are drawn once.
:::

:::machine{#fig-ex-one-table-three spec="toc-03-ex-one-table-three" depth="quick"}
:::
::::

::::example{#ex-never-meet view="row" level="medium" title="Two rings that never agree" adds="fewer pairs than m · n, and none of them accepts" depth="quick"}
Over $\{a\}$, M is a ring of 2 that accepts in 0. N is a ring of 4 that accepts in 3. How many pairs are reached, and what is $L(M) \cap L(N)$?

:::step{why="Both move one place at a time."}
(0, 0), (1, 1), (0, 2), (1, 3), then the start again: 4 pairs, not 8.
:::

:::step{why="M accepts in the pairs (0, 0) and (0, 2), N in (1, 3)."}
No pair accepts in both.
:::

:::answer
4 pairs, and the intersection is ∅. Its minimal DFA has 1 state.
:::

:::machine{#fig-ex-never-meet spec="toc-03-ex-never-meet" depth="quick"}
:::
::::

::::example{#ex-but-not view="row" level="gate" title="Contains an a, but does not end in a" adds="a difference, with a pair that cannot exist" depth="quick"}
M: contains an a. N: ends in a. How many states has the minimal DFA for $L(M) - L(N)$?

:::step{why="A string that ends in a contains an a."}
No. The pair (no a, ends in a) is not reached.
:::

:::step{why="Three pairs are left. The difference accepts where M says yes and N says no."}
Only (has a, does not end in a) accepts.
:::

:::step{why="The two rejecting pairs differ on `b`."}
From (has a, ends in a) the string `b` is accepted. From the start it is not.
:::

:::answer
3 states.
:::

:::machine{#fig-ex-but-not spec="toc-03-ex-but-not" depth="quick"}
:::
::::

:::pyq{id="cse-2015-1-cs-52" view="row" title="Minimal DFA for an intersection" tests="trap-pairs,ex-union" depth="quick"}
:::
:::pyq{id="cse-2008-cs-49" view="row" title="Pick the product Z × Y" tests="fig-product" depth="quick"}
:::
:::note{#note-08-49 title="About GATE 2008" depth="quick"}
A misprint in the paper: row S of the accepted option, A, should read a → P, b → Q.
:::
:::pyq{id="it-2007-cs-50" view="row" title="The machine for L(P) ∩ L(Q)" tests="fig-product" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q01" view="row" title="How many pairs are reached?" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q02" view="row" title="Which pairs get a ring?" depth="quick"}
:::

## Complement by swapping the rings

**Picture it:** a doorkeeper lets in everyone on a list. For tomorrow's party the same list is the list of people who may **not** come in. The work is the same, only the
answer at the end is turned round.

**Spot it:** “final and non-final states are interchanged”, for a **DFA**.

In a complete DFA every string ends in exactly one state. Swap the rings, and every string changes its
answer.

:::machine{#fig-complement spec="toc-03-complement" depth="quick"}
:::

**Rule:** the minimal DFA of the complement has the same number of states.

:::trap{#trap-complete title="Complete it first" depth="quick"}
A missing arrow is a hidden dead state. **Draw it before you swap**, because after the swap that state
accepts.
:::

::::example{#ex-comp level="easy" title="Does not start with 01" depth="quick"}
The minimal DFA for “starts with `01`” has 4 states, one of them dead. What does it become after the swap?

:::step{why="Same circles, same arrows."}
Still 4 states. The trap that accepted now rejects, and the dead state now accepts.
:::

:::step{why="Always test the empty string."}
The start state now accepts, so $\varepsilon$ is accepted. It does not start with `01`, so that is right.
:::

:::answer
The 4-state minimal DFA for “does not start with `01`”.
:::
::::

:::trick{#trick-flip-one title="One string must change its answer" depth="quick"}
Take the shortest string the old DFA accepts. The complement must reject it. Strike out every option that keeps it.

- **Works when:** the machine is a **complete** DFA.
- **Fails when:** an arrow is missing or the machine is an NFA. A string can then be rejected before and after the swap.
- **Example:** “starts with `01`”: `01` itself must be rejected by the right option.
:::

::::example{#ex-no-ab view="row" level="easy" title="Say the complement in words" adds="read the new language off the same machine" depth="quick"}
The DFA for “contains `ab`” has the states: nothing, just read a, found. Swap the rings. Which expression describes the new language?

:::step{why="After the swap “nothing” and “just read a” accept."}
Every string without `ab`.
:::

:::step{why="Without `ab`, no b can come after an a."}
First all the b’s, then all the a’s.
:::

:::answer
$b^*a^*$. The DFA was complete, so the swap was enough.
:::

:::machine{#fig-ex-no-ab spec="toc-03-ex-no-ab" depth="quick"}
:::
::::

::::example{#ex-not-both view="row" level="medium" title="Not (A and B)" adds="one product gives the complement of an intersection" depth="quick"}
A: an even number of a’s. B: ends in b. Describe the complement of $A \cap B$, and say how many of its 4 pairs accept.

:::step{why="In the product for “and”, one pair accepts: (even, ends in b)."}
Swap: the other three accept.
:::

:::step{why="“Not both” means at least one of them fails."}
An odd number of a’s, **or** the string does not end in b.
:::

:::answer
3 of 4 pairs. This is $\overline{A} \cup \overline{B}$, so no second product is needed.
:::

:::machine{#fig-ex-not-both spec="toc-03-ex-not-both" depth="quick"}
:::
::::

::::example{#ex-count-rest view="row" level="gate" title="Count what is left" adds="the complement of a count" depth="quick"}
How many strings of length 5 over $\{a, b\}$ does the complement of “starts with `ab`” accept?

:::step{why="The easy side is the complement: two symbols are fixed, three are free."}
$2^3 = 8$ strings start with `ab`.
:::

:::step{why="Every other string of length 5 is in the complement."}
$2^5 - 8 = 24$
:::

:::answer
24. The drawing needs a dead state, the count does not.
:::

:::machine{#fig-ex-count-rest spec="toc-03-ex-count-rest" depth="quick"}
:::
::::

:::pyq{id="it-2008-it-32" view="row" title="Interchange final and non-final" tests="fig-complement" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q03" view="row" title="Everything except one string" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q04" view="row" title="Swapped too early" depth="quick"}
:::

## Is one language inside the other?

**Picture it:** “every student of this class has a library card.” You do not check that by reading the list of cards. You look for **one** student without a card.

**Spot it:** “decide whether $L(M_1) \subseteq L(M_2)$”, or “are the two machines equivalent?”

Hunt for the opposite: one string that $M_1$ accepts and $M_2$ rejects. That is a **bad pair** in the
product, and there are finitely many pairs to look at.

That is why the complement helps. “In the first and **not** in the second” is an *and* of two machines, and you can build it.

:::machine{#fig-inside spec="toc-03-inside" depth="quick"}
:::

**Rule:** $L_1 \subseteq L_2$ exactly when $L_1 \cap \overline{L_2} = \varnothing$. Equal means both
directions hold.

::::example{#ex-inside level="medium" title="Multiples of 4 and even lengths" depth="quick"}
$L_1$: length divisible by 4. $L_2$: even length. Is $L_1 \subset L_2$, strictly?

:::step{why="The first part counts 0 to 3, the second even or odd."}
Reached pairs: (0, even), (1, odd), (2, even), (3, odd). $L_1$ accepts only in (0, even), and there
$L_2$ accepts too. So $L_1 \subseteq L_2$.
:::

:::step{why="Strict needs a string of the second language outside the first."}
In (2, even) only $L_2$ accepts. The shortest string that gets there has length 2.
:::

:::answer
Yes, strictly. The witness is `aa`.
:::
::::

:::trick{#trick-short-first title="Try the shortest strings first" depth="quick"}
Run the few shortest strings of $L_1$ on $M_2$. One that is rejected ends the question: not contained.

- **Works when:** the answer turns out to be **no**.
- **Fails when:** all of them pass. That proves nothing yet: check the pairs.
- **Example:** ends with `b` inside contains `ab`? The shortest string is `b`, and it fails at once.
:::

::::example{#ex-longer-pattern view="row" level="easy" title="The longer pattern is inside" adds="a containment you can say in words first" depth="quick"}
$L_1$: contains `aab`. $L_2$: contains `ab`. Is $L_1 \subseteq L_2$?

:::step{why="Every `aab` has an `ab` inside it."}
So the answer should be yes.
:::

:::step{why="The product confirms it: when the first machine has found `aab`, the second has already found `ab`."}
No pair (yes, no) is reached.
:::

:::answer
Yes, and strictly: `ab` itself is only in $L_2$.
:::

:::machine{#fig-ex-longer-pattern spec="toc-03-ex-longer-pattern" depth="quick"}
:::
::::

::::example{#ex-even-trap view="row" level="medium" title="Even a’s, even length" adds="two conditions that sound alike" depth="quick"}
$L_1$: an even number of a’s. $L_2$: even length. Is one inside the other, over $\{a, b\}$?

:::step{why="Zero a’s is even. So look for an odd length without a’s."}
`b` is in $L_1$ and not in $L_2$.
:::

:::step{why="In the other direction, an even length with one a is enough."}
`ab` is in $L_2$ and not in $L_1$.
:::

:::answer
Neither. Over $\{a\}$ alone the two languages would be equal.
:::

:::machine{#fig-ex-even-trap spec="toc-03-ex-even-trap" depth="quick"}
:::
::::

::::example{#ex-changes view="row" level="gate" title="Changes from a to b and back" adds="a hidden count that two states can follow" depth="quick"}
$L_1$: strings that start **and** end with a. $L_2$: strings with as many `ab` as `ba` inside. Is $L_1 \subseteq L_2$? Are they equal?

:::step{why="`ab` and `ba` take turns: after a change to b, the next change is back to a."}
The counts are equal exactly when the first and last symbols are equal, or the string is empty.
:::

:::step{why="A string that starts and ends with a has equal counts."}
$L_1 \subseteq L_2$
:::

:::step{why="Both have equal counts, 0 and 0, and neither starts with a."}
ε, and also `b`.
:::

:::answer
Yes, but not equal. $L_2$ is regular, although it seems to count.
:::

:::machine{#fig-ex-changes spec="toc-03-ex-changes" depth="quick"}
:::
::::

:::pyq{id="cse-1999-b-54-b" view="row" title="An algorithm for strict subset" tests="ex-inside" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q05" view="row" title="Which test decides it?" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q06" view="row" title="The shortest counterexample" depth="quick"}
:::

## Do two DFAs accept the same language?

**Picture it:** two people claim to follow the same rule. Ask them the same questions at the same time. As long as they answer alike in every situation that can come up,
nobody can tell them apart.

**Spot it:** “are $M_1$ and $M_2$ equivalent?”, or options that say $L_1 = L_2$.

Start both machines together and walk through the pairs. Both must accept or both must reject, in **every**
pair you reach.

:::machine{#fig-equal spec="toc-03-equal" depth="quick"}
:::

**Rule:** there are at most $m \cdot n$ pairs. If the languages differ, some string shorter than $m \cdot n$
shows it.

::::example{#ex-equal level="medium" title="Rings of 2 and 4" depth="quick"}
Over $\{a\}$, M is a ring of 2 states, accepting in state 0. N is a ring of 4, accepting in states 0 and 2. Same
language?

:::step{why="Both tokens move one place at a time."}
Pairs: (0, 0), (1, 1), (0, 2), (1, 3), and then (0, 0) again.
:::

:::step{why="M accepts in 0, and N accepts in 0 and in 2."}
Both accept, both reject, both accept, both reject.
:::

:::answer
Yes, the same language: even lengths. N was only drawn larger than it needs to be.
:::
::::

:::trick{#trick-sizes title="Compare the minimal sizes" depth="quick"}
Minimise both. Different sizes mean different languages, with no string to look for.

- **Works when:** both are complete DFAs and **both** are minimised.
- **Fails when:** the sizes are equal. “Even number of a’s” and “odd number of a’s” both need 2 states.
- **Example:** a minimal DFA with 3 states can never equal one with 4.
:::

::::example{#ex-try-empty view="row" level="easy" title="Try the empty string first" adds="two machines can differ before the first symbol" depth="quick"}
Over $\{a\}$: M is one accepting state with a loop. N has a rejecting start, then an accepting state with a loop. Same language?

:::step{why="The start of M has a ring and the start of N has none."}
M accepts, N rejects.
:::

:::answer
No. The witness is ε. M is $a^*$ and N is $a^+$, and all other strings agree.
:::

:::machine{#fig-ex-try-empty spec="toc-03-ex-try-empty" depth="quick"}
:::
::::

::::example{#ex-useless-copy view="row" level="medium" title="A copy that changes nothing" adds="equal languages with different pictures" depth="quick"}
M: 2 states, ends in b. N has 3 states: x →(a) x, x →(b) y, y →(a) x, y →(b) z, z →(a) x, z →(b) y, and y and z accept. Same language?

:::step{why="On a both go to their start. On b the pairs move on."}
(x, x), (y, y), (y, z).
:::

:::step{why="x has no ring in either machine. y and z have one."}
Reject and reject, accept and accept, accept and accept.
:::

:::answer
Yes. In N, y and z mean the same: “the last symbol was b”.
:::

:::machine{#fig-ex-useless-copy spec="toc-03-ex-useless-copy" depth="quick"}
:::
::::

::::example{#ex-late-witness view="row" level="gate" title="A difference that comes late" adds="short tests prove nothing" depth="quick"}
Over $\{a\}$, M accepts lengths of at least 3, with 4 states. N accepts lengths of at least 4, with 5 states. You test ε, `a` and `aa`. What do you learn, and what is the shortest witness?

:::step{why="Both reject all three strings."}
You learn nothing. Agreement on short strings is no proof.
:::

:::step{why="The next pair is (3, 3). M needs 3 symbols and N needs 4."}
M accepts and N rejects.
:::

:::answer
The witness is `aaa`. It is only sure to be shorter than $m \cdot n = 20$.
:::

:::machine{#fig-ex-late-witness spec="toc-03-ex-late-witness" depth="quick"}
:::
::::

:::practice{id="nx-toc-03-04-q07" view="row" title="The witness between two machines" depth="quick"}
:::
:::practice{id="nx-toc-03-04-q08" view="row" title="What proves that they are equal?" depth="quick"}
:::

## Now build one

Name each circle by its pair first, for example “even, ends in b”. Then the arrows are only bookkeeping.

:::machine{#try-product spec="toc-03-try-product" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Product: a state is a **pair**. Move both parts, add only pairs that appear.
- And, or, minus: same arrows, different rings.
- $m \cdot n$ is the limit. The minimal DFA can be much smaller, even 1 state.
- Complement: complete the DFA, then swap. The size stays the same.
- Equal: both parts give the same answer in every pair you reach.
- $L_1 \subseteq L_2$: no reachable pair where $M_1$ accepts and $M_2$ does not.
:::

Next: [shrink a DFA to its smallest size](lesson:minimise-dfa).
