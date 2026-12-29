# SQL: master outline

One set of lessons for two readers: the SQL chapter of the DBMS course, and the SQL course for interviews. The job book, the split into
parts and the rules are in [`docs/gate/notes-pipeline/sql.md`](../notes-pipeline/sql.md); figures, live queries and checked problems
are in [`docs/ui/sql-figures.md`](../../ui/sql-figures.md).

- **Lesson heading:** `### sql-NN-MM-slug`. The file is `NN-chapter/MM-slug.md` with `id: slug`. Slugs are fixed: links and progress are stored by them.
- **Category table:** one row per kind of question. The **animation** column is the idea to show. A better one is welcome, a weaker one is not. The part that
  owns a chapter may split, join or rename its categories here, on its own branch.
- **PYQs:** 53 of the 56 `db/sql` questions of `src/gate/questions.json`, each under exactly one category. The other three (`cse-2001-a-50`, `cse-2005-cs-76`,
  `it-2004-it-78`, all about references) are taught in the DBMS course. `content/gate-notes/_checks/sql/outline_pyq_assignment.py` checks this. **Bold** ids are from 2016 or later.
- **—** means no past GATE question: the category is there for interviews and work, or because later ones need it.
- **Scope:** chapters 1 to 6 and 9 hold what GATE asks. The rest is `scope: beyond` in the frontmatter.

## Chapters
| # | Chapter | Folder | Part | Lessons | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|---|---|
| 1 | First queries | `01-first-queries` | A | 3 | 9 | 2 | 0 |
| 2 | Choosing rows | `02-choosing-rows` | A | 4 | 14 | 2 | 1 |
| 3 | Working with values | `03-working-with-values` | A | 4 | 12 | 0 | 0 |
| 4 | Joining tables | `04-joining-tables` | B | 5 | 17 | 13 | 1 |
| 5 | Groups and totals | `05-groups-and-totals` | C | 6 | 18 | 10 | 3 |
| 6 | Queries inside queries | `06-queries-inside-queries` | D, Base | 7 | 24 | 24 | 6 |
| 7 | Window functions | `07-window-functions` | E | 4 | 12 | 0 | 0 |
| 8 | Recursive queries | `08-recursive-queries` | E | 2 | 6 | 0 | 0 |
| 9 | Making and changing tables | `09-making-and-changing-tables` | F, Base | 5 | 16 | 2 | 0 |
| 10 | Transactions | `10-transactions-in-sql` | G | 3 | 8 | 0 | 0 |
| 11 | Programs inside the database | `11-programs-in-the-database` | G | 3 | 8 | 0 | 0 |
| 12 | Fast queries | `12-fast-queries` | G | 3 | 9 | 0 | 0 |
| 13 | Interview patterns | `13-interview-patterns` | H | 6 | 20 | 0 | 0 |
| 14 | Other databases, JSON and arrays | `14-other-databases` | H | 3 | 6 | 0 | 0 |
| 15 | Mastery | `15-mastery` | Base | 3 | 3 | 0 | 0 |
| | **Total** | | | **61** | **182** | **53** | **11** |

## Chapter 1: First queries

### sql-01-01-tables-and-keys · Tables, rows and keys

- Goal: Read any set of tables: what one row stands for, which column names it, which column points elsewhere.
- Traps: A row has no position; a key is a rule about all rows ever, not about the rows shown.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| What does one row stand for? | A shoebox of slips becomes a table: each slip is one row, each question on it a column | — |
| Which column can be the key? | Two students called Ravi arrive; name stops being a key, roll does not | — |
| What does this value point to? | An arrow from student.dept_id to one row of department; one arrow with nothing at its end | — |

### sql-01-02-first-select · SELECT and FROM

- Goal: Get any columns, and values worked out from them, out of one table.
- Traps: SELECT keeps duplicates; it is projection, not selection; two output columns may have one name.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Choose and compute columns | The unasked columns leave, a worked-out column is built cell by cell | `cse-2015-1-cs-7` |
| Name a result: AS | The heading changes, the values do not | `cse-1999-a-50` |
| Remove repeated rows: DISTINCT | Equal rows slide onto each other; two columns together decide what equal means | — |

### sql-01-03-how-a-query-runs · The order a query runs in

