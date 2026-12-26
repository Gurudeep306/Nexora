---
id: design-in-practice
subject: dbms
chapter: normal-forms
title: Design in practice, and when to stop
order: 9
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 28
difficulty: support
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch08_lessons.py, ch08_tricks.py and ch08_practice.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-25"
---

The hostel office gives you a paper form with one line for each student, and says: “Make a database of this.” Nobody hands you a list of dependencies. And a colleague says: “Please don't cut it too
finely, our reports are slow.” Where do you begin, and where do you stop?

:::why{#why}
- **The problem:** Real work starts with sentences and forms, not with $A \to B$.
- **The obvious way:** Make one table that looks like the form.
- **Where it hurts:** The form repeats the warden on every line. Your table will do so as well, with all the troubles you know.
- **The idea:** Turn sentences into arrows, let the method build the tables, and only then decide about a copy, with numbers.
:::

:::terms{#terms}
- **Requirement:** One sentence about the real world that must always be true.
- **Denormalising:** Storing a fact a second time **on purpose**, to make reading cheaper.
- **Derived value:** A value you can work out from others, such as the total of a bill.
- **Snapshot:** A value that was true at one moment and must not change later, such as the price paid.
:::

## Sentences become arrows

Read the form line by line. After each sentence ask: “Does one thing fix another?”

:::machine{#fig-form spec="dbms-08-form" depth="quick"}
:::

- “A student **has one** room” is an arrow. “Several students share a room” forbids the arrow back.
- A sentence that forbids an arrow is worth as much as one that gives an arrow.

## Arrows become tables

1. **Copy the form.** *Fails:* the warden stands on every line.
2. **Make one table for each noun by feeling.** *Risky:* the rent might land with the student.
3. **Run the synthesis.** Each left side becomes a table. The things of the real world appear by themselves: student, room, block.

:::machine{#fig-build spec="dbms-08-build" depth="quick"}
:::

The whole chapter in one piece, with one table that goes all the way:

:::machine{#fig-journey spec="dbms-08-journey" depth="quick"}
:::

:::proof{#copy-or-fact of="a test that tells a copy from a fact" depth="deep"}
Ask: “If the original changes tomorrow, **should** this value change too?”

**Yes:** then it is a copy. An arrow leads from the original to it, and if both are stored, they can drift apart.

**No:** then no arrow holds. The price paid on Monday does not follow from the item, for the item's price moves. It follows from the line of the bill: `bill, item → price paid`. So the design is still normalised.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A spare key to your house. It saves time on the day you are locked out. But when you change the lock, somebody must remember the spare key. Cut a spare key when you lock yourself out often and
change the lock rarely.
:::

:::world{#world}
- **Shops:** The bill stores the price paid. This is a snapshot, not a mistake.
- **Social apps:** The number of likes is stored beside the post. It is read a thousand times for each like, and it can be counted again at night.
- **Reporting:** Data warehouses keep wide tables with copies. They are filled by one program, so nobody can change one copy alone.
:::

## From a form to a schema

**Picture it:** you sit at a library counter for an hour and write down what people say. Each sentence is a card. You sort the cards into three piles: gives an arrow, forbids an arrow, says nothing
about it.

:::machine{#fig-library spec="dbms-08-library" depth="quick"}
:::

:::note{#rule-method title="Rule: from words to tables" depth="quick"}
1. List the columns. 2. Turn each sentence into an arrow or a ban. 3. Find the keys. 4. Synthesise 3NF. 5. Test BCNF. 6. Ask for independent lists.

Show the arrows to the people who know the work. They find the wrong one in a minute.
:::

::::example{#ex-form level="medium" title="A clinic" depth="quick"}
“Each visit has one patient, one doctor and one day. A patient has a name and a phone. A doctor has one room.” Which tables?


:::step{why="Sentences to arrows."}
`visit → patient, doctor, day`; `patient → name, phone`; `doctor → room`
:::

:::step{why="Three left sides, already minimal."}
three tables
:::

:::step{why="`visit` is the key of all."}
nothing to add
:::

:::answer
**`visit(visit, patient, doctor, day)`, `patient(patient, name, phone)`, `doctor(doctor, room)`.**
:::
::::

**Spot it:** a description in words, and the question which tables or keys follow.

:::trick{#trick-one-or-many title="Ask both ways: one, or many?" depth="quick"}
For two columns ask twice: “For one $X$, how many $Y$?” and “For one $Y$, how many $X$?” Only the answer “at most one” makes an arrow.

- **Works when:** the person answers for all time, not for today's data.
- **Fails when:** the answer is “normally one”. Then there is no arrow: one exception breaks the table.
- **Example:** one copy, one ISBN: `copy → isbn`. One ISBN, many copies: no arrow back.
:::

::::example{#ex-rides view="row" level="easy" title="A taxi app" adds="each thing gets its table" depth="quick"}
“Each ride has one driver and one fare. A driver uses one car, and a car may be shared.” Which tables?


:::step{why="`ride → driver, fare` and `driver → car`."}
two left sides
:::

:::step{why="“May be shared” forbids `car → driver`."}
no third arrow
:::

:::answer
**`ride(ride, driver, fare)` and `driver(driver, car)`.**
:::

:::machine{#fig-x-rides spec="dbms-08-ex-rides" depth="quick"}
:::
::::

::::example{#ex-exam view="row" level="medium" title="An exam timetable" adds="the design can stop at 3NF on purpose" depth="quick"}
“A paper has one slot. In one slot a hall has one paper. A hall has a number of seats.” Which tables, which form?


:::step{why="`paper → slot`, `slot, hall → paper`, `hall → seats`."}
groups: `paper, slot`; `slot, hall, paper`; `hall, seats`
:::

:::step{why="The first lies inside the second."}
drop it
:::

:::step{why="`paper` is no key there, but `slot` is prime."}
3NF
:::

:::answer
**2 tables.** BCNF would lose “one paper in a hall and slot”.
:::

:::machine{#fig-x-exam spec="dbms-08-ex-exam" depth="quick"}
:::
::::

::::example{#ex-history view="row" level="gate" title="The word “now”" adds="time changes the key" depth="quick"}
“A student has one room.” Later the office wants to know who lived where last year. What changes?


:::step{why="`roll → room` held only for one moment."}
With a year it is `roll, year → room`
:::

:::step{why="The room leaves the student's table."}
`lived(roll, year, room)`
:::

:::answer
**The key grows, and a table is added.** Ask about history before you build.
:::
::::

:::practice{id="nx-dbms-08-09-q01" view="row" title="Sentence to arrow" depth="quick"}
:::
:::practice{id="nx-dbms-08-09-q02" view="row" title="Tables of a gym" depth="quick"}
:::
:::practice{id="nx-dbms-08-09-q03" view="row" title="The keys of a booking" depth="quick"}
:::

## When is a copy worth it?

**Picture it:** two lines on paper. One is the cost of the clean design, the other the cost with a copy. On the left everybody writes, on the right everybody reads. Somewhere the lines cross. On which
side of that point do you live?

:::machine{#fig-mix spec="dbms-08-mix" depth="quick"}
:::

:::note{#rule-crossing title="Rule: the crossing point" depth="quick"}
$$s \cdot (r_1 - r_2) = (1 - s) \cdot (w_2 - w_1)$$

$s$: share of reads. $r_1, r_2$: pages for one read without and with the copy. $w_1, w_2$: the same for one write. **More** reads than $s$: the copy pays.
:::

::::example{#ex-crossing level="medium" title="Find the crossing point" depth="quick"}
A read costs 6 pages, or 2 with the copy. A write costs 2, or 14 with the copy. From which share of reads does the copy pay?


:::step{why="A read saves $6 - 2 = 4$ pages, a write loses $14 - 2 = 12$."}
$4s = 12(1 - s)$
:::

:::step{why="Solve."}
$16s = 12$, $s = 0.75$
:::

:::answer
**Above 75 % reads.**
:::
::::

**Spot it:** “denormalise”, “read-heavy”, costs for a read and a write in two designs.

:::trick{#trick-gain-loss title="Loss over gain plus loss" depth="quick"}
Crossing point $s = \dfrac{\text{loss of a write}}{\text{gain of a read} + \text{loss of a write}}$.

- **Works when:** costs are averages of one read and one write, in the same unit.
- **Fails when:** reads are not dearer without the copy. Then the copy never pays.
- **Example:** gain 4, loss 12: $12 / 16 = 75\,\%$.
:::

::::example{#ex-mix-read view="row" level="easy" title="Mostly reading" adds="compare the averages at one mix" depth="quick"}
A read costs 5 or 1 pages, a write 2 or 10. 80 % are reads. Average cost of both designs?


:::step{why="Clean: $0.8 \cdot 5 + 0.2 \cdot 2$"}
4.4
:::

:::step{why="With the copy: $0.8 \cdot 1 + 0.2 \cdot 10$"}
2.8
:::

:::answer
**4.4 against 2.8.** The copy pays.
:::

:::machine{#fig-x-mix-read spec="dbms-08-ex-mix-read" depth="quick"}
:::
::::

::::example{#ex-mix-write view="row" level="medium" title="Not enough reading" adds="below the crossing point" depth="quick"}
A read costs 4 or 1 pages, a write 2 or 11. 60 % are reads. Is the copy worth it?


:::step{why="Clean: $0.6 \cdot 4 + 0.4 \cdot 2$"}
3.2
:::

:::step{why="With the copy: $0.6 \cdot 1 + 0.4 \cdot 11$"}
5.0
:::

:::step{why="Crossing: $9 / (3 + 9)$"}
75 %
:::

:::answer
**No**, 60 % lies below 75 %.
:::

:::machine{#fig-x-mix-write spec="dbms-08-ex-mix-write" depth="quick"}
:::
::::

::::example{#ex-keep-right view="row" level="gate" title="Who keeps the copy right?" adds="a copy needs an owner" depth="quick"}
A post stores its number of likes. Name three ways to keep it true, and what each costs.


:::step{why="In the same transaction as each like."}
always right, every write is dearer
:::

:::step{why="A trigger, or a view that the database stores."}
nobody forgets it, still a dearer write
:::

:::step{why="A nightly recount."}
cheap writes, wrong for some hours
:::

:::answer
**Choose by one question:** how long may the number be wrong?
:::
::::

:::practice{id="nx-dbms-08-09-q04" view="row" title="The crossing point" depth="quick"}
:::
:::practice{id="nx-dbms-08-09-q05" view="row" title="Which one is a copy?" depth="quick"}
:::

## Your turn

:::machine{#fig-own spec="dbms-08-own" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Sentences give arrows or forbid them. Ask both ways: one, or many?
- Arrows, keys, synthesis, BCNF test, independent lists: in this order.
- Stay in 3NF where BCNF would lose an important rule.
- Copy or fact? Should it change when the original changes?
- Copy only with numbers: gain of the reads against loss of the writes.
- Each copy needs someone who keeps it true.
:::

Next: how all these rows lie on a disk.
