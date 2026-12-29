# Databases: master outline

The job book, the split into parts and the rules are in `docs/gate/notes-pipeline/dbms.md`; the quality bar is
`docs/gate/dbms/BENCHMARK.md`; how to make a figure is `docs/ui/database-figures.md`.

236 questions of the bank's subject `db` are here, each under exactly one lesson and one category. The other 53 (topic `sql`)
belong to the SQL course, `content/gate-notes/sql/`. `content/gate-notes/_checks/dbms/outline_pyq_assignment.py` fails if one is missing
or used twice.

- **Lesson heading:** `### dbms-NN-MM-slug`. The file is `NN-chapter/MM-slug.md` with `id: slug`. Slugs are fixed: links and progress are
  stored by them.
- **Category table:** one row for each kind of problem. What each row needs is in the benchmark.
- **The animation** column is the idea to show. A better one is welcome, a weaker one is not. The part that owns the chapter may split,
  join or rename a category in this file, on its own branch.
- **Bold ids** are from 2016 or later. **—** means no past question: the category is there because the syllabus names it, later ones need
  it, or it is an obvious next question.
- **Scope:** `GATE 2027` = named in the official syllabus or asked inside a named topic. `GATE support` = not named, but needed for what is.
  `Beyond GATE` = part of a complete database course and of interviews; the lesson says so in one line.
- **Chapter 6 is SQL**, written once, in the subject `sql`. No lesson here teaches a SQL statement; a query may stand beside algebra and calculus.

## Chapters

Chapters 1 to 15 are the GATE course, 16 to 20 the extra part. The owner's brief of 2026-12-28 decides what is in (`docs/gate/notes-pipeline/dbms.md`).

| # | Chapter | Folder | Part | Lessons | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|---|---|
| 1 | What a database is for | `01-why-databases` | A | 2 | 4 | 3 | 1 |
| 2 | The ER model | `02-er-model` | A | 6 | 14 | 12 | 5 |
| 3 | The relational model | `03-relational-model` | A | 4 | 8 | 12 | 3 |
| 4 | Relational algebra | `04-relational-algebra` | B | 9 | 22 | 40 | 7 |
| 5 | Relational calculus | `05-relational-calculus` | B | 4 | 8 | 11 | 3 |
| 6 | SQL | from the subject `sql` | SQL course | 8 of its lessons | its own | 53 there | |
| 7 | Functional dependencies | `07-functional-dependencies` | C | 7 | 14 | 22 | 9 |
| 8 | Normal forms | `08-normal-forms` | C | 8 | 19 | 40 | 10 |
| 9 | Files on the disk | `09-storage` | D | 3 | 6 | 2 | 1 |
| 10 | Indexes | `10-indexing` | D | 9 | 27 | 47 | 10 |
| 11 | What a query costs | `11-query-processing` | E | 3 | 6 | 7 | 1 |
| 12 | Transactions and schedules | `12-transactions` | F | 7 | 17 | 30 | 14 |
| 13 | Concurrency control | `13-concurrency-control` | G | 4 | 9 | 7 | 4 |
| 14 | Recovery | `14-recovery` | G | 3 | 7 | 3 | 1 |
| 15 | Revision | `15-revision` | Base | 3 | 0 | 0 | 0 |
| 16 | Extra: inside PostgreSQL | `16-inside-postgresql` | E | 2 | 3 | 0 | 0 |
| 17 | Extra: slow queries | `17-slow-queries` | E | 4 | 7 | 0 | 0 |
| 18 | Extra: crashes and many users | `18-crashes-many-users` | G | 5 | 10 | 0 | 0 |
| 19 | Extra: more than one machine | `19-many-machines` | E | 3 | 6 | 0 | 0 |
| 20 | Extra: SQL or NoSQL | `20-sql-or-nosql` | E | 3 | 6 | 0 | 0 |
| | **Total here** | | | **89** | **193** | **236** | **69** |

## Chapter 1: What a database is for

### dbms-01-01-files-to-databases · From files to a database

- Scope: GATE support
- Goal: Say what goes wrong when programs keep their own files, and which part of a database system repairs it.
- Needs first: none
- `pyq_topics`: db/normalization
- Traps: A database is the data; the DBMS is the program that looks after it.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| What breaks with plain files? | A college keeps fees and marks in two files; an address changes in one of them, two clerks save at once, the power fails half-way; each failure stops the picture and names the part of a DBMS that prevents it | — |
| Which data model is this? | The same five facts as a tree, as a network of records and as tables; a question is asked of all three and the path each must walk lights up | `cse-1992-b-13-a` |

### dbms-01-02-three-levels · Three levels and data independence

- Scope: GATE 2027
- Goal: Match any object to its level, and say which mapping absorbs a change.
- Needs first: files-to-databases
- `pyq_topics`: db/er
- Traps: Views belong to the external level; logical independence is the hard one, not the easy one.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Which level does it belong to? | One question sinks from a view through the tables to pages on a disk and rises again; the reader drops views, relations, indexes and files on their level | **`cse-2026-2-cs-5`** |
| What may change without breaking programs? | A column is split, then a file gets an index; the mapping that is rewritten lights up and everything above it stays still | `cse-1994-a-3-11` |

## Chapter 2: The ER model

### dbms-02-01-entities-attributes · Entities and attributes

- Scope: GATE 2027
- Goal: Turn a described world into entity sets with the right kind of attribute and key.
- Needs first: three-levels
- `pyq_topics`: db/er
- Traps: A composite attribute is not a multivalued one; a derived attribute is not stored.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Which kind of attribute is it? | A student card is taken apart: name splits in three, phone holds two values, age is worked out from the date; each gets its own oval | `cse-2012-cs-14` |
| Entity, attribute or relationship? | Sentences of a specification are underlined word by word, and nouns and verbs turn into boxes, ovals and diamonds | **`cse-2024-1-cs-10`** |

### dbms-02-02-relationships · Relationships: cardinality and participation

- Scope: GATE 2027
- Goal: Read and write cardinality ratios, participation and (min, max) pairs, and say what they force on the data.
- Needs first: entities-attributes
- `pyq_topics`: db/er
- Traps: Many-to-one says "at most one"; only total participation says "at least one".
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| What does many-to-one allow? | Two sets of dots joined by lines; the reader draws a line and the diagram says which ratio it breaks | **`cse-2018-cs-11`** |
| Total or partial? (min, max) | Dots without a line turn red when the double line is switched on; the same rule is written as (1, N) | — |
| Where does the attribute belong? | Rent is pinned to the room, then to the person: each time one stay overwrites another; on the relationship every stay keeps its own | `it-2005-cs-21` |
| Degree: three at once or three pairs? | A ternary fact is split into three binary ones and comes back with a fact nobody stated | — |

### dbms-02-03-weak-entities · Weak entity sets

- Scope: GATE 2027
- Goal: Recognise a weak entity set, draw it and give its full key.
- Needs first: relationships
- `pyq_topics`: db/er
- Traps: The weak side participates totally, not the owner; its discriminator alone is no key.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Which side must take part? | Two rooms numbered 101 in two hostels; the hostel is deleted and its rooms have no name left | **`cse-2024-2-cs-10`** |
| Which symbol stands for it? | The strong diagram gains double borders one after another, each with its reason | **`cse-2020-cs-14`** |

