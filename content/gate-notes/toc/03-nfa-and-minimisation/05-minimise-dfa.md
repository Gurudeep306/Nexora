---
id: minimise-dfa
subject: toc
chapter: nfa-and-minimisation
title: Minimise a DFA
order: 5
prerequisites: [subset-construction]
pyq_topics: [toc/regular]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 1, and Hopcroft and Ullman, section 3.4."
updated: "2026-12-22"
---

A drinks machine takes 5 and 10 rupee coins, and a drink costs 15. Its designer drew one state for “5 and then 5” and another for “one 10”. Does the machine ever behave
differently in these two? No. Then why pay for both?

:::why{#why-minimise-dfa}
- **The problem:** a machine that came out of a conversion or a product often has far more states than it needs.
- **The obvious way:** look at the picture and merge what looks alike.
- **Where it hurts:** looks deceive. Two states with different arrows can mean the same, and two that look like twins can differ three steps later.
- **The idea:** ask only about the **future**. If every possible continuation gives the same answer from both states, they are one state. If one continuation differs, they must stay apart.
:::

:::viz{#story-coins-viz spec="toc-03-story-coins" mode="animate"}
:::

:::terms{#terms-minimise-dfa}
- **Future of a state:** all strings that are accepted when you start there.
- **Separate, distinguish:** a string separates two states if it is accepted from one and rejected from the other.
- **Group (class):** states that nothing has separated so far.
- **Refine:** split a group into smaller groups.
- **Unreachable state:** no string leads to it from the start. It does no work.
:::

:::world{#world-minimise-dfa}
- **Scanner generators:** after building a DFA from your patterns, they shrink its table before writing the program.
- **Chip design:** fewer states can mean fewer flip-flops. Digital Logic teaches the same method as state reduction.
- **Comparing machines:** two DFAs accept the same language exactly when their smallest forms are the same drawing.
:::

## The same future

The past does not count. How you came to a state is over, and the machine has kept nothing of it but the state. So two questions are enough:

- Right now: do both accept, or both reject?
- After any further string: still the same answer?

Put a token on each of two states and let both read the same string. If one ends in a double ring and the
other does not, the string **separates** them.

:::machine{#fig-future spec="toc-03-same-future" depth="quick"}
:::

:::definition{#equiv-def term="Distinguishable and equivalent states" depth="quick"}
Two states are **distinguishable** when at least one string is accepted from one of them and rejected from
the other. If no string does that, they are **equivalent** and can be merged.
:::

**Why do we begin from “different”?** One string is enough to prove that two states differ. To prove that they are equal you would have to try all strings. So we
search for differences until none is left.

## Minimise a given DFA

**Picture it:** a teacher sorts pupils into groups. First only two: passed and failed. Then the question is asked again inside each group: does the same next test
send you all to the same group? Whoever answers differently gets a group of their own.

**Spot it:** a figure, and “the minimum state automaton”, or “is this DFA minimal?”

Begin with the coarsest split and refine it. Two states stay together only while every symbol sends them
to the **same group**.

**The rounds:**

1. Accepting states in one group, all others in another. The string $\varepsilon$ separates them.
2. Look at each group, symbol by symbol: to which group does each member go?
3. Different answers? Split. Then repeat, as the new groups may cause new splits.
4. A round without a split: finished. Each group is one state.

:::machine{#fig-min spec="toc-03-minimise" depth="quick"}
:::

:::trap{#trap-first title="Two steps before the table" depth="quick"}
Remove states that **no string reaches** first. Then split accepting states from the rest. Skip either one
and the count is wrong.
:::

::::example{#ex-min level="medium" title="Four states, one too many" depth="quick"}
The start is P and only S accepts.

|  | a | b |
|:-:|:-:|:-:|
| → P | Q | R |
| Q | Q | S |
| R | Q | R |
| **S** | Q | R |

:::step{why="All four are reached. Accepting against the rest."}
$\{S\}$ and $\{P, Q, R\}$.
:::

:::step{why="On b, Q goes to S. P and R stay inside their own group."}
$\{S\}$, $\{Q\}$, $\{P, R\}$.
:::

:::step{why="P and R have the same row, so no symbol can split them."}
Nothing changes in the next round. Stop.
:::

:::answer
3 states: PR, Q and S. The language is “ends with `ab`”.
:::
::::

:::trick{#trick-twins title="Merge twin rows first" depth="quick"}
Two rows that are equal, with the same answer, are one state. Merge them, rename, and look for new twins. Often the table is finished.

- **Works when:** both states accept or both reject.
- **Fails when:** you stop when no twins are left. In a ring of 4 where 0 and 2 accept, no rows are equal, yet 2 states are enough.
- **Example:** in the example above, P and R are twins: 3 states at once.
:::

::::example{#ex-everything view="row" level="easy" title="Every state accepts" adds="no first split means one state" depth="quick"}
A complete DFA has 3 states, all reachable, and **all** of them accept. How many states has the minimal DFA?

:::step{why="The first split is accepting against rejecting."}
There is only one group.
:::

:::step{why="A symbol can split a group only if it leads to two different groups."}
There are no two groups. Stop.
:::

:::answer
1. A complete DFA with every ring on accepts $\Sigma^*$.
:::

:::machine{#fig-ex-everything spec="toc-03-ex-everything" depth="quick"}
:::
::::

::::example{#ex-one-per-round view="row" level="medium" title="One split in each round" adds="how many rounds it can take" depth="quick"}
Over $\{a\}$: 0 → 1 → 2 → 3 → 3, and only 3 accepts. How many rounds split a group, and how many states are left?

:::step{why="Only 3 accepts."}
Round 0: $\{0, 1, 2\}$ and $\{3\}$.
:::

:::step{why="In each round only one state can see the new difference."}
Then 2 leaves the group, then 1.
:::

:::answer
3 splits and 4 states. With $n$ states there are at most $n - 1$ splits.
:::

:::machine{#fig-ex-one-per-round spec="toc-03-ex-one-per-round" depth="quick"}
:::
::::

::::example{#ex-mod-four view="row" level="gate" title="Divisible by 4: three states" adds="remainders are not always the minimum" depth="quick"}
The DFA for binary numbers divisible by 4 keeps the remainder: on bit $c$, $r$ goes to $(2r + c) \bmod 4$. How many states has the minimal DFA?

:::step{why="Row $r$ is $2r$ and $2r + 1$, both mod 4."}
0: 0, 1. 1: 2, 3. 2: 0, 1. 3: 2, 3.
:::

:::step{why="1 and 3 have the same row, and both reject."}
They are one state.
:::

:::step{why="0 and 2 have the same row too, but only 0 accepts."}
They stay apart.
:::

:::answer
3 states, not 4. Only the last two bits matter: `00`, `10`, or a last 1.
:::

:::machine{#fig-ex-mod-four spec="toc-03-ex-mod-four" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-33" view="row" title="Four statements about one DFA" tests="fig-min,trap-first" depth="quick"}
:::
:::pyq{id="cse-2011-cs-45" view="row" title="Pick the minimal machine" tests="ex-min" depth="quick"}
:::
:::pyq{id="cse-2007-cs-75" view="row" title="How many states remain?" tests="trap-first,ex-min" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q01" view="row" title="Six states, one table" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q02" view="row" title="Which states merge?" depth="quick"}
:::

## The table of pairs

**Picture it:** a league table where each team meets each other team once. There is one box for every pair, and you cross out the pairs that are decided.

**Spot it:** “table-filling method”, “mark the distinguishable pairs”, or a triangle of boxes.

This is the same idea, kept pair by pair. Mark a box when some string tells the two states apart. Work in
rounds, and stop when a round adds no mark.

When do you cross out a box? When a symbol leads the pair to a box that is **already** crossed out. Then the string that separated those two, with this symbol in front,
separates these.

:::machine{#fig-pairs spec="toc-03-pair-table" depth="quick"}
:::

**Rule:** $n$ states give $n(n-1)/2$ boxes. A box marked in round $r$ has a shortest separating string of
length $r$.

::::example{#ex-pairs level="medium" title="Three states, three boxes" depth="quick"}
Over $\{a\}$: A → B → C → C, start A, and only C accepts. Fill the table.

:::step{why="Exactly one of the two accepts."}
Round 0 marks AC and BC.
:::

:::step{why="On a, A and B go to B and C, and BC is marked."}
Round 1 marks AB. Its shortest string is `a`.
:::

:::answer
No box is empty, so the 3-state DFA is already minimal.
:::
::::

:::trick{#trick-groups title="Count groups, not empty boxes" depth="quick"}
Collect the states of the empty boxes into groups. A group of $g$ states leaves $g(g-1)/2$ boxes empty and saves $g - 1$ states.

- **Works when:** the table is finished, with no new mark in the last round.
- **Fails when:** you subtract one state per empty box. Three equal states leave 3 empty boxes but save only 2 states.
- **Example:** 6 states and empty boxes AB, AC, BC: one group of 3, so $6 - 2 = 4$ states.
:::

::::example{#ex-half-marked view="row" level="easy" title="Four states, two empty boxes" adds="from the finished table to the minimal DFA" depth="quick"}
A ring of 4 over $\{a\}$ accepts in 0 and 2. How many boxes has the table, how many are marked, and how many states are left?

:::step{why="Every pair has one box."}
$4 \cdot 3 / 2 = 6$ boxes.
:::

:::step{why="Round 0 marks one accepting with one rejecting state."}
01, 03, 12 and 23: 4 marks.
:::

:::step{why="On a, the pair 02 leads to 13, and 13 leads to 02."}
Neither is marked, so nothing changes. Stop.
:::

:::answer
6 boxes, 4 marks, 2 states: $\{0, 2\}$ and $\{1, 3\}$.
:::

:::machine{#fig-ex-half-marked spec="toc-03-ex-half-marked" depth="quick"}
:::
::::

::::example{#ex-waiting-box view="row" level="medium" title="A box that has to wait" adds="the round is the length of the separating string" depth="quick"}
Over $\{a\}$: 0 → 1 → 2 → 3 → 3, and only 3 accepts. In which round is the box 01 marked?

:::step{why="Round 0: the boxes with 3."}
03, 13 and 23.
:::

:::step{why="Round 1: pairs that lead to a marked box."}
02 leads to 13, and 12 leads to 23. Both are marked. 01 leads to 12, which was still empty.
:::

:::step{why="Round 2: now 12 is marked."}
So 01 is marked.
:::

:::answer
Round 2. The shortest string that tells 0 and 1 apart has length 2: `aa`.
:::

:::machine{#fig-ex-waiting-box spec="toc-03-ex-waiting-box" depth="quick"}
:::
::::

::::example{#ex-wrong-table view="row" level="gate" title="A table that cannot be right" adds="empty boxes must fit together" depth="quick"}
A friend finishes a table for A, B, C and D. The boxes AB and BC are empty, and AC is marked. Without seeing the DFA, what do you say?

:::step{why="AB empty: A and B agree on **every** string. BC empty: so do B and C."}
Then A and C agree on every string too.
:::

:::step{why="But AC is marked, so some string tells them apart."}
Both cannot be true.
:::

:::answer
The table is wrong. Empty boxes always form full groups, as AB, AC and BC do in this machine.
:::

:::machine{#fig-ex-wrong-table spec="toc-03-ex-wrong-table" depth="quick"}
:::
::::

:::practice{id="nx-toc-03-05-q08" view="row" title="How many boxes, how many marks?" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q09" view="row" title="From empty boxes to states" depth="quick"}
:::

## Are these two states distinguishable?

**Picture it:** two twins, and you want to find out if they always act alike. You put both in the same situations and watch. You need no list of all people for that.

**Spot it:** “states 3 and 4 are distinguishable”, inside a list of statements.

You do not need the whole table. Follow the **pair** of states. Stop when exactly one accepts, or when no
new pair appears.

:::machine{#fig-tokens spec="toc-03-tokens" depth="quick"}
:::

::::example{#ex-pair level="medium" title="A ring of six" depth="quick"}
States 0 to 5 form a ring on the symbol a. States 0 and 3 accept. Compare 1 with 4, and 1 with 2.

:::step{why="Both tokens move one place at a time and stay three apart."}
From 1 and 4: (2, 5), (3, 0), (4, 1). The last pair is the first one again, and the answers never differ.
:::

:::step{why="One step is enough for the other pair."}
From 1 and 2, reading `a` gives 2 and 3. Only 3 accepts.
:::

:::answer
1 and 4 are equivalent. 1 and 2 are distinguishable, by `a`.
:::
::::

:::trick{#trick-count title="Give every state a number" depth="quick"}
Ask what the machine counts, and write the remainder on each state. If only the remainder decides acceptance, states with equal remainders are equivalent.

- **Works when:** every arrow for a symbol adds the **same** amount, in every state.
- **Fails when:** one arrow breaks the pattern, or the accepting remainders repeat. Then follow the pair.
- **Example:** the ring of six has the remainders 0, 1, 2, 0, 1, 2. So 1 and 4 are equal.
:::

::::example{#ex-at-once view="row" level="easy" title="One look is enough" adds="ε is a separating string" depth="quick"}
In the DFA for “ends with `ab`”, compare the start x with the accepting state z. Which is the shortest string that tells them apart?

:::step{why="The empty string ends where it starts, and only z has a ring."}
z accepts and x does not.
:::

:::answer
ε, with length 0. An accepting and a rejecting state are **always** distinguishable, even when their rows are equal, as here.
:::

:::machine{#fig-ex-at-once spec="toc-03-ex-at-once" depth="quick"}
:::
::::

::::example{#ex-which-string view="row" level="medium" title="Not every string works" adds="choosing the symbol that separates" depth="quick"}
In the same DFA, compare x with y, “just read a”. Which of `a`, `b` and `ab` tells them apart?

:::step{why="On `a` both go to y."}
From there on they are the same state, so no string that begins with a can help. That includes `ab`.
:::

:::step{why="On `b` x goes to x, and y goes to z."}
Only z accepts.
:::

:::answer
Only `b`. Once the two tokens meet, they stay together.
:::

:::machine{#fig-ex-which-string spec="toc-03-ex-which-string" depth="quick"}
:::
::::

::::example{#ex-mod-six view="row" level="gate" title="Remainders of 6" adds="which remainders behave alike" depth="quick"}
The DFA for binary numbers divisible by 6 keeps the remainder $r$: on bit $c$ it goes to $(2r + c) \bmod 6$. Which of the pairs (1, 4), (2, 5) and (0, 3) are equivalent?

:::step{why="$2r \bmod 6$ is the same for $r$ and $r + 3$."}
So each pair has equal rows.
:::

:::step{why="Only 0 accepts."}
1 and 4 both reject. 2 and 5 both reject. 0 and 3 differ.
:::

:::answer
(1, 4) and (2, 5). The minimal DFA has 4 states, not 6.
:::

:::machine{#fig-ex-mod-six spec="toc-03-ex-mod-six" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-40" view="row" title="Five states, which claims are false?" tests="fig-tokens,ex-pair" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q03" view="row" title="The shortest separating string" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q04" view="row" title="Pairs that can merge" depth="quick"}
:::

## What the smallest size tells you

**Picture it:** a family photograph is turned into its negative. Black becomes white, but no person disappears. The complement is such a negative.

**Spot it:** “L has a minimal DFA with $k$ states. Which language must also have $k$?”

Try each change on a tiny language. Only the complement keeps the size for **every** L.

:::machine{#fig-change spec="toc-03-change" depth="quick"}
:::

**Rule:** $L$ and $\overline{L}$ have minimal DFAs of the same size.

::::example{#ex-size level="gate" title="Take away the empty string" depth="quick"}
L is the set of even lengths over $\{a\}$: 2 states. How many states does $L - \{\varepsilon\}$ need?

:::step{why="The start state must now reject, but the strings aa, aaaa and so on must still be accepted."}
The start can no longer be the “even” state.
:::

:::step{why="Leave the ring alone and put a new start in front of it."}
A new start that rejects, then the old ring of 2.
:::

:::answer
3 states. One string changed, and the size changed with it.
:::
::::

:::trick{#trick-tiny title="Try the empty language and one string" depth="quick"}
For “must have $k$ states”, test $\varnothing$ (1 state) and $\{ab\}$ (4 states). A claim that fails on one of them is dead.

- **Works when:** the claim is about **every** regular language.
- **Fails when:** the claim says *can*. Then one language where it holds is enough.
- **Example:** remove `ab` from $\{ab\}$: 4 becomes 1. Add `ab` to $\varnothing$: 1 becomes 4.
:::

::::example{#ex-longest-string view="row" level="easy" title="The longest string sets a minimum" adds="a lower bound for every finite language" depth="quick"}
L is $\{b, aab\}$. Why does its minimal DFA need at least 5 states?

:::step{why="While reading `aab` the machine must not repeat a state. A repeat would accept longer and longer strings."}
$3 + 1 = 4$ different states.
:::

:::step{why="After `aab` nothing more is accepted."}
A dead state: 5.
:::

:::answer
At least 5, and 5 is enough. A finite language whose longest string has length $k$ needs at least $k + 2$ states.
:::

:::machine{#fig-ex-longest-string spec="toc-03-ex-longest-string" depth="quick"}
:::
::::

::::example{#ex-one-hole view="row" level="medium" title="One hole in a*" adds="removing one string can need more states" depth="quick"}
Over $\{a\}$, $a^*$ needs 1 state. How many does $a^* - \{a\}$ need?

:::step{why="ε is accepted, `a` is not, and everything longer is."}
Remember: length 0, 1, or 2 and more.
:::

:::step{why="0 and “2 and more” both accept. After one a more they differ."}
They cannot merge.
:::

:::answer
3 states. For $a^* - \{a^k\}$ it is $k + 2$: a small change can cost any number of states.
:::

:::machine{#fig-ex-one-hole spec="toc-03-ex-one-hole" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="gate" title="L followed by L" adds="L · L can grow or stay the same" depth="quick"}
Over $\{a\}$, compare the sizes of L and $L \cdot L$ for $L = a^+$ and for L = even lengths.

:::step{why="$a^+ \cdot a^+$: at least two a’s."}
2 states become 3.
:::

:::step{why="Even plus even is even, and every even length is 0 plus itself."}
$L \cdot L = L$, so 2 states stay 2.
:::

:::answer
It depends on L. So “L · L needs $k$ states” is never a *must*.
:::

:::machine{#fig-ex-twice spec="toc-03-ex-twice" depth="quick"}
:::
::::

:::pyq{id="cse-2021-2-cs-9" view="row" title="Which language keeps k states?" tests="fig-change" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-8" view="row" title="Two states over one letter" tests="ex-size" depth="quick"}
:::
:::note{#note-00-28 title="About GATE 2000" depth="quick"}
D is the accepted key, and the other options are plainly wrong. Strictly, $\{\varepsilon\}$ and $a^+$ also
have 2-state minimal DFAs, so “either odd or even” is not the full list.
:::
:::practice{id="nx-toc-03-05-q05" view="row" title="Add the empty string" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q06" view="row" title="Three states over one letter" depth="quick"}
:::

## Minimise a machine that writes output

**Picture it:** two doors that lead to the same room. You could use one door less, but not if a bell rings at one of them and stays silent at the other. Somebody
would hear the difference.

**Spot it:** a state table with a next state **and an output** in each cell. In recent papers this
comes under Digital Logic.

There are no accepting states, so the first split is by the **output row**. After that, refine as before.

:::machine{#fig-writer spec="toc-03-minimise-writer" depth="quick"}
:::

::::example{#ex-writer level="medium" title="Four rows, three states" depth="quick"}
Each cell is next state / output.

|  | 0 | 1 |
|:-:|:-:|:-:|
| A | B/0 | C/0 |
| B | A/0 | C/0 |
| C | D/0 | C/1 |
| D | B/0 | D/0 |

:::step{why="The rows write 00, 00, 01, 00."}
$\{A, B, D\}$ and $\{C\}$.
:::

:::step{why="On 1, A and B go to C, but D stays in its own group."}
$\{A, B\}$, $\{D\}$, $\{C\}$.
:::

:::answer
3 states. On 0, A and B only trade places, so nothing splits them.
:::
::::

:::trick{#trick-bounds title="Two quick limits" depth="quick"}
Count the different **output rows**: at least that many states. Merge equal full rows until none are left: at most that many. If the two meet, stop.

- **Works when:** the two numbers are the same.
- **Fails when:** they differ. In the example above the limits are 2 and 4, and the answer is 3. Refine.
- **Example:** 4 states that write 00, 01, 10 and 11 can never merge.
:::

::::example{#ex-equal-rows view="row" level="easy" title="Two equal rows" adds="merging when nothing has to be refined" depth="quick"}
A: 0 → B/0, 1 → C/0. B: 0 → A/1, 1 → C/0. C: 0 → A/1, 1 → C/0. How many states are needed?

:::step{why="B and C go to the same places and write the same."}
They are one state.
:::

:::step{why="A writes 0 on input 0. BC writes 1."}
They differ at once.
:::

:::answer
2 states: A and BC.
:::

:::machine{#fig-ex-equal-rows spec="toc-03-ex-equal-rows" depth="quick"}
:::
::::

::::example{#ex-trade-places view="row" level="medium" title="They only trade places" adds="no equal rows, and still one state" depth="quick"}
A: 0 → B/0, 1 → A/1. B: 0 → A/0, 1 → B/1. The rows are different. How many states are needed?

:::step{why="The first split looks at what a state writes, not at where it goes."}
Both write 0 on 0 and 1 on 1: one group.
:::

:::step{why="Every arrow stays inside this one group."}
Nothing splits.
:::

:::answer
1 state. The machine copies its input, whichever state it is in.
:::

:::machine{#fig-ex-trade-places spec="toc-03-ex-trade-places" depth="quick"}
:::
::::

::::example{#ex-three-rounds view="row" level="gate" title="Five states, three rounds" adds="a split that only shows after two symbols" depth="quick"}
A: C/0, E/0. B: D/1, A/0. C: C/0, C/0. D: B/1, A/0. E: D/0, D/0. (First on 0, then on 1.) Minimise.

:::step{why="States with different output rows are told apart by one symbol."}
$\{A, C, E\}$ write 00, $\{B, D\}$ write 10.
:::

:::step{why="E goes to D. A and C stay in their own group."}
$\{A, C\}$, $\{E\}$, $\{B, D\}$
:::

:::step{why="A goes to E on 1, and C does not."}
$\{A\}$, $\{C\}$, $\{E\}$, $\{B, D\}$. B and D only trade places.
:::

:::answer
4 states. If you stop after one round, you answer 2.
:::

:::machine{#fig-ex-three-rounds spec="toc-03-ex-three-rounds" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-49" view="row" title="Eight states, one input, one output" tests="fig-writer,trick-bounds" depth="quick"}
:::
:::pyq{id="cse-1997-b-70-b" view="row" title="The minimal state table" tests="ex-writer" depth="quick"}
:::
:::pyq{id="cse-1997-b-70-a" view="row" title="The equivalence partition" tests="ex-writer" depth="quick"}
:::
:::pyq{id="cse-1996-a-48" view="row" title="The minimised sequential machine" tests="ex-writer" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q07" view="row" title="States left after merging" depth="quick"}
:::
:::practice{id="nx-toc-03-05-q10" view="row" title="Limits from the output rows" depth="quick"}
:::

## Now build one

:::machine{#try-min spec="toc-03-try-minimise" depth="quick"}
:::

:::proof{#why-unique of="the refined machine is the smallest" depth="deep"}
In the refined machine every state is reached, by some string $x_i$, and every two states are separated,
by some string $z$. Take any DFA for the same language with fewer states.

Two of the strings $x_i, x_j$ must end in one state of it. Then it gives $x_i z$ and $x_j z$ the same answer.
But exactly one of them is in the language. So no smaller DFA exists.
:::

:::summary{#summary title="On one screen" depth="quick"}
- First remove unreachable states. Then split accepting from the rest.
- A group splits when one symbol sends its states to **different groups**.
- Table of pairs: mark in rounds. Empty boxes merge, group by group.
- One pair: follow both tokens until exactly one accepts, or the pairs repeat.
- Complement keeps the size. Adding or removing one string may change it.
- Machine with outputs: the first split is by output row.
:::

Next: [machines that write](lesson:machines-with-output).
