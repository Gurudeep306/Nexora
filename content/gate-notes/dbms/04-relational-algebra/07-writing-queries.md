---
id: writing-queries
subject: dbms
chapter: relational-algebra
title: "From English to algebra"
order: 7
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 36
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, writing expressions)."
updated: "2026-12-26"
---

“Who has a confirmed seat on the Konkan Superfast? Names, please.” You know every operator by now, and still the page stays empty. Where do you begin? Not with the operators. Begin with the **last** word of the answer and the **first** thing you know.

:::why{#why}
- **The problem:** A sentence names what it wants, but not the way there.
- **The obvious way:** Join all tables that sound right and hope that the test fits somewhere.
- **Where it hurts:** One table too many compares columns that should not be compared. And “not” and “every” do not fit into any $\sigma$.
- **The idea:** One plan for every sentence: what is shown, what is known, the way between them, and then one question: is there a hidden **not**?
:::

:::terms{#terms}
- **Schema path:** The tables you pass from the wanted column to the known one. Neighbours share a column.
- **Positive query:** Says only “there is”. $\sigma, \pi, \bowtie$ and $\cup$ are enough.
- **Negative query:** Contains “not”, “never”, “only” or “every”. It needs $-$, $\mathrel{▷}$ or $\div$.
:::

## One plan for every question

1. **What is shown?** That is the $\pi$ on the outside.
2. **What is known?** That is the $\sigma$ on the inside.
3. **What is the way?** From table to table along shared columns: one $\bowtie$ per step.
4. **Is there a “not”?** Listen for no, never, only, except, all, every. Then write the opposite first and take it away.

The first three steps answer every “there is” question. The fourth decides between $\bowtie$ and $-$.

:::machine{#fig-write-build spec="dbms-04-write-build" depth="quick"}
:::

Three small tasks stand above the tables. Try a wrong order as well: the table says what is missing.

## Write your own

Now without help: with words or with signs. The box says what is wrong when it cannot be read.

:::machine{#fig-write-lab spec="dbms-04-write-lab" depth="quick"}
:::

- Who has booked nothing at all? Compare your answer with the third example.
- What comes out if you join $passenger$ and $train$? They share `name`, although nobody asked for that.

:::intuition{#picture title="Keep this picture" depth="quick"}
A city with tables as stations and shared columns as tracks. The $\sigma$ tells you where to get on, the $\pi$ where to get off. Take the shortest line. Stations beside it only cost time, and sometimes they send you the wrong way.
:::

:::world{#world}
- **Every search form:** Filters are the $\sigma$, the columns on the page are the $\pi$, and the program behind it fills in the way.
- **Interviews:** “Customers who never ordered”, “users who bought both”, “employees in every project” are the three shapes of this lesson.
- **Bug reports:** “The report is missing people without orders” nearly always means that a “not” or a $\mathrel{⟕}$ was forgotten.
:::

## Follow the joins

**Picture it:** you want names of passengers, and you know the name of a train. The first stand in $passenger$, the second in $train$. You need a table that knows both: $booking$. That is the whole query, only the signs are missing.

:::machine{#fig-write-way spec="dbms-04-write-way" depth="quick"}
:::

:::note{#rule-way title="Rule: the way is the expression" depth="quick"}
$$\pi_{\text{shown}}(T_1 \bowtie T_2 \bowtie \dots \bowtie \sigma_{\text{known}}(T_n))$$

Take only the tables on the way. If two neighbours share **more** names than the way needs, close them with $\pi$ or rename them with $\rho$ first.
:::

::::example{#ex-by-title level="medium" title="Passengers of the Konkan Superfast" depth="quick"}
$passenger(pid, name)$, $booking(pnr, pid, train\_no)$, $train(train\_no, name)$. Write the names of the passengers who have booked the Konkan Superfast.


:::step{why="Known: the name of the train."}
$\sigma_{name = Konkan}(train)$
:::

:::step{why="The known $train\_no$ leads to $booking$, and $pid$ leads to $passenger$."}
Two joins on the way back.
:::

:::step{why="$name$ stands in $passenger$ and in $train$."}
Close it: only $pid$ goes on.
:::

:::answer
$\pi_{name}(passenger \bowtie \pi_{pid}(booking \bowtie \sigma_{name = Konkan}(train)))$

Without $\pi_{pid}$ only passengers who are called like the train would be found.
:::
::::

**Spot it:** “get the names of all … who have …”, “list the … that …”. No word of the sentence says no or every.

:::trick{#trick-ends-first title="Both ends first, then the shortest way" depth="quick"}
Write the $\pi$ and the $\sigma$ first. Fill the gap with the fewest tables. Often one end already stands in a neighbour table, and a join falls away.


- **Works when:** the known column also stands in the next table, as a foreign key.
- **Fails when:** you need a column that only the skipped table has.
- **Example:** Authors for a publisher in Madras: $ANAME$ stands in $BOOK$, so $AUTHOR$ is not needed.
:::

:::trick{#trick-home title="“All …” comes from the home table" depth="quick"}
“Names of all publishers” are in the table **of** publishers. A table that only mentions them knows only some.


- **Works when:** the sentence has no further condition.
- **Fails when:** the sentence says “who have published”. Then the mention is exactly what is asked for.
- **Example:** $\pi_{PNAME}(PUBLISHER)$, not $\pi_{PNAME}(BOOK)$.
:::

::::example{#ex-over-90 view="row" level="easy" title="Somebody on the waiting list" adds="“some” needs only a join" depth="quick"}
Print the names of the passengers who have some booking on the waiting list (WL).


:::step{why="Known: the status."}
$\sigma_{status = WL}(booking)$
:::

:::step{why="The name stands one step away, in $passenger$."}
One join: $passenger \bowtie \dots$
:::

:::answer
$\pi_{name}(passenger \bowtie \sigma_{status = WL}(booking))$: Divya Rao and Ravi Kumar. The $\pi$ also removes copies of somebody with two such bookings.
:::

:::machine{#fig-write-x-top spec="dbms-04-write-x-top" depth="quick"}
:::
::::

::::example{#ex-common view="row" level="medium" title="A name too many" adds="an extra common column drops rows without a word" depth="quick"}
$course(cid, dept, tid)$ and $teach(tid, dept)$. Teacher T1 of CS also teaches C7 of ME. What does $course \bowtie teach$ lose?


:::step{why="The common names are $tid$ **and** $dept$."}
Both must agree.
:::

:::step{why="For C7: ME against CS."}
C7 is lost.
:::

:::answer
Write $course \bowtie_{course.tid = teach.tid} teach$, or close $dept$ first.
:::

:::machine{#fig-write-x-extra spec="dbms-04-write-x-extra" depth="quick"}
:::
::::

::::example{#ex-triangle view="row" level="gate" title="Where all tables touch" adds="one natural join can close a circle" depth="quick"}
$visits(who, hotel)$, $serves(hotel, snack)$, $likes(who, snack)$. Who visits a hotel that serves a snack they like?


:::step{why="The way goes round: who, hotel, snack, and back to who."}
All three common names must agree.
:::

:::step{why="That is exactly what the natural join of all three does."}
$visits \bowtie serves \bowtie likes$
:::

:::answer
$\pi_{who}(visits \bowtie serves \bowtie likes)$: only Asha. The second join compares two columns at once.
:::

:::machine{#fig-write-x-three spec="dbms-04-write-x-three" depth="quick"}
:::
::::

:::pyq{id="cse-1997-b-76-a" view="row" title="From SQL to algebra" tests="rule-way" depth="quick"}
:::
:::pyq{id="cse-1995-b-75-a" view="row" title="All publishers" tests="trick-home" depth="quick"}
:::
:::pyq{id="cse-1995-b-75-b" view="row" title="Authors of one publisher" tests="trick-ends-first" depth="quick"}
:::
:::pyq{id="cse-1995-b-75-c" view="row" title="Authors for publishers in Madras" tests="trick-ends-first" depth="quick"}
:::
:::pyq{id="cse-1992-b-13-b" view="row" title="Hotels with a snack Rama likes" tests="trick-ends-first,rule-way" depth="quick"}
:::

:::practice{id="nx-dbms-04-07-q01" view="row" title="Which expression goes the right way?" depth="quick"}
:::

## “Not”, “never”, “no”

**Picture it:** you look for passengers who have **not** booked 29101. You go through the bookings and keep all rows with another train. But Asha has two rows. The row with 29205 stays, and Asha is in, although she booked 29101.

:::machine{#fig-write-not spec="dbms-04-write-not" depth="quick"}
:::

:::note{#rule-not title="Rule: “not” is a difference" depth="quick"}
$$\text{those without } P \;=\; \text{everybody} \;-\; \text{those with } P$$

$\sigma_{train \ne 29101}$ answers another question: “who has a row that is **not** 29101?”
:::

::::example{#ex-not-booked level="medium" title="Two mistakes at once" depth="quick"}
Passengers 1, 2, 3, 8. $went = \{(1, 29101), (1, 29205), (2, 29101), (3, 29205)\}$. Who has not booked 29101, and what does $\pi_{pid}(\sigma_{train \ne 29101}(went))$ return?


:::step{why="Look for a row with 29101."}
With 29101: 1 and 2.
:::

:::step{why="Everybody, without those two."}
Without 29101: 3 and 8.
:::

:::step{why="It keeps the rows with 29205, whoever they belong to."}
$\sigma$ with $\ne$ returns 1 and 3.
:::

:::answer
**{3, 8} is right, {1, 3} is wrong twice:** 1 should be out, and 8, who has no row at all, should be in.
:::
::::

**Spot it:** “have not registered”, “did not receive any”, “never”, “without”, “only”, “except”.

:::trick{#trick-opposite title="Say the opposite, then take it away" depth="quick"}
Cross out the “not” and write that query. It is a simple join. Then subtract it from the right list of candidates.


- **Works when:** the opposite is a “there is” sentence.
- **Fails when:** the candidates come from the wrong table. “Attended an interview but got no offer” starts from $INTERVIEW$, not from all students.
- **Example:** Not registered for 322: $\pi_{rollno}(STUDENTS) - \pi_{rollno}(\sigma_{cno = 322}(REG))$
:::

:::trick{#trick-key-minus title="Subtract keys, add names at the end" depth="quick"}
Do the minus on the key, and join the names on afterwards.


- **Works when:** the names stand in one table with their key.
- **Fails when:** you subtract $(roll, name)$ from $(roll)$. The columns do not fit.
- **Example:** $\pi_{roll, name}(STUDENT \bowtie (\pi_{roll}(I) - \pi_{roll}(O)))$
:::

::::example{#ex-never view="row" level="easy" title="Passengers without any booking" adds="“no row at all” is ▷ or a minus on the key" depth="quick"}
Who has booked nothing? The passengers are $\{1, 2, 3, 8\}$, and $went$ is as above.


:::step{why="These numbers stand in $went$."}
With a booking: 1, 2, 3.
:::

:::step{why="Everybody minus these."}
Without one: 8.
:::

:::answer
$\pi_{pid}(passenger) - \pi_{pid}(went)$, or shorter $passenger \mathrel{▷} went$.
:::

:::machine{#fig-write-x-never spec="dbms-04-write-x-never" depth="quick"}
:::
::::

::::example{#ex-only view="row" level="medium" title="Only by UPI" adds="only means: no other one" depth="quick"}
$paid(pid, method)$ says how somebody has paid so far: $(1, UPI)$, $(1, Card)$, $(2, Cash)$, $(2, UPI)$, $(5, UPI)$. Who paid **only** by UPI?


:::step{why="“Only UPI” means: no payment that is not UPI."}
Look for the opposite.
:::

:::step{why="1 has a card payment, 2 has paid in cash."}
With another method: 1 and 2.
:::

:::answer
$\pi_{pid}(paid) - \pi_{pid}(\sigma_{method \ne UPI}(paid)) = \{5\}$. Here $\sigma$ with $\ne$ is right, because it stands **behind** the minus.
:::

:::machine{#fig-write-x-only spec="dbms-04-write-x-only" depth="quick"}
:::
::::

::::example{#ex-neither view="row" level="gate" title="Neither … nor" adds="one minus with an “or” behind it" depth="quick"}
Who has booked neither train 1 nor train 2? Compare $E - \pi_{pid}(\sigma_{t = 1 \vee t = 2}(went))$ with $(E - A_1) \cup (E - A_2)$, where $E$ is everybody and $A_i$ those with train $i$.


:::step{why="“Neither” means not train 1 and also not train 2."}
Take away both groups: $E - (A_1 \cup A_2)$.
:::

:::step{why="It keeps whoever misses **one** of the two."}
The second form returns too many.
:::

:::answer
**The first is right.** The second says “not both”. $E - (A_1 \cup A_2) = (E - A_1) \cap (E - A_2)$.
:::
::::

:::pyq{id="cse-2002-b-63-a-i" view="row" title="Interviews, but no offer" tests="trick-opposite,trick-key-minus" depth="quick"}
:::
:::pyq{id="cse-1994-b-36-a" view="row" title="Not registered for 322" tests="trick-opposite,rule-not" depth="quick"}
:::

:::practice{id="nx-dbms-04-07-q02" view="row" title="Which query says “never”?" depth="quick"}
:::
:::practice{id="nx-dbms-04-07-q03" view="row" title="Only and not only" depth="quick"}
:::

## “Both” and “every”

**Picture it:** somebody asks for passengers of 29101 **and** 29205. You write $\sigma$ with $\wedge$ and get nothing, although Asha has booked both. $\sigma$ looks at one row, and one row has one train. The two trains stand in **two** rows.

:::machine{#fig-write-both spec="dbms-04-write-both" depth="quick"}
:::

:::note{#rule-both title="Rule: two rows need two answers" depth="quick"}
$$\text{has } a \text{ and } b: \quad \pi_{K}(\sigma_{y = a}(r)) \cap \pi_{K}(\sigma_{y = b}(r))$$

$$\text{has every } y \text{ of a list}: \quad \text{candidates} - \pi_{K}(\text{pairs that should be there} - r)$$

$K$ is a **key** of the person, not the name.
:::

::::example{#ex-all-offers level="medium" title="Every company of their own" depth="quick"}
$I(firm, roll)$ are interviews and $O(firm, roll)$ offers. Who got an offer from **every** firm that interviewed them?


:::step{why="The list is each student’s own: their rows in $I$."}
No product is needed.
:::

:::step{why="These pairs are in $I$ but not in $O$."}
Interviews without an offer: $I - O$.
:::

:::step{why="One such interview spoils “every”."}
Take these students away: $\pi_{roll}(I) - \pi_{roll}(I - O)$.
:::

:::answer
$\pi_{roll}(I) - \pi_{roll}(I - O)$. With one firm that said no, the student is out.
:::
::::

**Spot it:** “both … and …”, “every … that …”, “all”, “at least two different”. The conditions are about **one** person but **several** rows.

:::trick{#trick-rows-or-one title="One row or two?" depth="quick"}
Ask: can a single row make the sentence true? Then use one $\sigma$ with $\wedge$. If it takes two rows, make two answers and intersect them.


- **Works when:** the two conditions are on the same column.
- **Fails when:** the sentence has “or”. Then one row is enough: $\sigma$ with $\vee$, or $\cup$.
- **Example:** “Train 29101 and confirmed” stands in one row. “29101 and 29205” takes two.
:::

:::trick{#trick-counterexample title="“Every” is “no counterexample”" depth="quick"}
Describe one thing that spoils the sentence, find everybody who has one, and take them away.


- **Works when:** you can write the counterexample with a join or a minus.
- **Fails when:** people without any entry. They have no counterexample, so they pass. Choose the candidates with that in mind.
- **Example:** Offers from every interview: spoiled by an interview without an offer.
:::

::::example{#ex-namesakes view="row" level="easy" title="Two people, one name" adds="intersect keys, never names" depth="quick"}
Passenger 2 is called Ravi Kumar and has cancelled a booking. Passenger 6 is also called Ravi Kumar and is on the waiting list, as Divya Rao is. What does the $\cap$ of the two **name** lists return for “cancelled one and waits for another”?


:::step{why="Only number 2 has cancelled."}
Cancelled: Ravi Kumar.
:::

:::step{why="Numbers 5 and 6 are waiting."}
Waiting: Divya Rao, Ravi Kumar.
:::

:::answer
**Ravi Kumar is in, and these are two people.** Intersect the numbers, then join the names on.
:::

:::machine{#fig-write-x-names spec="dbms-04-write-x-names" depth="quick"}
:::
::::

::::example{#ex-offers view="row" level="medium" title="Follow the formula" adds="a hole in one’s own list" depth="quick"}
$I = \{(A, 1), (B, 1), (A, 2), (B, 2)\}$ and $O = \{(A, 1), (B, 1), (A, 2)\}$. Who has an offer from every firm that interviewed them?


:::step{why="The other three pairs stand in both tables."}
$I - O = \{(B, 2)\}$
:::

:::step{why="Student 2 has a hole."}
$\{1, 2\} - \{2\} = \{1\}$
:::

:::answer
**Student 1.** Student 2 has an offer, but not from B.
:::

:::machine{#fig-write-x-offers spec="dbms-04-write-x-offers" depth="quick"}
:::
::::

::::example{#ex-one-city view="row" level="gate" title="Not in the same city" adds="here “not” is a test between two rows" depth="quick"}
$S(sno, city)$, $P(pno, city)$ and $SP(sno, pno)$. Which projects get something from at least one supplier in **another** city?


:::step{why="“At least one supplier” is a “there is”."}
No minus is needed.
:::

:::step{why="$S \bowtie SP \bowtie P$ would compare the cities with $=$."}
Rename them: $scity$, $pcity$.
:::

:::answer
$\pi_{pno}(\sigma_{scity \ne pcity}(\rho_{S(sno, scity)}(S) \bowtie SP \bowtie \rho_{P(pno, pcity)}(P)))$. The $\ne$ is right, because one supplier is enough.
:::
::::

:::pyq{id="cse-2002-b-63-a-ii" view="row" title="An offer from every company" tests="trick-counterexample" depth="quick"}
:::
:::pyq{id="cse-1991-b-12-b" view="row" title="Both projects, and another city" tests="trick-rows-or-one,ex-one-city" depth="quick"}
:::

:::practice{id="nx-dbms-04-07-q04" view="row" title="Two authors of one book" depth="quick"}
:::
:::practice{id="nx-dbms-04-07-q05" view="row" title="Who passes without an entry?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Shown is $\pi$, known is $\sigma$, the way between them is a chain of $\bowtie$.
- Take the fewest tables, and watch for common names that nobody wanted.
- “Not”, “never”, “only”: write the opposite and subtract it from the right candidates.
- $\sigma$ with $\ne$ means “has another one”, not “does not have it”.
- “Both” on one column takes two answers and $\cap$, on keys.
- “Every”: find the counterexamples and take them away.
:::

Next: the way back, from an expression to its sentence.