### dbms-02-04-extended-er · Specialisation, generalisation, aggregation

- Scope: GATE support
- Goal: Use ISA hierarchies and aggregation, and say when a plain relationship is enough.
- Needs first: weak-entities
- `pyq_topics`: none
- Traps: Disjoint and total are two separate choices.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Disjoint or overlapping, total or partial? | People fall through a triangle into student and teacher; four settings of two switches show who may stand where | — |
| A relationship on a relationship | A teacher guides a (student, project) pair; without aggregation the diagram cannot say it | — |

### dbms-02-05-er-to-tables · From ER diagram to tables

- Scope: GATE 2027
- Goal: Turn any diagram into tables with keys and foreign keys.
- Needs first: weak-entities, extended-er
- `pyq_topics`: db/er
- Traps: The key of the "many" side stays the key; an M:N table has both keys.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Where does the relationship go? | The diamond collapses into the table of the many side as one new column; for M:N it opens into a table of its own | **`cse-2017-2-cs-17`** |
| Weak entities, multivalued attributes, ISA | Each symbol turns into its table, one at a time, and the keys fly along | — |

### dbms-02-06-fewest-tables · The minimum number of tables

- Scope: GATE 2027
- Goal: Count the fewest tables for any diagram, and name their columns.
- Needs first: er-to-tables
- `pyq_topics`: db/er
- Traps: Two tables may become one only for 1:1 with total participation; a multivalued attribute always costs a table.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| How many tables at least? | The diagram folds together symbol by symbol while a counter falls; a merge that would leave NULL keys springs back | `cse-2015-1-cs-41` `cse-2008-cs-82` `cse-2005-cs-75` `it-2004-it-73` |
| Which columns do they have? | The finished tables are laid out and each option is held against them | `cse-2008-cs-83` |

## Chapter 3: The relational model

### dbms-03-01-relations · Relations, tuples and schemas

- Scope: GATE 2027
- Goal: Say what a relation is, and what it is not.
- Needs first: fewest-tables
- `pyq_topics`: db/ra
- Traps: A relation is a set: no order, no copies. Degree counts columns, cardinality rows.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Degree, cardinality, domain | A table is shaken: rows and columns change places and it stays the same relation; a copy of a row disappears | **`cse-2023-cs-6`** |
| What NULL means | One empty cell with three stories: unknown, does not exist, not told; comparing two of them gives neither yes nor no | — |

### dbms-03-02-keys · Superkeys, candidate keys, primary keys

- Scope: GATE 2027
- Goal: Find the keys of a described table or a given instance.
- Needs first: relations
- `pyq_topics`: db/normalization
- Traps: An instance can only refute a key, never prove one.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Which sets are keys here? | Columns are switched off until two rows look the same; what still tells all rows apart is a superkey, the smallest ones are candidate keys | `cse-2014-2-cs-22` `cse-2011-cs-12` |
| What can an instance prove? | A table with distinct values looks like a key until one legal row is added | `cse-1994-a-3-7` |

### dbms-03-03-foreign-keys · Foreign keys and integrity

- Scope: GATE 2027
- Goal: Decide which insert, delete or update a constraint refuses, and why.
- Needs first: keys
- `pyq_topics`: db/er, db/ra, db/sql
- Traps: A table may have many foreign keys, also to itself; NULL is allowed in one.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Which operation can break it? | Two tables with arrows from each value to its row; each of the four operations is tried and the broken arrow turns red | `it-2004-it-78` `cse-1997-a-50` |
| True for every legal state | Values of B always land inside the column C: the difference one way is empty, the other way is not | `cse-2012-cs-43` `cse-2004-cs-13` |
| How many, and to whom? | One table points to three others and to itself | **`cse-2021-2-cs-6`** |

### dbms-03-04-referential-actions · Cascade, set null, restrict

- Scope: GATE 2027
- Goal: Follow a delete or update through any chain of foreign keys.
- Needs first: foreign-keys
- `pyq_topics`: db/ra, db/sql
- Traps: A cascade can come back to the first table; set null stops the chain.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| What else is deleted? | One row is deleted and the wave runs along the arrows, step by step, until no row points into nothing | **`cse-2017-2-cs-19`** `cse-2005-cs-76` `cse-2001-a-50` |

## Chapter 4: Relational algebra

### dbms-04-01-select-project · Selection and projection

- Scope: GATE 2027
- Goal: Evaluate and simplify any chain of σ and π.
- Needs first: referential-actions
- `pyq_topics`: db/ra
- Traps: π removes copies; SQL's SELECT is π, not σ.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| What does the expression leave? | Rows are tested one by one and fall out; then columns close and equal rows melt into one | `cse-1996-b-76` |
| Swapping and merging σ and π | Two orders of the same operators run side by side; they part only when π removed a column that σ needs | `cse-2014-3-cs-21` `cse-1998-a-54` |

### dbms-04-02-set-operations · Union, difference, intersection, rename

- Scope: GATE 2027
- Goal: Combine relations of the same shape, and build one operator from the others.
- Needs first: select-project
- `pyq_topics`: db/ra
- Traps: ∩ is not basic: R − (R − S). Union compatible means same degree and domains, not same names.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| One operator from the others | Two overlapping tables; what is taken away twice is what they share | `cse-1998-a-33` `cse-1994-a-3-8` |
| Two, but not the same: self-pairs | A table meets its own copy under another name; only pairs of different rows with one name survive | `cse-2001-b-69-a` |
| At least k of something | Copies of one table stand beside each other: k rows need k copies, so k − 1 products | **`cse-2024-2-cs-35`** |

### dbms-04-03-joins · Products and joins

- Scope: GATE 2027
- Goal: Evaluate cross, theta, equi and natural joins by hand.
- Needs first: set-operations
- `pyq_topics`: db/ra
- Traps: A natural join uses all common names; with none it is the full product.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| How many tuples come out? | Each row of R walks along S; matching pairs fly down into the result, the others fall | **`cse-2024-1-cs-25`** **`cse-2019-cs-55`** `cse-2012-cs-50` |
| Joins on keys only | Projecting before the join loses which Q belonged to which P, and false pairs appear | `cse-2008-cs-68` |
| Moving σ through a join | The filter slides down the tree to the table that has its column | `cse-2001-a-25` |

### dbms-04-04-join-sizes · How large can a join be?

- Scope: GATE 2027
- Goal: Give the largest and smallest result of a join, with and without keys.
- Needs first: joins
- `pyq_topics`: db/normalization, db/ra
- Traps: m × n needs no common value to differ; a key on one side caps the result at the other side's size.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Maximum and minimum | Matching values are dragged together and apart: the result swells to m × n and shrinks to 0 | `cse-1999-a-18` |
| With a key or a foreign key | Each row finds at most one partner, or exactly one; the counter stops at the size of the referencing table | `cse-2010-cs-43` `it-2006-cs-14` `cse-2004-cs-14` |

### dbms-04-05-outer-joins · Outer joins