- Goal: Say which clause runs first, and so which names may be used where.
- Traps: WHERE cannot see a SELECT alias, ORDER BY can; the written order is not the running order.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Follow a query clause by clause | One query with all clauses; each lights up in its turn and hands its rows on | — |
| Which name exists here? | The alias is born at SELECT; WHERE looks for it one step too early and gets the real error | — |
| Read an error message | Five broken queries, each with PostgreSQL's own words and the letter it points at | — |

## Chapter 2: Choosing rows

### sql-02-01-where-conditions · WHERE: a test for every row

- Goal: Turn a sentence with and, or, not, between, one of into a condition.
- Traps: AND binds before OR; BETWEEN includes both ends.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| One test on each row | The test walks down the table; a row stays or turns grey | **`cse-2023-cs-51`** |
| AND, OR, NOT and brackets | The same three tests with and without brackets, two answers side by side | — |
| Ranges and lists: BETWEEN, IN | A number line with both ends filled; a list as many ORs | — |

### sql-02-02-text-patterns · Matching text

- Goal: Find names by their beginning, end, inside or shape.
- Traps: LIKE looks at the whole text; _ is one letter; case matters in PostgreSQL and not in MySQL by default.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| LIKE with % and _ | The pattern is laid over each name, letter by letter | — |
| Upper and lower case, and % itself | ILIKE, lower(), ESCAPE on the same names | — |
| Regular expressions | ~ and !~ on phone numbers and codes: anchors, classes, counts | — |

### sql-02-03-null-logic · NULL, three answers and duplicates

- Goal: Work out any condition that meets a NULL.
- Traps: NULL = NULL is not true; NOT unknown is unknown; WHERE keeps only true.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| What a comparison with NULL gives | A lamp with three states: true, false, unknown; only green passes | `cse-2000-a-2-26` |
| AND, OR, NOT with unknown | The three-valued tables built from "could it still change?" | — |
| IS NULL, IS DISTINCT FROM | The row that = NULL never finds, found | — |
| Rows lost by accident | dept <> 'CS' loses the student without a department; the lost row is shown | — |
| Duplicates, and NULL among them | count(*), count(x), count(DISTINCT x) and DISTINCT on one column with gaps and repeats | — |

### sql-02-04-sort-and-limit · ORDER BY, LIMIT and ties

- Goal: Sort by several keys and take a page or a top three without losing ties by accident.
- Traps: Without ORDER BY there is no order; LIMIT cuts ties; NULLs come last in PostgreSQL ascending and first in MySQL.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Sort by two keys | Rows slide to their places by the first key, then inside equal ones by the second | — |
| The top N, and a tie at the edge | LIMIT 2 cuts between two equal rows; WITH TIES keeps both | — |
| Pages: OFFSET and keyset | Page 3 reads and throws away pages 1 and 2; keyset starts at the last row seen | — |

## Chapter 3: Working with values

### sql-03-01-types-and-numbers · Types, numbers and rounding

- Goal: Choose a type and predict arithmetic.
- Traps: 7/2 is 3; float is not exact; round differs between numeric and double.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Integer or decimal division | 7 / 2 cut to 3; the same with one decimal | — |
| Money: numeric against float | 0.1 added ten times in both types | — |
| round, trunc, ceil, mod and casts | One number on a line and where each function puts it | — |

### sql-03-02-text-functions · Working with text

- Goal: Cut, join and clean text.
- Traps: Positions start at 1; || with NULL gives NULL, concat does not.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Cut and join | An email cut at @ into two parts; a full name joined | — |
| Clean dirty text | trim, lower, replace on five spellings of one city until they are one | — |
| Many rows into one text, and back | string_agg and split on one group | — |

### sql-03-03-dates-and-times · Dates and times

- Goal: Answer "in March", "within 7 days", "per month", "age".
- Traps: A timestamp is not <= the last day; use a half-open range; months have no fixed length.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| A period as a half-open range | A timeline; the order at 18:30 on the last day is lost by BETWEEN, kept by < next month | — |
| Parts and truncation | date_trunc puts each order at the start of its month | — |
| Differences and ages | Two dates on a calendar; days, then interval | — |

### sql-03-04-case-and-coalesce · CASE, COALESCE, NULLIF

- Goal: Put an if inside a query.
- Traps: First true branch wins; without ELSE the answer is NULL; division by zero with NULLIF.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Labels with CASE | Each row falls through the branches and stops at the first that is true | — |
| A value instead of NULL | coalesce tries from the left | — |
| Swap values, sort in your own order | CASE inside UPDATE and ORDER BY | — |

