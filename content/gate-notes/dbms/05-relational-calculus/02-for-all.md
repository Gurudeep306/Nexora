---
id: for-all
subject: dbms
chapter: relational-calculus
title: "“For all” in calculus"
order: 2
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch05_lessons.py, ch05_tricks.py and ch05_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch05_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational calculus, universal quantifier)."
updated: "2026-12-26"
---

“Whose bookings are **all** confirmed?” You look at Zoya, who has never booked anything. Is Zoya in the answer? Your feeling says no, logic says yes. The marks in questions with $\forall$ are lost exactly here.

:::why{#why}
- **The problem:** “Every”, “only” and “no one except” are sentences about all rows, and $\exists$ finds only one.
- **The obvious way:** Write $\forall b$, and behind it everything that should be true, joined with $\wedge$.
- **Where it hurts:** Then every booking in the table would have to belong to this one passenger.
- **The idea:** Say **if** it is theirs, **then** it is confirmed. And check it by looking for one case that breaks it.
:::

:::terms{#terms}
- **Counterexample:** One row that makes “for all” false.
- **$P \Rightarrow Q$:** If $P$, then $Q$. False only when $P$ is true and $Q$ is false.
- **Same as:** $P \Rightarrow Q$ is $\neg P \vee Q$. Questions like to print it that way.
- **De Morgan:** $\neg$ turns $\wedge$ into $\vee$, $\exists$ into $\forall$, and the other way round.
:::

## One counterexample is enough

“All trains cost at least 400” and “no train costs less than 400” are two ways to say one thing. Whoever checks them reads the same rows and stops at the same one.

:::machine{#fig-all-stop spec="dbms-05-all-stop" depth="quick"}
:::

- To show that “for all” is **false**, one row is enough.
- To show that it is **true**, you must see every row.
- With **no** row there is no counterexample. Then “for all” is true.

## Rows that do not matter

“Everybody who reports to $e$ is male” says nothing about people who report to somebody else. So the formula has to let them pass.

:::machine{#fig-all-imply spec="dbms-05-all-imply" depth="quick"}
:::

$$\forall x \in emp\,(x.boss = e.name \Rightarrow x.sex = m)$$

- The “if” part is false: the row does not matter, and the sentence stays true.
- The “if” part is true: now the “then” part decides.
- Asha has nobody below her. The “if” part is never true, and she is in the answer.

:::intuition{#picture title="Keep this picture" depth="quick"}
A teacher checks “everyone who sat the exam has signed”. Those who stayed at home are skipped. One missing signature is enough to stop. And if nobody came to the exam, the list is in order.
:::

:::world{#world}
- **SQL:** There is no word for $\forall$. You write `NOT EXISTS` with the counterexample inside, for every “for all” question.
- **Tests in programs:** “all” over an empty list is true, in Python as in logic.
- **Constraints:** “Every booking belongs to a passenger” is a $\forall$ that the database checks all the time.
:::

## Turning ∀ into ¬∃¬

**Picture it:** you have to prove that every seat in a coach is taken. You do not count the people. You walk through and look for an empty seat. No empty seat: every seat is taken. “All are” became “there is none that is not”.

:::machine{#fig-all-forms spec="dbms-05-all-forms" depth="quick"}
:::

:::note{#rule-turn title="Rule: two nots change the quantifier" depth="quick"}
$$\forall t \in r\,(P(t)) \;\equiv\; \neg\exists t \in r\,(\neg P(t))$$

$$\exists t \in r\,(P(t)) \;\equiv\; \neg\forall t \in r\,(\neg P(t))$$

The range $t \in r$ stays as it is. Only the test gets the $\neg$.
:::

::::example{#ex-push level="medium" title="Move the ¬ inside" depth="quick"}
Write $\neg\exists b \in booking\,(b.pid = p.pid \wedge b.status \ne CNF)$ with $\forall$.


:::step{why="$\neg\exists$ becomes $\forall$, and the $\neg$ moves inside."}
$\forall b\,(\neg(b.pid = p.pid \wedge b.status \ne CNF))$
:::

:::step{why="De Morgan: $\neg$ turns $\wedge$ into $\vee$."}
$b.pid \ne p.pid \vee b.status = CNF$
:::

:::step{why="$\neg P \vee Q$ is “if $P$, then $Q$”."}
$b.pid = p.pid \Rightarrow b.status = CNF$
:::

:::answer
$\forall b \in booking\,(b.pid = p.pid \Rightarrow b.status = CNF)$
:::
::::

**Spot it:** “which expressions are equivalent to $\forall t \in r\,(P(t))$?”, with $\neg$ in different places and $t \notin r$ as bait.

:::trick{#trick-two-nots title="Count the nots" depth="quick"}
$\forall$ to $\exists$ needs **two** nots: one in front, one inside. The range is never negated.


- **Works when:** only the quantifier changes between the options.
- **Fails when:** an option has $t \notin r$. It speaks about rows that are not in the table, and is never the same.
- **Example:** $\neg\exists t \in r\,(\neg P)$ has two. $\neg\exists t \in r\,(P)$ has one and says “nobody”.
:::

:::trick{#trick-wedge title="∀ goes with ⇒, ∃ goes with ∧" depth="quick"}
Behind $\forall$ the condition for the rows stands in front of a $\Rightarrow$. Behind $\exists$ it stands beside a $\wedge$.


- **Works when:** you write or check a formula with a condition on the rows.
- **Fails when:** the condition is already in the range, as in $\forall x \in cheap\,(\dots)$. Then no $\Rightarrow$ is needed for it.
- **Example:** $\forall b\,(own \wedge dear)$ asks that **all** bookings are your own.
:::

::::example{#ex-not-all view="row" level="easy" title="“Not all”" adds="¬∀ needs one counterexample" depth="quick"}
Asha has one booking, confirmed. Ravi has a confirmed and a cancelled one, Zoya none. For whom is $\neg\forall b \in booking\,(b.pid = p.pid \Rightarrow b.status = CNF)$ true?


:::step{why="“Not all” means that a counterexample exists."}
Ravi’s cancelled booking is one.
:::

:::step{why="Zoya has no row, so no counterexample."}
Zoya is not in.
:::

:::answer
**Only Ravi.** Somebody without rows passes “all” and fails “not all”.
:::

:::machine{#fig-all-x-not spec="dbms-05-all-x-not" depth="quick"}
:::
::::

::::example{#ex-false-both view="row" level="medium" title="Neither all nor nobody" adds="the two sentences can both be false" depth="quick"}
Two trains cost 540 and 1180. Are “all are under 600” and “none is under 600” true?


:::step{why="1180 is a counterexample."}
“All” is false.
:::

:::step{why="540 is under 600."}
“None” is false.
:::

:::answer
**Both are false.** So $\neg\exists(P)$ is not the opposite of $\forall(P)$. The opposite is $\exists(\neg P)$.
:::

:::machine{#fig-all-x-outside spec="dbms-05-all-x-outside" depth="quick"}
:::
::::

::::example{#ex-two-levels view="row" level="gate" title="A ¬ in front of two quantifiers" adds="it passes each quantifier and turns it" depth="quick"}
Write $\neg\forall c\,\exists e\,(P)$ without a $\neg$ in front.


:::step{why="The $\neg$ passes $\forall$ and turns it."}
$\exists c\,\neg\exists e\,(P)$
:::

:::step{why="It passes $\exists$ and turns that as well."}
$\exists c\,\forall e\,(\neg P)$
:::

:::answer
$\exists c\,\forall e\,(\neg P)$: “for some course, no enrolment fits”.
:::
::::

:::pyq{id="cse-2008-cs-15" view="row" title="Which one says “for all”?" tests="trick-two-nots,rule-turn" depth="quick"}
:::

:::practice{id="nx-dbms-05-02-q01" view="row" title="Say it without ∀" depth="quick"}
:::

## What does this ∀ query say?

**Picture it:** four passengers, three trains from Delhi. “On every train” means: point at any, and I show you a booking, each time another one if I like. If I had to choose **first**, one ticket would have to fit all three trains.

:::machine{#fig-all-every spec="dbms-05-all-every" depth="quick"}
:::

:::note{#rule-division title="Rule: “for every … there is”" depth="quick"}
$$\{\, x \mid x \in p \wedge \forall t \in s\,\big(\exists y \in r\,(y.x = x \wedge y.t = t)\big) \,\}$$

This is the division $r \div s$, but with all of $p$ as candidates. $\forall\exists$ and $\exists\forall$ are different sentences.
:::

::::example{#ex-translate level="medium" title="Two forms of one sentence" depth="quick"}
$employee(name, sex, boss)$. What does $\forall x\,[\neg employee(x) \vee x.boss \ne e.name \vee x.sex = male]$ say about $e$?


:::step{why="$\neg A \vee \neg B \vee C$ is “if $A$ and $B$, then $C$”."}
If $x$ is an employee and $e$ is the boss of $x$, then $x$ is male.
:::

:::step{why="A counterexample is a woman whose boss is $e$."}
There is none.
:::

:::answer
“$e$ has no **female** direct subordinate.” It does not say that there is a male one.
:::
::::

**Spot it:** a long chain of $\vee$ behind a $\forall$, and options such as “no male”, “no female”, “with a male”.

:::trick{#trick-build-counter title="Build the counterexample" depth="quick"}
Negate each part of the $\vee$-chain. All of them together describe the one row that is **forbidden**. The answer is “no such row”.


- **Works when:** the chain stands behind $\forall$.
- **Fails when:** the option says “has a …”. A $\forall$ never promises that a row exists.
- **Example:** $\neg emp(x) \vee x.boss \ne e \vee male$: forbidden is an employee, below $e$, not male.
:::

:::trick{#trick-empty-passes title="Who has nothing, passes" depth="quick"}
Test the options with somebody who has **no** rows. For $\forall$ this person is always in.


- **Works when:** one option says “at least one” and another says “no”.
- **Fails when:** the formula also has an $\exists$ beside it. Then the empty case is excluded.
- **Example:** A boss of nobody is in the answer “no female subordinates”.
:::

::::example{#ex-other-then view="row" level="easy" title="Turn the “then” round" adds="the forbidden row changes, the rest stays" depth="quick"}
What does $\forall x \in emp\,(x.boss = e.name \Rightarrow x.sex = f)$ say?


:::step{why="Forbidden is now a man below $e$."}
No direct subordinate is male.
:::

:::answer
“$e$ has no male direct subordinate.” Zoya has Ravi and Omar below her and is out.
:::

:::machine{#fig-all-x-boss spec="dbms-05-all-x-boss" depth="quick"}
:::
::::

::::example{#ex-with-division view="row" level="medium" title="The candidates differ" adds="÷ takes them from booking, calculus from passenger" depth="quick"}
Nobody has booked anything, and the list of trains is **empty** too. What do $booking \div train$ and the calculus query with $p \in passenger$ return?


:::step{why="$\div$ takes its candidates from $booking$, and that has no rows."}
The quotient is empty.
:::

:::step{why="“For every train” is true when there is no train."}
Each passenger passes.
:::

:::answer
**Nobody against everybody.** As long as there is a train, both give the same.
:::

:::machine{#fig-all-x-division spec="dbms-05-all-x-division" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="gate" title="Is ∃∀ stronger?" adds="one direction always holds" depth="quick"}
$F = \forall t\,\exists y\,(P)$ and $G = \exists y\,\forall t\,(P)$, both over tables with rows. Which one follows from the other?


:::step{why="$G$: one $y$ fits every $t$."}
Then each $t$ has a $y$, so $F$ is true.
:::

:::step{why="$F$: each $t$ may have its own $y$."}
$G$ can be false.
:::

:::answer
From $G$ follows $F$, not the other way round.
:::
::::

:::pyq{id="cse-2007-cs-60" view="row" title="Employees and their supervisor" tests="trick-build-counter,trick-empty-passes" depth="quick"}
:::

:::practice{id="nx-dbms-05-02-q02" view="row" title="Which sentence is it?" depth="quick"}
:::
:::practice{id="nx-dbms-05-02-q03" view="row" title="Check four statements" depth="quick"}
:::

## Counting inside calculus

**Picture it:** a school board wants “more than 35 percent passed”. For each school you count two piles: all entries, and those with a pass. If all exams lie in one pile, a good result in one can hide a bad one in another.

:::machine{#fig-all-share spec="dbms-05-all-share" depth="quick"}
:::

:::note{#rule-size title="Rule: a set inside a formula" depth="quick"}
$|\{\, x \mid x \in r \wedge x.g = t \wedge P(x) \,\}|$ counts the rows of the group $t$ that pass $P$.

Look at what is fixed inside the braces. What is **not** fixed is thrown together. This is $\gamma$, written as a formula. Pure calculus has no counting.
:::

::::example{#ex-pooled level="medium" title="One pile or two?" depth="quick"}
School P has the entries M passed, S failed, M passed. Q has M passed, M failed, S failed, S failed. Which school has more than 35 percent over all exams together?


:::step{why="P has 2 passes among 3 entries."}
66.7 percent
:::

:::step{why="Q has 1 pass among 4 entries."}
25 percent
:::

:::answer
**P.** But in S alone, P has 0 of 1. “Over each exam” would be another question.
:::
::::

**Spot it:** bars around braces, $|\{\dots\}|$, a division and a percentage.

:::trick{#trick-what-is-fixed title="What do both sets fix?" depth="quick"}
Write down the equalities inside each pair of braces. The difference between the two sets is the test. A column that neither fixes, such as the exam, is pooled.


- **Works when:** the options differ in “all together”, “each”, “some”.
- **Fails when:** an equality such as $x.exam = y.exam$ ties the sets to an outer variable. Then it is counted for each exam.
- **Example:** Both fix only $school = t$: all exams together.
:::

::::example{#ex-with-gamma view="row" level="easy" title="At least two, without counting" adds="two different witnesses replace a count" depth="quick"}
Write “passengers with bookings on at least two trains” without a count.


:::step{why="Two rows of the same passenger with different trains."}
$\exists b\,\exists c\,(b.pid = p.pid \wedge c.pid = p.pid \wedge b.train\_no \ne c.train\_no)$
:::

:::answer
Two witnesses that differ. A fixed small number needs no counting. A percentage does.
:::

:::machine{#fig-all-x-two spec="dbms-05-all-x-two" depth="quick"}
:::
::::

::::example{#ex-at-limit view="row" level="medium" title="Exactly half" adds="“more than” leaves the limit out" depth="quick"}
P has 1 pass of 2, Q has 2 of 3. Which schools have more than 50 percent?


:::step{why="$1 / 2$ is exactly 50."}
P is out.
:::

:::step{why="$2 / 3$ is 66.7."}
Q is in.
:::

:::answer
**Q.**
:::

:::machine{#fig-all-x-limit spec="dbms-05-all-x-limit" depth="quick"}
:::
::::

::::example{#ex-no-entry view="row" level="gate" title="A school without entries" adds="the outer ∃ decides who is asked at all" depth="quick"}
The query begins with $\exists E \in Enrolment\,(t = E.school)$. A school has no enrolment. Is it in the answer, and is there a division by 0?


:::step{why="$t$ is taken from the rows of $Enrolment$."}
The school is never a candidate.
:::

:::step{why="Each candidate has at least one row."}
The lower set is never empty.
:::

:::answer
**It is not in the answer**, and no division by 0 can happen.
:::
::::

:::pyq{id="it-2008-it-75" view="row" title="Pass percentage of a school" tests="trick-what-is-fixed" depth="quick"}
:::

The scan of this question cannot be read. Its text was taken from a public copy of the paper.

:::practice{id="nx-dbms-05-02-q04" view="row" title="Which question is counted?" depth="quick"}
:::
:::practice{id="nx-dbms-05-02-q05" view="row" title="How many pass?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\forall$ is false because of one counterexample, and true when there is none.
- Over an empty table, $\forall$ is true and $\exists$ is false.
- $\forall P = \neg\exists\neg P$: two nots, and the range stays.
- $\forall$ goes with $\Rightarrow$, $\exists$ goes with $\wedge$.
- $\neg A \vee \neg B \vee C$: if $A$ and $B$, then $C$.
- $\forall\exists$ is not $\exists\forall$.
- In $|\{\dots\}|$, what is not fixed is thrown together.
:::

Next: letters instead of rows, and queries that never end.