- Scope: GATE 2027
- Goal: Evaluate left, right and full outer joins and say when they equal an inner join.
- Needs first: joins
- `pyq_topics`: db/ra
- Traps: A condition on the right table after the join throws the padded rows out again.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Which rows are padded? | Rows left alone after the join come down with NULLs in the empty places | `cse-2015-2-cs-32` |
| When is it the same as a plain join? | A filter is put before, inside and after the join; padded rows live or die | **`cse-2018-cs-41`** |

### dbms-04-06-division · Division: "for all"

- Scope: GATE 2027
- Goal: Evaluate ÷ and write it with the basic operators.
- Needs first: joins
- `pyq_topics`: db/ra
- Traps: Divide by the whole list asked about, not by what happened to be taken.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Who has them all? | Each student holds a checklist of the courses; the boxes tick off, and only a full list stays | **`cse-2022-cs-15`** **`cse-2017-1-cs-46`** |
| Division without ÷ | All pairs that should exist, minus those that do: what is left names the ones who fail | `cse-2009-cs-45` `cse-1998-b-79` `cse-1997-b-76-b-i` |

### dbms-04-07-writing-queries · From English to algebra

- Scope: GATE 2027
- Goal: Write an expression for a sentence, by one fixed plan.
- Needs first: division, outer-joins
- `pyq_topics`: db/ra
- Traps: "Not registered for" is a difference, never σ with ≠.
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| Follow the joins | From the wanted column a path is drawn through the schema to the condition; the path becomes the expression | `cse-1997-b-76-a` `cse-1995-b-75-a` `cse-1995-b-75-b` `cse-1995-b-75-c` `cse-1992-b-13-b` |
| "Not", "never", "no" | The wrong σ≠ is run and keeps someone who should go; the difference repairs it | `cse-2002-b-63-a-i` `cse-1994-b-36-a` |
| "Both" and "every" | Two answers are laid over each other; "every" is what no counterexample touches | `cse-2002-b-63-a-ii` `cse-1991-b-12-b` |

### dbms-04-08-reading-queries · From algebra to English

- Scope: GATE 2027
- Goal: Say in one sentence what an expression finds.
- Needs first: writing-queries
- `pyq_topics`: db/ra
- Traps: A minus always takes away the losers: read the second half first.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| The minimum and the maximum | Every row is compared with every other; whoever loses once goes, and the best never lost | **`cse-2021-1-cs-27`** `cse-1997-b-76-b-ii` |
| All, some, or none of the others | For each person the partners stand beside; one bad partner is enough to be taken away | `cse-2014-3-cs-30` `cse-2007-cs-59` `cse-2004-cs-51` |

### dbms-04-09-extended-algebra · Grouping, bags and what algebra cannot do

- Scope: GATE support
- Goal: Use γ and bag operators, and name the queries plain algebra cannot express.
- Needs first: reading-queries
- `pyq_topics`: db/ra
- Traps: Set and bag algebra obey different laws.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Can algebra say it? | A path in a graph grows one join at a time; no fixed number of joins reaches every end; sums need a counter | `cse-2001-a-24` `cse-2000-a-1-23` |
| SELECT as algebra | The clauses of a query step into an operator tree: FROM is ×, WHERE is σ, SELECT DISTINCT is π | `cse-2003-cs-30` |
| Grouping with γ | Rows slide into piles by their group and each pile becomes one row | — |

## Chapter 5: Relational calculus

### dbms-05-01-tuple-calculus · Tuple relational calculus

- Scope: GATE 2027
- Goal: Read and write TRC queries with ∃.
- Needs first: extended-algebra
- `pyq_topics`: db/ra
- Traps: The variable before the bar is free; every other one needs a quantifier.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| What does the query return? | A variable walks over the rows; for each row a second one searches for a witness | **`cse-2025-1-cs-29`** `cse-1999-a-19` |
| The same question in four languages | One sentence as algebra, tuple calculus, domain calculus and SQL, with the matching parts in step | `cse-2013-cs-35` |

### dbms-05-02-for-all · "For all" in calculus

- Scope: GATE 2027
- Goal: Turn ∀ into ¬∃¬ and read nested quantifiers.
- Needs first: tuple-calculus, division
- `pyq_topics`: db/ra
- Traps: ∀ over an empty set is true.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Turning ∀ into ¬∃¬ | A list is checked until one fails; "all pass" and "no one fails" stop at the same row | `cse-2008-cs-15` |
| What does this ∀ query say? | The implication is switched on row by row: rows outside the condition do not matter | `cse-2007-cs-60` |
| Counting inside calculus | A set is built for each school and its size is compared | `it-2008-it-75` |

### dbms-05-03-domain-calculus · Domain relational calculus

- Scope: GATE support
- Goal: Read DRC and translate it to algebra.
- Needs first: tuple-calculus
- `pyq_topics`: db/ra
- Traps: Order of the variables is the order of the columns.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| From variables to a join | Two boxes with the same letter are tied together: that tie is the join condition | **`cse-2026-1-cs-33`** |

### dbms-05-04-safety-and-power · Safe queries and expressive power

- Scope: GATE 2027
- Goal: Decide whether an expression is safe, and compare the languages.
- Needs first: for-all, domain-calculus
- `pyq_topics`: db/ra
- Traps: Not every query with ¬ is unsafe; what counts is where the results can come from.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Is it safe? | The answer set is filled: from the tables it ends, from "everything that is not in r" it never ends | **`cse-2017-1-cs-41`** `cse-2001-a-49` |
| Which languages say the same? | Three languages translate into each other in a ring; recursion stands outside | `it-2006-cs-15` `cse-2002-a-20` |

## Chapter 6: SQL

Written once, in the subject `sql`, and shown here as a chapter with the same progress: how a query runs, NULLs and duplicates, joins, grouping, nested
queries, correlated queries and "for all", tables and constraints, one question in three languages. Its examples run on the train bookings.

## Chapter 7: Functional dependencies

### dbms-07-01-why-redundancy-hurts · Redundancy and its three anomalies

- Scope: GATE 2027
- Goal: Point at the anomalies of a table and at the dependency behind each.
- Needs first: keys
- `pyq_topics`: none
- Traps: The trouble is not the size of the table but that one fact stands in many rows.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which anomaly is this? | One wide college table; a teacher's room changes in one row of three, a course without students cannot be stored, the last student leaves and the course is gone | — |

### dbms-07-02-dependencies · Functional dependencies

- Scope: GATE 2027
- Goal: Test an FD on an instance, and tell what an instance can prove.
- Needs first: why-redundancy-hurts
- `pyq_topics`: db/normalization
- Traps: An FD speaks about all legal states; X → Y does not give Y → X.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Does the instance satisfy it? | Two rows with the same X are laid over each other: the same Y, or a contradiction | `cse-2002-a-50` `cse-2000-a-2-24` |
| Trivial or not? How many are there? | Attributes jump from right to left until nothing new is said; subsets are counted on a grid | **`cse-2024-2-cs-46`** `cse-2015-3-cs-20` |

### dbms-07-03-armstrong · Armstrong's axioms

- Scope: GATE 2027
- Goal: Derive FDs with the axioms and refuse false rules with a counterexample.
- Needs first: dependencies
- `pyq_topics`: db/normalization
- Traps: Pseudotransitivity is not an axiom; from AB → C neither A → C nor B → C follows.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Which rule is true? | A rule is attacked with a two-row table; if none can break it, the proof is built from the axioms | **`cse-2026-1-cs-20`** **`cse-2024-1-cs-34`** |
| Which axioms does the proof need? | A proof grows backwards from its goal and each step carries the name of its axiom | **`cse-2026-2-cs-32`** |

