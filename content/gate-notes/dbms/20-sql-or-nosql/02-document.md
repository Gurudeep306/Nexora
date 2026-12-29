---
id: document
subject: dbms
chapter: sql-or-nosql
title: Document databases
order: 2
prerequisites: [key-value]
pyq_topics: []
est_minutes: 28
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The documents, the changed rows and the error message were given by PostgreSQL 19 (scripts/gate-notes/postgres.mjs), and the sums are worked out in _checks/dbms/ch20_tricks.py."
  - "PostgreSQL documentation, JSON Types https://www.postgresql.org/docs/current/datatype-json.html"
  - "MongoDB manual, Data Modeling https://www.mongodb.com/docs/manual/data-modeling/"
  - "Kleppmann, Designing Data-Intensive Applications (data models)"
updated: "2026-12-29"
---

Your phone shows a ticket: name, train, seat, price. In the database these stand in four tables. For each look at the ticket they are put together again, always in the same way. Why not keep the ticket as it is shown?

This lesson is **beyond the GATE syllabus**.

:::why{#why}
- **The problem:** Tables cut a thing into parts. That is good for changing facts. But a program often wants the whole thing.
- **The obvious way:** Join the parts whenever they are needed. With good indexes this works very well.
- **Where it hurts:** The things differ. One coach has berths, one has a kitchen, one has a ramp. A table for all of them is mostly empty.
- **The idea:** Store the whole thing in one piece, with its own fields. The store can look **into** it, and search by any field.
:::

:::terms{#terms}
- **Document:** A thing with fields, lists and things inside it, written as JSON.
- **Collection:** Many documents of one kind, as a table has many rows.
- **Embed:** Put a copy inside the document.
- **Reference:** Store only the key of another document.
- **Schema:** The agreement about which fields there are.
:::

## Four rows, one document

:::machine{#fig-gather spec="dbms-20-gather" depth="quick"}
:::

- A document can hold a smaller one, and lists. A row of a table holds single values.
- One read gives the whole ticket.
- The store knows the fields. It can build an index on `passenger.phone`, which a key-value store cannot.

## Who checks the fields?

A program writes `fone` in place of `phone`. See what happens, then write the same into a table:

:::machine{#fig-drift spec="dbms-20-drift" depth="quick"}
:::

- “No schema” is not true. The fields are still agreed on. Only the **program** must watch over them now.
- Most document stores can check fields too, if you switch it on.

:::intuition{#picture title="Keep this picture" depth="quick"}
Tables are a kitchen with everything in its drawer: you can cook any dish. A document is a lunch box, packed in advance: open it and eat. But to change the salt in all lunch boxes, you must open every one.
:::

:::world{#world}
- **MongoDB:** The best known document store. Its manual begins with the [same question](https://www.mongodb.com/docs/manual/data-modeling/) as this lesson: embed or reference?
- **PostgreSQL:** The type [jsonb](https://www.postgresql.org/docs/current/datatype-json.html) keeps a document in a column. The tickets on this page were made with it.
- **Both together:** The booking in columns, and the odd extras in one jsonb column. Often you need no second database at all.
:::

## One document or several?

**Picture it:** you write a phone number on every ticket, or once in an address book. The tickets are quick to read, but a new number must be corrected on all of them. The address book is quick to change, but needs a second look.

:::machine{#fig-embed spec="dbms-20-embed" depth="quick"}
:::

:::note{#rule-embed title="Rule: reads and writes of a day" depth="quick"}
$r$ documents are shown, and $c$ values change. Each value stands in $k$ documents.

$$\text{inside: } r + c \cdot k$$

$$\text{apart: } 2r + c$$

Inside is cheaper while $c\,(k - 1) < r$.
:::

::::example{#ex-count level="medium" title="Inside or apart, counted" depth="quick"}
In a day 1000 tickets are shown, and 5 passengers with 40 tickets each change their number. How many reads and writes are needed, inside and apart?


:::step{why="One read for a ticket, 40 writes for a new number."}
Inside: $1000 + 5 \cdot 40 = 1200$
:::

:::step{why="Two reads for a ticket, one write for a new number."}
Apart: $2 \cdot 1000 + 5 = 2005$
:::

:::answer
**Inside wins here.** Only with more than 25 changes a day it turns round: $39c > 1000$.
:::
::::

**Spot it:** “embedded”, “nested”, “schema-less”, “JSON”, “denormalised”.

:::trick{#trick-truth title="Would the old copy be wrong?" depth="quick"}
A value changes. If the old copy is then **wrong**, keep it apart. If it is the **truth of that day**, put it inside.


- **Works when:** you must choose between inside and apart.
- **Fails when:** the value is read a million times and changes once a year. Then a copy may pay, although it must be corrected.
- **Example:** the fare on a ticket goes inside. The phone number stays apart.
:::

:::trick{#trick-grows title="Does the list have an end?" depth="quick"}
Before you put a list inside, ask how long it can get. The payments of a ticket: two or three. The bookings of a train: no end.


- **Works when:** the list is short for every document. Then it goes inside.
- **Fails when:** the parts are also asked for alone. Then even a short list is better apart.
- **Example:** MongoDB allows at most 16 MB for one document.
:::

::::example{#ex-price view="row" level="easy" title="The fare on a ticket" adds="a copy can be the right thing" depth="quick"}
A seat costs 540 today and 600 tomorrow. Should a ticket from today point at the row in fare?


:::step{why="The passenger has paid 540."}
Tomorrow the ticket would say 600.
:::

:::answer
**No.** The amount is copied. In our tables it is the same: payment has its own `amount`.
:::
::::

::::example{#ex-profile view="row" level="medium" title="A quiet day" adds="a reference costs a second read for each look" depth="quick"}
40 tickets are shown and 2 passengers change their number. The number stands apart. How many reads and writes is that? And inside, with 3 tickets for each passenger?


:::step{why="Two reads for each ticket."}
Apart: $2 \cdot 40 + 2 = 82$
:::

:::step{why="Three copies are changed for each passenger."}
Inside: $40 + 2 \cdot 3 = 46$
:::

:::answer
**82 against 46.** On a quiet day the copies pay.
:::

:::machine{#fig-x-profile spec="dbms-20-ex-profile" depth="quick"}
:::
::::

::::example{#ex-moves view="row" level="medium" title="A day with many changes" adds="the same numbers, turned round" depth="quick"}
Again 40 tickets are shown, but 30 passengers with 3 tickets each change their number. What now?


:::step{why="Three writes for each change."}
Inside: $40 + 30 \cdot 3 = 130$
:::

:::step{why="One write for each change."}
Apart: $80 + 30 = 110$
:::

:::answer
**Apart wins.** The line is at $c\,(3 - 1) = 40$, so at 20 changes.
:::

:::machine{#fig-x-moves spec="dbms-20-ex-moves" depth="quick"}
:::
::::

::::example{#ex-half view="row" level="gate" title="Stopped half way" adds="copies can contradict each other" depth="quick"}
Asha has 3 tickets with the phone inside. A program changes them one by one and dies after the first. What do the documents say? What would a transaction do?


:::step{why="One document is changed at a time."}
One ticket has the new number, two have the old one.
:::

:::step{why="All three changes belong together."}
A transaction would undo the first one.
:::

:::answer
**They contradict each other.** One document is changed as a whole or not at all. For several you need a transaction, and not every document store has one.
:::
::::

:::practice{id="nx-dbms-20-02-q01" view="row" title="Writes for three new numbers" depth="quick"}
:::
:::practice{id="nx-dbms-20-02-q02" view="row" title="Where does it turn round?" depth="quick"}
:::
:::practice{id="nx-dbms-20-02-q03" view="row" title="True about documents" depth="quick"}
:::
:::practice{id="nx-dbms-20-02-q04" view="row" title="What goes inside?" depth="quick"}
:::
:::practice{id="nx-dbms-20-02-q05" view="row" title="Money on its way" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A document is a whole thing with its own fields.
- One read for the whole. A change must find every copy.
- Inside: short lists, and the truth of that day. Apart: what changes.
- No schema in the store means a schema in the program.
- PostgreSQL can keep documents too, in a jsonb column.
:::

Next: questions about paths, and questions about likeness.