## Chapter 4: Joining tables

### sql-04-01-inner-join · Joining two tables

- Goal: Put two tables together on a condition, and count the rows of the answer.
- Traps: A join is not one row per row; a comma without a condition pairs everything; NULL matches nothing.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Every pair: the cross product | Each row of one table meets each row of the other; the counter runs to m × n | `cse-2000-a-2-25` `it-2004-it-74` |
| Keep the pairs that fit: ON | The foreign key finds its row; lines join them into one wide row | `cse-1999-b-70-a` |
| How many rows come out? | One key with 3 rows on the left and 2 on the right makes 6; no partner makes none | — |

### sql-04-02-many-tables · Joining three tables and more

- Goal: Follow the keys from table to table until the question is answered.
- Traps: Joining through the wrong column; repeated names after a join.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Walk along the foreign keys | A path through the schema lights up, then the joins run in that order | `cse-1991-b-12-a` `cse-1993-ii-c-23` `cse-2003-cs-86` `cse-2001-b-69-c` |
| Two roads to one table | frequents, serves and likes meet; both conditions must hold in one row | `cse-1998-a-59-a` |
| The same names several times | DISTINCT after the join: which columns decide | — |

### sql-04-03-outer-joins · LEFT, RIGHT and FULL JOIN

- Goal: Keep the rows without a partner, and find exactly them.
- Traps: A condition in WHERE undoes a LEFT JOIN; count(*) counts the empty partner.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Keep who has no partner | The row without a line stays and gets NULLs | **`cse-2018-cs-12`** |
| Find who has no partner | LEFT JOIN, then keep only the rows of NULLs | — |
| ON or WHERE? | The same condition in both places, two answers side by side | — |
| Zero in a count | count(*) says 1 for an empty department, count(column) says 0 | — |

### sql-04-04-self-joins · A table joined to itself

- Goal: Compare rows of one table with each other.
- Traps: Aliases are needed; pairs come twice unless a.id < b.id.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Employee and manager | One table drawn twice; arrows from manager_id to emp_id | — |
| Pairs of rows | All pairs, then a.id < b.id keeps half of them | — |
| Chains: A to B to C | R joined to itself makes two-step ways; new rows give new ways | `cse-2002-b-65-b-i` `cse-2002-b-65-b-ii` |

### sql-04-05-other-joins · Natural, USING, and joins without equality

- Goal: Read any join form and know its columns and its rows.
- Traps: NATURAL joins on every common name; BETWEEN takes both ends; begin is compared with end, never with begin.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| NATURAL JOIN and USING | Common columns melt into one; a second common name joins by surprise | `cse-2011-cs-46` |
| Between two values | The hours before departure fall into one band of the refund rule; BETWEEN leaves a gap | — |
| Everything up to this row | Each payment is joined to all earlier ones, then each group is added up | `cse-2000-b-22-a` |
| Do two periods overlap? | A new booking slides over a platform's day; each must begin before the other ends | — |

## Chapter 5: Groups and totals

### sql-05-01-aggregates · count, sum, avg, min, max

- Goal: One number from many rows, with NULLs and repeats handled.
- Traps: avg leaves NULLs out; count(*) does not; an empty table gives sum NULL and count 0.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| One number from many rows | Values run into a counter; sum and count side by side make avg | — |
| NULLs in an aggregate | The NULL steps aside for sum, avg, count(col) and stays for count(*) | `it-2004-it-76` |
| DISTINCT inside, and the empty table | count(DISTINCT x) against count(x); no rows at all | — |

### sql-05-02-group-by · GROUP BY

- Goal: One row for each value, and count the rows of the answer.
- Traps: Every selected column must be grouped or aggregated; two people of one name fall into one group.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| One pile per value | Rows run into piles; each pile becomes one row | `cse-1994-b-36-b` `cse-1999-b-70-b` |
| How many rows come out? | Count the different values, not the rows | `cse-2015-1-cs-27` **`cse-2019-cs-51`** |
| Several columns | Piles inside piles | — |
| NULL as a group | All NULLs in one pile | — |

### sql-05-03-having · HAVING against WHERE

