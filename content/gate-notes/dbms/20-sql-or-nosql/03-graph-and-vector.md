---
id: graph-and-vector
subject: dbms
chapter: sql-or-nosql
title: Graph and vector databases
order: 3
prerequisites: [document]
pyq_topics: []
est_minutes: 34
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The ways between stations were found by a recursive query on PostgreSQL 19 (scripts/gate-notes/postgres.mjs). The positions of the complaints are chosen for the picture; the searches are worked out twice, in rules/beyond.ts and _checks/dbms/_lib_beyond.py."
  - "PostgreSQL documentation, WITH Queries https://www.postgresql.org/docs/current/queries-with.html"
  - "Malkov and Yashunin, Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs, 2016 https://arxiv.org/abs/1603.09320; pgvector https://github.com/pgvector/pgvector"
updated: "2026-12-29"
---

A passenger in Jaipur wants to go to Mumbai. No train goes there directly. Another one writes: “the backrest is loose”. Has anybody complained of this before, perhaps in other words? Both questions are hard for a `WHERE`.

This lesson is **beyond the GATE syllabus**.

:::why{#why}
- **The problem:** A path has a length that you do not know in advance. And likeness is not equality.
- **The obvious way:** One join for each step of the path, and `LIKE '%broken%'` for the texts.
- **Where it hurts:** How many joins should you write? And `LIKE` never finds “loose backrest” when you look for “broken seat”.
- **The idea:** Store what the question is about: the **lines** between things, or a **position** for each thing, so that similar ones lie near each other.
:::

:::terms{#terms}
- **Graph store:** Points and lines. Each point knows its lines.
- **Recursive query:** A query that uses its own last rows again, until nothing new comes.
- **Vector:** A list of numbers that says where a thing lies.
- **Embedding:** The vector that a trained model gives to a text or a picture.
- **Approximate:** Nearly always right, and much faster.
:::

## A question about a path

- “From Jaipur to Mumbai”, “who was on a train with Asha”, “which accounts share a card”: each step begins where the last one ended.
- In tables, every step is one more **join**. SQL can repeat a join until nothing new comes: [WITH RECURSIVE](https://www.postgresql.org/docs/current/queries-with.html).
- In a graph store, a point has its lines beside it. A step costs only the lines of the points that were reached.

Here every step goes one ring further:

:::machine{#fig-shared spec="dbms-20-ex-shared" depth="quick"}
:::

## A question about likeness

- A model turns each text into some hundred numbers. Texts with a similar meaning get similar numbers.
- So “find something like this” becomes “find the nearest point”.
- In the picture each complaint has only **two** numbers, chosen by hand. The idea is the same.

:::machine{#fig-all spec="dbms-20-ex-all" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A graph is a railway map: you follow lines. Vectors are a street map: you look at who lives near. A table is a register: you look up a name.
:::

:::world{#world}
- **Neo4j:** A graph store. It is used to find rings of fraud, for example.
- **pgvector:** An [extension](https://github.com/pgvector/pgvector) that gives PostgreSQL a type for vectors and an index for the nearest ones.
- **HNSW:** The [method](https://arxiv.org/abs/1603.09320) behind most such indexes: walk through links between near points.
- **Assistants:** A chatbot often looks for similar passages first, and then writes its answer from them.
:::

## How are two things connected?

**Picture it:** you stand in Jaipur with a map. First mark where you can get with one train. Then, from each new mark, one train further. Stop when no new mark appears. You did not have to know how many rounds it takes.

:::machine{#fig-routes spec="dbms-20-routes" depth="quick"}
:::

:::note{#rule-path title="Rule: round by round" depth="quick"}
Round $k$ joins only the rows of round $k - 1$. It ends when a round is empty.

The query must remember where it has been. Otherwise Delhi, Jaipur, Delhi, … never ends.

**Take a graph store** when paths of unknown length are most of your work. For two or three steps, tables are fine.
:::

::::example{#ex-sql level="medium" title="The query itself" depth="quick"}
Write a query that finds every station that can be reached from Jaipur.


:::step{why="Where we start."}
`WITH RECURSIVE way(code) AS (SELECT 'JP'`
:::

:::step{why="UNION throws away rows that are there already, so it cannot go round for ever."}
`UNION SELECT to_code FROM way JOIN train ON from_code = code)`
:::

:::step{why="All rounds together."}
`SELECT code FROM way;`
:::

:::answer
**JP, NDLS, ADI, MMCT.** Bhopal is missing, because no train calls there.
:::
::::

**Spot it:** “friends of friends”, “shortest path”, “all parts of a part”, “linked accounts”, “hierarchy”.

:::trick{#trick-steps title="Is the number of steps known?" depth="quick"}
Known and small: write that many joins. Unknown: a recursive query or a graph store.


- **Works when:** each step uses the same kind of line.
- **Fails when:** the lines carry sums, as for the cheapest way. Then the first way that is found need not be the best.
- **Example:** the manager of my manager: 2 joins. Everybody above me: recursive.
:::

::::example{#ex-adi view="row" level="easy" title="From Ahmedabad" adds="count the rounds" depth="quick"}
How many trains do you need at least from ADI to JP?


:::step{why="Round 1: one train leaves ADI."}
NDLS
:::

:::step{why="Round 2: from NDLS."}
JP and MMCT. ADI was visited already.
:::

:::answer
**Two trains.** Round 3 is empty.
:::

:::machine{#fig-x-adi spec="dbms-20-ex-adi" depth="quick"}
:::
::::

::::example{#ex-likes view="row" level="medium" title="Lines, or joins?" adds="two lines in the graph are one self-join" depth="quick"}
Who was on a train with Asha? Look at the first figure of this lesson. How many lines lead from her to Meera? Which join is it in SQL?


:::step{why="Passenger, run, passenger."}
2 lines
:::

:::step{why="Two bookings with the same train and the same day."}
booking joined with itself, once
:::

:::answer
**2 lines, 1 self-join.** For so short a path, a graph store is not worth a second database.
:::

:::machine{#fig-x-shared spec="dbms-20-ex-shared" depth="quick"}
:::
::::

::::example{#ex-blow view="row" level="gate" title="How far do six steps reach?" adds="why the number of rows explodes" depth="quick"}
Each account has shared a card with 10 others. A query follows this 6 steps and never checks where it has been. How many rows can the last round have?


:::step{why="Each row gives 10 new ones."}
10, 100, 1000, …
:::

:::answer
$10^6$: **a million rows**, many for the same account. If a round keeps each account once, it can never have more rows than there are accounts.
:::
::::

:::practice{id="nx-dbms-20-03-q01" view="row" title="How far three steps reach" depth="quick"}
:::
:::practice{id="nx-dbms-20-03-q02" view="row" title="When does it end?" depth="quick"}
:::

## What is similar?

**Picture it:** you look for the baker nearest to your hotel. You could measure the way to every baker in the city. Or you walk, and at each corner ask for a nearer one. That is quick, but a river may lie in between.

:::machine{#fig-similar spec="dbms-20-similar" depth="quick"}
:::

:::note{#rule-near title="Rule: exact or approximate" depth="quick"}
- **Compare with all:** always right. $n$ distances for $n$ points.
- **Walk through links:** far fewer distances, but the nearest one can be missed. More links and several starts make this rarer.

**Take vectors** when the question is “like this one”. If the right answer is one certain row, use an ordinary index.
:::

::::example{#ex-scan level="medium" title="A million complaints" depth="quick"}
Each vector has 768 numbers of 4 bytes. How much must be read to compare with all of a million?


:::step{why="Bytes for one vector."}
$768 \cdot 4 = 3072$
:::

:::step{why="A million of them."}
about 3.07 GB
:::

:::answer
**About 3 GB for one question.** An index that looks at some thousand of them reads a few MB.
:::
::::

**Spot it:** “semantic search”, “embedding”, “nearest neighbour”, “recommend something like this”, “recall”.

:::trick{#trick-equal title="Equal or similar?" depth="quick"}
Ask: can two answers both be “nearly right”? Yes: vectors. No: an ordinary index.


- **Works when:** the question is about a text, a picture or a taste.
- **Fails when:** the text holds a number that must match. “Booking 4107” is similar to “booking 4108”, and wrong.
- **Example:** “seat is broken” and “backrest is loose”: vectors.
:::

::::example{#ex-near view="row" level="easy" title="Which one is nearest?" adds="the distance of two points" depth="quick"}
The new point lies at (2, 7). “Seat is broken” is at (2, 8), “Dirty coach” at (3.4, 9). Which one is nearer?


:::step{why="Straight up."}
$\sqrt{0^2 + 1^2} = 1$
:::

:::step{why="Across and up."}
$\sqrt{1.4^2 + 2^2} \approx 2.44$
:::

:::answer
**“Seat is broken”.**
:::

:::machine{#fig-x-near spec="dbms-20-ex-near" depth="quick"}
:::
::::

::::example{#ex-miss view="row" level="medium" title="The walk that stops too early" adds="an approximate search can miss the nearest" depth="quick"}
The new complaint is “We arrived after midnight”. The walk ends at “Somebody in my seat”. Why?


:::step{why="From there, no neighbour is nearer to the new point."}
The walk stops.
:::

:::step{why="The complaints about delays are linked only with each other."}
No link leads to them.
:::

:::answer
**It is stuck.** It has compared 4 of 12 and never saw “Two hours late”. Real indexes keep some long links for this reason.
:::

:::machine{#fig-x-miss spec="dbms-20-ex-miss" depth="quick"}
:::
::::

::::example{#ex-recall view="row" level="gate" title="How often is it right?" adds="measuring an approximate index" depth="quick"}
For 200 test questions, the 10 nearest are wanted. The index gives back 1900 of the 2000 right ones. What is its recall?


:::step{why="Found, out of all that should be found."}
$1900 / 2000 = 0.95$
:::

:::answer
**95%.** Looking at more points per question raises it, and takes longer.
:::
::::

:::practice{id="nx-dbms-20-03-q03" view="row" title="Bytes for one question" depth="quick"}
:::

## Which store fits?

**Picture it:** you do not ask which vehicle is the best. You ask what must be carried, how often, and where. The answer is a bicycle, a truck or a boat, and each is bad at the work of the others.

:::machine{#fig-fits spec="dbms-20-fits" depth="quick"}
:::

:::note{#rule-store title="Rule: the main question chooses" depth="quick"}
- **Tables:** many kinds of questions, rules, and new questions tomorrow.
- **Key-value:** the value for this key. *Not for* any question about the inside.
- **Document:** this whole thing. *Not for* facts that many things share.
- **Graph:** paths of unknown length. *Not for* sums over everything.
- **Vectors:** things like this one. *Not for* exact answers.
:::

::::example{#ex-second level="medium" title="What a second database costs" depth="quick"}
The tickets stand in PostgreSQL. Somebody proposes a second store for the ten “similar complaints” that staff look for each day. Is it worth it?


:::step{why="Every change must now reach two stores, and one of them can be behind."}
More work, more ways to fail
:::

:::step{why="Ten questions a day are nothing."}
Comparing with all of them is fast enough.
:::

:::answer
**No.** An extension of the database that is there will do. Add a second store when a measurement says so.
:::
::::

**Spot it:** “which database would you choose”, “access pattern”, “trade-off”, “polyglot persistence”.

:::trick{#trick-give title="Name what you give up" depth="quick"}
A good answer has three parts: the main question, the shape that fits, and what gets harder.


- **Works when:** you are asked to choose, in an interview or at work.
- **Fails when:** you cannot name the main question. Then the honest answer is tables.
- **Example:** “Sessions: one key each, so key-value. I give up searching by user.”
:::

::::example{#ex-session view="row" level="easy" title="Three stores in one site" adds="one site can use several shapes" depth="quick"}
A site needs seat holds, bookings with payments, and “complaints like this”. Which shapes?


:::step{why="One key and ten minutes."}
Holds: key-value
:::

:::step{why="Rules, money, new reports."}
Bookings: tables
:::

:::step{why="Likeness."}
Complaints: vectors
:::

:::answer
**Three shapes.** They may all live in one PostgreSQL, until one of them grows too large.
:::

:::machine{#fig-x-session spec="dbms-20-ex-session" depth="quick"}
:::
::::

::::example{#ex-wrong view="row" level="medium" title="Everything in documents" adds="the price of the wrong shape" depth="quick"}
A team keeps each passenger as one document with all bookings inside. Now the conductor wants the list of train 29205. What must be read?


:::step{why="The bookings of this train are inside many passengers."}
Every document, or an index into the lists
:::

:::answer
**The list is spread over all documents.** The shape was made for “my bookings”. This second question asks across it.
:::

:::machine{#fig-x-wrong spec="dbms-20-ex-wrong" depth="quick"}
:::
::::

::::example{#ex-sync view="row" level="gate" title="Two stores, one truth" adds="how often two stores disagree" depth="quick"}
A program writes each booking to the tables and then to a search store. The second write fails in 1 of 10,000 cases, and nobody notices. How many bookings are missing in the search after a year with 50,000 a day?


:::step{why="Bookings in a year."}
$365 \cdot 50{,}000 = 18{,}250{,}000$
:::

:::step{why="One of 10,000."}
1825
:::

:::answer
**1825 bookings.** So the second store should be fed from the log of the first one, like a follower.
:::
::::

:::practice{id="nx-dbms-20-03-q04" view="row" title="A family tree" depth="quick"}
:::
:::practice{id="nx-dbms-20-03-q05" view="row" title="True about the shapes" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Path of unknown length: recursive query, or a graph store.
- Likeness: nearest vectors. Fast indexes can miss the nearest.
- Exact answers, rules and new questions: tables.
- The question that is asked most often chooses the shape.
- Say what you give up, and begin with one database.
:::

That was the last lesson. The [formula sheet](lesson:formula-sheet) and the [trick sheet](lesson:trick-sheet) hold the whole GATE part on two pages.