### dbms-07-04-closure · The closure of a set of attributes

- Scope: GATE 2027
- Goal: Compute X⁺ quickly and use it to test any FD.
- Needs first: armstrong
- `pyq_topics`: db/normalization
- Traps: Start with X itself; go round again after every success.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Does this FD follow? | A bag starts with X; every FD whose left side is inside the bag pours in its right side, until a whole round adds nothing | **`cse-2021-2-cs-40`** `cse-2006-cs-70` `it-2005-cs-70` |
| Is this set a key? | The bag fills: all attributes means superkey; then one attribute after another is taken out to see if it was needed | `cse-2014-1-cs-21` `it-2006-cs-60` `cse-1999-a-24` |

### dbms-07-05-candidate-keys · All candidate keys

- Scope: GATE 2027
- Goal: Find every candidate key without trying all subsets.
- Needs first: closure
- `pyq_topics`: db/normalization
- Traps: Finding one key does not finish; replace its members to find the others.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Which attributes must be in every key? | Attributes sort themselves into only-left, only-right, both, none; the core is read off | `cse-2005-cs-78` `cse-1995-b-74-b` |
| From one key to all of them | A key member is exchanged for a left side that gives it; the tree of keys grows until nothing new comes | `cse-2013-cs-54` |
| Prime or not? | All keys are laid over each other; whatever is covered once is prime | `cse-2014-3-cs-22` |

### dbms-07-06-counting-superkeys · Counting superkeys

- Scope: GATE 2027
- Goal: Count the superkeys for one or several candidate keys.
- Needs first: candidate-keys
- `pyq_topics`: db/normalization
- Traps: Overlapping keys are counted twice: subtract.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| One key | The free attributes are switches; every setting is a superkey | **`cse-2016-1-cs-21`** `cse-2014-2-cs-21` |
| Several keys | Two sheaves of supersets overlap, and the shared part is taken away once | **`cse-2026-1-cs-55`** **`cse-2022-cs-21`** |

### dbms-07-07-minimal-cover · Equivalent sets and the minimal cover

- Scope: GATE 2027
- Goal: Compare two sets of FDs and reduce one to a minimal cover.
- Needs first: closure
- `pyq_topics`: db/normalization
- Traps: Shrink left sides before you drop whole FDs.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Reduce it | Right sides split, left sides shrink, whole FDs fade when the others still give them | **`cse-2017-1-cs-16`** |
| Is this a minimal cover? Are they equal? | Each set tries to prove every member of the other | — |

## Chapter 8: Normal forms

### dbms-08-01-first-second-form · First and second normal form

- Scope: GATE 2027
- Goal: Test for 1NF and 2NF and repair a partial dependency.
- Needs first: candidate-keys
- `pyq_topics`: db/normalization
- Traps: 2NF can fail only when some key has two or more attributes.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Is it in 1NF? | A cell with two values is opened into rows; what the key was changes with it | **`cse-2024-1-cs-12`** |
| Find the partial dependency | The key breaks in two and one half alone still pulls an attribute | `it-2008-it-62` `it-2005-cs-22` `cse-2003-cs-85` `cse-1997-a-49` |
| What is it when the key changes? | The same table with another key: an attribute hangs on a part of it now | `cse-1998-b-78-a` `cse-1998-b-78-b` |

### dbms-08-02-third-form · Third normal form

- Scope: GATE 2027
- Goal: Test for 3NF with the two-way rule.
- Needs first: first-second-form
- `pyq_topics`: db/normalization
- Traps: X superkey or A prime: one of the two is enough.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| 3NF or not? | Every FD passes two gates: is the left side a superkey, is the right side prime? | **`cse-2025-2-cs-36`** `it-2004-it-75` `cse-1993-ii-c-24` |
| What does 3NF still allow? | A table in 3NF repeats a fact, and the gate that let it in lights up | **`cse-2020-cs-36`** `cse-1995-b-74-a` |

### dbms-08-03-bcnf · Boyce-Codd normal form

- Scope: GATE 2027
- Goal: Test for BCNF, and tell it from 3NF.
- Needs first: third-form
- `pyq_topics`: db/normalization
- Traps: A table with two attributes is always in BCNF; BCNF may still repeat multivalued facts.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| BCNF or only 3NF? | The second gate closes: only superkeys pass now | **`cse-2018-cs-42`** `cse-2009-cs-56` `cse-2002-a-49` |
| How much redundancy is left? | The repeated cell is searched in a BCNF table; no FD can produce one | `cse-2002-a-19` |

### dbms-08-04-highest-form · The highest normal form of a table

- Scope: GATE 2027
- Goal: Go from the FDs to the highest form in one pass.
- Needs first: bcnf
- `pyq_topics`: db/normalization
- Traps: Test every FD, and find all keys first.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Name the highest form | The FDs are sorted on a ladder; the lowest rung that is hit is the answer | `cse-2013-cs-55` `cse-2008-cs-69` `cse-2004-cs-50` |
| What changed after the split? | Old and new schema climb the same ladder beside each other | **`cse-2016-1-cs-23`** |
| True or false about normal forms | Four nested regions, and an example that sits in each ring | `cse-2014-1-cs-30` `cse-2012-cs-2` `cse-2007-cs-62` |

### dbms-08-05-lossless-join · Lossless decomposition

- Scope: GATE 2027
- Goal: Decide whether a split can be joined back, for two or more parts.
- Needs first: bcnf
- `pyq_topics`: db/normalization
- Traps: The common attributes must be a superkey of one part; more rows after the join means lost information.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Two parts | A table is cut and joined again; false rows appear in red unless the common column is a key of one part | `cse-2005-cs-30` `cse-2002-b-64-a` `cse-2001-a-23` |
| Three parts and more: the chase | A tableau of a's and b's; the FDs equate symbols until one row is all a's, or nothing moves | **`cse-2021-1-cs-33`** `cse-1999-a-32` |

### dbms-08-06-dependency-preservation · Dependency preservation

- Scope: GATE 2027
- Goal: Decide whether all FDs can still be checked inside single tables.
- Needs first: lossless-join, minimal-cover
- `pyq_topics`: db/normalization
- Traps: An FD may be preserved though no single part holds all its attributes.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Is it preserved? | Each part keeps the FDs it can see; the lost one is tried from what is left | `it-2008-it-61` `cse-2002-b-64-b` |
| Lossless, preserving, BCNF: all three? | Three lamps for one decomposition; the reader moves an attribute and one lamp goes out | **`cse-2025-1-cs-37`** **`cse-2019-cs-32`** `cse-2002-b-64-c` |

### dbms-08-07-decomposition · Decomposing into 3NF and BCNF

