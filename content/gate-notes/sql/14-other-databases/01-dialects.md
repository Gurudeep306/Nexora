---
id: dialects
subject: sql
chapter: other-databases
title: MySQL, Oracle, SQL Server
order: 1
prerequisites: []
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Results of PostgreSQL 19 are printed when the page is built. What other databases do is taken from their manuals, not run here."
  - "MySQL 8.4 Reference Manual: 7.1.11 (Server SQL Modes), 14.6.1 (Arithmetic Operators), 14.19.3 (Handling of GROUP BY), 5.3.4.6 (NULL), 15.2.7.2 (ON DUPLICATE KEY UPDATE), B.3.4.1 (Case Sensitivity)."
  - "Oracle AI Database 26ai SQL Language Reference: Nulls, SELECT, LISTAGG; and 19c Globalization Support Guide: Datetime Data Types."
  - "Microsoft, Transact-SQL reference for SQL Server 2025: ORDER BY, TOP, Division, String Concatenation, STRING_AGG, DATETRUNC, Unique constraints."
updated: "2026-12-29"
---

You learned SQL on PostgreSQL. In the new job there is a MySQL server. You paste your query, and it runs. No error, a list of names, everything fine. Only the column with the full name shows **0** in every row.

**An error you see at once. How do you find the places where another database answers something else, and says nothing?**

