---
id: weak-entities
subject: dbms
chapter: er-model
title: "Weak entity sets"
order: 3
prerequisites: []
pyq_topics: [db/er]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch02_lessons.py, ch02_tricks.py and ch02_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch02_tricks.py."
  - "Weak entity sets, discriminators and identifying relationships checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (weak entity types)."
updated: "2026-12-26"
---

A passenger looks for seat C1-12. The station is full, and three trains stand at the platforms. Two of them have a seat C1-12. The number on the ticket is right, and it still finds no seat.

:::why{#why}
- **The problem:** Some things have a number that is only good inside something else: seat C1-12 of a train, line 3 of a bill.
- **The obvious way:** Take the number as the key.
- **Where it hurts:** The number comes back in the next train. Two seats, one key: the second one cannot be stored.
- **The idea:** Borrow the key of the thing around it. Train **and** seat number together find one seat.
:::

:::terms{#terms}
- **Strong entity set:** It has a key of its own: Train, with its number.
- **Weak entity set:** Its own attributes are not enough for a key: Seat.
- **Owner:** The entity set that lends its key.
- **Identifying relationship:** The relationship that leads to the owner. Some books say **supporting** relationship.
- **Partial key (discriminator):** The attribute that tells apart the weak entities of **one** owner: the seat number.
:::

## Seat C1-12 in two trains

You know that a key must tell all entities of a set apart. Test it on seats.

:::machine{#fig-rooms spec="dbms-02-rooms" depth="quick"}
:::

- `seat_no` alone fails: C1-12 is there twice.
- `train_no` alone fails too: a train has many seats.
- Together they find one seat. So the full key is **the owner’s key and the partial key**.

## Could you avoid it?

1. **Invent a number for every seat of the railway.** It works, and then Seat is strong. *But:* nobody knows it. On the seat stands C1-12.
2. **Write the train’s name as a normal attribute of Seat.** *Fails:* the connection to Train is hidden in a word. A spelling mistake makes a train that does not exist.
3. **Draw the connection, and mark that it lends a key.** Now everybody sees that a seat makes no sense without its train.

:::intuition{#picture title="Keep this picture" depth="quick"}
A first name in a family. “Ravi” finds one person at home and hundreds in a city. The family name is the owner’s key, the first name is the partial key.
:::

:::world{#world}
- **A bill:** Line 1, line 2, line 3. The next bill starts again with line 1.
- **A room in a hostel:** Five hostels, and each has a room 101. The hostel’s name comes before it.
- **Files on a disk:** Two files may both be called `notes.txt`, in two folders. The path is the full key.
- **IP addresses at home:** Your laptop may be 192.168.1.5, and so may your neighbour’s. The number is only good inside one network.
:::

## The whole booking office

Now you have every symbol that the booking office needs. These are its rules, one sentence each. Cover the drawing, and try the next symbol yourself.

:::machine{#fig-system spec="dbms-02-system" depth="quick"}
:::

- **Three weak boxes:** Fare, Seat and Run all borrow the number of the train.
- **Booking is a box**, not a diamond. It has a number and a status, and payments point at it.
- **One rule has no symbol:** a seat is sold only once for the same day. Write it beside the drawing. The tables will need it.

## Which side must take part?

**Picture it:** the options sound alike: the weak side must participate totally, the owner must, both must, neither must. Do not guess.

Take a train out of service and see what is left of its seats. Then add a new train
that has no seat yet.

:::machine{#fig-orphans spec="dbms-02-orphans" depth="quick"}
:::

:::note{#rule-weak-key title="Rule: the full key, and who must take part" depth="quick"}
$$\text{key of } W = \text{key of the owner} \;\cup\; \text{partial key of } W$$

- The **weak** side participates **totally**. Without an owner it has only half a key.
- The **owner** side is free: a train may have no seat.
- One weak entity has **one** owner entity. The relationship is **1:N** from owner to weak, or 1:1.
:::

::::example{#ex-train level="medium" title="A coach in a train" depth="quick"}
`Train(tno, name)` has coaches, and `Coach(cno, class)` is weak: S1 exists in many trains. Give the key of Coach, and say what a double line and a single line mean here.

:::step{why="It tells the coaches of one train apart."}
`cno` is the partial key of Coach.
:::

:::step{why="A weak set adds the key of its owner."}
The full key is {`tno`, `cno`}.
:::

:::step{why="The line is double at Coach and single at Train."}
Every coach belongs to a train. A train may have no coach yet.
:::

:::answer
Key **{tno, cno}**, total at Coach, partial at Train.
:::
::::

**Spot it:** “owner entity set”, “identifying relationship”, “MUST have total participation”, “discriminator”.

:::trick{#trick-who-needs-whom title="Take the owner away, then the weak one" depth="quick"}
Delete the owner: does the other lose its name? Then the other one is weak, and **its** side is total. The owner keeps its key, so nothing is forced there.

- **Works when:** the question asks which side **must** take part.
- **Fails when:** the story adds a rule, such as “every hostel has a room”. Then the owner side is total too.
- **Example:** A line without its bill has no name. Line is total.
:::

::::example{#ex-lines view="row" level="easy" title="The lines of a bill" adds="the partial key starts again for every owner" depth="quick"}
A bill has a number and a day. Its lines are numbered 1, 2, 3 and hold an item and a price. What is the key of Line?

:::step{why="Every bill has a line 1."}
`lno` alone is not enough.
:::

:::step{why="Borrow the owner’s key."}
The key is {`bno`, `lno`}.
:::

:::answer
**{bno, lno}**.
:::

:::machine{#fig-x-lines spec="dbms-02-ex-lines" depth="quick"}
:::
::::

::::example{#ex-childless view="row" level="medium" title="Employees and their children" adds="the owner may stand alone" depth="quick"}
A company stores the children of its employees for the health insurance. A child is found by the employee and the first name. John has no children. Is this state allowed?

:::step{why="All three children have a line."}
The weak side is total: each child has an employee.
:::

:::step{why="John has no line, and that is allowed."}
The owner side is partial.
:::

:::answer
**Allowed.** Only a child without an employee would break the diagram.
:::

:::machine{#fig-x-childless spec="dbms-02-ex-childless" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="gate" title="A bed in a room in a hostel" adds="an owner can be weak itself, and keys grow" depth="quick"}
Hostel has the key `hname`. Room is weak with `rno`, and Bed is weak with `bno` and belongs to a room. What is the key of Bed, and how many attributes has it?

:::step{why="Room is weak, and Hostel is its owner."}
The key of Room is {`hname`, `rno`}.
:::

:::step{why="The owner of Bed is Room. Borrow its **full** key."}
The key of Bed is {`hname`, `rno`, `bno`}.
:::

:::answer
**Three attributes.**
:::

:::machine{#fig-x-chain spec="dbms-02-ex-chain" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-10" view="row" title="Who MUST participate totally?" tests="trick-who-needs-whom" depth="quick"}
:::

:::practice{id="nx-dbms-02-03-q01" view="row" title="How long is the key?" depth="quick"}
:::
:::practice{id="nx-dbms-02-03-q02" view="row" title="Weak entity sets" depth="quick"}
:::

## Which symbol stands for it?

**Picture it:** a diagram from an exam paper is full of double lines, double boxes and dashed lines, and the question asks for just one of them. The marks are not decoration. Each one says the same thing about
another symbol: “not on its own”.

:::machine{#fig-double spec="dbms-02-double" depth="quick"}
:::

:::note{#rule-symbols title="Rule: the marks of weakness" depth="quick"}
| What | Symbol |
|---|---|
| weak entity set | **rectangle** with a double border |
| identifying (supporting) relationship | **diamond** with a double border |
| every weak entity takes part | double **line** |
| partial key | **dashed** underline |

An **oval** with a double border has nothing to do with weakness. It is a multivalued attribute.
:::

Now you: say what each symbol stands for.

:::machine{#fig-symbols spec="dbms-02-symbols" depth="quick"}
:::

::::example{#ex-read-figure level="medium" title="Read a diagram" depth="quick"}
A figure shows Bank (rectangle), Branch (double rectangle), a double diamond `has` between them, `code` underlined at Bank and `bno` with a dashed underline at Branch. Write down what you know.

:::step{why="It is drawn as a double rectangle."}
Branch is weak.
:::

:::step{why="The double diamond leads to it."}
Bank is the owner.
:::

:::step{why="It has a dashed underline."}
`bno` is only a partial key.
:::

:::answer
Key of Branch: **{code, bno}**. Every branch belongs to exactly one bank.
:::
::::

**Spot it:** “which symbol represents”, “double border”, “bold border”, “dashed underline”.

:::trick{#trick-shape-first title="Read the shape, then the border" depth="quick"}
The shape says **what** it is: rectangle entity set, diamond relationship, oval attribute. The border comes second. Strike all options with the wrong shape before you think about borders.

- **Works when:** the question asks for the symbol of one named thing.
- **Fails when:** you expect double to mean weak everywhere. A double oval means several values.
- **Example:** “Supporting relationship”: a relationship is a diamond. Only one option has diamonds.
:::

::::example{#ex-two-diamonds view="row" level="easy" title="Two diamonds at one weak box" adds="only the diamond that lends the key is double" depth="quick"}
Line is weak and belongs to Bill through `contains`. It is also joined to Item through `of`. Which diamonds have a double border?

:::step{why="It leads to Bill, whose key is borrowed."}
`contains` is the double diamond.
:::

:::step{why="It only says which item is meant."}
`of` stays a normal diamond.
:::

:::answer
Only **contains**.
:::
::::

::::example{#ex-symbol-sort view="row" level="medium" title="A seat, drawn step by step" adds="all four marks come together" depth="quick"}
Someone draws Seat with a double rectangle, but leaves `has` single and the line single. What is missing, and why?

:::step{why="Seat borrows a key, and the diamond must show from where."}
The diamond becomes double.
:::

:::step{why="A seat without a train has no name."}
The line at Seat becomes double.
:::

:::step{why="`seat_no` is only half a key."}
It gets a dashed underline.
:::

:::answer
Three marks are missing. **The four always come together.** Play the figure once more and watch their order.
:::
::::

::::example{#ex-make-strong view="row" level="gate" title="Give it a number, and it is strong" adds="weakness is a choice of the designer" depth="quick"}
A copy of a book was found by ISBN and copy number. Now each copy gets a barcode that is unique in the whole library. What changes in the diagram?

:::step{why="`barcode` is a key of its own now."}
Copy becomes a normal rectangle with an underlined key.
:::

:::step{why="A copy still belongs to a book, but no key is borrowed."}
The diamond becomes a normal one.
:::

:::step{why="It is now a rule of the library that every copy has a book."}
The double line may stay.
:::

:::answer
Copy is **strong**, and only the double **line** may stay.
:::

:::machine{#fig-x-copy spec="dbms-02-ex-copy" depth="quick"}
:::
::::

::::example{#ex-total-not-weak view="row" level="gate" title="Total, but not weak" adds="a double line alone proves nothing" depth="quick"}
Every order must have a customer, and orders are numbered through the whole shop. Is Order weak?

:::step{why="A double line means total participation."}
Every order has a customer.
:::

:::step{why="Order has a key of its own: the order number."}
Order is a strong entity set.
:::

:::answer
**No.** Weak entities are always total, but total does not mean weak.
:::

:::machine{#fig-x-day-one spec="dbms-02-ex-day-one" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-14" view="row" title="The supporting relationship" tests="trick-shape-first" depth="quick"}
:::

:::practice{id="nx-dbms-02-03-q03" view="row" title="One figure, one question" depth="quick"}
:::
:::practice{id="nx-dbms-02-03-q04" view="row" title="Strong or weak?" depth="quick"}
:::

:::practice{id="nx-dbms-02-03-q05" view="row" title="The marks of a new design" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- A weak entity set has no key of its own. It borrows the **full** key of its owner.
- Key = owner’s key and partial key. In a chain the keys grow.
- The weak side is total and has exactly one owner. The owner side is free.
- Double rectangle, double diamond, double line, dashed underline. A double oval means several values.
- Total does not mean weak.
:::

Next: Student and Teacher share a name and a phone. How do you draw that one thing is also another?