- Scope: GATE 2027
- Goal: Run 3NF synthesis and BCNF decomposition, and know what each guarantees.
- Needs first: dependency-preservation
- `pyq_topics`: db/normalization
- Traps: 3NF synthesis gives both; BCNF gives lossless only.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| 3NF by synthesis | The minimal cover is grouped by left sides, each group becomes a table, a key table is added if it is missing | — |
| BCNF by splitting | One violating FD cuts the table in two, again and again, until no part has one | `cse-2001-a-48` |
| What is always possible? | Two algorithms and two guarantees; the example that has no preserving BCNF is tried in every way | **`cse-2026-1-cs-21`** **`cse-2022-cs-4`** `cse-2005-cs-29` `cse-1998-a-34` `cse-1994-a-3-6` |

### dbms-08-08-multivalued · Multivalued dependencies, 4NF and 5NF

- Scope: GATE support
- Goal: Test an MVD, apply its rules and decompose into 4NF.
- Needs first: decomposition
- `pyq_topics`: db/normalization
- Traps: Every FD is an MVD, not the other way round.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which implications hold? | Teachers and books of a course: the rows swap their halves, and every swap must be there too | `it-2007-cs-67` |
| Is it in 4NF? In 5NF? | Two independent lists multiply in one table and stand quietly in two | — |

## Chapter 9: Files on the disk

### dbms-09-01-disks-and-pages · Disks, SSDs and pages

- Scope: GATE support
- Goal: Say why a database counts block accesses and not instructions.
- Needs first: three-levels
- `pyq_topics`: db/indexing
- Traps: Sequential beats random by far on a disk; on an SSD the gap is smaller, not gone.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| How long does one access take? | The arm moves, the platter turns, the block passes; the same clock runs for memory and SSD | — |
| How are values stored? | A number as digits and as an integer, cell by cell | `cse-1998-a-55` |

### dbms-09-02-records-in-blocks · Records in blocks

- Scope: GATE 2027
- Goal: Compute the blocking factor and the blocks of a file.
- Needs first: disks-and-pages
- `pyq_topics`: none
- Traps: Round down in a block, round up for the file.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| How many blocks does the file need? | Records drop into a block until the next does not fit; the rest stays empty, or the record is cut over two blocks | — |
| Inside a slotted page | Records grow from one end, slots from the other; a delete leaves a hole and the row id still works | — |

### dbms-09-03-file-organisations · Heap, sorted and hashed files

- Scope: GATE 2027
- Goal: Give the block accesses of scan, search, range and insert for each organisation.
- Needs first: records-in-blocks
- `pyq_topics`: db/indexing
- Traps: A heap is best for a full scan and for inserts; hashing does not help a range.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which organisation for which operation? | Four operations race on three files, and the block counter decides | **`cse-2024-2-cs-16`** |
| Searching a sorted file | The middle block is read, half of the file greys out | — |

## Chapter 10: Indexes

### dbms-10-01-index-kinds · Primary, clustered, secondary; dense and sparse

- Scope: GATE 2027
- Goal: Classify an index and say whether it may be sparse.
- Needs first: file-organisations
- `pyq_topics`: db/indexing
- Traps: Only one clustered index per file; a sparse index needs a sorted file.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Clustered or not? | The entries point to the records: the arrows run in parallel, or they cross | `cse-2015-1-cs-24` `cse-2013-cs-15` `cse-2008-cs-16` |
| Dense or sparse? | Entries are struck out one by one until a key can no longer be found | **`cse-2026-2-cs-36`** |
| Which field is it built on? | The index lists record numbers; each column is sorted and compared | `cse-1998-a-35` |

### dbms-10-02-index-sizes · Index size and multilevel indexes

- Scope: GATE 2027
- Goal: Compute entries, blocks and levels of any ordered index.
- Needs first: index-kinds
- `pyq_topics`: db/indexing
- Traps: A sparse index has one entry per block of the file, a dense one per record.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| How many blocks has the index? | Entries are poured into blocks; the index of the index repeats until one block is left | **`cse-2021-2-cs-21`** `cse-2008-cs-70` `cse-1993-ii-b-14` |
| How many accesses to find a record? | Binary search on the index blocks against one block per level, and one more for the data | **`cse-2023-cs-52`** |

### dbms-10-03-b-trees · B-trees

- Scope: GATE 2027
- Goal: Search, insert and split in a B-tree, and bound its size.
- Needs first: index-sizes
- `pyq_topics`: db/indexing
- Traps: The word "order" has several definitions: use the one in the question.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| How many splits can happen? | A key falls to its leaf, the full node opens and its middle key rises; the split may run to the root | `cse-2008-cs-41` `it-2005-cs-23` |
| Which nodes are in the tree afterwards? | The reader inserts the question's keys and compares the nodes | `it-2007-cs-84` |
| The largest order that fits | One node is filled with keys, record pointers and block pointers until the block is full | `it-2004-it-79` |
| Fewest and most keys for a height | The thinnest and the fattest tree of the same height grow level by level | `cse-1999-b-69` |

### dbms-10-04-b-tree-deletion · Deleting from a B-tree

- Scope: GATE support
- Goal: Delete with borrowing and merging.
- Needs first: b-trees
- `pyq_topics`: db/indexing
- Traps: Borrow goes through the parent, never directly.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Borrow or merge? | A node falls below its minimum; the sibling lends through the parent, or both melt together | `it-2007-cs-85` |
| What does one operation cost on the disk? | The reader's own tree: keys go in and out, and every block that is read or written is counted | — |

### dbms-10-05-bplus-trees · B+ trees: structure and order

- Scope: GATE 2027
- Goal: Say how a B+ tree differs from a B-tree, and compute the order of its nodes.
- Needs first: b-trees
- `pyq_topics`: db/indexing
- Traps: Leaves hold record pointers, inner nodes block pointers: two different orders.
- PYQs: 13

| Category | The animation | PYQs |
|---|---|---|
| How many keys fit in an inner node? | Pointers and keys alternate into a block of the given size; p pointers and p − 1 keys | **`cse-2017-2-cs-49`** `cse-2015-3-cs-46` `it-2006-cs-61` `cse-2004-cs-52` `cse-2002-a-48` |
| How many pairs fit in a leaf? | Key and record pointer pairs, then the one pointer to the next leaf | `cse-2007-cs-63` |
| Why B+ and not something else? | The same keys in a binary tree, a B-tree and a B+ tree; the block counter runs beside them | **`cse-2019-cs-14`** **`cse-2016-2-cs-21`** `cse-2005-cs-28` `cse-2000-a-1-22` `cse-1999-a-25` |
| How full must a node be? | Nodes with their fill marks; the root alone may stay below | **`cse-2024-1-cs-11`** `cse-2010-cs-18` |

### dbms-10-06-bplus-search · Searching a B+ tree: height and cost

- Scope: GATE 2027
- Goal: Compute height, number of nodes and accesses for a point or range query.
- Needs first: bplus-trees
- `pyq_topics`: db/indexing
- Traps: Count the leaf level, and the data block if the question wants the record.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| How many levels for so many records? | The fan-out multiplies level by level until all records are covered | **`cse-2020-cs-54`** `cse-1997-b-64-b` `cse-1997-b-64-c` `cse-1994-b-37-b` |
| How many keys above the leaves? | Each new leaf brings exactly one key up | `cse-1997-b-64-a` |
| A range query | Down once, then along the leaves by their links | `cse-2015-2-cs-6` |
| Successful and unsuccessful search | In a B-tree the search may stop early; in a B+ tree it always reaches a leaf | `cse-2002-b-65-a` |

