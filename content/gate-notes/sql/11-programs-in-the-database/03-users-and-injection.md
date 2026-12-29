---
id: users-and-injection
subject: sql
chapter: programs-in-the-database
title: Users, rights and SQL injection
order: 3
prerequisites: [sql/functions-and-procedures, sql/views]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The answers of the login figure are worked out by a small database in the browser and compared with PostgreSQL while the notes are built."
  - "Facts checked against the PostgreSQL 19 manual: GRANT, REVOKE, CREATE POLICY, CREATE VIEW (security_invoker), PREPARE and format()."
  - "Information Commissioner's Office (UK), TalkTalk cyber attack: how the ICO investigation unfolded (156,959 customers)."
updated: "2026-12-29"
---

A visitor types a login name and a wrong PIN. The page says: “Welcome, Meera.”
**No password was guessed. What was typed into the field?** Find it yourself in the figure.

:::why{#why}
- **The problem:** Many programs and people use one database. Not all of them should read or change everything. Some mean harm.
- **The obvious way:** One user who may do anything. The program will take care.
- **Where it hurts:** One mistake in one program, and a stranger reads all the tables, or deletes them.
- **The idea:** Two walls. Each user gets only the rights the job needs. And what a visitor types is never read as SQL.
:::

:::terms{#terms}
- **Role:** A user of the database, or a group of users.
- **Right (privilege):** The permission for one kind of statement on one table.
- **GRANT, REVOKE:** Give a right, take it back.
- **SQL injection:** Typed text that is read as part of a statement.
- **Parameter:** A place for a value in a finished statement.
:::

:::machine{#fig-login spec="sql-11-login" depth="quick"}
:::

## Give rights, take rights

**Picture it:** a key ring. A new cleaner gets the keys for the rooms to be cleaned, not the ring with all the keys.

:::machine{#fig-roles spec="sql-11-roles" depth="quick"}
:::

**Rule:** `GRANT right ON table TO role`, `REVOKE right ON table FROM role`. A new role has no right to any table. What was not given is refused.

- The four most used: `SELECT`, `INSERT`, `UPDATE`, `DELETE`
- The owner of a table may do everything with it.

::::example{#ex-least level="medium" title="The least that is enough" depth="quick"}
A program sells tickets: it looks at fares, adds bookings, and lowers the free seats. Which rights?

:::step{why="Go through the job verb by verb."}
Looks at fares: `SELECT` on `fare`. Adds bookings: `INSERT` on `booking`.
:::

:::step{why="Lowering a number: SET seats_left = seats_left - 1 reads the column as well."}
`SELECT` and `UPDATE` on `run`.
:::

:::answer
These four. No `DELETE` anywhere, and nothing on `passenger`.
:::
::::

**Spot it:** “permission denied”, “may read but not change”, or the question for the smallest set of `GRANT`s.

:::trick{#trick-verbs title="Verb by verb" depth="quick"}
Write each statement of the job. Under it write the tables it reads and the table it changes.

- **Works when:** you also count the columns in `WHERE` and on the right of `=`. They are read.
- **Fails when:** a trigger or function works with the rights of the caller. Its tables count too.
- **Example:** `DELETE FROM t WHERE id = 3` needs `DELETE` **and** `SELECT`.
:::

::::example{#ex-revoke view="row" level="easy" title="Take one right back" adds="REVOKE removes a row and is no ban" depth="quick"}
`counter` has `SELECT` and `INSERT` on `booking`. After `REVOKE INSERT`, what is left?

:::step{why="Each right is a row of its own."}
Only the named one goes.
:::

:::answer
`SELECT`. There is no “forbid”. A right that comes from another way, such as a group, is still there.
:::

:::machine{#fig-ex-revoke spec="sql-11-ex-revoke" depth="quick"}
:::
::::

::::example{#ex-group view="row" level="medium" title="Fifty people, one job" adds="a role as a group of roles" depth="quick"}
Fifty people work at the counter, and each month some come and go. How do you avoid hundreds of `GRANT`s?

:::step{why="Give the rights to the job, and the job to the person."}
`GRANT SELECT ON booking TO counter`, then `GRANT counter TO asha`.
:::

:::answer
One `GRANT` when somebody comes, one `REVOKE` when somebody goes.
:::

:::machine{#fig-ex-group spec="sql-11-ex-group" depth="quick"}
:::
::::

::::example{#ex-option view="row" level="gate" title="Who loses the right?" adds="GRANT OPTION and a REVOKE that spreads" depth="quick"}
The owner gives `SELECT` to `lead` `WITH GRANT OPTION`. `lead` gives it to `trainee`. Then: `REVOKE … FROM lead CASCADE`. Who may still read?

:::step{why="The right of trainee was given by lead. Draw it as an arrow."}
Without `lead` the arrow hangs in the air.
:::

:::answer
**Nobody** but the owner. Without `CASCADE` PostgreSQL refuses the statement.
:::

:::machine{#fig-ex-option spec="sql-11-ex-option" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-03-q01" view="row" title="Which rights does it need?" depth="quick"}
:::
:::practice{id="nx-sql-11-03-q02" view="row" title="Three ways to one right" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s02" view="row" depth="quick"}
:::

## Show only a part

**Picture it:** a shop window. You see what lies in it. The door to the store stays shut.

:::machine{#fig-part spec="sql-11-part" depth="quick"}
:::

**Rule:** Hide columns or rows behind a view, and give the right to the **view** only. The view reads the table with the rights of its owner. For “each one sees only the own rows”, use a policy on the table.

::::example{#ex-window level="medium" title="Do they need the table as well?" depth="quick"}
`GRANT SELECT ON board TO guide`. A colleague adds `GRANT SELECT ON passenger TO guide`, “so that the view works”. Is that needed?

:::step{why="Who reads passenger when guide asks the view?"}
The owner of the view.
:::

:::answer
**No**, and it opens what the view was hiding: all phone numbers.
:::
::::

**Spot it:** “without the salaries”, “only their own orders”, one table for many customers.

:::trick{#trick-window title="Window or policy?" depth="quick"}
The same part for everybody: a view. A different part for each one: a policy.

- **Works when:** each person or customer has a role, or the program tells the database who asks.
- **Fails when:** the program connects as the owner. Policies do not hold for the owner.
- **Example:** `USING (owner = current_user)`.
:::

::::example{#ex-column view="row" level="easy" title="Rights to single columns" adds="GRANT with a list of columns" depth="quick"}
`GRANT SELECT (pid, name) ON passenger TO guide`. Does `SELECT * FROM passenger` work?

:::step{why="The star stands for all columns."}
One of them is `phone`.
:::

:::answer
**No.** Only the named columns, written out.
:::

:::machine{#fig-ex-column spec="sql-11-ex-column" depth="quick"}
:::
::::

::::example{#ex-policy view="row" level="medium" title="Everybody sees the own trips" adds="row level security" depth="quick"}
All trips stand in one table. Ravi shall read and change only the trips of `ravi`.

:::step{why="Two statements by the owner of the table."}
`ENABLE ROW LEVEL SECURITY`, then `CREATE POLICY`.
:::

:::answer
From then on the condition is added to every query of Ravi, even to an `UPDATE` without `WHERE`.
:::

:::machine{#fig-ex-policy spec="sql-11-ex-policy" depth="quick"}
:::
::::

::::example{#ex-invoker view="row" level="gate" title="A view with the rights of the reader" adds="security_invoker turns the rule around" depth="quick"}
Two equal views. One was made `WITH (security_invoker = true)`. `guide` has rights to both views, but not to the table. Which one works?

:::step{why="Invoker is the one who asks."}
This view reads the table with the rights of `guide`.
:::

:::answer
Only the **ordinary** one. `security_invoker` is right when the policies of the table shall hold inside the view as well.
:::

:::machine{#fig-ex-invoker spec="sql-11-ex-invoker" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-03-q03" view="row" title="The view and its table" depth="quick"}
:::
:::practice{id="nx-sql-11-03-q04" view="row" title="How many rows does Ravi see?" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s04" view="row" depth="quick"}
:::

## SQL injection: when text becomes SQL

**Picture it:** a letter that is dictated. You say: “Dear Ravi, full stop, and send him my car.” The writer cannot know which words were meant as an order.

In the figure at the top the quote is the full stop. The next two figures show what follows from it.

:::machine{#fig-union spec="sql-11-ex-union" depth="quick"}
:::

**Rule:** The database gets **one** text. If a program glues typed letters into it, a quote in them ends the value, and the rest is read as SQL. No rights of the attacker are asked: the program is asking.

::::example{#ex-read level="medium" title="Read it like the database" depth="quick"}
`WHERE login = '§' AND pin = '0000'`. Somebody types `meera' --`. Which condition is left?

:::step{why="Put it in, letter by letter."}
`WHERE login = 'meera' --' AND pin = '0000'`
:::

:::step{why="-- makes the rest of the line a comment."}
The PIN is not asked any more.
:::

:::answer
`login = 'meera'`. Whoever knows a login comes in.
:::
::::

**Spot it:** in a program: SQL text with `+` or `||` and a variable. In a log: quotes, `--` or `OR 1=1` in a name.

:::trick{#trick-glue title="Look for the glue" depth="quick"}
Search the code for SQL that is put together. Ask of each piece: can a stranger choose it?

- **Works when:** you also look at numbers, cookies, file names, and values read back from your own tables.
- **Fails when:** you only search for a login page. Every field, every address of a page counts.
- **Example:** `"… WHERE pnr = " + pnr`
:::

::::example{#ex-broken view="row" level="easy" title="No attack, only a name" adds="a harmless apostrophe breaks the statement" depth="quick"}
A visitor is called `d'souza` and gets an error page. What does it tell you?

:::step{why="The quote in the name ended the text."}
`souza' AND …` is not SQL.
:::

:::answer
The program glues. If a name can break the statement, a stranger can change it.
:::

:::machine{#fig-ex-broken spec="sql-11-ex-broken" depth="quick"}
:::
::::

::::example{#ex-and view="row" level="medium" title="Always true, and still nobody" adds="AND is worked out before OR" depth="quick"}
`' OR '1'='1` without `--` at the end. Who comes in?

:::step{why="AND binds more strongly than OR."}
`login = '' OR ('1'='1' AND pin = '0000')`
:::

:::answer
Whoever has the PIN 0000: here **nobody**. With `--` at the end: everybody. The program is broken in both cases.
:::

:::machine{#fig-ex-and spec="sql-11-ex-and" depth="quick"}
:::
::::

::::example{#ex-second view="row" level="gate" title="The text that waits" adds="stored text can attack later" depth="quick"}
A sign-up page stores names safely with a parameter. A nightly report builds `'… WHERE name = ''' || name || ''''` from the table. Safe?

:::step{why="Which letters stand in the table?"}
Exactly those that were typed, the quote included.
:::

:::answer
**No.** The attack waits in the table until the report glues it. Text from your own tables needs parameters, too.
:::
::::

:::practice{id="nx-sql-11-03-q05" view="row" title="How many rows come back?" depth="quick"}
:::
:::practice{id="nx-sql-11-03-q06" view="row" title="Which lines are in danger?" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s06" view="row" depth="quick"}
:::

## Keep it out: parameters

**Picture it:** a form with boxes. Whatever you write into the box “name”, it stays a name.

:::machine{#fig-param spec="sql-11-param" depth="quick"}
:::

**Rule:** Write the statement with places (`$1`, `?`, `:name`) and hand the values over separately. In the login figure choose “Sends a parameter” and try the same texts again.

```python
# wrong
db.execute(
  "… WHERE login = '"
  + name + "'")
# right
db.execute(
  "… WHERE login = %s",
  (name,))
```

::::example{#ex-clean level="medium" title="Is doubling the quotes enough?" depth="quick"}
A programmer replaces every `'` by `''` and goes on gluing. Is that as good?

:::step{why="Which places have no quotes at all?"}
Numbers, names of columns, `LIMIT`.
:::

:::answer
**No.** It helps in one place and must be remembered in all. A parameter cannot be forgotten in half of a statement.
:::
::::

**Spot it:** “make this function safe”, `EXECUTE 'SELECT …' || x` in PL/pgSQL.

:::trick{#trick-place title="Value, name or word?" depth="quick"}
A **value** becomes a parameter. A **name** of a table or column goes through `%I`. A **word** such as `DESC` is chosen from a fixed list.

- **Works when:** you decide it for each piece.
- **Fails when:** you give a column name as a parameter. `ORDER BY $1` sorts by a fixed text: not at all.
- **Example:** `EXECUTE format('SELECT … ORDER BY %I', col) USING day`
:::

::::example{#ex-number view="row" level="easy" title="Numbers can bite too" adds="no quote is needed for an attack on a number" depth="quick"}
`"… WHERE pnr = " + pnr`, and quotes are forbidden in the input. Safe?

:::step{why="There is no quote that would have to be closed."}
`4101 OR 1=1`
:::

:::answer
**No.** All tickets come back.
:::

:::machine{#fig-ex-number spec="sql-11-ex-number" depth="quick"}
:::
::::

::::example{#ex-format view="row" level="medium" title="SQL that builds SQL" adds="format with %I and %L" depth="quick"}
A function shall count the rows of a table whose name it is given. A name cannot be a parameter.

:::step{why="The name must be put into the text, but as a name."}
`EXECUTE format('SELECT count(*) FROM %I', t) INTO n;`
:::

:::answer
`%I` for names, `%L` for values, never `%s` for something from outside.
:::

:::machine{#fig-ex-format spec="sql-11-ex-format" depth="quick"}
:::
::::

::::example{#ex-definer view="row" level="gate" title="A function with borrowed rights" adds="SECURITY DEFINER makes an injection worse" depth="quick"}
A function is `SECURITY DEFINER`, was made by the owner of all tables, and glues its parameter into `EXECUTE`. A guest without any right to a table may call it. What can the guest read?

:::step{why="SECURITY DEFINER: the function runs with the rights of the one who made it."}
So the injected text runs with these rights, too.
:::

:::answer
**Everything the owner can read.** Such functions need parameters, and `SET search_path` in their head.
:::
::::

:::practice{id="nx-sql-11-03-q07" view="row" title="Value, name or word?" depth="quick"}
:::
:::practice{id="nx-sql-11-03-q08" view="row" title="Which wall stops what?" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-03-s08" view="row" depth="quick"}
:::

MySQL has users as `'name'@'host'` and roles since version 8.0, but no policies for rows. SQL Server and Oracle have both.

:::world{#world}
- **Real thefts:** In 2015 the British company TalkTalk lost the data of about 157,000 customers through an SQL injection.
- **Web frameworks:** Django, Rails and others send parameters by themselves, as long as you do not glue.
- **Software for many firms:** One table, and a policy for each firm.
- **When not to use it:** Do not give each visitor of a website a role. The program has one role with few rights and checks its visitors itself.
:::

:::summary{#summary}
- A role may do what was given to it, and nothing else.
- Give rights to a job, and the job to people.
- A right to a view is not a right to its table.
- Glued text is read as SQL. A quote is enough.
- Values: parameters. Names: `%I`. Words: a fixed list.
- Few rights make the damage small when a wall breaks.
:::
