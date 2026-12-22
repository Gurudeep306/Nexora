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

GATE asked for the expression of a machine in 2021, 2022, 2023 and twice in 2024. Two methods always work:
remove the states one by one, or write one equation for each state. Pick the one that needs less
writing, then check the options with short strings.

## Remove the states

**Spot it:** a drawn DFA or NFA, and “which regular expression describes its language?”

Put whole expressions on the arrows. To remove a state, look at **every way in and every way out**. Each
pair becomes one new arrow: in, then the loop with a star, then out.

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

:::step{why="A now has a loop. Go round it as often as you like, then leave."}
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

**Spot it:** “all strings that do **not** contain…”, and options without any obvious pattern.

An expression has no “not”. A DFA has: **swap accepting and other states**, then go back to an expression.

:::regex{#fig-avoid spec="toc-04-avoid" depth="quick"}
:::

::::example{#ex-avoid level="gate" title="Never abb" depth="quick"}
Write an expression for all strings over $\{a,b\}$ without `abb`.

:::step{why="Build the DFA that finds abb, and swap. The state that found it becomes dead."}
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

:::practice{id="nx-toc-04-03-q06" view="row" title="No aa and no bb" depth="quick"}
:::

## Solve the equations

**Spot it:** $X_0 = 1X_1$ and similar lines, or “the strings generated by each non-terminal”.

Write one equation for each state: every arrow gives **symbol, then the next state**, and an accepting
state adds $\varepsilon$. When a state stands on both sides, use Arden's rule. Then substitute.

:::regex{#fig-equations spec="toc-04-equations" depth="quick"}
:::

**Rule (Arden):** $X = PX + Q$ has the one solution $X = P^*Q$, if $P$ does not contain $\varepsilon$.

:::trap{#trap-arden title="Look at the side of X" depth="quick"}
For $X = XP + Q$ the answer is $X = QP^*$. The star stands where the $X$ stood.
:::

::::example{#ex-equations level="medium" title="Two equations" depth="quick"}
Solve $X = aX + bY$ and $Y = aY + \varepsilon$.

:::step{why="Start with an equation that uses only itself."}
$Y = a^*\varepsilon = a^*$
:::

:::step{why="Substitute, and the first equation has the same shape."}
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

:::pyq{id="cse-2015-2-cs-35" view="row" title="Three sets, three equations" tests="ex-equations,fig-equations" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q03" view="row" title="Solve for X" depth="quick"}
:::

## Divisible by a number

**Spot it:** “binary numbers divisible by three” and expressions as options.

Draw the remainder machine first. Reading a bit $b$ takes remainder $r$ to $2r + b$. Then remove the
states and keep the start state for last, so the answer is one big star.

:::regex{#fig-divisible spec="toc-04-divisible" depth="quick"}
:::

::::example{#ex-divisible level="gate" title="Test the options with numbers" depth="quick"}
Can $(0 + 1(01^*0)^*1)^*$ make 9 and 21, which are divisible by 3?

:::step{why="Each trip leaves remainder 0 and comes back. Cut the string where the remainder is 0."}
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

:::pyq{id="cse-2021-2-cs-47" view="row" title="Which ones are divisible by 3?" tests="fig-divisible,ex-divisible" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q04" view="row" title="Remainder 1 instead of 0" depth="quick"}
:::
:::practice{id="nx-toc-04-03-q05" view="row" title="Divisible by 4" depth="quick"}
:::

## Now write one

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