- Goal: Choose between a test on rows and a test on groups.
- Traps: WHERE changes the average the group has; HAVING works without GROUP BY.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| A test on the whole group | Piles are weighed; light ones leave | `cse-2002-b-63-b` |
| Before or after the groups? | The same numbers, WHERE then GROUP BY then HAVING, with what each removes | `cse-2004-cs-53` **`cse-2021-2-cs-31`** |
| What is allowed where | HAVING without GROUP BY; grouped columns not selected | `cse-2012-cs-15` |

### sql-05-04-conditional-aggregation · Counting with a condition, and pivot

- Goal: Several counts in one pass; rows turned into columns.
- Traps: sum(CASE … ELSE 0) against count(CASE … ELSE 0).
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Several counts in one pass | One row lights the counter it belongs to: CASE, then FILTER | — |
| Rows into columns | A tall list of month and sales folds into one row per product | — |
| Shares and rates | passed / all without integer division | — |

### sql-05-05-groups-after-joins · Totals after a join

- Goal: See and repair a total that was counted several times.
- Traps: A join that repeats rows repeats money; DISTINCT in sum hides it only sometimes.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| The fan trap | One order with 2 items and 2 payments: the payment is counted twice, in red | — |
| Total first, then join | Each side folds to one row per key before they meet | — |
| Totals of totals | The average of sums: a query around a grouped query | **`cse-2017-1-cs-23`** |

### sql-05-06-grouping-sets · ROLLUP, CUBE and GROUPING SETS

- Goal: Subtotals and the grand total in one query.
- Traps: The NULL of a subtotal is not the NULL of the data: grouping().
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Subtotals | Three groupings of the same rows stacked under each other | — |
| Which NULL is it? | grouping() tells a total from missing data | — |

## Chapter 6: Queries inside queries

### sql-06-01-scalar-subqueries · A query as one value or as a table

- Goal: Use the answer of one query inside another.
- Traps: More than one row in place of one value is an error; no row is NULL.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Compare with one value | The inner query runs once, its number drops into the outer one | `cse-2001-b-69-b` **`cse-2020-cs-13`** |
| A query in FROM | The inner answer stands there as a table | — |
| In the SELECT list | A value looked up for each row | — |

### sql-06-02-in-any-all · IN, ANY and ALL

- Goal: Work out a test against a list.
- Traps: > ANY is above the smallest, > ALL above the largest; ALL of nothing is true; NOT IN with a NULL gives nothing.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| IN: is it on the list? | The list is made, each row looks itself up | **`cse-2025-1-cs-45`** `cse-2014-1-cs-54` `it-2008-it-74` |
| ANY and ALL | A number line: above one of them, above every one of them | `cse-2015-3-cs-3` **`cse-2017-2-cs-46`** |
| ALL of an empty list | Nobody is there to break the rule | `cse-2012-cs-51` |
| NOT IN, twice inside itself, and NULL | One NULL in the list makes every answer unknown | `cse-2009-cs-55` |
| IN or JOIN: the same rows? | Both run side by side; the join repeats a row | `cse-2014-2-cs-54` `cse-2006-cs-68` `it-2005-cs-68` |

### sql-06-03-correlated-and-exists · Correlated subqueries and EXISTS

- Goal: Run a query that asks a new question for each row.
- Traps: EXISTS asks whether there is a row, not which; NOT EXISTS is safe with NULL.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| The inner query runs again for each row | The outer row lends its value; the inner table is read with it | `cse-2005-cs-77` `cse-2006-cs-67` |
| EXISTS: is there any? | The search stops at the first hit | `cse-2010-cs-19` **`cse-2025-2-cs-44`** |
| NOT EXISTS: none at all | Nobody may be found; also true when nobody is there | `cse-2014-3-cs-54` `cse-2007-cs-61` |
| UNIQUE: at most once | Two equal rows in the inner answer | `it-2005-cs-69` |

### sql-06-04-for-all · "For all": division in SQL

- Goal: Turn "every" into "there is none without".
- Traps: Counting works only with keys and DISTINCT.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| There is none without | For each student the list of courses is crossed off; an empty rest passes | **`cse-2022-cs-46`** |
| Count and compare | The same question by numbers, and the row that breaks it | — |
| Exactly the same set | Division both ways | — |

### sql-06-05-set-operations · UNION, INTERSECT, EXCEPT

