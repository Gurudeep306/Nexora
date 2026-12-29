---
id: safe-queries
subject: dbms
chapter: relational-calculus
title: "Domain calculus and safe queries"
order: 3
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch05_lessons.py, ch05_tricks.py and ch05_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch05_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational calculus, domain calculus, safe expressions)."
updated: "2026-12-26"
---

“Give me all phone numbers that are **not** in our list.” The sentence is correct, and nobody can answer it. The list has 500 entries, and the numbers outside it have no end. A formula can ask for something like this without anybody noticing. Which formulas may a database accept?

:::why{#why}
- **The problem:** A calculus query only describes. It can describe an answer without end.
- **The obvious way:** Forbid $\neg$ and $\forall$.
- **Where it hurts:** Then “passengers without a booking” is forbidden too, although its answer is a short list.
- **The idea:** Do not ask which signs a query uses. Ask where the values of its answer can come **from**.
:::

:::terms{#terms}
- **Domain variable:** A letter for one **value**, not for a row.
- **Atom:** $\langle i, n, c\rangle \in passenger$: these three values, in this order, are a row.
- **Active domain:** All values that stand in the tables or in the query itself.
- **Safe:** The answer uses only values of the active domain. So it always ends.
:::

## One letter for each column

Domain calculus takes a row apart. Each column gets its own letter, and only the **position** says which column it is.

:::machine{#fig-dom-letters spec="dbms-05-dom-letters" depth="quick"}
:::

- $n$ stands second in the atom, and $name$ is the second column.
- A value may stand in place of a letter: that is a selection.
- Letters that are not shown need an $\exists$, also when they are never used again.
- What stands in front of the bar may be in any order.

## An answer without end

No table changes in this figure. Only the world gets larger: one new number after another.

:::machine{#fig-safe-grow spec="dbms-05-safe-grow" depth="quick"}
:::

The first query notices each of them, because it asks the world. The second one asks the table $s$ and only takes away. Both contain a $\neg$.

:::intuition{#picture title="Keep this picture" depth="quick"}
A shopping list and a shop. “Everything on the list that is not milk” ends. “Everything that is not on the list” means the whole world. $\neg$ is harmless when a finite list stands in front of it.
:::

:::world{#world}
- **SQL:** Every query starts from tables in FROM. That is why plain SQL cannot be unsafe.
- **Forms:** Query-by-example, a grid in which you fill in values and letters, is domain calculus. Microsoft Access has such a grid.
- **Rule languages:** Datalog systems refuse a rule if a variable of its head is not tied in its body.
:::

## From letters to a join

**Picture it:** two forms lie on the desk. In the first, the box “id” has the letter $i$. In the second, the box “passenger” has the letter $i$ too. Nobody has written an equality. The same letter in two boxes **is** the equality.

:::machine{#fig-dom-tie spec="dbms-05-dom-tie" depth="quick"}
:::

:::note{#rule-letters title="Rule: read the positions" depth="quick"}
1. Write the column names over the letters of each atom.
2. A letter in two atoms: an equality, the **join** condition.
3. A value, or a letter with a comparison: the **selection**.
4. A letter in front of the bar: the **projection**.
:::

::::example{#ex-positions level="medium" title="From letters to algebra" depth="quick"}
$R(P, Q)$ and $S(X, Y)$. What is $\{\langle u\rangle \mid \exists v\,\exists w\,(\langle u, v\rangle \in R \wedge \langle w, v\rangle \in S)\}$ in algebra?


:::step{why="$v$ is the second place of $R$."}
$v = R.Q$
:::

:::step{why="$v$ is the second place of $S$."}
$v = S.Y$
:::

:::step{why="$u$ is the first place of $R$ and is shown."}
$\pi_{P}$
:::

:::answer
$\pi_{P}(R \bowtie_{R.Q = S.Y} S)$
:::
::::

**Spot it:** angle brackets, a schema such as $R(P, Q)$, and four options that differ only in the join condition.

:::trick{#trick-twice title="Find the letter that stands twice" depth="quick"}
Look only at the letter that both atoms share. Its two positions are the join condition. Cross out the rest.


- **Works when:** exactly one letter is shared.
- **Fails when:** a letter stands twice in **one** atom. Then it is a selection such as $P = Q$.
- **Example:** $\langle u, v\rangle \in R$, $\langle v, w\rangle \in S$: second of $R$ equals first of $S$.
:::

::::example{#ex-other-column view="row" level="easy" title="One place further" adds="the position decides, not the letter" depth="quick"}
$R = \{(1, 2), (3, 4)\}$, $S = \{(2, 9), (8, 4)\}$. Which $u$ come out with $\langle v, w\rangle \in S$, and which with $\langle w, v\rangle \in S$?


:::step{why="$v$ must be a first value of $S$."}
2 is one, so $u = 1$.
:::

:::step{why="$v$ must be a second value of $S$."}
4 is one, so $u = 3$.
:::

:::answer
$\{1\}$ and $\{3\}$
:::

:::machine{#fig-dom-x-back spec="dbms-05-dom-x-back" depth="quick"}
:::
::::

::::example{#ex-same-letter view="row" level="medium" title="One letter twice in one atom" adds="a selection hides in a repeated letter" depth="quick"}
What is $\{\langle u\rangle \mid \langle u, u\rangle \in R\}$ for $R(P, Q) = \{(1, 1), (1, 2), (3, 3)\}$?


:::step{why="Both columns must hold the same value."}
$\sigma_{P = Q}(R)$ keeps $(1, 1)$ and $(3, 3)$.
:::

:::step{why="One of the two columns is shown."}
$\pi_{P}$
:::

:::answer
$\{1, 3\}$, in algebra $\pi_{P}(\sigma_{P = Q}(R))$.
:::

:::machine{#fig-dom-x-same spec="dbms-05-dom-x-same" depth="quick"}
:::
::::

::::example{#ex-three-atoms view="row" level="gate" title="A chain of three" adds="each shared letter is one join" depth="quick"}
$E(a, b)$ are the arrows of a graph. What does $\{\langle x, y\rangle \mid \exists u\,\exists v\,(\langle x, u\rangle \in E \wedge \langle u, v\rangle \in E \wedge \langle v, y\rangle \in E)\}$ say?


:::step{why="$u$ ties the first arrow to the second, $v$ the second to the third."}
Two joins of $E$ with itself.
:::

:::step{why="$x$ is the start and $y$ the end."}
Both are shown.
:::

:::answer
**Pairs that are connected by a path of exactly three arrows.**
:::
::::

:::pyq{id="cse-2026-1-cs-33" view="row" title="Two atoms and a shared letter" tests="trick-twice,rule-letters" depth="quick"}
:::

:::practice{id="nx-dbms-05-03-q01" view="row" title="Which join is it?" depth="quick"}
:::
:::practice{id="nx-dbms-05-03-q06" view="row" title="Count the pairs" depth="quick"}
:::

## Is it safe?

**Picture it:** ask each column of the answer: from which list does your value come? If every column can point at a table, the answer ends. If one can only say “not this one” or “larger than that”, it does not.

:::machine{#fig-safe-column spec="dbms-05-safe-column" depth="quick"}
:::

:::note{#rule-tied title="Rule: every column of the answer needs a tie" depth="quick"}
A column is tied by standing in a table, or by $=$ with a tied value or a constant.
- $\ne, <, >$ and $\neg$ tie nothing.
- Behind $\vee$, **both** sides must tie it.

Then the answer is finite, whatever the tables hold.
:::

::::example{#ex-three-queries level="medium" title="Safe or not?" depth="quick"}
(1) $\{t \mid t \in r \wedge \neg(t \in s)\}$, (2) $\{t \mid \neg(t \in r) \wedge \neg(t \in s)\}$, (3) $\{t \mid \exists u \in r\,(t.A = u.A) \wedge \neg\exists v \in s\,(t.A = v.A)\}$.


:::step{why="In (1), $t$ stands in $r$."}
Safe.
:::

:::step{why="In (2), only two “nots” speak about $t$."}
Not safe.
:::

:::step{why="In (3), $t.A$ is equal to a value of $r$."}
Safe.
:::

:::answer
**(1) and (3) are safe.** Both are the difference $r - s$.
:::
::::

**Spot it:** “which of the following is not safe?”, often with a lonely $\neg(t \in r)$ among the options.

:::trick{#trick-point title="Point at the list" depth="quick"}
For each column of the result, put your finger on the table that it comes from. No table under the finger: not safe.


- **Works when:** the query has $\neg$ or $\forall$ somewhere and looks dangerous.
- **Fails when:** the bound variables. They run over tables, and that is fine. Only the free one must be tied.
- **Example:** $\{t \mid \neg(t \in R_1)\}$: nothing under the finger.
:::

::::example{#ex-or-side view="row" level="easy" title="Tied on one side only" adds="with ∨ the loose side is enough" depth="quick"}
Is $\{t \mid t \in r \vee \neg(t \in s)\}$ safe?


:::step{why="The left side takes $t$ from $r$."}
That side is tied.
:::

:::step{why="The right side takes everything that is not in $s$."}
That side is loose.
:::

:::answer
**Not safe.** With $\wedge$ instead of $\vee$ it would be.
:::

:::machine{#fig-safe-x-or spec="dbms-05-safe-x-or" depth="quick"}
:::
::::

::::example{#ex-above-all view="row" level="medium" title="Larger than all" adds="a comparison gives a border, not a list" depth="quick"}
Is $\{t \mid \forall u \in r\,(t.A > u.A)\}$ safe? And with $t \in r$ in front?


:::step{why="Every number above the largest one fits."}
Not safe.
:::

:::step{why="With $t \in r$ only values of $r$ are asked."}
Safe, but empty, since no value is larger than itself.
:::

:::answer
**Not safe, then safe.**
:::

:::machine{#fig-safe-x-every spec="dbms-05-safe-x-every" depth="quick"}
:::
::::

::::example{#ex-depends view="row" level="gate" title="It depends on the tables" adds="an empty condition lets everything in" depth="quick"}
Is $\{t \mid \forall u \in R_1\,(u.A = x \Rightarrow \exists s \in R_2\,(t.A = s.A \wedge s.A = u.A))\}$ safe?


:::step{why="If $R_1$ has a row with $x$, then $t.A = x$."}
For these tables the answer ends.
:::

:::step{why="If it has none, the $\forall$ is true for every $t$."}
Then everything is in the answer.
:::

:::answer
**Strictly not safe**, because safe means: for all tables. An exam may still look for the query that is unsafe always.
:::
::::

:::pyq{id="cse-2017-1-cs-41" view="row" title="Three queries on EMP and DEPT" tests="rule-tied,trick-point" depth="quick"}
:::
:::pyq{id="cse-2001-a-49" view="row" title="The lonely ¬" tests="trick-point,ex-depends" depth="quick"}
:::

In the 2017 question, read strictly, $t[DeptId]$ is tied only by $\ne$ in (I) and (II), as in the figure above. The official key counts them as safe, because all quantifiers run over tables. Know both.

:::practice{id="nx-dbms-05-03-q02" view="row" title="Point at the list" depth="quick"}
:::
:::practice{id="nx-dbms-05-03-q03" view="row" title="Which one never ends?" depth="quick"}
:::

## Which languages say the same?

**Picture it:** a dictionary between two languages. If every word of the first has a translation, whatever is said in the first can be said in the second. Algebra has only a few words. So you translate them one by one, and you are done.

:::machine{#fig-safe-mirror spec="dbms-05-safe-mirror" depth="quick"}
:::

:::note{#rule-codd title="Rule: Codd’s theorem" depth="quick"}
Relational algebra = **safe** tuple calculus = **safe** domain calculus.

Without the word “safe”, calculus says more: also questions that nobody can answer. A language that can say everything algebra can is called **relationally complete**.
:::

::::example{#ex-more-or-equal level="medium" title="One word decides" depth="quick"}
True or false? (1) Algebra has the same power as relational calculus. (2) Algebra has the same power as safe relational calculus.


:::step{why="$\{t \mid \neg(t \in r)\}$ is a calculus query, and no algebra expression returns it."}
(1) is false.
:::

:::step{why="Each operator has a safe formula, and each safe formula an expression."}
(2) is true.
:::

:::answer
**Only (2).**
:::
::::

**Spot it:** “expressive power”, “equally powerful”, “relationally complete”.

:::trick{#trick-safe-word title="Look for the word “safe”" depth="quick"}
With “safe” or “restricted to safe expressions”: all three are equal. Without it: calculus says more.


- **Works when:** the statement compares algebra with calculus.
- **Fails when:** it speaks about counting, sorting or “reachable”. None of the three can do that, safe or not.
- **Example:** “Algebra = calculus” is false, “algebra = safe calculus” is true.
:::

::::example{#ex-which-operator view="row" level="easy" title="Translate it back" adds="¬∃ with a tie is ▷" depth="quick"}
Which operator is $\{t \mid t \in r \wedge \neg\exists u \in s\,(u.B = t.B)\}$?


:::step{why="$u$ would be a partner with the same $B$."}
There must be none.
:::

:::answer
The antijoin $r \mathrel{▷} s$, or $r - \pi_{A, B}(r \bowtie s)$.
:::

:::machine{#fig-safe-x-join spec="dbms-05-safe-x-join" depth="quick"}
:::
::::

::::example{#ex-ring view="row" level="medium" title="Why three arrows are enough" adds="a circle of translations makes all equal" depth="quick"}
Algebra can be written in tuple calculus, that in domain calculus, and that in algebra. Why does tuple calculus say no more than algebra?


:::step{why="Go on along the ring from tuple calculus."}
Tuple, domain, algebra.
:::

:::step{why="What is said on the way is not lost."}
Each safe tuple query has an algebra expression.
:::

:::answer
**On a ring you get from everywhere to everywhere.** All three are equal.
:::

:::machine{#fig-safe-x-ring spec="dbms-05-safe-x-ring" depth="quick"}
:::
::::

::::example{#ex-sql-more view="row" level="gate" title="And SQL?" adds="grouping and recursion lie outside the ring" depth="quick"}
Is SQL exactly as powerful as algebra?


:::step{why="$\sigma, \pi, \times, \cup, -$ and $\rho$ can all be written in SQL."}
SQL is relationally complete.
:::

:::step{why="SQL also has SUM, GROUP BY, ORDER BY and WITH RECURSIVE."}
These have no counterpart in basic algebra.
:::

:::answer
**SQL says more.**
:::
::::

:::pyq{id="it-2006-cs-15" view="row" title="Three languages, one power" tests="rule-codd,ex-ring" depth="quick"}
:::
:::pyq{id="cse-2002-a-20" view="row" title="More, less or the same?" tests="trick-safe-word" depth="quick"}
:::

:::practice{id="nx-dbms-05-03-q04" view="row" title="True or false" depth="quick"}
:::
:::practice{id="nx-dbms-05-03-q05" view="row" title="How many are equal?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Domain calculus: one letter for each column, and the position counts.
- A letter in two atoms is the join condition.
- Safe: every value of the answer comes from the tables or from the query.
- $=$ and $\in$ tie a column. $\ne, <, >$ and $\neg$ do not.
- $\neg$ behind a finite list is harmless.
- Algebra, safe tuple calculus and safe domain calculus say the same.
- Counting and paths of any length are outside all three.
:::

Next: SQL, the language that grew out of both.
