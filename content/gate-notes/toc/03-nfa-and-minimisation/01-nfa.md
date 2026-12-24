---
id: nfa
subject: toc
chapter: nfa-and-minimisation
title: "NFA: many moves at once"
order: 1
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch03_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 1."
updated: "2026-12-22"
---

Three friends look for a railway station with half a description: “go straight, and at some corner turn left, then right”. Which corner? Nobody
knows. So at every corner one of them turns, and the others walk on. If one of them reaches the station, the description was good enough.

:::why{#why-nfa}
- **The problem:** many rules contain a “somewhere”. *Somewhere* in this text stands the word `error`. *Some* symbol, two places before the end, is an a.
- **The obvious way:** build a DFA. It has one arrow per symbol, so it must know at every moment what to do.
- **Where it hurts:** the DFA cannot know if this is the right place. It has to plan for every wrong turn, and its picture gets big and hard to find.
- **The idea:** let the machine **try all possibilities at the same time**. Then you draw only the right way, and wrong tries simply die out. Later a program can turn this drawing into a DFA for you.
:::

:::viz{#story-corner-viz spec="toc-03-story-corner" mode="animate"}
:::

:::terms{#terms-nfa}
- **Deterministic:** there is exactly one next step.
- **Nondeterministic:** there may be several next steps, or none.
- **Run:** one way through the machine for a given string. An NFA can have many runs for one string.
- **Stuck:** the next symbol has no arrow. This run is over and has failed.
- **Live state:** a state where some run stands at this moment.
- **Reachable:** some string leads there.
:::

:::world{#world-nfa}
- **Text search:** several well-known search tools turn a pattern into an NFA and carry the set of live states through the text.
- **Not a real gadget:** nobody builds a chip that guesses. The NFA is a way to **describe** a language, and a program then works through all runs or converts it.
- **Same way of thinking:** in the last chapter you meet “guess an answer and check it” again, for much stronger machines.
:::

**What you can do already:** design a DFA by asking what must be remembered. **What was hard:** rules about a place you cannot recognise when you are there.

## Every run at once

**Look at “ends with 01”.** The plan for a human: wait, and when the last two symbols come, check that they are 0 and 1. The machine has three
circles for that:

- **p** waits. It has a loop for 0 and for 1.
- On a 0 it may *also* step to **q**: “I bet this 0 is the second last symbol”.
- From q a 1 leads to **r**, the double ring. From r nothing leads on.

So for a 0 in state p there are two arrows. And if the bet was wrong, the run is stuck in q or r and disappears.

In an NFA a state may have two arrows for one symbol, or none. The machine does not choose. It follows
**every** run at the same time.

Try `1001` and count the runs. The bet on the first 0 dies at once, as a 0 follows. The bet on the second 0 wins.

:::machine{#fig-runs spec="toc-03-runs" depth="quick"}
:::

:::definition{#nfa-def term="NFA (nondeterministic finite automaton)" depth="quick"}
The same five things as a DFA, $(Q, \Sigma, \delta, q_0, F)$, but an arrow leads to a **set** of states:
$\delta : Q \times \Sigma \to 2^Q$. The set may be empty.

A string is accepted when **at least one** run reads all of it and ends in an accepting state.
:::

:::trap{#trap-one title="One success is enough" depth="quick"}
To accept, one run is enough, however many others fail. To reject, **every** run must fail. A run
that is stuck before the end has failed, even if it is standing on a double ring.
:::

## Which states are reachable?

**Picture it:** instead of phoning every friend, you hang up a map and put a pin wherever somebody is. Two friends at the same corner need one pin only,
because from there they can do the same things.

**Spot it:** a figure, one string, and “the set of reachable states”.

Do not draw the tree. Keep one set. For each symbol, move **every** state in the set and collect where
they land.

:::machine{#fig-sets spec="toc-03-live-sets" depth="quick"}
:::

::::example{#ex-sets level="easy" title="A set that dies" depth="quick"}
In the machine above, is `aabb` accepted?

:::step{why="One set per symbol is all you write in the exam."}
$\{p\}$ →(a) $\{q\}$ →(a) $\{r\}$ →(b) $\{s\}$ →(b) $\varnothing$
:::

:::answer
Rejected. After `aab` the machine stood on the accepting state s, but the last `b` had nowhere to go.
:::
::::

:::trick{#trick-last-symbol title="Look at the last symbol only" depth="quick"}
A state that no arrow enters on the last symbol cannot be live at the end. Strike out every option that names it.

- **Works when:** the string is not empty and there are no ε-arrows.
- **Fails when:** an ε-arrow enters the state. Then it can be live without reading that symbol.
- **Example:** in the figure only b enters p, so p is never live after a string that ends with a.
:::

::::example{#ex-start-stays view="row" level="easy" title="A start that never dies" adds="a state that loops on every symbol is live after every string" depth="quick"}
p loops on a and b, p →(a) q, q →(b) r. Which states are live after `abab`?

:::step{why="p loops on both symbols, so p stays in every set."}
p is live at the start, after each symbol, and at the end.
:::

:::step{why="q comes from p on a. r comes from q on b."}
$\{p\}$ →(a) $\{p, q\}$ →(b) $\{p, r\}$ →(a) $\{p, q\}$ →(b) $\{p, r\}$
:::

:::answer
$\{p, r\}$. An option without p is wrong at first sight.
:::

:::machine{#fig-ex-start-stays spec="toc-03-ex-start-stays" depth="quick"}
:::
::::

::::example{#ex-count-live view="row" level="medium" title="Count the strings that wake a state" adds="a set question turned into a counting question" depth="quick"}
p loops on a and b, p →(a) q, and q goes to r on a and on b. After how many strings of length 4 is r live?

:::step{why="r is one symbol of any kind after q, and only an a leads into q."}
r is live exactly when the second symbol from the end is a.
:::

:::step{why="One place of the four is fixed. The other three are free."}
$2 \cdot 2 \cdot 1 \cdot 2 = 8$
:::

:::answer
8 strings. You do not have to run sixteen strings.
:::

:::machine{#fig-ex-count-live spec="toc-03-ex-count-live" depth="quick"}
:::
::::

::::example{#ex-never-set view="row" level="gate" title="A set that can never appear" adds="two states that need different last symbols exclude each other" depth="quick"}
p loops on a and b, p →(a) q, q →(b) r. Which of $\{p, q\}$, $\{q, r\}$, $\{p, r\}$ and $\{p, q, r\}$ can be the live set after some string?

:::step{why="p is always live."}
$\{q, r\}$ is impossible.
:::

:::step{why="Only an a leads into q, and only a b leads into r. A string has one last symbol."}
q and r are never live together, so $\{p, q, r\}$ is impossible.
:::

:::step{why="One string that reaches a set proves the set can appear."}
`a` gives $\{p, q\}$ and `ab` gives $\{p, r\}$.
:::

:::answer
Only $\{p, q\}$ and $\{p, r\}$.
:::
::::

:::pyq{id="cse-2014-1-cs-16" view="row" title="Reachable states for 0011" tests="ex-sets" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q01" view="row" title="The live set after four symbols" depth="quick"}
:::

## Design by guessing

**Picture it:** you describe a way to a visitor. You say “turn at the church”, not what to do at each of the 40 other houses. Wrong tries need no words.

**Spot it:** “give an NFA for…”, with *ends with*, *contains*, or *k-th from the end*.

A DFA must be ready for every wrong turn. An NFA only has to describe the right one: **wait, guess,
check**.

For “ends with `011`” that is a story in three parts:

- **Wait:** one state with loops on everything.
- **Guess:** on some 0, say “now it begins”.
- **Check:** two more arrows, 1 and 1, one state after each.

That is 4 states. No arrow for a wrong symbol is needed, since a wrong guess just stops.

:::machine{#fig-guess spec="toc-03-guess" depth="quick"}
:::

**Rule:** a pattern of length $n$, at the end or anywhere, needs $n + 1$ states. The k-th symbol from
the end needs $k + 1$.

::::example{#ex-guess level="medium" title="Two patterns, one waiting state" depth="quick"}
Design an NFA over $\{0, 1\}$ for strings that contain `010` or end with `11`.

:::step{why="Both plans begin with the same waiting, so they share that state."}
One start state loops on 0 and 1.
:::

:::step{why="Each guess is a chain of its own. A wrong guess dies by itself."}
Chain one checks `010` and then loops for ever. Chain two checks `11` and allows nothing after it.
:::

:::answer
$1 + 3 + 2 = 6$ states.
:::
::::

:::trick{#trick-shortest title="Shortest string plus one" depth="quick"}
Take the shortest accepted string and add 1 to its length. No NFA can have fewer states. If you can draw one with that many, stop.

- **Works when:** you have drawn a machine that reaches the number.
- **Fails when:** you use the bound alone. For lengths divisible by 3 the shortest string is ε, which gives 1, but 3 states are needed.
- **Example:** ends with `011`: shortest string 3, so at least 4 states, and the figure has 4.
:::

::::example{#ex-starts-ab view="row" level="easy" title="Starts with ab: nothing to guess" adds="a missing arrow does the work of the dead state" depth="quick"}
Design an NFA over $\{a, b\}$ for strings that **start** with `ab`.

:::step{why="The pattern is at the front, so there is no waiting."}
s →(a) t →(b) u.
:::

:::step{why="After `ab` anything is allowed."}
u loops on a and b, and accepts.
:::

:::step{why="A wrong first symbol finds no arrow and dies."}
No dead state is drawn.
:::

:::answer
3 states. A complete DFA needs 4.
:::

:::machine{#fig-ex-starts-ab spec="toc-03-ex-starts-ab" depth="quick"}
:::
::::

::::example{#ex-first-last view="row" level="medium" title="First and last symbol are equal" adds="the guess can be about where the string ends" depth="quick"}
Design an NFA over $\{a, b\}$ for non-empty strings whose first and last symbols are equal.

:::step{why="The first symbol must be remembered."}
Two waiting states: A after a first a, B after a first b.
:::

:::step{why="In A, guess that this a is the last one. In B, the same with b."}
A →(a) F and B →(b) F. F accepts and has no arrows.
:::

:::step{why="A string of one symbol is first and last at once."}
From the start, a leads to A and to F, and b leads to B and to F.
:::

:::answer
4 states: start, A, B and F. The minimal DFA has 5.
:::

:::machine{#fig-ex-first-last spec="toc-03-ex-first-last" depth="quick"}
:::
::::

::::example{#ex-gap view="row" level="gate" title="An a, and two places later a b" adds="a gap in the pattern costs one state, not a case split" depth="quick"}
Give an NFA over $\{a, b\}$ for strings with an a and, exactly two places later, a b.

:::step{why="p waits, the a is the guess, q lets one symbol pass, and r checks the b."}
p loops, p →(a) q, q →(a, b) r, r →(b) s.
:::

:::step{why="After the check everything is allowed."}
s loops on a and b, and accepts.
:::

:::answer
4 states. The minimal DFA has 5, because it must follow two possible a’s at the same time.
:::

:::machine{#fig-ex-gap spec="toc-03-ex-gap" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-69-a" view="row" title="An NFA for strings ending in abb" tests="fig-guess" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q02" view="row" title="Fourth from the end" depth="quick"}
:::

## Say or compare what it accepts

**Picture it:** you see the friend who arrived, and ask: “what must the road have looked like, for you to get here?” The answer is the language.

**Spot it:** “which language does the NFA accept?”, or two machines and a claim about $L_1$ and $L_2$.

Ask what a **surviving run** has guessed, and which strings make that guess possible. To compare two
machines, carry both live sets along the same string.

:::machine{#fig-same spec="toc-03-same-language" depth="quick"}
:::

M guesses “this a is second from the end”. N remembers the last two symbols. Different pictures, one
language.

::::example{#ex-last level="medium" title="A guess that is always possible" depth="quick"}
Start state s loops on a and b, and has an a-arrow to t. State t loops on b and accepts. What is the
language?

:::step{why="A run in t must survive to the end, and t has no a-arrow."}
The guess is “after this a, only b's follow”.
:::

:::step{why="After the last a there are only b’s, and t loops on b."}
The **last** a of the string always fits. A string with no a has nothing to guess.
:::

:::answer
All strings with at least one a.
:::
::::

:::trick{#trick-middle title="Read the path between the loops" depth="quick"}
A start that loops on every symbol says “anything first”. An accepting state that loops on every symbol says “anything after”. The path between them is the pattern.

- **Works when:** both loops carry the **whole** alphabet and one plain path joins them.
- **Fails when:** a loop misses a symbol. A start that loops only on a, then a b-arrow, gives $a^*b$, not “ends with b”.
- **Example:** loop, `1`, `1`, loop means “contains `11`”.
:::

::::example{#ex-loops-stars view="row" level="easy" title="Loops become stars" adds="reading an expression off a plain path" depth="quick"}
s loops on a, s →(b) t, t loops on b. Only t accepts. Write the language.

:::step{why="A loop can be used any number of times."}
$a^*$ at s and $b^*$ at t.
:::

:::step{why="The path from s to t reads one b."}
$a^*\,b\,b^*$
:::

:::answer
$a^*b^+$: some a’s, then at least one b.
:::

:::machine{#fig-ex-loops-stars spec="toc-03-ex-loops-stars" depth="quick"}
:::
::::

::::example{#ex-two-rings view="row" level="medium" title="Two rings are an “or”" adds="read the language ring by ring" depth="quick"}
s →(a) p and s →(b) q. p loops on a, q loops on b. Both p and q accept. What is the language?

:::step{why="p is entered on an a and then loops on a."}
$a^+$
:::

:::step{why="q is entered on a b and then loops on b."}
$b^+$
:::

:::step{why="A string is accepted when it ends in one **or** the other."}
Join the two answers with $+$.
:::

:::answer
$a^+ + b^+$. It is not $(a + b)^+$: `ab` is rejected.
:::

:::machine{#fig-ex-two-rings spec="toc-03-ex-two-rings" depth="quick"}
:::
::::

::::example{#ex-next-or-later view="row" level="gate" title="Side by side, or just later?" adds="the alphabet decides whether two machines agree" depth="quick"}
M accepts strings that contain `ab`. N waits for an a, then for a b at **any** later place. Is $L(M) = L(N)$ over $\{a, b\}$? And over $\{a, b, c\}$?

:::step{why="Over two letters, somewhere between an a and a later b an a changes to a b."}
At that place stands `ab`, so M accepts too. The languages are equal.
:::

:::step{why="With a third letter the change can go through c."}
`acb` is accepted by N but not by M.
:::

:::answer
Equal over $\{a, b\}$, different over $\{a, b, c\}$. Always read the alphabet.
:::

:::machine{#fig-ex-next-or-later spec="toc-03-ex-next-or-later" depth="quick"}
:::
::::

:::pyq{id="it-2008-it-36" view="row" title="Two automata, one claim is true" tests="fig-same" depth="quick"}
:::
:::pyq{id="it-2006-cs-5" view="row" title="The expression for a four-state NFA" tests="ex-last" depth="quick"}
:::
:::pyq{id="it-2005-cs-37" view="row" title="Y accepting, or Z accepting" tests="fig-same" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q03" view="row" title="What does the guess say?" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q04" view="row" title="The shortest string they disagree on" depth="quick"}
:::

## All states accepting, or the rings swapped

**Picture it:** three friends search. One finds the station, two do not. Is the answer “found” or “not found”? Found, of course. Now ask for the opposite
by swapping the words: the two who failed would report success. But the station **was** found.

**Spot it:** “accepting and non-accepting states are interchanged”, or “all states are accepting”.

In an NFA one string can have a run that ends well **and** one that ends badly. Swap the rings: still one of each.

:::machine{#fig-swap spec="toc-03-swap" depth="quick"}
:::

:::trap{#trap-swap title="The swap works for a complete DFA only" depth="quick"}
Swapping the rings gives the complement when every string has **exactly one** run that reaches its end.
That is a complete DFA, and nothing else is safe.
:::

::::example{#ex-swap level="gate" title="Rejected before and after" depth="quick"}
The NFA p →(a) q →(b) r accepts only `ab`. Swap its rings. Does it accept every other string?

:::step{why="The new accepting states are p and q."}
The swapped machine accepts $\varepsilon$ and `a`.
:::

:::step{why="A string with no surviving run has no ring to swap."}
On `b` every run is stuck at once, so both machines reject it.
:::

:::answer
No. The witness is `b`. The same machine shows that making **all** states accepting does not give
$\Sigma^*$.
:::
::::

:::trick{#trick-no-arrow title="Find a symbol the start cannot read" depth="quick"}
That one symbol, as a string, is rejected whatever the rings are. It breaks “all states accept, so $\Sigma^*$” and “swap, so complement” at once.

- **Works when:** the start has no arrow for it, and no ε-arrow.
- **Fails when:** every symbol has an arrow from the start. A later state may still have a gap, so follow a path to it.
- **Example:** p →(a) q rejects `b` with any choice of rings.
:::

::::example{#ex-all-ring view="row" level="easy" title="Every state accepts: what is still rejected?" adds="with all rings on, only getting stuck rejects" depth="quick"}
p →(a) q and q →(b) p. Both states accept. Which strings are accepted?

:::step{why="Every place is a good place to stop."}
A string fails only when it finds no arrow.
:::

:::step{why="p has no b-arrow and q has no a-arrow."}
The symbols must alternate, starting with a.
:::

:::answer
$\varepsilon$, `a`, `ab`, `aba` and so on. `b` and `aa` are rejected.
:::

:::machine{#fig-ex-all-ring spec="toc-03-ex-all-ring" depth="quick"}
:::
::::

::::example{#ex-both-sides view="row" level="medium" title="Which strings are in both?" adds="finding L ∩ L₁, not only one witness" depth="quick"}
p loops on 0 and 1, p →(1) q, and q accepts. L is its language, and $L_1$ the language after swapping the rings. What is $L \cap L_1$?

:::step{why="q is live only after a 1."}
L: strings that end with 1.
:::

:::step{why="After the swap p accepts, and p is live after every string."}
$L_1 = \{0, 1\}^*$
:::

:::answer
$L \cap L_1 = L$: every string that ends with 1 is accepted before **and** after the swap.
:::

:::machine{#fig-ex-both-sides spec="toc-03-ex-both-sides" depth="quick"}
:::
::::

::::example{#ex-swap-empty view="row" level="gate" title="Can ε be accepted before and after?" adds="one ε-arrow lets even the empty string stay" depth="quick"}
p loops on a, p →(ε) q, q loops on b, and only q accepts. Swap the rings. Which of $\varepsilon$, `a` and `b` are accepted both times?

:::step{why="Without ε-arrows only the start is live after ε, so ε always changes its answer. Here two states are live."}
ε: live $\{p, q\}$. One of them accepts each time.
:::

:::step{why="p loops on a, and from p the machine slides to q."}
`a`: live $\{p, q\}$ again. Accepted both times.
:::

:::step{why="Only q reads b."}
`b`: live $\{q\}$. Accepted before, rejected after.
:::

:::answer
$\varepsilon$ and `a`.
:::

:::machine{#fig-ex-swap-empty spec="toc-03-ex-swap-empty" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-42" view="row" title="All states accepting: two statements" tests="ex-swap" depth="quick"}
:::
:::pyq{id="cse-2003-cs-55" view="row" title="The swapped machine M₁" tests="fig-swap" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q05" view="row" title="Four claims about the swap" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q06" view="row" title="Everything accepts, yet some fail" depth="quick"}
:::

## The fewest states an NFA can have

**Picture it:** you walk along a line of rooms, one step per symbol. In a line of 3 steps you see 4 rooms, the first one included. If you see a room twice,
you walked in a circle, and you could walk it again and again.

**Spot it:** “minimum number of states in a *nondeterministic* finite automaton”, often for a finite set
of strings.

Look at the longest string. While it is read, no state may repeat. A repeat is a loop, and a loop
accepts strings that are too long.

:::machine{#fig-sub spec="toc-03-substrings" depth="quick"}
:::

**Rule:** a finite language whose longest string has length $n$ needs at least $n + 1$ states. All
substrings of $w$ need exactly $|w| + 1$.

::::example{#ex-short level="medium" title="At most three symbols" depth="quick"}
What is the fewest states for all strings over $\{a, b\}$ of length at most 3?

:::step{why="The longest string has length 3."}
At least $3 + 1 = 4$ states.
:::

:::step{why="One machine that works proves the number."}
A chain of 4 accepting states, with a and b on every arrow, does it.
:::

:::answer
4 states. A complete DFA needs 5, because it must also draw the dead state.
:::
::::

:::trick{#trick-cuts title="Cut strings into pairs" depth="quick"}
Collect pairs (x, y) with xy accepted. If mixing any two pairs gives at least one rejected string, no two pairs can share a state. So count the pairs.

- **Works when:** for every two pairs, $x_1y_2$ or $x_2y_1$ is rejected.
- **Fails when:** both mixed strings are accepted. For $a^*$ the pairs (ε, a) and (a, ε) do not prove 2 states. One is enough.
- **Example:** `01` with all its substrings: (ε, 01), (0, 1), (01, ε) force 3 states.
:::

::::example{#ex-only-ab view="row" level="easy" title="One string: the dead state is free" adds="why the NFA saves exactly the dead state here" depth="quick"}
What is the fewest states in an NFA for the language $\{ab\}$? And in a complete DFA?

:::step{why="Before, between and after the symbols the machine must be in different places."}
$2 + 1 = 3$ states in the NFA.
:::

:::step{why="A complete DFA must also send `b`, `aa` and `aba` somewhere."}
One dead state more: 4.
:::

:::answer
3 and 4.
:::

:::machine{#fig-ex-only-ab spec="toc-03-ex-only-ab" depth="quick"}
:::
::::

::::example{#ex-exact-or-multiple view="row" level="medium" title="Exactly 3, or a multiple of 3" adds="a language with more strings can need fewer states" depth="quick"}
Over $\{a\}$, compare $\{aaa\}$ with “length divisible by 3”. Which one needs more states in an NFA?

:::step{why="For exactly 3 the machine must not come back to a place."}
A chain: 0, 1, 2, 3. That is 4 states.
:::

:::step{why="For a multiple of 3, after three symbols it may be back at the start."}
A ring of 3 states.
:::

:::answer
The one with a **single** string: 4 states against 3.
:::

:::machine{#fig-ex-exact-or-multiple spec="toc-03-ex-exact-or-multiple" depth="quick"}
:::
::::

::::example{#ex-aa-or-bb view="row" level="gate" title="Prove that 4 is the minimum" adds="a full lower-bound proof with four cuts" depth="quick"}
L is the set of strings over $\{a, b\}$ that contain `aa` or `bb`. An NFA with 4 states exists: wait, saw a, saw b, done. Can 3 be enough?

:::step{why="Each pair is an accepted string cut in two: `aa`, `aa`, `bb`, `aa`."}
(ε, aa), (a, a), (b, b), (aa, ε)
:::

:::step{why="If two cuts shared a state, their halves could be mixed. Check one mix for every two cuts."}
a with b gives `ab`, ε with a or b gives one symbol, and ε with ε gives ε: all rejected.
:::

:::step{why="The last pair is mixed with a and with b as well."}
a·ε = `a` and b·ε = `b`: rejected.
:::

:::answer
No. Four cuts that cannot share a state force 4 states.
:::

:::machine{#fig-ex-aa-or-bb spec="toc-03-ex-aa-or-bb" depth="quick"}
:::
::::

:::pyq{id="cse-2010-cs-41" view="row" title="All substrings of w" tests="fig-sub" depth="quick"}
:::
:::practice{id="nx-toc-03-01-q07" view="row" title="Substrings of a given string" depth="quick"}
:::

## Now build one

Remember the three moves: wait, guess, check. If you catch yourself drawing an arrow for a wrong symbol, leave it out.

Pick any set of targets in each cell. If the machine is wrong, you get the shortest string it gets
wrong.

:::machine{#try-nfa spec="toc-03-try-nfa" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Run an NFA as **one set** of live states. An empty set means reject.
- Accept: one run succeeds. Reject: every run fails.
- Design: wait, guess, check. Pattern of length $n$: $n + 1$ states.
- Language: name the guess, then ask which strings allow it.
- Swapping the rings complements a complete DFA only.
- Longest string of length $n$ in a finite language: at least $n + 1$ states.
:::

Next: [arrows that read nothing](lesson:epsilon-nfa).
