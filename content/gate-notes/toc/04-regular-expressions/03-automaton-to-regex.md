---
id: automaton-to-regex
subject: toc
chapter: regular-expressions
title: From a machine to an expression
order: 3
prerequisites: [regex, dfa]
pyq_topics: [toc/regular]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every expression, count and machine is worked out by _checks/toc/ch04_lessons.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch04_pyqs.py."
  - "State elimination: Sipser, section 1.3. The rule for X = PX + Q: Arden, Delayed-logic and finite-state machines, 1961."
updated: "2026-12-22"
---

A bus line goes from Home over Market to School, and some buses go round the Market twice. Now the Market stop is closed. Everyone who used it must still get where they want to go. What do you write
on the new direct line?

:::why{#why-automaton-to-regex}
- **The problem:** you have a machine and want to **say** in one line what it accepts, to send it, to search with it, or to compare it with four options.
- **The obvious way:** write down all ways from the start to a double ring.
- **Where it hurts:** as soon as there is a loop, there are infinitely many ways.
- **The idea:** make the machine smaller, one state at a time. Before a state goes, write everything that passed through it onto a direct arrow, loops included. At the end one arrow is left, and it carries the answer.
:::

:::viz{#story-bus-viz spec="toc-04-story-bus" mode="animate"}
:::

:::terms{#terms-automaton-to-regex}
- **Eliminate a state:** remove it and repair all ways that went through it.
- **Way in, way out:** an arrow from another state into it, an arrow from it to another state.
- **Loop:** an arrow from a state to itself. You may use it any number of times, so it gets a star.
- **Equation for a state:** one line that says which strings lead from this state to a yes.
- **Substitute:** put the right side of one equation into another.
:::

:::world{#world-automaton-to-regex}
- **The proof behind the topic:** together with the last lesson this shows that machines and expressions describe exactly the same languages. Neither is stronger.
- **Finding the shortest ways:** the same idea, “every way from i to j, with or without passing k”, finds shortest paths between all towns on a map.
- **Reading somebody's state diagram:** one line is easier to check against the rule you had in mind.
:::

## Remove the states

**Picture it:** the bus company closes a stop. For each pair “came from here, went on to there” it opens a direct line. If buses could circle at the stop, the direct line must allow that too.

**Spot it:** a drawn DFA or NFA, and “which regular expression describes its language?”

Put whole expressions on the arrows. To remove a state, look at **every way in and every way out**. Each
pair becomes one new arrow: in, then the loop with a star, then out.

**One state by hand:** A goes to B on a, B has a loop on b, B goes to C on c. Which strings lead from A to C?

- Straight through: `ac`. Round the loop once: `abc`. Twice: `abbc`.
- All of them in one: $ab^*c$. This goes on the new arrow from A to C, and B is gone.

:::regex{#fig-remove spec="toc-04-remove" depth="quick"}
:::

**Rule:** the new arrow is $R_{in}\,(R_{loop})^*\,R_{out}$. If an arrow is already there, join them
with $+$.

:::trap{#trap-order title="Two right answers can look different" depth="quick"}
Another order of removing gives another expression for the same language. If yours is not among the
options, do not start again. Test the options with short strings.
:::

::::example{#ex-remove level="medium" title="A state with a loop on the way" depth="quick"}
Start A goes to B on 1. B has a loop on 0, returns to A on 1, and goes to the accepting state C on 0.
Nothing leaves C. Write the expression.

:::step{why="B has one way in and two ways out, so removing it makes two arrows."}
A to A: $10^*1$. A to C: $10^*0$.
:::

:::step{why="A now has a loop, which may be used any number of times before leaving."}
Loop with a star, then the way out.
:::

:::answer
$(10^*1)^*10^*0$
:::
::::

:::trick{#trick-two-states title="One formula for two states" depth="quick"}
Start A has loop r and goes to B on s. B has loop t and goes back on u. If B accepts: $(r+st^*u)^*st^*$. If A accepts: $(r+st^*u)^*$.

- **Works when:** two states are left and one accepts.
- **Fails when:** both accept. Then the answer is $(r+st^*u)^*(\varepsilon+st^*)$.
- **Example:** an odd number of 1s: $(0+10^*1)^*10^*$.
:::

::::example{#ex-remove-once view="row" level="easy" title="No way back" adds="no way back means no outer star" depth="quick"}
A loops on b and goes to B on a. B accepts and loops on a and b. Write the expression.

:::step{why="There is no arrow from B to A, so the path is a straight line."}
Loop at A, the arrow, loop at B.
:::

:::step{why="A loop may be used any number of times, so it is a star."}
$b^*$, then a, then $(a+b)^*$.
:::

:::answer
$b^*a(a+b)^*$: contains an a.
:::

:::regex{#fig-remove-once spec="toc-04-ex-remove-once" depth="quick"}
:::
::::

::::example{#ex-remove-back view="row" level="medium" title="There and back" adds="the round trip becomes the loop of the start" depth="quick"}
A loops on b and goes to B on a. B loops on a and goes back to A on b. B accepts. Write the expression.

:::step{why="A round trip from A to A is the loop, or out and back."}
$b + aa^*b$
:::

:::step{why="After the round trips, one a leads to B, and the loop there adds more a's."}
$aa^*$
:::

:::answer
$(b+aa^*b)^*aa^*$, which is the same as $(a+b)^*a$.
:::

:::regex{#fig-remove-back spec="toc-04-ex-remove-back" depth="quick"}
:::
::::

::::example{#ex-remove-even view="row" level="medium" title="Two arrows between the same states" adds="parallel arrows join with + first" depth="quick"}
A goes to B on a and b, and B goes back to A on a and b. A is the start and accepts. Write the expression.

:::step{why="Two arrows between the same two states are one arrow with $+$."}
A to B: $a+b$. B to A: $a+b$.
:::

:::step{why="Removing B leaves one loop at A."}
$(a+b)(a+b)$
:::

:::answer
$((a+b)(a+b))^*$: all strings of even length.
:::

:::regex{#fig-remove-even spec="toc-04-ex-remove-even" depth="quick"}
:::
::::

::::example{#ex-remove-ring view="row" level="gate" title="A ring of three" adds="a round trip through two other states" depth="quick"}
Three states in a ring: a goes to the next one, b stays. The start accepts. Write the expression.

:::step{why="The round trip goes through both other states, and each has a loop on b."}
a, then b's, then a, then b's, then a.
:::

:::step{why="The start has its own loop on b as well."}
One trip is $b + ab^*ab^*a$.
:::

:::answer
$(b+ab^*ab^*a)^*$: the number of a's is divisible by 3.
:::

:::regex{#fig-remove-ring spec="toc-04-ex-remove-ring" depth="quick"}
:::
::::

::::example{#ex-remove-two-ways view="row" level="gate" title="A detour and a direct way" adds="a new arrow meets an old one" depth="quick"}
A goes to C on b, and to B on a. B loops on b and goes to C on a. C accepts and has no arrows. Write the expression.

:::step{why="Removing B makes a new arrow from A to C, and one is already there."}
New: $ab^*a$. Old: b.
:::

:::step{why="Two ways between the same states are a union."}
$b + ab^*a$
:::

:::answer
$b+ab^*a$. There is no star over the whole, because nothing leaves C.
:::

:::regex{#fig-remove-two-ways spec="toc-04-ex-remove-two-ways" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-31" view="row" title="Five states and ε-arrows" tests="fig-remove" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-12" view="row" title="One loop inside another" tests="ex-remove" depth="quick"}
:::
:::pyq{id="cse-2023-cs-4" view="row" title="Four states, one of them dead" tests="fig-remove" depth="quick"}
:::
:::pyq{id="cse-2022-cs-2" view="row" title="Two ways round the start" tests="ex-remove" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-36" view="row" title="Which of three expressions?" tests="trap-order" depth="quick"}
:::
:::pyq{id="cse-2008-cs-52" view="row" title="Match four NFAs" tests="ex-remove" depth="quick"}
:::
:::pyq{id="cse-2007-cs-74" view="row" title="States that can be merged" tests="fig-remove" depth="quick"}
:::
:::pyq{id="cse-1994-a-2-10" view="row" title="Two states and a dead one" tests="fig-remove" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q01" view="row" title="Three states from a table" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q02" view="row" title="Two accepting states" depth="quick"}
:::

## Expressions for “does not contain”

**Picture it:** “everybody except those with a red ticket.” To describe the others directly is hard. It is easier to sort all people at the door first, and then to choose the other group.

**Spot it:** “all strings that do **not** contain…”, and options without any obvious pattern.

An expression has no “not”. A DFA has: **swap accepting and other states**, then go back to an expression.

:::regex{#fig-avoid spec="toc-04-avoid" depth="quick"}
:::

::::example{#ex-avoid level="gate" title="Never abb" depth="quick"}
Write an expression for all strings over $\{a,b\}$ without `abb`.

:::step{why="In the DFA that finds `abb`, the swap makes the state that found it dead."}
States: no a yet, latest is a, latest is `ab`. All three accept.
:::

:::step{why="Before the first a, b's are free. After it, an a may bring at most one b."}
First $b^*$, then blocks a and `ab` in any order.
:::

:::answer
$b^*(a+ab)^*$. Test: `ab`, `bba` and `aba` are in, `abb` is out.
:::
::::

:::trick{#trick-short-runs title="Forbid a run of one symbol" depth="quick"}
If k a's in a row are forbidden, let each b close a run of at most $k-1$ a's. Put a last run without a b at the end.

- **Works when:** the forbidden word is one symbol repeated.
- **Fails when:** the word is mixed. “No `ab`” is not about runs: the answer is $b^*a^*$, and `aa` is allowed.
- **Example:** no `aaa`: $(b+ab+aab)^*(\varepsilon+a+aa)$.
:::

::::example{#ex-avoid-double view="row" level="easy" title="No bb" adds="a forbidden pair becomes a block and a loose end" depth="quick"}
Write an expression for all strings over $\{a,b\}$ without `bb`.

:::step{why="In the DFA that finds `bb`, the swap makes the state that found it dead."}
Two states are left: latest is not b, latest is b.
:::

:::step{why="A b is followed by an a, or it is the last symbol."}
Blocks a and `ba`, then perhaps one b.
:::

:::answer
$(a+ba)^*(\varepsilon+b)$
:::

:::regex{#fig-avoid-double spec="toc-04-ex-avoid-double" depth="quick"}
:::
::::

::::example{#ex-avoid-start view="row" level="medium" title="Does not start with ab" adds="escape early, then everything is free" depth="quick"}
Write an expression for all strings over $\{a,b\}$ that do not start with `ab`.

:::step{why="The first two symbols alone decide whether a string starts with `ab`."}
Stop early: $\varepsilon$ or a. Or begin with b, or with `aa`.
:::

:::step{why="After the escape everything is allowed."}
$(a+b)^*$ behind b and behind `aa`.
:::

:::answer
$\varepsilon + a + (b+aa)(a+b)^*$
:::

:::regex{#fig-avoid-start spec="toc-04-ex-avoid-start" depth="quick"}
:::
::::

::::example{#ex-avoid-end view="row" level="gate" title="Does not end in ab" adds="after the swap no state is dead" depth="quick"}
Write an expression for all strings over $\{a,b\}$ that do not end in `ab`.

:::step{why="Here no state is dead. After the swap two states accept."}
The string so far ends in a, or it ends in neither a nor `ab`.
:::

:::step{why="The last two symbols decide, and a string shorter than two is always allowed."}
Ends in a, ends in `bb`, or is too short: $\varepsilon$ or b.
:::

:::answer
$\varepsilon + b + (a+b)^*(a+bb)$
:::

:::regex{#fig-avoid-end spec="toc-04-ex-avoid-end" depth="quick"}
:::
::::

::::example{#ex-avoid-aba view="row" level="gate" title="No aba" adds="a forbidden word with a danger in the middle" depth="quick"}
Write an expression for all strings over $\{a,b\}$ without `aba`.

:::step{why="After some a's, a single b is dangerous: an a may not follow it."}
A group of a's is followed by at least two b's, or it is near the end.
:::

:::step{why="One full round is a lone b, or a's and two b's."}
$b + aa^*bb$
:::

:::step{why="At the end the last group may have no b or one b."}
$\varepsilon + aa^*(\varepsilon+b)$
:::

:::answer
$(b+aa^*bb)^*(\varepsilon+aa^*(\varepsilon+b))$. Test: `abba` is in, `aba` is out.
:::

:::regex{#fig-avoid-aba spec="toc-04-ex-avoid-aba" depth="quick"}
:::
::::

:::practice{id="nx-toc-04-03-q06" view="row" title="No aa and no bb" depth="quick"}
:::

## Solve the equations

**Picture it:** you stand in a room and ask: “what do I still have to do from here to get out?” The answer: “take door a and do what remains from the next room”, or “I am out already”. Each room gives one such sentence.

**Spot it:** $X_0 = 1X_1$ and similar lines, or “the strings generated by each non-terminal”.

Write one equation for each state: every arrow gives **symbol, then the next state**, and an accepting
state adds $\varepsilon$. When a state stands on both sides, use Arden's rule. Then substitute.

**Why the rule is true, on a small case.** Take $X = aX + b$. It says: a string of X is a b, or it is an a followed by a string of X.

- So `b` is in X. Then `ab` is in X, because it is an a followed by `b`.
- Then `aab`, then `aaab`. Nothing else can appear. That is $a^*b$.

:::regex{#fig-equations spec="toc-04-equations" depth="quick"}
:::

**Rule (Arden):** $X = PX + Q$ has the one solution $X = P^*Q$, if $P$ does not contain $\varepsilon$.

:::trap{#trap-arden title="Look at the side of X" depth="quick"}
For $X = XP + Q$ the answer is $X = QP^*$. The star stands where the $X$ stood.
:::

::::example{#ex-equations level="medium" title="Two equations" depth="quick"}
Solve $X = aX + bY$ and $Y = aY + \varepsilon$.

:::step{why="Y uses only itself, so the rule fits at once."}
$Y = a^*\varepsilon = a^*$
:::

:::step{why="With Y put in, the first equation has the shape of the rule."}
$X = aX + ba^*$, so $P = a$ and $Q = ba^*$.
:::

:::answer
$X = a^*ba^*$: exactly one b.
:::
::::

:::trick{#trick-put-in title="Put the option into the equation" depth="quick"}
For $X = PX+Q$, a right option contains the strings of Q. Put a string of P in front of one of its strings, and it must still be inside.

- **Works when:** you use it to drop options.
- **Fails when:** the option is too large. For $X = aX+b$, $(a+b)^*$ passes both tests, but the answer is $a^*b$.
- **Example:** for $X = 0X+11$ drop $0^*1$: it does not make `11`.
:::

:::proof{#proof-arden of="Arden's rule" depth="deep"}
$P^*Q$ is a solution, because $P(P^*Q) + Q = (PP^*+\varepsilon)Q = P^*Q$. Now let $X$ be any solution
and $w \in X$ of length $n$. Replace $X$ by $PX+Q$ again and again, $n+1$ times. Then $w$ is in
$P^{n+1}X$ or in $P^iQ$ for some $i \le n$. Every string of $P$ has length at least 1, so strings of
$P^{n+1}X$ are longer than $n$. So $w \in P^*Q$. In the same way $P^iQ \subseteq X$ for every $i$.
:::

::::example{#ex-eq-one view="row" level="easy" title="One line" adds="the shortest use of the rule, with its check" depth="quick"}
Solve $X = aX + b$.

:::step{why="The machine loops on a and leaves with b."}
$P = a$ and $Q = b$.
:::

:::step{why="The loop gets the star, and the way out comes last."}
$X = P^*Q$
:::

:::answer
$X = a^*b$. Check: $a \cdot a^*b + b = a^*b$.
:::

:::regex{#fig-eq-one spec="toc-04-ex-eq-one" depth="quick"}
:::
::::

::::example{#ex-eq-longer view="row" level="medium" title="A trip through Y" adds="the loop P can be a whole trip" depth="quick"}
Solve $X = aY + b$ and $Y = bX$.

:::step{why="Y is $bX$, so $aY$ becomes $abX$."}
$X = abX + b$
:::

:::step{why="The loop is now a whole trip `ab`, not one symbol."}
$P = ab$ and $Q = b$.
:::

:::answer
$X = (ab)^*b$. It makes `b`, `abb` and `ababb`.
:::

:::regex{#fig-eq-longer spec="toc-04-ex-eq-longer" depth="quick"}
:::
::::

::::example{#ex-eq-two-loops view="row" level="gate" title="Both lines call each other" adds="two lines that call each other" depth="quick"}
Solve $X = aX + bY$ and $Y = aX + bY + \varepsilon$.

:::step{why="In the second line the loop of Y is b, and the rest is $aX + \varepsilon$."}
$Y = b^*(aX+\varepsilon)$
:::

:::step{why="With Y put in, the terms with X join into one loop."}
$X = (a + bb^*a)X + bb^*$
:::

:::step{why="X stands on both sides again, so the rule fits once more."}
$X = (a+bb^*a)^*bb^*$
:::

:::answer
$X = (a+bb^*a)^*bb^*$: all strings that end with b.
:::

:::regex{#fig-eq-two-loops spec="toc-04-ex-eq-two-loops" depth="quick"}
:::
::::

:::pyq{id="cse-2015-2-cs-35" view="row" title="Three sets, three equations" tests="ex-equations,fig-equations" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q03" view="row" title="Solve for X" depth="quick"}
:::

## Divisible by a number

**Picture it:** a round trip on a clock with the marks 0, 1 and 2. You start at 0. A number is divisible by 3 if you come home to 0. So the expression describes all possible trips from 0 back to 0.

**Spot it:** “binary numbers divisible by three” and expressions as options.

Draw the remainder machine first. Reading a bit $b$ takes remainder $r$ to $2r + b$. Then remove the
states and keep the start state for last, so the answer is one big star.

:::regex{#fig-divisible spec="toc-04-divisible" depth="quick"}
:::

::::example{#ex-divisible level="gate" title="Test the options with numbers" depth="quick"}
Can $(0 + 1(01^*0)^*1)^*$ make 9 and 21, which are divisible by 3?

:::step{why="Each trip leaves remainder 0 and comes back, so the cuts are where the remainder is 0."}
9 is `1001`: 1, then `00`, then 1. One trip.
:::

:::step{why="The trip through remainder 2 is 01*0. It can be repeated or have 1s in the middle."}
21 is `10101`: 1, then `010`, then 1. One trip.
:::

:::answer
Yes. To reject an option, find one multiple of 3 that it cannot make, or one other number that it makes.
:::
::::

:::trick{#trick-last-bits title="Powers of 2: only the last bits count" depth="quick"}
A binary number is divisible by $2^k$ when its last k bits are 0. No remainder machine is needed.

- **Works when:** the divisor is 2, 4, 8, and so on.
- **Fails when:** it is not a power of 2. `110` is divisible by 6 and `10` is not, but both end in `10`.
- **Example:** divisible by 8: $(0+1)^*000+00+0$.
:::

:::trick{#trick-odd-even title="Divisible by 3 without dividing" depth="quick"}
Count the 1s at the odd places and at the even places. The number is divisible by 3 when the two counts differ by 0, 3, 6, and so on.

- **Works when:** the number is binary and the divisor is 3.
- **Fails when:** the divisor changes. 5 is `101` with counts 2 and 0, and 2 is not divisible by 5.
- **Example:** `10101` has counts 3 and 0, so it is divisible: 21.
:::

::::example{#ex-div-even view="row" level="easy" title="Divisible by 2" adds="for 2, the last bit is the remainder" depth="quick"}
Write an expression for the binary numbers divisible by 2, with $\varepsilon$ as 0.

:::step{why="Reading bit b takes remainder r to $2r+b$, and $2r$ has remainder 0."}
The new remainder is the last bit.
:::

:::step{why="Remainder 0 means that nothing was read, or that the last bit is 0."}
$\varepsilon$ or $(0+1)^*0$
:::

:::answer
$\varepsilon + (0+1)^*0$. Removing states gives $(0+11^*0)^*$, which is the same.
:::

:::regex{#fig-div-even spec="toc-04-ex-div-even" depth="quick"}
:::
::::

::::example{#ex-div-length view="row" level="medium" title="A length divisible by 3" adds="a length as a ring, over two symbols" depth="quick"}
Write an expression for all strings over $\{a,b\}$ whose length is divisible by 3.

:::step{why="Every symbol moves one step round a ring of three."}
The arrows carry $a+b$.
:::

:::step{why="One trip round the ring is three free symbols."}
$(a+b)(a+b)(a+b)$
:::

:::answer
$((a+b)(a+b)(a+b))^*$
:::

:::regex{#fig-div-length spec="toc-04-ex-div-length" depth="quick"}
:::
::::

::::example{#ex-div-remainder-two view="row" level="gate" title="Remainder 2" adds="only the accepting state moves" depth="quick"}
Write an expression for the binary numbers with remainder 2 when divided by 3.

:::step{why="Same machine as for “divisible by 3”. Only the accepting state moves."}
Come back to remainder 0 as often as you like: $(0+1(01^*0)^*1)^*$.
:::

:::step{why="1 leads to remainder 1, round trips stay there, and 0 leads to remainder 2."}
$1(01^*0)^*\,0$, and then the loop $1^*$ at remainder 2.
:::

:::answer
$(0+1(01^*0)^*1)^*1(01^*0)^*01^*$. It makes `10`, `101` and `1000`: 2, 5 and 8.
:::

:::regex{#fig-div-remainder-two spec="toc-04-ex-div-remainder-two" depth="quick"}
:::
::::

::::example{#ex-div-ternary view="row" level="gate" title="Another base" adds="the same method in base 3" depth="quick"}
Numbers are written in base 3 with the digits 0, 1, 2. Write an expression for the even ones, with $\varepsilon$ as 0.

:::step{why="Digit d takes remainder r to $3r+d$. Modulo 2 that is $r+d$."}
0 and 2 keep the remainder, and 1 changes it.
:::

:::step{why="The number is even when it has an even number of 1s."}
Remove the odd state: $1(0+2)^*1$ is one trip.
:::

:::answer
$(0+2+1(0+2)^*1)^*$. For example `11` is 4 and `12` is 5.
:::

:::regex{#fig-div-ternary spec="toc-04-ex-div-ternary" depth="quick"}
:::
::::

:::pyq{id="cse-2021-2-cs-47" view="row" title="Which ones are divisible by 3?" tests="fig-divisible,ex-divisible" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q04" view="row" title="Remainder 1 instead of 0" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q05" view="row" title="Divisible by 4" depth="quick"}
:::

## Now write one

Close the least connected state first. It has few ways in and out, and you write less.

Your answer may look different from ours and still be right. It is compared as a language.

:::regex{#try-expression spec="toc-04-try-from-machine" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- New start, new end, then remove states. Leave dead states out from the beginning.
- One new arrow for every way in and out: $R_{in}(R_{loop})^*R_{out}$.
- Several accepting states: $\varepsilon$-arrows to one new end.
- “Does not contain”: DFA, swap accepting states, then the expression.
- Equations: symbol then next state, and $\varepsilon$ if the state accepts.
- $X = PX + Q$ gives $P^*Q$. $X = XP + Q$ gives $QP^*$. $P$ must not contain $\varepsilon$.
- Divisibility: remainders are states, and remainder 0 goes last.
:::

Next: [write the same languages with grammars](lesson:regular-grammars).
