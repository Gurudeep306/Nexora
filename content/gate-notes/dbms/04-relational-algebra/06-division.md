---
id: division
subject: dbms
chapter: relational-algebra
title: "Division: “for all”"
order: 6
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, division)."
updated: "2026-12-26"
---

The railway thanks passengers who have booked **every** train that leaves Delhi. You have a list of who booked which train, and a list of the trains from Delhi. Who gets the letter? $\sigma$ sees one row, a join sees a pair. “Every” needs the whole list.

:::why{#why}
- **The problem:** “Suppliers of all parts”, “people with all the skills”, “passengers of every train from Delhi”.
- **The obvious way:** Join three times: a row with 29101, one with 29205, one with 29417.
- **Where it hurts:** Next year there are five trains and the query is wrong. The list belongs in a table, not in the query.
- **The idea:** Take the list as a second table and ask for the names that stand beside **each** of its entries: **division**.
:::

:::terms{#terms}
- **Dividend $r(X, Y)$:** Who has what, one pair in each row.
- **Divisor $s(Y)$:** The list. Its columns must all stand in $r$.
- **Quotient $r \div s$:** All $x$ such that $(x, y)$ is in $r$ for **every** $y$ in $s$. Only the columns $X$ are left.
- **Candidate:** An $x$ that stands in $r$ at all.
:::

## A checklist for everybody

Give each passenger a copy of the list and tick off what they booked. One empty box and the passenger is out.

:::machine{#fig-div-walk spec="dbms-04-div-walk" depth="quick"}
:::

- More than the list is fine. For the short list only 29101 counts, and Asha’s other trains do no harm.
- The answer has only the passenger number. The list was the question, so its column is gone.
- Divide by a shorter list and **more** passengers can pass, not fewer.

## Why is it called division?

With numbers, $(q \cdot s) / s = q$. With tables it is the same.

:::machine{#fig-div-times spec="dbms-04-div-times" depth="quick"}
:::

The product pairs everybody in $q$ with everything in $s$. Division takes this apart again. And if $r$ is no complete product? Then, as with whole numbers, something is left over: $r \div s$ is the **largest** $q$ for which all of $q \times s$ stands in $r$.

:::intuition{#picture title="Keep this picture" depth="quick"}
A sticker album. The divisor is the album, a row of $r$ is a sticker in somebody’s hand. The quotient is the list of children with a full album. Doubles and stickers of other albums do not matter.
:::

:::world{#world}
- **Hiring:** Applicants who have every skill on the list.
- **Rights:** Users who hold all permissions that a page needs.
- **SQL:** There is no word for division. You write it with two `NOT EXISTS`, or you count: “as many different courses as the list has”.
:::

## Who has them all?

**Picture it:** two people check who owns all brands. One has the catalogue, the other goes by the brands seen in the car park. A brand that **nobody** owns is missing in the second list. For the second person some owners look complete.

:::machine{#fig-div-list spec="dbms-04-div-list" depth="quick"}
:::

:::note{#rule-divide title="Rule: what stands in the quotient" depth="quick"}
$$x \in r \div s \iff \{x\} \times s \subseteq r$$

For the division $\pi_{X, Y}(r) \div \pi_{Y}(t)$ first ask: does $\pi_{Y}(t)$ hold **everything** that is asked about?
:::

::::example{#ex-by-list level="medium" title="Two divisors, two answers" depth="quick"}
$own = \{(e_1, 1), (e_1, 2), (e_2, 1), (e_3, 1), (e_3, 2)\}$ and $brand = \{1, 2, 3\}$. What are $own \div brand$ and $own \div \pi_{bid}(own)$?


:::step{why="By the whole catalogue: who has 1, 2 and 3?"}
nobody
:::

:::step{why="$\pi_{bid}(own) = \{1, 2\}$. Who has 1 and 2?"}
$e_1$ and $e_3$
:::

:::answer
$\varnothing$ and $\{e_1, e_3\}$. The two agree only when somebody owns each brand.
:::
::::

**Spot it:** the sign $\div$ or $/$, or the words “all”, “every”, “each of the”. Also a temporary table $T$ and then “how many rows has $CR \div T$?”.

:::trick{#trick-tick title="Write the list once, tick per person" depth="quick"}
Write the divisor on top. Go through the candidates, not through the rows. Stop at the first empty box.


- **Works when:** you have the rows in front of you.
- **Fails when:** you demand **exactly** the list. A person with more also passes.
- **Example:** Divisor CA, CB, CC: SD with CA, CB, CC, CD is in.
:::

:::trick{#trick-source title="Where does the list come from?" depth="quick"}
Look at the table under the $\pi$ of the divisor. It must be the table that defines “all”, such as $Brand$ or $Course$.


- **Works when:** the question says “all brands”, “every course”.
- **Fails when:** the question itself means the smaller list, for example “every course that Asha took”.
- **Example:** $\pi_{bId}(Own)$ knows only brands with an owner.
:::

::::example{#ex-more view="row" level="easy" title="One course too many" adds="extra rows do not hurt" depth="quick"}
P took A and B. Q took B. R took A, B and D. The list is $\{A, B\}$. What is the quotient?


:::step{why="P has both, R has both and one more."}
in
:::

:::step{why="Q has no A."}
out
:::

:::answer
$\{P, R\}$
:::

:::machine{#fig-div-x-more spec="dbms-04-div-x-more" depth="quick"}
:::
::::

::::example{#ex-pair view="row" level="medium" title="What is left has two columns" adds="the candidate is everything that is not in the divisor" depth="quick"}
$r(a, b, c) = \{(1, 1, x), (1, 1, y), (1, 2, x), (2, 1, y)\}$ and $s(c) = \{x, y\}$. What is $r \div s$?


:::step{why="The columns of $r$ without $c$ are $a$ and $b$."}
The candidates are $(1, 1)$, $(1, 2)$, $(2, 1)$.
:::

:::step{why="Only one of them stands beside both $x$ and $y$."}
$(1, 1)$
:::

:::answer
$\{(1, 1)\}$. That $a = 1$ stands beside $x$ and $y$ three times plays no role: $(a, b)$ is one candidate.
:::

:::machine{#fig-div-x-pair spec="dbms-04-div-x-pair" depth="quick"}
:::
::::

::::example{#ex-how-many view="row" level="gate" title="Only the sizes are known" adds="each name in the quotient uses up |s| rows" depth="quick"}
$r(X, Y)$ has 20 tuples and $s(Y)$ has 3. What is the largest size of $r \div s$?


:::step{why="Everybody in the quotient has 3 rows of $r$."}
$3k \le 20$
:::

:::step{why="Whole persons only."}
$k \le 6$
:::

:::answer
**6**, which is $\lfloor 20 / 3 \rfloor$. The smallest is 0.
:::
::::

::::example{#ex-empty-list view="row" level="gate" title="An empty list" adds="“all of nothing” is true for everybody" depth="quick"}
What is $r \div s$ when $s$ is empty?


:::step{why="What could be missing?"}
There is no entry, so no box can be empty.
:::

:::step{why="Who are the candidates?"}
everybody in $r$
:::

:::answer
$\pi_{X}(r)$: **all candidates**, not nobody. A “for all” over nothing is true.
:::
::::

:::pyq{id="cse-2022-cs-15" view="row" title="Who owns all the brands?" tests="trick-source,rule-divide" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-46" view="row" title="Divide by the courses of one student" tests="trick-tick" depth="quick"}
:::

:::practice{id="nx-dbms-04-06-q01" view="row" title="Divide by hand" depth="quick"}
:::
:::practice{id="nx-dbms-04-06-q02" view="row" title="Which laws hold for ÷?" depth="quick"}
:::

## Division without ÷

**Picture it:** nobody can point at “has everything”. But a hole can be pointed at. So you look for the holes: write down every pair that **should** be there, strike those that are, and see whose name is left. These people fail, everybody else passes.

:::machine{#fig-div-missing spec="dbms-04-div-missing" depth="quick"}
:::

:::note{#rule-three-steps title="Rule: division with the basic operators" depth="quick"}
$$r \div s \;=\; \pi_{X}(r) \;-\; \pi_{X}\big((\pi_{X}(r) \times s) - r\big)$$

- $\pi_{X}(r) \times s$: every pair that should be there.
- minus $r$: the holes.
- $\pi_{X}$: who has a hole. The outer minus takes them away.
:::

::::example{#ex-holes level="medium" title="Count the holes" depth="quick"}
Seven passengers stand in $went$, and the list has 3 trains. 9 of the pairs from the list stand in $went$. All but 1 and 5 miss something. How large is each part of the formula?


:::step{why="$\pi_{X}(r) \times s$"}
$7 \cdot 3 = 21$ pairs
:::

:::step{why="Strike the real ones."}
12 holes
:::

:::step{why="Whose holes?"}
5 passengers, with 2, 2, 2, 3 and 3 holes
:::

:::answer
**$7 - 5 = 2$ passengers** have everything: 1 and 5.
:::
::::

**Spot it:** two minus signs, a $\times$ inside, and the same $\pi$ at the start and in the middle. In calculus the same thing is written with $\forall$ or with two $\neg \exists$.

:::trick{#trick-double-minus title="Two minus signs with a × inside mean “all”" depth="quick"}
$\pi(r) - \pi((\pi(r) \times s) - r)$ reads: “candidates, but not those who miss something”. Say: “those who have **every** …”.


- **Works when:** the same relation stands before the minus and at the very end.
- **Fails when:** there is only **one** minus. $\pi((\pi(r) \times s) - r)$ alone means “those who miss at least one”.
- **Example:** Employees minus employees with a missing project: in every project.
:::

:::trick{#trick-own-list title="When the list differs from person to person" depth="quick"}
Drop the $\times$. If every $x$ has its **own** list in a table $need(x, y)$, the holes are the rows of $need$ whose $y$ is not done: $need \mathrel{▷} done$.


- **Works when:** the list belongs to the thing you report, such as the prerequisites of a course.
- **Fails when:** everybody has the same list. Then you need the product to write it for everybody.
- **Example:** Courses open to a student: $\pi_{cno}(Course) - \pi_{cno}(need \mathrel{▷} done)$
:::

::::example{#ex-own-lists view="row" level="easy" title="Courses open to Nisha" adds="each course brings its own list" depth="quick"}
C1 and C2 need C3, C5 needs C4, C6 needs C5. Nisha has done C1 and C4. Which of the courses C1 to C6 are open, that is, have no missing prerequisite?


:::step{why="Holes: rows of $need$ whose second part is not done."}
$(C1, C3)$, $(C2, C3)$, $(C6, C5)$
:::

:::step{why="Take these courses away."}
C1, C2 and C6 go
:::

:::answer
**C3, C4 and C5.** C3 and C4 need nothing, so nothing can be missing.
:::

:::machine{#fig-div-x-pre spec="dbms-04-div-x-pre" depth="quick"}
:::
::::

::::example{#ex-candidates view="row" level="medium" title="Who may be a candidate?" adds="the first table decides who can be in the answer" depth="quick"}
$emp = \{e_1, e_2, e_4\}$, $brand = \{1, 2\}$ and $own = \{(e_1, 1), (e_1, 2), (e_2, 1)\}$. Who misses a brand, if the candidates come from $emp$, and who if they come from $own$?


:::step{why="From $emp$: $3 \cdot 2 = 6$ pairs, 3 of them real."}
holes: $(e_2, 2)$, $(e_4, 1)$, $(e_4, 2)$
:::

:::step{why="From $own$: $e_4$ is no candidate."}
hole: $(e_2, 2)$
:::

:::answer
$\{e_2, e_4\}$ and $\{e_2\}$. For “who has **all**” both give $e_1$, unless $brand$ is empty.
:::

:::machine{#fig-div-x-who spec="dbms-04-div-x-who" depth="quick"}
:::
::::

::::example{#ex-joins-in-formula view="row" level="gate" title="Which operators are needed?" adds="÷ adds no power" depth="quick"}
Can “passengers who booked every train” be written with only $\sigma, \pi, \times, \bowtie$ and $\cup$?


:::step{why="Add a new train that nobody booked."}
The answer must become **empty**.
:::

:::step{why="These five operators never lose a row when a table grows."}
the old answer would stay
:::

:::answer
**No, a minus is needed.** Every “all” hides a “not”.
:::
::::

:::pyq{id="cse-2009-cs-45" view="row" title="Algebra, calculus and SQL side by side" tests="trick-double-minus,rule-three-steps" depth="quick"}
:::
:::pyq{id="cse-1998-b-79" view="row" title="All prerequisites completed" tests="trick-own-list" depth="quick"}
:::
:::pyq{id="cse-1997-b-76-b-i" view="row" title="Say it in fifteen words" tests="trick-double-minus" depth="quick"}
:::

:::practice{id="nx-dbms-04-06-q03" view="row" title="What does the inner part say?" depth="quick"}
:::
:::practice{id="nx-dbms-04-06-q04" view="row" title="Two different lists" depth="quick"}
:::
:::practice{id="nx-dbms-04-06-q05" view="row" title="Count holes and people" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $r \div s$: those who stand beside **every** row of $s$.
- More than the list is fine. An empty list lets everybody pass.
- The divisor must be the whole list, not what somebody happens to have.
- Without $\div$: candidates minus those with a hole. Holes are $(\pi(r) \times s) - r$.
- One minus: “misses something”. Two: “misses nothing”.
- A list of its own for each $x$: use $need \mathrel{▷} done$ for the holes.
:::

Next: from an English sentence to an expression, with one plan for all of them.
