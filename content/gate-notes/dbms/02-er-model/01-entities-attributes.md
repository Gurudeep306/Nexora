---
id: entities-attributes
subject: dbms
chapter: er-model
title: "Entities and attributes"
order: 1
prerequisites: []
pyq_topics: [db/er]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch02_lessons.py, ch02_tricks.py and ch02_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch02_tricks.py."
  - "The symbols and the kinds of attributes after P. Chen, The Entity-Relationship Model: Toward a Unified View of Data, 1976 (https://www.comp.nus.edu.sg/~lingtw/papers/tods76.chen.pdf)."
  - "And after Silberschatz, Korth and Sudarshan, Database System Concepts, the authors’ slides of chapter 6 (https://cse.iitkgp.ac.in/~ksrao/pdf/dbms-22/ch6.pdf)."
updated: "2026-12-29"
---

The booking office of a railway calls you: “We want a database.” You ask what for, and you get two pages of text.

There are passengers, trains, stations, days, seats, phone numbers. You know that a database holds
tables. But which of these words becomes a table, and which one is only a column?

:::why{#why}
- **The problem:** People describe their world in sentences. A database needs a fixed design before the first row is stored.
- **The obvious way:** Start at once, and make a table for whatever you hear first.
- **Where it hurts:** Later you find that a passenger has two phones, or that a station has facts of its own. Then tables full of data have to be rebuilt.
- **The idea:** First **draw** the world with three symbols. A drawing is cheap to change, and the office can read it too.
:::

:::terms{#terms}
- **Entity:** One thing that can be told apart from all others: the passenger with number 1.
- **Entity set (entity type):** All entities of one kind: Passenger. In a drawing it is a **rectangle**.
- **Attribute:** A property that every entity of the set has: name, city. It is an **oval**.
- **Relationship:** A connection between entities: Asha **books** train 29101. Its kind is a **diamond**.
- **Key:** An attribute, or several together, that no two entities share. It is **underlined**.
- **ER model:** The entity-relationship model: this way of drawing, published by Peter Chen in 1976.
:::

## From eight passengers to one box

You cannot draw every passenger. So you draw what they have in common.

:::machine{#fig-first spec="dbms-02-first" depth="quick"}
:::

- The box is **not** Asha. It is the pattern that Asha, Ravi and all later passengers fit into.
- The oval holds the **name** of a property, such as `city`. The value Delhi is not drawn.
- The key must tell apart **all** passengers there may ever be. The name fails today already: there are two called Ravi Kumar.

## Why not draw tables at once?

Try it with the booking office, and see why three symbols are needed.

1. **Every noun becomes a table.** Passenger, train, city, day. *Fails:* a city is only a word about a passenger. A table of cities has nothing else to say.
2. **Every noun becomes a column of one table.** *Fails:* Asha has three bookings, so she stands there three times, with name and phone.
3. **Things become boxes, their properties become ovals, and the connections between things become diamonds.** Nothing is written twice, and nothing is lost.

The rule behind it: ask what a fact is **about**. A name is about a passenger. A booking is about a passenger **and** a train.

:::intuition{#picture title="Keep this picture" depth="quick"}
Think of a sentence. The nouns that you want to know more about are boxes. The words that describe them are ovals. The verbs between them are diamonds.
:::

:::world{#world}
- **Before every large system:** Teams draw such a diagram on a board before the first table is made. Tools can then make the tables from the drawing.
- **Other drawings:** Many tools write the attributes inside the box and use no diamonds. The questions behind the drawing are the same.
- **Your roll number:** It was invented for this purpose. Names repeat, phone numbers change, so colleges and banks give everything a number.
:::

## Which kind of attribute is it?

**Picture it:** you take the form that a passenger filled in, and want to draw it. The number `pid` is easy.

But the name has two parts, there are two phone numbers, and the form says “age 19”, which will be wrong next year. Four fields, and
each of them behaves in its own way.

:::machine{#fig-card spec="dbms-02-card" depth="quick"}
:::

Two questions are asked for each oval. They are separate, so an attribute may get two yes: **does it have parts?** and **can there be several?**

Now you: sort the attributes of a car.

:::machine{#fig-kind spec="dbms-02-kind" depth="quick"}
:::

:::note{#rule-attributes title="Rule: four kinds of ovals" depth="quick"}
| Kind | Test | Drawn as |
|---|---|---|
| simple, single-valued | one value, no parts | an oval |
| **composite** | it has parts that differ in meaning | an oval with ovals |
| **multivalued** | one entity can have several values | a **double** oval |
| **derived** | it follows from what is stored | a **dashed** oval |

In a **table** of the relational model each cell holds exactly one value or NULL. There is no place for several.
:::

::::example{#ex-doctor level="medium" title="The card of a doctor" depth="quick"}
A clinic writes down for each doctor: registration number, name (first, last), degrees such as MBBS and MD, date of joining, years of service. Draw the ovals.

:::step{why="No two doctors share it."}
`registration number` is the key: underlined.
:::

:::step{why="It has the parts `first` and `last`."}
`name` is composite.
:::

:::step{why="One doctor can have several of one sort."}
`degrees` is multivalued: a double oval.
:::

:::step{why="It follows from the date of joining."}
`years of service` is derived: a dashed oval.
:::

:::answer
One key, one composite, one multivalued, one derived, and `date of joining` is simple.
:::
::::

**Spot it:** “which is INCORRECT about attributes”, “composite”, “more than one value”, a double or dashed oval in a figure.

:::trick{#trick-parts-or-copies title="Parts differ, values are alike" depth="quick"}
Compare two of the pieces. Do they mean **different** things (street, city)? Then they are parts: composite. Are they two of the **same** thing (two phones)? Then it is multivalued.

- **Works when:** you must choose between composite and multivalued.
- **Fails when:** both are true, as for two addresses with a street and a city each. Then the attribute is composite **and** multivalued.
- **Example:** Date of birth: day, month, year differ in meaning. Composite.
:::

:::trick{#trick-er-or-table title="Ask first: diagram or table?" depth="quick"}
An oval may hold several values. A cell of a table may not. Read which of the two models a statement speaks about before you judge it.

- **Works when:** the options mix ER words (entity, attribute) and table words (row, relation).
- **Fails when:** you only look for the word “attribute”. Both models use it.
- **Example:** “In a row a phone attribute holds two numbers.” Row means table: not allowed.
:::

::::example{#ex-two-homes view="row" level="easy" title="Two addresses" adds="an attribute can be composite and multivalued at once" depth="quick"}
A person has a home address and a college address. Each has a street, a city and a pin code. How is `address` drawn?

:::step{why="Its parts differ in meaning."}
It is composite: three small ovals hang on it.
:::

:::step{why="One person can have several."}
It is multivalued too: it gets a double border.
:::

:::answer
A **double oval with three ovals**.
:::

:::machine{#fig-x-two-homes spec="dbms-02-ex-two-homes" depth="quick"}
:::
::::

::::example{#ex-birthday view="row" level="medium" title="The age that was stored" adds="a derived value goes wrong by itself" depth="quick"}
A table stores `born` and `age`. Nobody changes anything, and after some months a row is wrong. Why, and what is the repair?

:::step{why="It depends on today’s date."}
`age` is the value that can become wrong.
:::

:::step{why="Nobody wrote anything on the birthday."}
The stored number stays as it was.
:::

:::answer
Do not store the **derived** attribute. Work it out from `born` when it is asked for.
:::

:::machine{#fig-x-birthday spec="dbms-02-ex-birthday" depth="quick"}
:::
::::

::::example{#ex-one-cell view="row" level="medium" title="Two phones in one cell" adds="the relational model has no multivalued cell" depth="quick"}
Someone stores the text “94, 98” in the cell `phone` of Asha. A program looks for the owner of phone 98. What does it find?

:::step{why="The cell holds **one** value: the whole text."}
“94, 98” is not equal to 98, so Asha is not found.
:::

:::step{why="The model asks for one value in each cell."}
Write one row for each phone.
:::

:::answer
It finds **nobody**. A multivalued attribute needs a table of its own.
:::

:::machine{#fig-x-one-cell spec="dbms-02-ex-one-cell" depth="quick"}
:::
::::

::::example{#ex-flight-key view="row" level="gate" title="A key of two attributes" adds="a composite key is not a composite attribute" depth="quick"}
A flight number such as 6E-204 flies every day. An entity of `Flight` is one departure. Which key does it have, and is this key a composite attribute?

:::step{why="The same number flies every day."}
The number alone is no key.
:::

:::step{why="No two departures share both."}
Number and day together are the key.
:::

:::answer
The key is **{number, day}**: two simple attributes, both underlined. A composite attribute is one oval with parts. Here two ovals stand side by side.
:::
::::

:::pyq{id="cse-2012-cs-14" view="row" title="Which statement is incorrect?" tests="trick-er-or-table" depth="quick"}
:::

:::practice{id="nx-dbms-02-01-q01" view="row" title="A library book on paper" depth="quick"}
:::
:::practice{id="nx-dbms-02-01-q02" view="row" title="True for the diagram, true for the table?" depth="quick"}
:::

## Entity, attribute or relationship?

**Picture it:** an exam question gives you four short sentences and four diagrams that look almost the same.

In each wrong diagram one word has got the wrong symbol, or a line goes to the wrong box. You go through the sentences
one at a time, and give every word its symbol yourself.

:::machine{#fig-words spec="dbms-02-words" depth="quick"}
:::

Now write a diagram yourself. It is drawn, and then read back to you: is every sentence true?

:::machine{#fig-own spec="dbms-02-own" depth="quick"}
:::

:::note{#rule-words title="Rule: what becomes of a word" depth="quick"}
- **Rectangle:** a noun with facts of its own, and a way to tell its things apart.
- **Oval:** a noun that only describes one of these things.
- **Diamond:** a verb between two boxes. Its lines go to exactly the boxes that the sentence names.
- One noun gives **one** box, however many sentences use it.
:::

::::example{#ex-clinic level="medium" title="Two sentences of a clinic" depth="quick"}
“Doctors treat patients. Patients are admitted to wards, and each ward has a floor.” Draw it.

:::step{why="These nouns have facts of their own."}
Doctor, Patient and Ward are rectangles.
:::

:::step{why="Each verb joins two of the nouns."}
Two diamonds: *treats* (Doctor, Patient) and *admitted to* (Patient, Ward).
:::

:::step{why="It only describes a ward."}
Floor is an oval at Ward.
:::

:::answer
3 entity sets, 2 relationship sets. Patient stands in both sentences and is one box with two lines.
:::
::::

**Spot it:** a specification in sentences, and “which ER diagram correctly represents” it.

:::trick{#trick-one-sentence title="Check one sentence at a time" depth="quick"}
Take one sentence, and find its diamond in each option. Its lines must end at the two nouns of that sentence. Strike an option at the first wrong line.

- **Works when:** every sentence has one verb and two nouns.
- **Fails when:** a sentence names three things, such as “a doctor gives a patient a medicine”. Then one diamond has three lines.
- **Example:** “Members borrow books.” An option that ties *borrows* to Author is out.
:::

::::example{#ex-check view="row" level="easy" title="A diagram against its text" adds="a diamond can be tied to the wrong box" depth="quick"}
The text says: doctors treat patients, patients lie in wards. In the diagram “lies in” joins Doctor and Ward. Is it right?

:::step{why="“treats” must join Doctor and Patient, and it does."}
The first sentence is drawn right.
:::

:::step{why="“lies in” must join Patient and Ward."}
The diagram joins Doctor and Ward: wrong.
:::

:::answer
**Wrong.** All boxes and all diamonds are there, only one line is not.
:::

:::machine{#fig-x-check spec="dbms-02-ex-check" depth="quick"}
:::
::::

::::example{#ex-city view="row" level="medium" title="The city gets facts of its own" adds="an oval turns into a box when it gets properties" depth="quick"}
A student has a city. Later the college also wants the state of each city. What changes in the diagram?

:::step{why="A state is a fact about the city, not about the student."}
`state` does not belong to Student.
:::

:::step{why="Even the parts of a composite attribute must describe the student."}
An oval cannot carry a property of another thing.
:::

:::answer
**City becomes an entity set** with name and state, joined to Student by a relationship.
:::

:::machine{#fig-x-city spec="dbms-02-ex-city" depth="quick"}
:::
::::

::::example{#ex-loan-thing view="row" level="gate" title="Is a loan a box or a diamond?" adds="what is counted and referred to needs a box" depth="quick"}
“Members borrow books” gave a diamond. Now the library sends a reminder for each loan and charges a fine for it. Payments refer to one loan. What should Loan be?

:::step{why="A payment refers to one certain loan."}
The loan is a thing of its own.
:::

:::step{why="In the plain ER model a diamond joins only boxes."}
A diamond cannot be joined to a payment.
:::

:::answer
Make **Loan an entity set** with a number, joined to Member and to Book.
:::
::::

:::pyq{id="cse-2024-1-cs-10" view="row" title="Four diagrams, one specification" tests="trick-one-sentence" depth="quick"}
:::

:::practice{id="nx-dbms-02-01-q03" view="row" title="Count the boxes and diamonds" depth="quick"}
:::
:::practice{id="nx-dbms-02-01-q04" view="row" title="When is a colour a box?" depth="quick"}
:::

:::practice{id="nx-dbms-02-01-q05" view="row" title="Which key?" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- Rectangle: a kind of thing. Oval: a property. Diamond: a connection. Underlined: the key.
- Composite: parts that differ. Multivalued: several of the same sort, double oval. Derived: worked out, dashed.
- A cell of a table holds one value or NULL.
- A noun with facts of its own is a box. A verb between two boxes is a diamond.
- Check a diagram one sentence at a time.
:::

Next: a diamond says that two things are connected. How many of each may be connected, and who has to be?