:::why{#why}
- **The problem:** There is one SQL standard, but every database has its own words, and some answer the same words in another way.
- **The obvious way:** Copy the query and look whether it runs.
- **Where it hurts:** “It runs” proves only that the words are known. `7 / 2` runs everywhere, and gives 3 in one place and 3.5 in another.
- **The idea:** Two lists. One for **other words**, where an error warns you. One for **other answers**, where nothing warns you. Learn the second by heart.
:::

:::terms{#terms}
- **Dialect:** The SQL of one database: the standard, with words of its own.
- **T-SQL:** The dialect of SQL Server. Oracle's language around SQL is called PL/SQL.
- **Collation:** The rule by which texts are compared and sorted: is `a` the same as `A`?
- **SQL mode:** A switch in MySQL that makes it more or less strict.
:::

## It runs, and the answer is wrong

One small piece of SQL, four databases. In the standard `||` joins two texts.

:::machine{#fig-copy spec="sql-14-dial-copy" depth="quick"}
:::

- In MySQL `||` means `OR`, unless the mode `PIPES_AS_CONCAT` is on. The texts count as numbers, both are 0, and `0 OR 0` is 0.
- `CONCAT(a, b)` works in all four.

:::world{#world}
- **Moving house:** Companies change from Oracle to PostgreSQL to save licence fees. The queries must move too.
- **Interviews:** “Which database do you know?” Then the same question comes in that dialect.
- **GATE:** The exam uses standard SQL. Words of one database do not appear there.
- **Programs for many customers:** One program, but one customer has Oracle and the next SQL Server.
:::

## The same question in four databases

**Picture it:** you order tea in four countries. The wish stays the same, only the words change. So keep the **wish** in mind, not the words: “the three newest orders”.

:::machine{#fig-top spec="sql-14-dial-top" depth="quick"}
:::

**Rule:** say what each part does, then look up only the word for it. `SELECT`, joins, `GROUP BY`, `HAVING`, subqueries, `WITH` and windows are nearly the same everywhere.

| You want | PostgreSQL 19 | MySQL 8.4 | Oracle 26ai | SQL Server 2025 |
|---|---|---|---|---|
| first 3 rows | `LIMIT 3` | `LIMIT 3` | `FETCH FIRST 3 ROWS ONLY` | `TOP (3)` |
| another value for `NULL` | `coalesce` | `COALESCE` | `COALESCE`, `NVL` | `COALESCE`, `ISNULL` |
| names in one text | `string_agg` | `GROUP_CONCAT` | `LISTAGG` | `STRING_AGG` |
| 7 days later | `d + 7` | `DATE_ADD(d, INTERVAL 7 DAY)` | `d + 7` | `DATEADD(day, 7, d)` |
| first of the month | `date_trunc('month', d)` | `DATE_FORMAT(d, '%Y-%m-01')` | `TRUNC(d, 'MM')` | `DATETRUNC(month, d)` |
| rows of A, not in B | `EXCEPT` | `EXCEPT` | `MINUS` | `EXCEPT` |
| numbers for new rows | `IDENTITY` | `AUTO_INCREMENT` | `IDENTITY` | `IDENTITY(1,1)` |
| all rows of both sides | `FULL JOIN` | missing: `UNION` of two outer joins | `FULL JOIN` | `FULL JOIN` |

::::example{#ex-translate level="medium" title="Translate from SQL Server" depth="quick"}
`SELECT TOP (2) WITH TIES name, ISNULL(city, '?') AS city FROM customer ORDER BY joined DESC`. Write it for PostgreSQL.

:::step{why="Say it in plain words first."}
The two newest customers, with everybody who joined on the same day as the second. A missing city becomes a question mark.
:::

:::step{why="LIMIT cannot keep ties. The standard word can."}
`ORDER BY joined DESC FETCH FIRST 2 ROWS WITH TIES`
:::

:::step{why="ISNULL is a word of SQL Server. COALESCE is the standard."}
`coalesce(city, '?') AS city`
:::

:::answer
`SELECT name, coalesce(city, '?') AS city FROM customer ORDER BY joined DESC FETCH FIRST 2 ROWS WITH TIES`
:::
::::

**Spot it:** `TOP`, `ISNULL`, `GETDATE()`: SQL Server. `NVL`, `SYSDATE`, `ROWNUM`: Oracle. Backticks, `IFNULL`: MySQL. `::date`, `ILIKE`: PostgreSQL.

:::trick{#trick-standard title="Learn the word that works everywhere" depth="quick"}
`COALESCE`, `CASE`, `CAST(x AS …)`, `NULLIF`, `EXISTS`, `ROW_NUMBER` and `sum(CASE WHEN … THEN 1 ELSE 0 END)` run in all four.

- **Works when:** you do not know which database the interviewer has in mind.
- **Fails when:** speed counts: a short word of one database, such as `DISTINCT ON`, may be the better plan there.
- **Example:** `count(*) FILTER (WHERE x)` is missing in MySQL 8.4. The `sum(CASE …)` works.
:::

::::example{#ex-dual view="row" level="easy" title="A SELECT without a table" adds="old Oracle wants a table in every query" depth="quick"}
`SELECT 7 * 6` runs in PostgreSQL. In Oracle 19c it is an error. Why, and what do people write?

:::step{why="Up to Oracle 21c, FROM was required."}
There is a small table with one row for this: `DUAL`.
:::

:::answer
`SELECT 7 * 6 FROM dual`. Since version 23ai Oracle also accepts the query without `FROM`.
:::
::::

::::example{#ex-list view="row" level="medium" title="All names of a city in one line" adds="where the order is written differs in each database" depth="quick"}
Print each city with its customers, sorted: “Delhi: Aman, Charu”.

:::step{why="The function has another name everywhere, and the order stands in another place."}
Inside the brackets in PostgreSQL and MySQL, behind them with `WITHIN GROUP` in Oracle and SQL Server.
:::

:::answer
The figure shows all four. In MySQL the result is cut at 1024 bytes, unless `group_concat_max_len` is raised.
:::

:::machine{#fig-ex-list spec="sql-14-dial-list" depth="quick"}
:::
::::

::::example{#ex-upsert view="row" level="gate" title="Insert, or change the old row" adds="three different ideas for one wish" depth="quick"}
Product 1 costs 25 from today. If it is not there yet, insert it.

:::step{why="PostgreSQL and MySQL hang the second plan onto the INSERT."}
`ON CONFLICT (key) DO UPDATE` and `ON DUPLICATE KEY UPDATE`.
:::

:::step{why="Oracle and SQL Server compare two tables and say what to do in each case."}
`MERGE INTO … USING … ON …`, then `WHEN MATCHED` and `WHEN NOT MATCHED`.
:::

:::answer
PostgreSQL has `MERGE` too, since version 15. MySQL has not.
:::

:::machine{#fig-ex-upsert spec="sql-14-dial-upsert" depth="quick"}
:::
::::

:::practice{id="nx-sql-14-01-q01" view="row" title="Whose words are these?" depth="quick"}
:::
:::practice{id="nx-sql-14-01-q02" view="row" title="What runs everywhere?" depth="quick"}
:::
:::solve{id="nx-sql-14-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-01-s02" view="row" depth="quick"}
:::

## The differences that change an answer

**Picture it:** two friends say “biscuit” and mean two different things. Neither of them notices. That is worse than a word you do not know, because then you would ask.

:::machine{#fig-nulls spec="sql-14-dial-nulls" depth="quick"}
:::

**Rule:** check these six points before you move a query. None of them gives an error.

| The question | PostgreSQL 19 | MySQL 8.4 | Oracle 26ai | SQL Server 2025 |
|---|---|---|---|---|
| Where is `NULL` in `ORDER BY v`? | last | **first** | last | **first** |
| Is `''` the same as `NULL`? | no | no | **yes** | no |
| What is `7 / 2`? | 3 | **3.5** | **3.5** | 3 |
| Is `'Asha' = 'asha'` true? | no | **yes** | no | **yes** |
| What is `'a' \|\| 'b'`? | ab | **0** | ab | ab |
| Two `NULL`s in a `UNIQUE` column? | allowed | allowed | allowed | **only one** |

These are the usual settings. The collation of a column can change the fourth line, and SQL Server knows `||` only since 2025; before that it is `+`.

::::example{#ex-percent level="medium" title="A share that is always 0" depth="quick"}
`SELECT count(city) / count(*) FROM customer` gives 0.8 in MySQL. What does PostgreSQL give, and what works everywhere?

:::step{why="Both counts are whole numbers. PostgreSQL and SQL Server then cut off the rest."}
4 of 5 customers have a city: `4 / 5` is **0**.
:::

:::step{why="One number with a decimal point is enough. It must come before the division."}
`1.0 * count(city) / count(*)`
:::

:::answer
**0** there, and **0.8** everywhere with `1.0 *` in front. `1.0 * (4 / 5)` would come too late.
:::
::::

**Spot it:** the query moved to another database and “the numbers look a little different”. Look for `/`, `ORDER BY` with `NULL`, `''` and comparisons of text.

:::trick{#trick-say-it title="Say it, do not trust the default" depth="quick"}
Write out what you mean: `CASE WHEN v IS NULL THEN 1 ELSE 0 END, v` puts `NULL` last, `lower(a) = lower(b)` ignores capitals, `1.0 *` keeps the decimals.

- **Works when:** the query has to run in more than one database.
- **Fails when:** an index should help: `lower(a)` needs an index on `lower(a)`.
- **Example:** `NULLS LAST` works in PostgreSQL and Oracle only. The `CASE` works everywhere.
:::

::::example{#ex-empty view="row" level="easy" title="The empty text in Oracle" adds="a condition that can never be true" depth="quick"}
`SELECT * FROM customer WHERE city <> ''` finds all customers with a city in PostgreSQL. In Oracle it finds nobody. Why?

:::step{why="Oracle treats a text of length zero as NULL."}
There stands `city <> NULL`.
:::

:::step{why="A comparison with NULL is unknown for every row."}
`WHERE` keeps no row.
:::

:::answer
In Oracle write `city IS NOT NULL`. The figure shows it in PostgreSQL, with `NULL` in place of the empty text.
:::

:::machine{#fig-ex-empty spec="sql-14-dial-empty" depth="quick"}
:::
::::

::::example{#ex-capitals view="row" level="medium" title="One Asha or three?" adds="grouping and UNIQUE use the same rule as =" depth="quick"}
A column holds `Asha`, `asha` and `ASHA`. How many groups does `GROUP BY name` make in PostgreSQL, and how many in MySQL?

:::step{why="Grouping asks whether two values are equal."}
PostgreSQL compares every letter: three groups. MySQL ignores capitals in the usual collation: one.
:::

:::answer
**3 and 1.** The same rule holds for `DISTINCT`, joins and `UNIQUE`. In PostgreSQL `lower(name)` gives the one group.
:::

:::machine{#fig-ex-capitals spec="sql-14-dial-capitals" depth="quick"}
:::
::::

::::example{#ex-old-group view="row" level="gate" title="GROUP BY in an old MySQL" adds="a query that every other database refuses" depth="quick"}
`SELECT city, name, max(joined) FROM customer GROUP BY city`. In MySQL with the mode `ONLY_FULL_GROUP_BY` switched off it runs. What stands in `name`?

:::step{why="Delhi has two customers, but the row has room for one name."}
The manual says: the server may choose **any** value of the group.
:::

:::step{why="People read it as: the name of the newest customer."}
It may be another one, and no `ORDER BY` changes that.
:::

:::answer
**Any name of the city.** Since version 5.7 the mode is on by default, and the query is refused, as in PostgreSQL. For the newest customer use `ROW_NUMBER`.
:::
::::

:::practice{id="nx-sql-14-01-q03" view="row" title="Which answers change?" depth="quick"}
:::
:::practice{id="nx-sql-14-01-q04" view="row" title="Empty text in Oracle" depth="quick"}
:::
:::practice{id="nx-sql-14-01-q05" view="row" title="A division in three databases" depth="quick"}
:::
:::solve{id="nx-sql-14-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-01-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-01-s05" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Other words give an error. Other answers give nothing: learn those.
- First rows: `LIMIT`, `FETCH FIRST`, `TOP`. One text: `string_agg`, `GROUP_CONCAT`, `LISTAGG`.
- `NULL` first in MySQL and SQL Server, last in PostgreSQL and Oracle.
- `''` is `NULL` in Oracle. `||` is `OR` in MySQL. `7 / 2` is 3 in PostgreSQL and SQL Server.
- `'Asha' = 'asha'` is true in MySQL and usually in SQL Server.
- Old MySQL let `GROUP BY` print any value of the group.
- Runs everywhere: `COALESCE`, `CASE`, `CAST`, `CONCAT`, `ROW_NUMBER`, `sum(CASE …)`, `1.0 *`.
:::