### dbms-10-07-bplus-insertion · Inserting into a B+ tree

- Scope: GATE 2027
- Goal: Insert any sequence and count the splits.
- Needs first: bplus-search
- `pyq_topics`: db/indexing
- Traps: A leaf split copies the key up, an inner split moves it up.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| What does the tree look like after the insert? | The key glides to its leaf, the leaf splits, a copy rises; an inner split hands its key on | **`cse-2025-1-cs-11`** **`cse-2025-2-cs-47`** `cse-2001-b-70-a` `cse-2000-b-21-a-i` `cse-2000-b-21-a-ii` `cse-1994-b-37-a` |
| How often do leaves split? | The order of the keys is changed by the reader and the split counter answers | `cse-2009-cs-44` |
| Fuller leaves | A full leaf hands a key to its left sibling before it splits; average fill for keys that only grow | `cse-2000-b-21-b` `cse-2000-b-21-c` `cse-2000-b-21-d` |

### dbms-10-08-bplus-deletion · Deleting from a B+ tree

- Scope: GATE 2027
- Goal: Delete with redistribution and merging.
- Needs first: bplus-insertion
- `pyq_topics`: db/indexing
- Traps: A key in an inner node may stay after its record is gone.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| What does the tree look like after the delete? | The leaf falls below its minimum, borrows or merges, and the parent's key is corrected | `cse-2001-b-70-b` |
| Your own tree: what does each operation cost? | The lab: the reader's own keys and order, blocks read and written counted, four small tasks | — |

### dbms-10-09-hash-indexes · Hash indexes: static, extendible, linear

- Scope: GATE support
- Goal: Run all three schemes, and say when hashing beats a tree.
- Needs first: bplus-deletion
- `pyq_topics`: db/indexing
- Traps: Hashing answers "=" only.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Hash or tree for this query? | An equality and a range are sent to both; the hash scatters the range over all buckets | `cse-2011-cs-39` |
| Extendible hashing | A bucket overflows, splits alone, and the directory doubles only when it must | — |
| Linear hashing | The split pointer walks round, bucket by bucket, whoever overflowed | — |

## Chapter 11: What a query costs

### dbms-11-01-estimating-sizes · Estimating sizes

- Scope: GATE 2027
- Goal: Estimate the rows of a selection or join from the catalog.
- Needs first: joins, records-in-blocks
- `pyq_topics`: db/ra
- Traps: For OR subtract the overlap; independence is an assumption.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| How many rows does σ keep? | A grid of all value pairs; the condition paints its share and the overlap is painted once | **`cse-2021-1-cs-23`** `it-2007-cs-65` |
| How many rows does a join give? | Values of two columns are matched, and the larger number of distinct values divides | — |

### dbms-11-02-nested-loop-joins · Nested loop joins

- Scope: GATE 2027
- Goal: Give the block accesses of tuple, block and index nested loops.
- Needs first: estimating-sizes
- `pyq_topics`: db/indexing, db/ra
- Traps: Row by row the table with fewer rows in a block goes outside, block by block the one with fewer blocks.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| How many block accesses? | The outer block stands still while the inner table runs past; two counters tick, and the reader swaps the tables | `cse-2014-2-cs-30` `it-2005-cs-82-1` `it-2005-cs-82-2` |
| With an index on the inner table | The inner scan is replaced by one dive into a tree for each outer row; the crossing point with a full scan is found | `cse-2006-cs-69` |

### dbms-11-03-optimisation · Better plans: rewriting the tree

- Scope: GATE 2027
- Goal: Rewrite an expression to an equal and cheaper one.
- Needs first: nested-loop-joins
- `pyq_topics`: db/ra
- Traps: Push σ only to a table that has its attributes.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which version is the most efficient? | Filters sink, products become joins, and the width of each edge shows how many rows flow | `it-2007-cs-68` |
| In which order to join? | All orders of three tables with their middle results; dynamic programming keeps the best for each pair | — |

## Chapter 12: Transactions and schedules

### dbms-12-01-acid · Transactions and ACID

- Scope: GATE 2027
- Goal: Match a failure to the ACID property it breaks and to the part that guards it.
- Needs first: none
- `pyq_topics`: db/transactions
- Traps: Consistency also depends on the program being right.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Which property is it? | A transfer between two accounts is cut off, mixed and lost; each time one letter goes dark | **`cse-2024-2-cs-9`** **`cse-2016-1-cs-22`** `cse-2015-2-cs-1` `it-2005-cs-24` |
| What went wrong in this story? | Two transfers read the same balance; the money of one is gone | **`cse-2025-2-cs-17`** |
| The states of a transaction | A marker walks from active to committed or aborted; the point of no return is marked | — |

### dbms-12-02-anomalies · What goes wrong when transactions mix

- Scope: GATE 2027
- Goal: Name lost update, dirty read, unrepeatable read and phantom from a schedule.
- Needs first: acid
- `pyq_topics`: db/transactions
- Traps: A result that some serial order gives is right, even if it surprises.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which anomaly is it? | Two columns of operations and one value; the step where the wrong value is read is stopped and named | — |
| Does the order of the transactions matter? | Two updates of all rows run in both orders and one row ends differently | `it-2005-cs-67` |

### dbms-12-03-conflicts · Schedules and conflicts

- Scope: GATE 2027
- Goal: Find all conflicts, and swap a schedule into another one.
- Needs first: anomalies
- `pyq_topics`: db/transactions
- Traps: A conflict needs two transactions, one item, and at least one write.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Do these two conflict? | Two operations try to change places; the value read or left behind says whether they may | **`cse-2026-2-cs-10`** |
| Are these schedules conflict equivalent? | Neighbours without a conflict change places, step by step, until the other schedule stands there or a conflict blocks | **`cse-2024-1-cs-36`** **`cse-2020-cs-37`** `it-2008-it-63` |

### dbms-12-04-conflict-serializability · The precedence graph

- Scope: GATE 2027
- Goal: Decide conflict serializability and give the serial orders.
- Needs first: conflicts
- `pyq_topics`: db/transactions
- Traps: Draw an arrow for every conflict, not only between neighbours.
- PYQs: 13

| Category | The animation | PYQs |
|---|---|---|
| Serializable or not? | Each conflict sends an arrow into the graph; a cycle lights up, or the graph is sorted into an order | **`cse-2025-2-cs-43`** **`cse-2021-1-cs-32`** `cse-2014-1-cs-29` `cse-2014-3-cs-29` `cse-2009-cs-43` `cse-2007-cs-64` `it-2004-it-77` `cse-2003-cs-87` `cse-1999-a-31` |
| Which serial order? | The node without an arrow into it leaves first | **`cse-2022-cs-29`** **`cse-2016-2-cs-22`** `cse-2010-cs-42` |
| Is any mixed run right? | All interleavings of two small programs, and the graph of each | `cse-2012-cs-27` |

### dbms-12-05-counting-schedules · Counting schedules

- Scope: GATE 2027
- Goal: Count all, serial and conflict serializable schedules.
- Needs first: conflict-serializability
- `pyq_topics`: db/transactions
- Traps: Count each serial order's class once.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| How many schedules are there? | One schedule becomes a way through a grid; the ways to every corner are added up | — |
| How many are serializable? | Interleavings as paths on a grid; conflicts are walls, and the allowed paths are counted | **`cse-2017-2-cs-44`** |