- Goal: Combine answers of the same shape.
- Traps: UNION removes repeats, UNION ALL keeps them; EXCEPT ALL subtracts counts.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Both, either, only the first | Two answers lie on each other | `it-2006-cs-84` `it-2006-cs-85` |
| With ALL: counting copies | Copies are paired off one by one: m + n, min, m − n | — |
| Columns, names and order | Which name wins, where ORDER BY goes | — |

### sql-06-06-with-queries · WITH: a query in steps

- Goal: Cut a hard question into named steps.
- Traps: A WITH name lives in one statement.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Name each step | Each part runs and leaves a table, the next reads it | **`cse-2016-2-cs-52`** |
| Views as saved steps | The view opens into its query | `cse-2000-b-22-b` |
| LATERAL: a subquery that may look left | For each customer the last two orders | — |

### sql-06-07-algebra-to-sql · One question in algebra, calculus and SQL

- Goal: Say the same question in three languages, and name the tables on which SQL answers differently.
- Traps: σ is WHERE, not SELECT; algebra gives a set; the laws of algebra break on NULL.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Translate part by part | One part is lit in all three texts, with its rows beside it | — |
| Can a row come twice? | JOIN against EXISTS: each booking makes a row, or each passenger is asked once | — |
| Can a value be unknown? | Equal or not equal, and still one row is missing | — |

## Chapter 7: Window functions

### sql-07-01-over-and-partition · OVER: a total beside every row

- Goal: Keep every row and still see its group.
- Traps: Not allowed in WHERE; wrap it.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| A total that keeps the rows | GROUP BY folds the pile; OVER writes the total beside each row | — |
| PARTITION BY | Each part has its own total | — |
| Filter on a window | WHERE is too early; the query around it is not | — |

### sql-07-02-ranking · row_number, rank, dense_rank, ntile

- Goal: Number rows the right way at a tie.
- Traps: rank leaves a gap; row_number picks one of a tie by chance.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Three ways at a tie | The same tie, three numberings side by side | — |
| The best of each group | Rank in each part, keep 1 | — |
| Equal buckets: ntile, percent_rank | Ten rows into four parts | — |

### sql-07-03-lag-and-lead · lag, lead, first_value, last_value

- Goal: Compare a row with the one before it.
- Traps: last_value sees only as far as the frame.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| The row before, the row after | An arm reaches one row back; the first finds NULL | — |
| Growth from month to month | Difference and percentage | — |
| First and last of the group | The frame that cuts last_value short, then the whole one | — |

### sql-07-04-frames · Running totals and moving averages

- Goal: Say exactly which rows a frame holds.
- Traps: The default frame is RANGE and takes the ties too.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Running total | The frame grows by one row at a time | — |
| Moving average | A window of three slides down | — |
| ROWS, RANGE and GROUPS | Two rows of one day: three frames, three sums | — |

## Chapter 8: Recursive queries

### sql-08-01-recursive-with · WITH RECURSIVE

- Goal: Write a query that feeds itself, and say when it stops.
- Traps: UNION stops at repeats, UNION ALL may never stop.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Counting up | The working table is replaced in every round until it is empty | — |
| Fill the missing days | A calendar joined to the sales; days without sales show 0 | — |

### sql-08-02-trees-and-graphs · Trees, levels and routes

- Goal: Walk a hierarchy up or down, and a graph with cycles.
- Traps: A cycle needs a memory of the way.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Everybody under a manager | One level of the tree lights up in each round | — |
| Path and level | The way is carried along as text | — |
| Routes with cycles | The path refuses a place it has visited | — |
| Parts of parts | Quantities multiply on the way down | — |

## Chapter 9: Making and changing tables

### sql-09-01-create-table · CREATE TABLE and types

- Goal: Turn a description into tables.
- Traps: varchar(n) is a limit, not a size; serial and identity.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| From a form to a table | Fields of a form become columns with types | — |
| Defaults, identity, generated columns | An INSERT without them, and what fills in | — |
| ALTER, DROP, TRUNCATE | A column is added to rows that exist | — |

### sql-09-02-constraints · Constraints: rules the table keeps

- Goal: Say which rule refuses which row.
- Traps: UNIQUE lets several NULLs in; CHECK lets unknown pass.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| NOT NULL, UNIQUE, CHECK, PRIMARY KEY | The reader builds a row; the rules look at it one after another | — |
| Rules over several columns | Pairs at the gate: new together, or there already | — |
| Which statement is refused? | A script runs line by line with its real errors | — |

### sql-09-03-foreign-keys · Foreign keys and what a delete does

