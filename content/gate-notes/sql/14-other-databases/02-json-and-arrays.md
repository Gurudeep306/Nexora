---
id: json-and-arrays
subject: sql
chapter: other-databases
title: JSON and arrays
order: 2
prerequisites: [dialects]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual: sections 8.14 (JSON Types), 8.15 (Arrays), 9.16 (JSON Functions and Operators), 9.19 (Array Functions and Operators) and 9.25 (Row and Array Comparisons)."
updated: "2026-12-29"
---

An online shop sends you an order. Not as a row, but as a piece of text with brackets in it: a customer, a city, and a list of things. The next order has no city. The one after that has a list with nothing in it.

You could make a table for each part. But tomorrow the shop sends a new field. **Can you put the whole thing into one column, and still ask questions about it?**

:::why{#why}
- **The problem:** Data from other programs has another form: things inside things, and lists of different length.
- **The obvious way:** Store it as text and search in it with `LIKE`.
- **Where it hurts:** Text has no parts. Looking for “Pen” also finds a customer called Penny.
- **The idea:** Tell the database that the text is a **document**. Then it knows the parts, and you can turn a list inside it into rows.
:::

:::terms{#terms}
- **JSON:** A way to write data: objects `{"key": value}` and lists `[a, b]`, one inside the other as deep as you like.
- **`jsonb`:** The type in PostgreSQL that has the document taken apart already. It is the usual choice. `json` keeps the text as it came.
- **Array:** A column value that is a list of values of one type, such as `{red,blue}`.
- **`unnest`:** Turns an array into rows.
- **`NULL` and JSON `null`:** The first means “no value here”, the second is a value **in** the document.
:::

## Text has no parts

Find the orders that contain a pen. Once as text, once as a document.

:::machine{#fig-text spec="sql-14-json-text" depth="quick"}
:::

- `LIKE` reads letters. It does not know whether “Pen” is a thing or a person.
- `@>` asks: does the document **contain** this part, in this place?

:::world{#world}
- **Web programs:** Nearly every program on the internet sends and receives JSON.
- **Settings:** Each user has other settings, and most are missing. A document fits better than 80 columns.
- **Tags:** A photo with `{sea,summer,family}`: a short list that belongs to one row.
- **Other databases:** MySQL has a `JSON` type and `->>` too. SQL Server has a `json` type since 2025, Oracle since 21c.
:::

## Take JSON apart

**Picture it:** a parcel with boxes inside. `->` hands you the next box, still closed. `->>` opens it and gives you what is in it, as text.

:::machine{#fig-open spec="sql-14-json-open" depth="quick"}
:::

**Rule:** go down with `->`, and take the last step with `->>`. A list becomes rows with `jsonb_array_elements`.

- A place in a list is a number, and it begins with **0**: `doc -> 'items' -> 0`.
- `->>` always gives text. To calculate, cast: `(x ->> 'qty')::integer`.
- A key that is missing gives `NULL`, never an error.

::::example{#ex-rows level="medium" title="One row for each thing in the list" depth="quick"}
Print for each order the things in it, with their quantities.

:::step{why="The list belongs to the row on its left, so the function may use doc."}
`FROM message m CROSS JOIN jsonb_array_elements(m.doc -> 'items') AS i(x)`
:::

:::step{why="x is one object of the list. Now take the last step as text."}
`m.id, x ->> 'name' AS name, (x ->> 'qty')::integer AS qty`
:::

:::answer
**3 rows**: Pen 10 and Lamp 1 from order 1, Mug 2 from order 2. Order 3 has an empty list and gives no row.
:::
::::

**Spot it:** a column of type `json` or `jsonb`, “the field … in the payload”, “for each element of the list”.

:::trick{#trick-arrow title="One head keeps it closed, two heads open it" depth="quick"}
`->` gives JSON, `->>` gives text. In a comparison with a text you want `->>`.

- **Works when:** it is the **last** step. Before it use `->`.
- **Fails when:** you go on after `->>`: text has no parts, and you get an error.
- **Example:** `doc -> 'customer' ->> 'name' = 'Asha'`. With `->` at the end there would stand `"Asha"`, with quotation marks.
:::

::::example{#ex-quotes view="row" level="easy" title="The same name, not found" adds="a JSON text carries its quotation marks" depth="quick"}
`(doc -> 'customer' -> 'name')::text = 'Asha'` finds nobody. Why?

:::step{why="The value is still JSON. As text it is written with its quotation marks."}
It is `"Asha"`, six characters, and not `Asha`.
:::

:::answer
Take the last step with `->>`.
:::

:::machine{#fig-ex-quotes spec="sql-14-json-quotes" depth="quick"}
:::
::::

::::example{#ex-number view="row" level="medium" title="Is 10 smaller than 9?" adds="numbers that come out as text are compared letter by letter" depth="quick"}
Print the things with a quantity above 9: `WHERE x ->> 'qty' > '9'`. The Pen with 10 is missing. Why?

:::step{why="Text is compared from the left. The first letters are 1 and 9."}
`'10' > '9'` is false, because 1 comes before 9.
:::

:::answer
Cast first: `(x ->> 'qty')::integer > 9` finds the Pen.
:::

:::machine{#fig-ex-number spec="sql-14-json-number" depth="quick"}
:::
::::

::::example{#ex-lost view="row" level="gate" title="The order that disappears" adds="an empty list makes no row, so an inner join loses the order" depth="quick"}
“Print each order with the number of things in it.” Order 3 has an empty list. It is missing in the answer. How do you keep it?

:::step{why="A cross join with zero rows gives zero rows."}
Order 3 has no partner.
:::

:::step{why="The outer join keeps the left side. The condition is always true."}
`LEFT JOIN LATERAL jsonb_array_elements(doc -> 'items') AS i(x) ON true`
:::

:::answer
Then `count(x)` gives **2, 1, 0**. For the number alone `jsonb_array_length(doc -> 'items')` is enough.
:::

:::machine{#fig-ex-lost spec="sql-14-json-lost" depth="quick"}
:::
::::

:::practice{id="nx-sql-14-02-q01" view="row" title="What does the arrow give?" depth="quick"}
:::
:::practice{id="nx-sql-14-02-q02" view="row" title="Missing key or null?" depth="quick"}
:::
:::solve{id="nx-sql-14-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-02-s03" view="row" depth="quick"}
:::

## Build JSON

**Picture it:** now you pack the parcel. First each thing goes into a small box, then all small boxes of one order go into a large one.

:::machine{#fig-build spec="sql-14-json-build" depth="quick"}
:::

**Rule:** `jsonb_build_object('key', value, …)` makes one object from one row. `jsonb_agg(x)` makes one list from many rows, so it is an aggregate like `sum`.

- The order inside the list: `jsonb_agg(x ORDER BY name)`.
- The words of the standard are `JSON_OBJECT` and `JSON_ARRAYAGG`. PostgreSQL has them since version 16.

::::example{#ex-nest level="medium" title="Each customer with a list of orders" depth="quick"}
Send one document for each customer: the name and the numbers of the orders.

:::step{why="One row of the answer is one customer, so group by the customer."}
`FROM customer c JOIN orders o USING (customer_id) GROUP BY c.customer_id, c.name`
:::

:::step{why="Many order numbers become one list."}
`jsonb_agg(o.order_id ORDER BY o.order_id)`
:::

:::step{why="Name and list go into one object."}
`jsonb_build_object('name', c.name, 'orders', jsonb_agg(…))`
:::

:::answer
Aman: `{"name": "Aman", "orders": [1, 3, 6]}`.
:::
::::

**Spot it:** “return it as JSON”, “one object for each …”, “nested list”.

:::trick{#trick-inside title="Build from the inside" depth="quick"}
Read the wanted document from the innermost bracket. Each `[ ]` is one `jsonb_agg`, and with it one `GROUP BY`. Each `{ }` is one `jsonb_build_object`.

- **Works when:** each list belongs to one level of grouping.
- **Fails when:** one object needs **two** lists. Two joins would multiply the rows, so make each list in its own subquery.
- **Example:** `{"name": …, "orders": [ … ]}`: one group, one list.
:::

::::example{#ex-row view="row" level="easy" title="The whole row as an object" adds="to_jsonb takes the column names as keys" depth="quick"}
Turn each product into an object without writing the names of the columns.

:::step{why="The name of the table stands for its whole row."}
`SELECT to_jsonb(p) FROM product p`
:::

:::answer
`{"name": "Pen", "price": 20.00, "category": "Stationery", "product_id": 1}`. With `to_jsonb(p) - 'price'` one key is left out.
:::
::::

::::example{#ex-null-list view="row" level="medium" title="A list with nothing but null" adds="an outer join gives the aggregate one row of NULLs" depth="quick"}
With a `LEFT JOIN` Elsa, who never ordered, gets `[null]`. Wanted is `[]`. Why, and how?

:::step{why="Elsa keeps one row, and in it order_id is NULL. jsonb_agg takes NULL along."}
`FILTER (WHERE o.order_id IS NOT NULL)` removes it.
:::

:::step{why="An aggregate over no rows gives NULL, not an empty list."}
`coalesce(…, '[]')`
:::

:::answer
`coalesce(jsonb_agg(o.order_id ORDER BY o.order_id) FILTER (WHERE o.order_id IS NOT NULL), '[]')`
:::

:::machine{#fig-ex-null spec="sql-14-json-null" depth="quick"}
:::
::::

::::example{#ex-change view="row" level="gate" title="Change one field in the document" adds="documents are replaced as a whole, but || merges two of them" depth="quick"}
Set `paid` to true in order 2 and leave everything else. `UPDATE message SET doc = '{"paid": true}'`?

:::step{why="This writes a new document. Customer and items are gone."}
You need the old document plus one change.
:::

:::step{why="For jsonb, || puts two objects together. On equal keys the right one wins."}
`doc = doc || '{"paid": true}'`
:::

:::answer
Only `paid` changes. Deeper down: `jsonb_set(doc, '{customer,city}', '"Goa"')`.
:::

:::machine{#fig-ex-change spec="sql-14-json-change" depth="quick"}
:::
::::

:::practice{id="nx-sql-14-02-q03" view="row" title="How many documents?" depth="quick"}
:::
:::solve{id="nx-sql-14-02-s04" view="row" depth="quick"}
:::

## Arrays, unnest, any

**Picture it:** a row with a pack of cards in one column. `unnest` lays the cards on the table, one row for each. `array_agg` puts them together again.

:::machine{#fig-unnest spec="sql-14-json-unnest" depth="quick"}
:::

**Rule:** a question about **one** value: `'red' = ANY (tags)`. A question that counts or groups values: `unnest` first, then ordinary SQL.

- Places begin with **1**: `tags[1]`. A place that does not exist gives `NULL`.
- `tags @> '{red,big}'`: has **all** of these. `tags && '{red,big}'`: has **at least one**.

::::example{#ex-count level="medium" title="Which tag is used most?" depth="quick"}
`photo(id, tags)`. Count how many photos have each tag.

:::step{why="Tags are hidden in one value. GROUP BY can only see values in rows."}
`FROM photo p CROSS JOIN unnest(p.tags) AS t(tag)`
:::

:::step{why="Now it is an ordinary group."}
`SELECT tag, count(*) … GROUP BY tag`
:::

:::answer
**sea 2, summer 2, city 1.** A photo without tags gives no row.
:::
::::

**Spot it:** “has the tag”, “one of these”, “list in a column”, and `{a,b}` in the data.

:::trick{#trick-any title="IN for a list that comes as one value" depth="quick"}
`x IN (1, 2, 3)` needs the values written out. `x = ANY (list)` takes one array, and that can come from a column or from the program.

- **Works when:** you ask for equality with at least one.
- **Fails when:** you want “none of them”: `x <> ANY (list)` is true as soon as **one** differs. Write `x <> ALL (list)`.
- **Example:** `2 <> ANY ('{1,2}')` is true, `2 <> ALL ('{1,2}')` is false.
:::

::::example{#ex-place view="row" level="easy" title="Zero or one?" adds="arrays begin with 1, lists in JSON with 0" depth="quick"}
`tags` is `{sea,summer}`. What are `tags[0]` and `tags[1]`? And `'["sea", "summer"]'::jsonb ->> 0`?

:::step{why="SQL counts from 1, JSON from 0, as most programming languages do."}
`tags[0]` has no value, and that is no error.
:::

:::answer
**`NULL`, `sea`, `sea`.**
:::
::::

::::example{#ex-contains view="row" level="medium" title="All of them, or one of them?" adds="@> asks for all, && for at least one" depth="quick"}
Photos: 1 `{sea,summer}`, 2 `{city}`, 3 `{summer,sea,night}`. Which have `sea` **and** `night`, which have `sea` **or** `city`?

:::step{why="Contains: every element of the right side must be there. The order does not matter."}
`tags @> '{sea,night}'`: photo 3.
:::

:::step{why="Overlap: one common element is enough."}
`tags && '{sea,city}'`: photos 1, 2 and 3.
:::

:::answer
**Photo 3**, and **all three**.
:::

:::machine{#fig-ex-contains spec="sql-14-json-contains" depth="quick"}
:::
::::

::::example{#ex-normal view="row" level="gate" title="A list, or a table of its own?" adds="what arrays cannot promise" depth="quick"}
The first normal form asks for single values. When is an array still a good idea, and what do you lose?

:::step{why="A foreign key looks at the whole column, not at the elements."}
Nobody checks that `sea` is a known tag. A wrong `see` goes in.
:::

:::step{why="To change a tag everywhere, each list has to be rewritten."}
With a table `photo_tag(photo_id, tag)` it is one `UPDATE`.
:::

:::answer
An array fits when the list is short, belongs to one row and is read as a whole. For anything you join, count or protect: a table.
:::

:::machine{#fig-ex-normal spec="sql-14-json-normal" depth="quick"}
:::
::::

:::practice{id="nx-sql-14-02-q04" view="row" title="ANY and ALL" depth="quick"}
:::
:::practice{id="nx-sql-14-02-q05" view="row" title="How many rows does unnest give?" depth="quick"}
:::
:::solve{id="nx-sql-14-02-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-02-s06" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- `->` gives JSON, `->>` gives text. Go down with `->`, end with `->>`, then cast.
- A list becomes rows: `CROSS JOIN jsonb_array_elements(…)`. To keep rows with empty lists: `LEFT JOIN LATERAL … ON true`.
- Build: `jsonb_build_object` for one row, `jsonb_agg` for many.
- Lists in JSON begin with 0, arrays with 1. A missing key or place gives `NULL`.
- One value in an array: `= ANY`. None of them: `<> ALL`.
- `@>` has all of these, `&&` has at least one.
- What you join, count or protect belongs in a table.
:::