### dbms-12-06-view-serializability · View serializability

- Scope: GATE support
- Goal: Test view equivalence and find blind writes.
- Needs first: conflict-serializability
- `pyq_topics`: none
- Traps: Conflict serializable implies view serializable, not the other way.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Is the view the same? | A table says who reads from whom and who writes last; one serial order after the other is laid beside it | — |
| View serializable though there is a cycle? | Who reads from whom and who writes last are drawn; a blind write makes the cycle harmless | — |

### dbms-12-07-recoverability · Recoverable, cascadeless, strict

- Scope: GATE 2027
- Goal: Put a schedule in its class and say who must roll back.
- Needs first: conflict-serializability
- `pyq_topics`: db/transactions
- Traps: Recoverable compares commits; serializable compares orders. Neither gives the other.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Who has to roll back? | T1 aborts and the red spreads along the reads-from arrows | **`cse-2025-1-cs-5`** `cse-2015-3-cs-29` |
| Which class is it? | The schedule passes three gates: commit order, no dirty read, no dirty write | **`cse-2021-2-cs-32`** **`cse-2016-2-cs-51`** `cse-2014-2-cs-29` |
| When is it too late? | A dirty value was read and its reader has committed: nothing can repair it | `cse-2003-cs-29` |

## Chapter 13: Concurrency control

### dbms-13-01-locks · Shared and exclusive locks

- Scope: GATE 2027
- Goal: Say which requests are granted, and why locks alone are not enough.
- Needs first: conflict-serializability
- `pyq_topics`: db/transactions
- Traps: Locking and unlocking around each access does not make a schedule serializable.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Granted or waiting? | Requests arrive at a lock table; the compatibility matrix lets them in or puts them in the queue | — |
| How large should a lock be? | Database, table, page, row: the smaller the lock, the more work side by side and the more locks to keep | `it-2004-it-21` |

### dbms-13-02-two-phase-locking · Two-phase locking

- Scope: GATE 2027
- Goal: Recognise 2PL, strict and rigorous 2PL, and say what each guarantees.
- Needs first: locks, recoverability
- `pyq_topics`: db/transactions
- Traps: 2PL gives serializability, not freedom from deadlock.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Does it follow the protocol? | The number of locks rises and falls; a lock after the first unlock breaks the rule | `it-2007-cs-66` |
| What does it guarantee? | The same schedule under basic, strict and rigorous 2PL; which troubles are gone lights up | **`cse-2024-2-cs-17`** |

### dbms-13-03-deadlocks · Deadlocks: detect, prevent, time out

- Scope: GATE 2027
- Goal: Find a deadlock in a wait-for graph, and run wait-die and wound-wait.
- Needs first: two-phase-locking
- `pyq_topics`: db/transactions
- Traps: In both schemes the younger one dies; a restarted transaction keeps its old timestamp.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Is there a deadlock? | Every waiting request adds an arrow; the cycle closes and a victim is chosen | — |
| Who waits and who dies? | Old meets young in all four cases, under both rules | **`cse-2017-1-cs-42`** |
| Locks in a fixed order | All transactions climb the same ladder of items, so no circle can close | **`cse-2016-1-cs-51`** |

### dbms-13-04-timestamp-ordering · Timestamp ordering and Thomas' rule

- Scope: GATE 2027
- Goal: Run basic TO and Thomas' write rule on a schedule.
- Needs first: deadlocks
- `pyq_topics`: db/transactions
- Traps: TO has no deadlock but can starve; it is not recoverable by itself.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Accepted, ignored or rolled back? | Each item carries a read and a write stamp; an operation that comes too late is refused | — |
| Which protocol gives what? | A table of protocols against serializable, deadlock-free, recoverable; each empty field gets its counterexample | **`cse-2019-cs-11`** `cse-2010-cs-20` |

## Chapter 14: Recovery

### dbms-14-01-write-ahead-log · Failures and the write-ahead log

- Scope: GATE 2027
- Goal: Say what is lost in a crash, and why the log goes first.
- Needs first: acid
- `pyq_topics`: none
- Traps: Commit means the log record is on disk, not the page.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| What survives the crash? | Memory goes dark; pages and log on disk stay, and the reader chooses the moment | — |
| May this page go to the disk now? | A page wants to leave memory; the log's tail goes first, up to the last change of this page | — |

### dbms-14-02-undo-redo · Undo and redo

- Scope: GATE 2027
- Goal: From a log, say which transactions are undone, which are redone, and the values afterwards.
- Needs first: write-ahead-log
- `pyq_topics`: db/transactions
- Traps: Redo and undo may be repeated: both are idempotent.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Undo or redo? | The log is read back and forth; committed work is written again, the rest taken back | `cse-2006-cs-20` |
| What if it crashes again? | Recovery is stopped half-way and started once more; the values end the same | **`cse-2021-1-cs-13`** |
| Steal, force: which policy needs what? | Four combinations; for each the crash that proves why undo or redo is needed | — |

### dbms-14-03-checkpoints · Checkpoints

- Scope: GATE 2027
- Goal: Build the undo and redo lists with a checkpoint.
- Needs first: undo-redo
- `pyq_topics`: db/transactions
- Traps: A transaction committed before the checkpoint needs nothing.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which list does it go in? | Transactions as bars across the checkpoint and the crash; each falls into undo, redo or nothing | `cse-2015-2-cs-46` |
| How far back must it read? | The checkpoint moves along the log; lists, undo and redo each light up the part they need | — |

## Chapter 15: Revision

### dbms-15-01-formula-sheet · All formulas

- Scope: GATE 2027
- Goal: Find any formula with its condition.
- Needs first: none
- `pyq_topics`: none
- PYQs: 0

### dbms-15-02-tricks · All tricks

- Scope: GATE 2027
- Goal: Use the fast ways, and know where each breaks.
- Needs first: none
- `pyq_topics`: none
- PYQs: 0

### dbms-15-03-timed-tests · Timed tests with new questions

- Scope: GATE 2027
- Goal: Solve a mixed set against the clock, and see which lesson to read again.
- Needs first: none
- `pyq_topics`: none
- PYQs: 0

## Chapter 16: Extra: inside PostgreSQL

### dbms-16-01-life-of-a-query · The life of a query

- Scope: Beyond GATE
- Goal: Follow a query from text to plan to rows.
- Needs first: select-project, buffer-manager
- `pyq_topics`: none
- Traps: SQL says what, the plan says how.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which step does what? | Text becomes a tree, the tree a better tree, the tree a plan; rows are pulled up one at a time | — |

### dbms-16-02-buffer-manager · The buffer manager

- Scope: Beyond GATE
- Goal: Trace which pages are in memory, and why the DBMS does this itself.
- Needs first: file-organisations
- `pyq_topics`: none
- Traps: LRU is bad for a repeated scan that is one page too long.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Hit or miss? | Pages walk into a few frames; pin counts and dirty marks decide who may leave | — |
| A scan that is one page too long | A loop reads four pages through three frames: LRU always throws out the page needed next, MRU keeps most of them | — |

## Chapter 17: Extra: slow queries