- Goal: Follow an insert, update or delete through references.
- Traps: The referenced columns must be unique together; a NULL reference is allowed.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which insert or delete is refused? | The arrow must end at a row | `cse-2014-1-cs-22` |
| CASCADE, SET NULL, RESTRICT | One delete runs along the arrows, three times with three rules | — |
| Tables that point at each other | Deferred checks wait for COMMIT | — |

### sql-09-04-insert-update-delete · INSERT, UPDATE, DELETE, MERGE

- Goal: Change exactly the right rows.
- Traps: An UPDATE reads the old values; without WHERE it changes all.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Insert from values and from a query | New rows built from a max: 1, then 3, then 7 … | `cse-2011-cs-32` |
| Update from old values | Swap two columns in one statement; before and after | — |
| Delete and update with another table | FROM and USING | — |
| Upsert: ON CONFLICT, MERGE | The key is there or not: two ways | — |

### sql-09-05-views · Views and materialized views

- Goal: Hide a query behind a name, and know when it can be changed.
- Traps: A view holds no rows; a materialized one is a copy that ages.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| A view opens into its query | The name is replaced by the text | — |
| Which views can be updated? | The row in the view leads to one row of the table, or to none | — |
| Materialized | The table changes, the copy does not, until REFRESH | — |

## Chapter 10: Transactions

### sql-10-01-commit-and-rollback · BEGIN, COMMIT, ROLLBACK, SAVEPOINT

- Goal: Keep several statements together.
- Traps: After an error everything is refused until ROLLBACK.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| All or nothing | Money leaves one account; the crash comes before the other | — |
| Undo a part | SAVEPOINT and back to it | — |

### sql-10-02-two-sessions · Two sessions at once

- Goal: Predict what each session sees at each isolation level.
- Traps: PostgreSQL's READ UNCOMMITTED is READ COMMITTED; REPEATABLE READ stops phantoms there.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| What does the other see? | Two screens with one clock; a change appears at COMMIT | — |
| Repeatable read and lost update | The same two runs at two levels | — |
| Serializable | Two doctors go off duty; one is refused | — |

### sql-10-03-locks · Locks, FOR UPDATE and deadlock

- Goal: Say who waits for whom.
- Traps: Readers do not wait for writers.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Who waits? | A second UPDATE of one row stands still until COMMIT | — |
| Deadlock | Two arrows close a circle; one session is sent away | — |
| A queue with SKIP LOCKED | Two workers take different jobs | — |

## Chapter 11: Programs inside the database

### sql-11-01-functions-and-procedures · Functions and procedures

- Goal: Write a function in SQL and in PL/pgSQL.
- Traps: A function runs inside the caller's transaction.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| A function in SQL | The call is replaced by the query | — |
| IF, LOOP, RETURN QUERY | Variables on the side while the program steps | — |
| Errors and exceptions | RAISE, and the block that catches it | — |
| Cursors | A finger on one row of an answer; one set-based statement does the same | — |

### sql-11-02-triggers · Triggers

- Goal: Say what fires, when, and with which rows.
- Traps: BEFORE may change NEW, AFTER may not.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Fire on a change | An UPDATE meets BEFORE, the table, then AFTER with OLD and NEW | — |
| Keep an audit or a total | Every change leaves a line in the log | — |

### sql-11-03-users-and-injection · Users, rights and SQL injection

- Goal: Give the least rights, and never build SQL from input.
- Traps: Rights to a view are not rights to its table.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| GRANT and REVOKE | A role tries four statements | — |
| SQL injection | The text of a login becomes part of the query; with a parameter it stays text | — |

## Chapter 12: Fast queries

### sql-12-01-reading-a-plan · Reading a plan with EXPLAIN

- Goal: Read a plan from the inside out.
- Traps: Cost is not time; estimated rows against real rows.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Scan, filter, sort | The plan tree with rows flowing up | — |
| Three ways to join | Nested loop, hash, merge on the same two tables, looks counted | — |

### sql-12-02-indexes · Indexes that help and indexes that do not

- Goal: Say whether a query can use an index.
- Traps: A function on the column hides it; a leading % too; writes cost more.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| One row out of many | Ten thousand rows read against three pages | — |
| Several columns: which order? | A phone book by last name, then first | — |
| Covering, partial, expression | The answer is in the index alone | — |
| Why was it not used? | Half the table is asked for | — |

