---
id: nosql
subject: dbms
chapter: beyond-relational
title: "Key-value, document, wide-column, graph"
order: 2
prerequisites: [distributed]
pyq_topics: []
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The numbers of reads, writes and steps are counted in _checks/dbms/ch15_tricks.py."
  - "The data models checked against Kleppmann, Designing Data-Intensive Applications (data models), and Silberschatz, Korth and Sudarshan, Database System Concepts (semi-structured data, big data)."
updated: "2026-12-26"
---

A parcel is packed. The packer needs the name, the address and the three things inside. In the database these stand in four tables. For each parcel they are put together again, a million times a day, always in the same way.

This lesson goes **beyond the GATE syllabus**. “Which database would you take, and why?” is a favourite question in interviews.

:::why{#why}
- **The problem:** Tables cut a thing into parts. That is good for changing facts, but a program often wants the whole thing.
- **The obvious way:** Join the parts whenever they are needed. With good indexes this works very well, up to a certain size.
- **Where it hurts:** On a hundred machines the parts lie on different ones, and each join crosses the network. Or the question is a path of unknown length.
- **The idea:** Choose the shape of the data from the **main question**, and accept that other questions become harder.
:::

:::terms{#terms}
- **NoSQL:** A loose name for stores whose main shape is not the table.
- **Key-value store:** One key, one value. The store does not look inside the value.
- **Document:** A thing with fields, lists and things inside it, often written as JSON.
- **Wide-column store:** Rows found by a key, each with its own set of columns, kept in order.
- **Graph store:** Points and lines. Each point knows its lines.
:::

## One order, five shapes

The same two orders, and the same three questions. Go through all five shapes:

:::machine{#fig-shapes spec="dbms-15-shapes" depth="quick"}
:::

- Each shape answers **one** kind of question with a single step.
- Only the tables answer all three without any plan made before.
- The less a store knows about the value, the easier it is to spread it over machines.

## Inside, or apart?

In a document you must decide: does the address stand inside the order, or in a document of its own?

:::machine{#fig-embed spec="dbms-15-embed" depth="quick"}
:::

1. **Inside:** one read gives everything. *Price:* a change must find all copies.
2. **Apart:** a change is made once. *Price:* two reads, and nobody checks that the reference leads somewhere.

“No SQL” does not mean “no schema”. The fields are still agreed on, only the **program** must watch over them now.

:::intuition{#picture title="Keep this picture" depth="quick"}
Tables are a kitchen with everything in its drawer: you can cook any dish. A document is a lunch box, packed in advance: open it and eat. But you cannot ask the lunch boxes how much rice there is in all.
:::

:::world{#world}
- **Redis:** keys and values in memory, often in front of another database.
- **MongoDB:** documents. **Cassandra:** wide rows on many machines.
- **Neo4j:** a graph. It is used to find rings of fraud, for example.
- **PostgreSQL:** can keep a JSON document in a column. Often you need no second database at all.
:::

## Which store fits?

**Picture it:** you do not ask “which vehicle is the best?”. You ask what must be carried, how often, and where. The answer is a bicycle, a truck or a boat.

Some questions are a **path**. Here every step goes one ring further:

:::machine{#fig-hops spec="dbms-15-hops" depth="quick"}
:::

:::note{#rule-store title="Rule: the main question chooses" depth="quick"}
- **Key-value:** the value for this key. *Harder:* any question about the inside.
- **Document:** this whole thing. *Harder:* lists across many things.
- **Wide-column:** a stretch of columns for this key, with very many writes. *Harder:* a question that was not planned.
- **Graph:** who is linked to whom, over several steps. *Harder:* sums over everything.
- **Tables:** many kinds of questions, and new ones tomorrow. *Harder:* very large size on many machines.
:::

::::example{#ex-choose level="medium" title="A shop with three needs" depth="quick"}
A web shop needs (a) the basket of a visitor, found by a code, (b) bills with rules, stock and payments, (c) “customers who bought this also bought …”. Which shape for each?


:::step{why="One code, one basket, and nobody searches inside."}
(a) key-value
:::

:::step{why="Money and stock must change together, and the tax office asks new questions."}
(b) tables, with transactions
:::

:::step{why="From the thing to its buyers, and on to their things."}
(c) a graph, or a list that is worked out every night
:::

:::answer
**Three shapes in one shop** are common. But each one more must be cared for, so begin with tables.
:::
::::

:::machine{#fig-fits spec="dbms-15-fits" depth="quick"}
:::

**Spot it:** “schema-less”, “access pattern”, “which database would you choose”, “relationships between users”, “session store”.

:::trick{#trick-main title="Say the main question aloud" depth="quick"}
Finish the sentence “A million times a day, somebody asks for …”. One key, one thing, or one path? The noun is the shape.


- **Works when:** one question makes up most of the work.
- **Fails when:** many different questions are asked, or nobody knows them yet. Then take tables.
- **Example:** “… the profile of this user, complete”: a document.
:::

:::trick{#trick-truth title="Would the old copy be wrong?" depth="quick"}
A value changes. If the old copy is then **wrong**, keep it apart. If the old copy is the **truth of that day**, put it inside.


- **Works when:** you must choose between inside and apart.
- **Fails when:** the value is read a million times and changes once a year. Then a copy may pay, although it must be corrected.
- **Example:** the price on a bill goes inside. The phone number of a customer stays apart.
:::

::::example{#ex-price view="row" level="easy" title="The price on a bill" adds="a copy can be the right thing" depth="quick"}
A pen costs 20 today and 25 tomorrow. Should an order from today point at the price of the pen?


:::step{why="The customer has paid 20."}
Tomorrow the bill would say 25.
:::

:::answer
**No.** The price is copied into the order. This is true in tables as well.
:::
::::

::::example{#ex-profile view="row" level="medium" title="An address that changes" adds="a reference costs a second read and saves the changes" depth="quick"}
The profile page shows the city of a customer beside each of 3 orders. The customer moves. What must be written when the city stands apart?


:::step{why="It stands in one document."}
1 write, and not 3.
:::

:::answer
**One write.** The price is a second read for each page.
:::

:::machine{#fig-x-profile spec="dbms-15-ex-profile" depth="quick"}
:::
::::

::::example{#ex-likes view="row" level="medium" title="What else could Asha like?" adds="a suggestion is a path of three lines" depth="quick"}
Asha bought a lamp and a pen. Ravi bought a pen and a cup. How many lines lead from Asha to the cup?


:::step{why="Things and people take turns."}
Asha, pen, Ravi, cup
:::

:::answer
**3 lines.** In tables: from her purchases to the same things of others, and on to their other things.
:::

:::machine{#fig-x-likes spec="dbms-15-ex-likes" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="gate" title="Inside or apart, counted" adds="reads and writes are added up for both ways" depth="quick"}
In a day 1000 orders are shown, and 5 customers with 40 orders each move. How many reads and writes are needed with the address inside, and how many with it apart?


:::step{why="One read for an order, 40 writes for a move."}
Inside: $1000 + 5 \cdot 40 = 1200$
:::

:::step{why="Two reads for an order, one write for a move."}
Apart: $2 \cdot 1000 + 5 = 2005$
:::

:::answer
**Inside wins here.** Only with more than 25 moves a day it would turn round: $40x > 1000 + x$.
:::
::::

:::practice{id="nx-dbms-15-02-q01" view="row" title="A code and a visitor" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q02" view="row" title="Writes for three moves" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q03" view="row" title="True about stores without tables" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q04" view="row" title="Money on its way" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q05" view="row" title="How far three steps reach" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The main question chooses the shape.
- Key-value: one key, a closed value. Document: a whole thing.
- Wide-column: many columns under a key, planned from the questions.
- Graph: paths, one ring further with each step.
- Inside is one read and many writes, apart is the other way round.
- No schema in the store means a schema in the program.
- When in doubt: tables.
:::

Next: why such stores can swallow so many writes.