### dbms-17-01-reading-explain · Reading EXPLAIN

- Scope: Beyond GATE
- Goal: Read a real PostgreSQL plan from the inside out and find the step that costs the time.
- Needs first: life-of-a-query, estimating-sizes
- `pyq_topics`: none
- Traps: A cost is not milliseconds. The guessed rows matter more than the cost.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Where does the time go? | A real plan as a tree: rows flow up, and each node shows the guess beside the truth | — |
| Why did the planner guess wrong? | Old statistics and columns that depend on each other; ANALYZE runs and the plan changes | — |

### dbms-17-02-external-sorting · External merge sort

- Scope: Beyond GATE
- Goal: Count runs, passes and block transfers.
- Needs first: life-of-a-query
- `pyq_topics`: none
- Traps: One buffer is for output, so the merge is (B − 1)-way.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| How many passes? | Runs as long as memory are written, then merged B − 1 at a time until one is left | — |

### dbms-17-03-sort-hash-joins · Sort-merge and hash join

- Scope: Beyond GATE
- Goal: Run both joins, count their cost and choose.
- Needs first: nested-loop-joins, external-sorting
- `pyq_topics`: none
- Traps: A hash join answers equality only.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which join is cheapest here? | Three joins race on one pair of tables while memory shrinks | — |

### dbms-17-04-choosing-indexes · Bitmap, composite and covering indexes

- Scope: Beyond GATE
- Goal: Choose indexes for a workload and say what each costs.
- Needs first: hash-indexes, reading-explain
- `pyq_topics`: none
- Traps: An index on (a, b) does not help a search on b alone.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Does this index help this query? | A query slides along a composite index: with the first column it finds one stretch, without it the hits are scattered | — |
| Bitmaps | Rows of 0 and 1 are combined with AND and OR in one stroke | — |
| Is a deliberate copy worth it? | One slow query, then a stored count of free seats: the read becomes one row, and every booking pays for it | — |

## Chapter 18: Extra: crashes and many users

### dbms-18-01-mvcc · Many versions: MVCC and snapshot isolation

- Scope: Beyond GATE
- Goal: Say which version a transaction sees, find write skew, and run a validation at the end.
- Needs first: timestamp-ordering
- `pyq_topics`: none
- Traps: Snapshot isolation is not serializable.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which version is read? | Each write adds a version with its birth and death; a reader's snapshot picks one | — |
| Write skew | Two ticket counters close at once, each clerk seeing the other one open | — |
| Work first, check at the end | Read and write sets are laid over each other for overlapping transactions | — |

### dbms-18-02-isolation-levels · Isolation levels, phantoms and index locks

- Scope: Beyond GATE
- Goal: Say which anomaly each level allows and how it is stopped.
- Needs first: mvcc
- `pyq_topics`: none
- Traps: The standard's levels are named by anomalies, and real systems differ.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which anomaly is still possible? | One pair of transactions runs on four levels beside each other | — |
| Phantoms | A row appears inside a range that was read; a lock on the gap keeps it out | — |

### dbms-18-03-granularity · Multiple granularity and intention locks

- Scope: Beyond GATE
- Goal: Lock a tree of objects with IS, IX, S, SIX and X.
- Needs first: deadlocks
- `pyq_topics`: none
- Traps: Lock from the root down, release from the leaf up.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| May both hold these locks? | Two transactions walk down one tree, and their intentions meet at the top | — |

### dbms-18-04-aries · ARIES in three passes

- Scope: Beyond GATE
- Goal: Follow analysis, redo and undo with LSNs.
- Needs first: checkpoints
- `pyq_topics`: none
- Traps: ARIES repeats history first, losers included.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Is this change repeated? | LSNs in the log and stamps on pages are compared; repeated history is skipped or done, losers too | — |
| What does the undo write? | The losers go, largest LSN first; each CLR points to the next change, and a second crash goes on there | — |

### dbms-18-05-backups · Shadow paging, backups and disk loss

- Scope: Beyond GATE
- Goal: Say how a database survives a lost disk.
- Needs first: aries
- `pyq_topics`: none
- Traps: A replica is not a backup.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| From which copy do we restore? | A full backup, the log after it, and the moment to stop | — |
| What does one pointer change? | Shadow paging: new pages and a new page table beside the old ones, then the root is switched | — |

## Chapter 19: Extra: more than one machine

### dbms-19-01-replication · Copies on other machines

- Scope: Beyond GATE
- Goal: Say what a leader and its followers send each other, and which reads can be old.
- Needs first: write-ahead-log
- `pyq_topics`: none
- Traps: A copy is not a backup: it repeats a wrong DELETE at once.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which reads are old? | The log travels to two followers with a delay; a booking is written on one and read on the other | — |
| What if the leader dies? | Waiting for one follower, for all, or for none: which bookings survive | — |

### dbms-19-02-sharding · Rows spread over machines

- Scope: Beyond GATE
- Goal: Choose the column that decides the machine, and say which queries then ask everyone.
- Needs first: replication
- `pyq_topics`: none
- Traps: A shard key that grows with time sends all new rows to one machine.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| On which machine is this row? | Keys spread over machines by range and by hash; a machine is added | — |
| Which queries hurt? | A query with the shard key goes to one machine, one without it to all of them | — |

### dbms-19-03-consistency · One answer from many machines

- Scope: Beyond GATE
- Goal: Commit across machines, and say what is given up when a cable is cut.
- Needs first: sharding
- `pyq_topics`: none
- Traps: Two-phase commit can block when the coordinator dies. CAP is about a cut network, not about every day.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Will it commit? | Votes go to the coordinator, and one machine dies at the worst moment | — |
| Which reads are stale? CAP | A cable is cut between two copies: answer with old data or do not answer | — |

## Chapter 20: Extra: SQL or NoSQL

### dbms-20-01-key-value · Key-value stores and LSM trees

- Scope: Beyond GATE
- Goal: Say why a store that only appends writes fast, and what a read pays.
- Needs first: bplus-insertion
- `pyq_topics`: none
- Traps: An LSM tree writes less at once and reads more places.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| When is a key enough? | Holding a seat for ten minutes: one key, one value and a time limit, beside the same in a table | — |
| Where does a write go? | Writes gather in memory, land as sorted files, and are merged in the background | — |

### dbms-20-02-document · Document databases

- Scope: Beyond GATE
- Goal: Decide what goes into one document and what stays apart.
- Needs first: key-value
- `pyq_topics`: none
- Traps: "No schema" means that the program has it.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| One document or several? | A booking with its passengers as one document and as four tables; one is read, then one passenger changes the phone number | — |

### dbms-20-03-graph-and-vector · Graph and vector databases

- Scope: Beyond GATE
- Goal: Recognise a question about paths and one about likeness, and say when PostgreSQL is enough.
- Needs first: document
- `pyq_topics`: none
- Traps: The nearest vector is likely, not right: an approximate index can miss it.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| How are two things connected? | Routes with changes of train: a recursive join grows row by row, a graph walks from neighbour to neighbour | — |
| What is similar? | Complaints as points; a new one finds its nearest, first by comparing with all, then through a graph of near ones | — |
| Which store fits? | Six jobs of the booking system and five stores; each choice says what is given up | — |
