---
id: index-kinds
subject: dbms
chapter: indexing
title: Primary, clustered, secondary; dense and sparse
order: 1
prerequisites: [file-organisations]
pyq_topics: [db/indexing]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "The kinds of ordered indexes checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems. Facts about products from the PostgreSQL and MySQL manuals."
updated: "2026-12-26"
---


A textbook of 900 pages, and you want the page about deadlocks. You do not start at page 1. You open the last pages, find “deadlock, 412” and go there. Those few pages at the end are an **index**, and a database builds the same thing for its tables.

:::why{#why}
- **The problem:** The booking file has 2,00,000 blocks and is in the order of the booking number, the PNR. Somebody asks for all bookings of train 29205.
- **The obvious way:** Read the file from the first block to the last one. These bookings may stand anywhere.
- **Where it hurts:** 2,00,000 accesses for a few hundred rows, and the same again for the next train. Sorting the file by train would help here and spoil the search by PNR.
- **The idea:** Leave the file alone. Write a small second file with only the train numbers, **sorted**, and beside each one the place of its row.
:::

:::terms{#terms}
- **Search key:** The column that the index is sorted by. It need not be a key of the table.
- **Index entry:** A pair: one value of the search key, and a pointer.
- **Record pointer:** Leads to one record: its block and its slot.
- **Block pointer:** Leads to a block only.
- **Clustered:** The file is in the same order as the index, or nearly.
- **Dense, sparse:** An entry for every key value, or only for some of them.
:::

## A second file with the train numbers

Here are eight bookings, two in a block. Each row has a PNR, a train and a passenger. Watch the entries fly out of the file and find their places in the index.

:::machine{#fig-trains spec="dbms-10-trains" depth="quick"}
:::

- The index is sorted, although the file is not.
- It is much smaller than the file: a train number and a pointer in place of a whole row.
- There may be many indexes on one file: one on trains, one on days, one on passengers.

## An index in the order of the file

The same file, but now the index is on the PNR. The file is already in this order.

:::machine{#fig-pnrs spec="dbms-10-pnrs" depth="quick"}
:::

Each kind of index has a name. Two questions decide which one it is: is the **file** in this order, and can a value occur **twice**?

1. **Primary index:** the file is in this order, and each value occurs once.
2. **Clustering index:** the file is in this order, and values may repeat.
3. **Secondary index:** the file is in another order.

:::intuition{#picture title="Keep this picture" depth="quick"}
The index of a book and its table of contents. The table of contents runs side by side with the chapters. The index at the end jumps all over the book. Both are sorted, but only one is in the order of the pages.
:::

:::world{#world}
- **MySQL:** InnoDB keeps the rows inside the index of the primary key. So every table is clustered by it.
- **PostgreSQL:** `CLUSTER booking USING idx_train` puts the file into the order of an index, once. Later inserts do not keep this order.
- **Primary key:** Both build an index on it by themselves, because each insert must check that the value is new.
:::

## Clustered or not?

**Picture it:** you collect the books of one author. Sorted by author, they stand side by side, and you take them in one go. Sorted by title, you walk to another shelf for every book, although your list is just as neat.

- The index is sorted in both cases. The question is only whether the **file** has the same order.
- A file has one order. So it has at most **one** clustered index.

:::machine{#fig-clustered spec="dbms-10-clustered" depth="quick"}
:::

:::note{#rule-clustered title="Rule: what the matching rows cost" depth="quick"}
$$\text{clustered: } \left\lceil \frac{k}{\text{bfr}} \right\rceil \text{ or one more} \qquad \text{unclustered: up to } k$$

$k$ rows match, bfr rows fit in a block. These are the blocks of the **file**; the blocks of the index come on top.
:::

::::example{#ex-clustered level="medium" title="400 bookings of one train" depth="quick"}
A block holds 20 bookings, and 400 bookings are for train 29205. How many blocks of the file are read with a clustered and with an unclustered index?


:::step{why="Clustered: the rows are neighbours."}
$400/20 = 20$ blocks, or 21 if they begin inside a block
:::

:::step{why="Unclustered: each row may stand in a block of its own."}
up to 400 blocks
:::

:::answer
**About 20 against up to 400.**
:::
::::

**Spot it:** “ordering field”, “the same order as the data entries”, “clustering index”, or a cost for many matching rows.

:::trick{#trick-order-of-file title="Ask the file, not the key" depth="quick"}
Look only at the order of the file. The same order as the index means clustered. Nothing else counts.


- **Works when:** the options talk about candidate keys, primary keys or unique values: strike them.
- **Fails when:** the question says **primary** index or **clustering** index in the strict sense. Then uniqueness counts as well.
- **Example:** bookings sorted by train, an index on the train: clustered, although one train has many bookings.
:::

:::trick{#trick-key-ordering title="Two words, three names" depth="quick"}
Ordering and key: primary. Ordering and not a key: clustering. Not ordering: secondary.


- **Works when:** a question asks for the type of field an index is defined on.
- **Fails when:** a text calls any index on the primary key “primary”, even when the file is a heap.
- **Example:** bookings sorted by day, an index on the day: clustering.
:::

::::example{#ex-same-name view="row" level="easy" title="Two passengers called Ravi Kumar" adds="equal values are neighbours in the index, not in the file" depth="quick"}
The passenger file is in the order of pid, two rows in a block. The passengers 2 and 6 are both called Ravi Kumar. How many blocks of the file does the index on the name lead to?


:::step{why="The two entries stand side by side in the index."}
One look there
:::

:::step{why="Passenger 2 lies in block 1, passenger 6 in block 3."}
Two different blocks
:::

:::answer
**2 blocks** for 2 rows.
:::


:::machine{#fig-ex-same-name spec="dbms-10-ex-same-name" depth="quick"}
:::
::::

::::example{#ex-one-city view="row" level="medium" title="One stretch of the file" adds="with a clustered index the matching rows share blocks" depth="quick"}
Now the file is sorted by city. How many blocks hold the three passengers from Delhi?


:::step{why="One passenger from Ahmedabad comes first."}
Delhi begins in the middle of block 1
:::

:::step{why="Three rows from there."}
Blocks 1 and 2
:::

:::answer
**2 blocks** for 3 rows: $\lceil 3/2 \rceil = 2$. With three rows in a block it could still be 2, if they begin late.
:::


:::machine{#fig-ex-one-city spec="dbms-10-ex-one-city" depth="quick"}
:::
::::

::::example{#ex-worth view="row" level="gate" title="When the index does not pay" adds="an unclustered index can be worse than reading everything" depth="quick"}
A file has 500 blocks with 10 records each. A query matches 15% of the records. An unclustered index gives their pointers. Is it better to read the whole file?


:::step{why="All records."}
$500 \times 10 = 5000$
:::

:::step{why="Matching records."}
$0.15 \times 5000 = 750$, so up to 750 block accesses
:::

:::step{why="Reading the whole file."}
500 block accesses, in a row
:::

:::answer
**Read the whole file.** The index would pay only below 500 matching records.
:::
::::

:::pyq{id="cse-2015-1-cs-24" view="row" title="The same order as the index" tests="trick-order-of-file" depth="quick"}
:::
:::pyq{id="cse-2013-cs-15" view="row" title="When is an index clustered?" tests="trick-order-of-file" depth="quick"}
:::
:::pyq{id="cse-2008-cs-16" view="row" title="The field of a clustering index" tests="trick-key-ordering" depth="quick"}
:::
:::practice{id="nx-dbms-10-01-q01" view="row" title="How many of each kind?" depth="quick"}
:::
:::practice{id="nx-dbms-10-01-q02" view="row" title="What does the query cost?" depth="quick"}
:::

## Dense or sparse?

**Picture it:** a dictionary with the first word of each page at its top. You look for “index”, see “inch” on one page and “ink” on the next, and you know the page. The words in between need no entry: they are sorted.

- **Dense:** an entry for every value. You can find any key in any file.
- **Sparse:** an entry for each block. You find the block, and the order of the file does the rest.

:::machine{#fig-strike spec="dbms-10-strike" depth="quick"}
:::

:::note{#rule-sparse title="Rule: sparse needs a sorted file" depth="quick"}
$$\text{dense: one entry for each value} \qquad \text{sparse: one entry for each block}$$

To find $k$ in a sparse index, take the largest entry that is not above $k$ and read its block. This works only if the file is sorted by the same column.
:::

::::example{#ex-sparse level="medium" title="Count the entries" depth="quick"}
The booking file has 40,00,000 records, 20 in a block. How many entries has a dense, how many a sparse index on the PNR?


:::step{why="Dense: one for each PNR."}
40,00,000 entries
:::

:::step{why="Sparse: one for each block."}
$40{,}00{,}000/20 = 2{,}00{,}000$ entries
:::

:::answer
**40,00,000 and 2,00,000.** The sparse one is as many times smaller as records fit in a block.
:::
::::

**Spot it:** “an entry for every search-key value”, “one entry for each block”, “block anchor”, or “can this index be sparse?”.

:::trick{#trick-can-be-sparse title="Sparse? Look for the order" depth="quick"}
An index may be sparse only if the file is sorted by its column. So a secondary index is always dense.


- **Works when:** the lowest level of the index points into the file.
- **Fails when:** it is an upper level of an index. It points to index blocks, and those are always sorted.
- **Example:** a file sorted by PNR, an index on the train: it must be dense.
:::

::::example{#ex-not-there view="row" level="easy" title="Between two entries" adds="a sparse index also proves that a key is missing" depth="quick"}
The entries are 4, 18, 36, and the file is sorted. Look for 30.


:::step{why="The largest entry not above 30."}
18
:::

:::step{why="Read its block: 18, 25, 31."}
No 30
:::

:::answer
**30 is not in the file.** It could stand nowhere else.
:::


:::machine{#fig-ex-not-there spec="dbms-10-ex-not-there" depth="quick"}
:::
::::

::::example{#ex-lost view="row" level="medium" title="A key that gets lost" adds="without the order the block is a wrong guess" depth="quick"}
The file is not sorted: (31, 4, 18), (50, 9, 36), (13, 42, 25). Somebody still keeps only the first key of each block. Look for 42.


:::step{why="The entries, sorted: 13, 31, 50."}
The largest one not above 42 is 31
:::

:::step{why="Its block holds 31, 4, 18."}
42 is not there
:::

:::answer
**42 is lost**, although it is in the file.
:::


:::machine{#fig-ex-lost spec="dbms-10-ex-lost" depth="quick"}
:::
::::

::::example{#ex-values view="row" level="gate" title="One entry for each value" adds="dense counts values, and values may repeat" depth="quick"}
A file of 40,00,000 bookings is sorted by train. There are 1200 trains. A dense index on the train number has an entry for every **value**, and each entry points to the first record with it. How many entries?


:::step{why="Count different values, not records."}
1200
:::

:::step{why="The file is sorted, so the other records follow the first one."}
No more pointers are needed
:::

:::answer
**1200 entries.** If every record had an entry, there would be 40,00,000.
:::
::::

:::pyq{id="cse-2026-2-cs-36" view="row" title="A hash index and a B⁺ tree" tests="trick-can-be-sparse" depth="quick"}
:::
:::practice{id="nx-dbms-10-01-q03" view="row" title="Which statements hold?" depth="quick"}
:::
:::practice{id="nx-dbms-10-01-q04" view="row" title="Which index may be sparse?" depth="quick"}
:::

## Which field is it built on?

**Picture it:** a teacher calls the pupils to the front in the order 3, 1, 2 and does not say why. You try: by height? No, number 1 is taller than number 2. By name? Asha, Kiran, Ravi: yes. The order gives the rule away.

- The index holds record numbers in the order of its search key.
- So put the records in that order, and look for the column that runs from small to large.

:::machine{#fig-listed spec="dbms-10-listed" depth="quick"}
:::

:::note{#rule-listed title="Rule: the right column runs sorted" depth="quick"}
$$\text{column}[r_1] \le \text{column}[r_2] \le \dots \le \text{column}[r_n]$$

$r_1, r_2, \dots$ are the record numbers in the order of the index. One pair in the wrong order is enough to strike a column.
:::

::::example{#ex-listed level="medium" title="Strike the columns" depth="quick"}
Records: 1 (Rice, 60), 2 (Oil, 140), 3 (Salt, 20), 4 (Dal, 90). The index lists 4, 2, 1, 3. Name or price?


:::step{why="Names in this order."}
Dal, Oil, Rice, Salt: sorted
:::

:::step{why="Prices in this order."}
90, 140, 60: 60 comes after 140, out
:::

:::answer
**The name.**
:::
::::

**Spot it:** a small table and an index that is only a list of record numbers.

:::trick{#trick-first-pair title="Look for one wrong pair" depth="quick"}
Take the first two record numbers and compare all columns there. Then the next two. Columns drop out fast.


- **Works when:** one column is asked for and the index is sorted upwards.
- **Fails when:** the index is sorted downwards. Then every pair must fall.
- **Example:** the list begins with 4, 2 and the prices are 90, 60: price is out after one look.
:::

::::example{#ex-fares view="row" level="easy" title="Seven fares" adds="equal values may stand in any order" depth="quick"}
The index lists 5, 2, 1, 4, 3, 7, 6. The fares in this order: 310, 540, 540, 1180, 1180, 1490, 2150. Is it built on the fare?


:::step{why="Each value is at least as large as the one before."}
Sorted
:::

:::step{why="Records 1 and 2 are equal, and so are 3 and 4."}
Either may come first
:::

:::answer
**Yes, it is built on the fare.**
:::


:::machine{#fig-ex-fares spec="dbms-10-ex-fares" depth="quick"}
:::
::::

::::example{#ex-trains view="row" level="medium" title="Six trains" adds="a column with few values can also drop out" depth="quick"}
The index lists 1, 5, 6, 2, 4, 3. Try the name, the first station and the time of departure.


:::step{why="Stations: NDLS, MMCT."}
Out at once
:::

:::step{why="Names: Aravalli, Konkan, Western, Aravalli."}
Out at the fourth
:::

:::step{why="Times: 06:10, 13:05, 16:25, 17:45, 18:30, 19:55."}
Sorted
:::

:::answer
**The time of departure.**
:::


:::machine{#fig-ex-trains spec="dbms-10-ex-trains" depth="quick"}
:::
::::

::::example{#ex-two-fit view="row" level="gate" title="Two columns fit" adds="the list alone may not decide" depth="quick"}
Records: 1 (train 29101, seat 12), 2 (train 29101, seat 13), 3 (train 29205, seat 17). The index lists 1, 2, 3. Is it built on the train or on the seat?


:::step{why="Trains: 29101, 29101, 29205."}
Sorted
:::

:::step{why="Seats: 12, 13, 17."}
Sorted as well
:::

:::answer
**It cannot be decided.** An exam question has exactly one column that fits, so check all of them.
:::
::::

:::pyq{id="cse-1998-a-35" view="row" title="Five records and a list" tests="rule-listed" depth="quick"}
:::
:::practice{id="nx-dbms-10-01-q05" view="row" title="Find the column" depth="quick"}
:::
:::practice{id="nx-dbms-10-01-q06" view="row" title="Write the list yourself" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- An index is a small sorted file: search key and pointer.
- Clustered: the file is in the order of the index. At most one for each file.
- Ordering and key: primary. Ordering, not a key: clustering. Not ordering: secondary.
- $k$ matching rows: about $k/\text{bfr}$ blocks when clustered, up to $k$ when not.
- Sparse needs a sorted file. A secondary index is always dense.
- A list of record numbers: put the records in that order and read down each column.
:::

Next: how many blocks an index has, and what happens when the index itself gets too large.