### sql-12-03-rewriting-slow-queries · Making slow queries fast

- Goal: Find what is repeated and take it out.
- Traps: Measure before and after.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| A condition an index can use | year(d) = 2026 becomes a range | — |
| A question per row becomes one join | N + 1 queries counted | — |
| Keyset instead of OFFSET, EXISTS instead of count | Rows read are counted | — |

## Chapter 13: Interview patterns

### sql-13-01-how-to-attack · From the sentence to the query

- Goal: A method for a question never seen before.
- Traps: Starting to write before one row of the answer is clear.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| What is one row of the answer? | A sentence is taken apart: one row per what, from where, which rows, which numbers | — |
| Build it in checked steps | Each step is run before the next | — |
| Test it like the interviewer | Empty table, tie, NULL, one row | — |

### sql-13-02-nth-and-top-n · The Nth highest, the top N of each group

- Goal: Solve it five ways and choose by the tie.
- Traps: "Second highest" of values or of people?
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| The Nth highest value | Distinct values on steps; the second step | — |
| Top N in each group | dense_rank in parts | — |
| More than the manager, more than the average of the group | Each row beside its own bar | — |

### sql-13-03-duplicates-and-latest · Duplicates and the latest row

- Goal: Find, count and delete repeats; keep the newest.
- Traps: Two rows at the same time need a second key.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Find the repeats | Piles higher than one | — |
| Delete all but one | row_number > 1 goes | — |
| The latest row of each | DISTINCT ON, window, anti-join: one answer | — |

### sql-13-04-gaps-and-islands · Gaps and islands, streaks

- Goal: Find runs of days or numbers.
- Traps: Two entries on one day break the subtraction.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Missing numbers | generate_series minus what is there | — |
| Date minus row number | In a run the difference stays the same; the runs take one colour each | — |
| Three in a row | lag twice, or the size of the island | — |
| Sessions: a new visit after 30 minutes | A 1 at each long pause, then a running sum | — |

### sql-13-05-product-questions · Growth, retention, funnels

- Goal: The questions of data interviews.
- Traps: The day that has no rows; users counted twice.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Active users, new and returning | First day of each user, then the rest | — |
| Retention by cohort | A triangle of months fills | — |
| Funnels | Users left after each step, in the right order | — |
| Running shares, moving averages, median | percentile_cont and by hand | — |

### sql-13-06-intervals-and-schedules · Overlaps and schedules

- Goal: Two periods, free rooms, the busiest moment.
- Traps: a.start < b.end AND b.start < a.end.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Do two periods overlap? | Two bars slide past each other; the four cases that do not touch are two | — |
| How many at once? | +1 at a start, −1 at an end, running sum | — |
| Merge overlapping periods | Bars grow together | — |

## Chapter 14: Other databases, JSON and arrays

### sql-14-01-dialects · MySQL, Oracle, SQL Server

- Goal: Carry a query from one database to another.
- Traps: '' is NULL in Oracle; GROUP BY in old MySQL.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| The same question in four databases | One query, four spellings, the changed words lit | — |
| The differences that change an answer | NULL order, empty text, division, case | — |

### sql-14-02-json-and-arrays · JSON and arrays

- Goal: Read and write them in a query.
- Traps: -> gives JSON, ->> gives text.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Take JSON apart | A document opens into rows | — |
| Build JSON | Rows fold into a document | — |
| Arrays, unnest, any | One row becomes three | — |

### sql-14-03-text-search · Searching text

- Goal: Find words, not letters.
- Traps: LIKE '%word%' reads everything.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Words, stems and ranks | A sentence becomes a list of stems | — |
| Search without reading everything | From the word to the rows: the index of stems | — |

## Chapter 15: Mastery

### sql-15-01-gate-sql · GATE SQL: every kind of question

- Goal: Recognise the kind, use its method, check in seconds.
- Traps: Counting rows before checking the join condition.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| How many rows? | The method on one instance | — |
| What does the query find, in words? | From inside to outside | — |
| Are these queries the same? | Hunt for a repeat, a NULL, an empty table | — |

### sql-15-02-sql-tricks · Every trick on one page

- Goal: Revise all tricks with when they fail.
- Traps: —
- PYQs: 0

### sql-15-03-mock-tests · Timed tests

- Goal: GATE sets and company sets, by the clock.
- Traps: —
- PYQs: 0
