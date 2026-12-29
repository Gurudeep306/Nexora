---
id: text-functions
subject: sql
chapter: working-with-values
title: "Working with text"
order: 2
prerequisites: [types-and-numbers]
pyq_topics: [db/sql]
est_minutes: 35
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.4 and 9.21; MySQL 8.4 manual, sections 14.8 and 14.19.1 (GROUP_CONCAT)."
updated: "2026-12-28"
---

A report counts passengers by city. Jaipur is there five times, with one passenger each.
**To you it is one city. To the database it is five texts.**

A blank, a capital letter, a comma at the end: each one makes a new text. This lesson cuts texts apart, joins them and cleans them.

Scope: **beyond GATE**. In real work, cleaning such texts takes a lot of time.

:::why{#why}
- **The problem:** Texts come from people and from files. They hold several facts at once, and they are not tidy.
- **The obvious way:** Correct them by hand in a spreadsheet.
- **Where it hurts:** A million rows, and tomorrow a new file.
- **The idea:** Small functions, each doing one thing. Put one inside the other until the text is right.
:::

:::terms{#terms}
- **Position:** The number of a letter in the text. The first one is 1.
- **Separator:** The sign between two parts: a dash, a comma, a blank.
- **Joining:** `a || b` puts two texts one behind the other.
- **Trim:** Removing blanks at both ends, not in the middle.
:::

## Reading a seat number by hand

On a ticket stands `B12-9`.

1. Find the dash. It is letter number 4.
2. Everything before it is the coach: B12.
3. Everything behind it is the place: 9.

You looked for a **sign**, not for a fixed place. That is why the same three steps work for `A1-5`.

:::sql{#sql-first db="railway" title="The seat, cut at the dash"}
```sql
SELECT seat_no, split_part(seat_no, '-', 1) AS coach, split_part(seat_no, '-', 2) AS place
FROM seat
WHERE train_no = 29417;
```
:::

:::world{#world}
- **Sign-up forms:** Good sites trim your e-mail address before they compare it.
- **Bank messages:** “Card ending in 4821” is `right(card, 4)`.
- **Log files:** One line holds date, address and page. Each report begins with cutting.
- **Search:** Most search boxes compare in small letters, so that DELHI finds Delhi.
:::

## Cut and join

**Picture it:** letters on a ruler. A function says from which mark to which mark you cut.

:::machine{#fig-letters spec="sql-03-letters" depth="quick"}
:::

**Rule:** the first letter is number 1. `substr(text, from, how_many)` cuts by number, `split_part(text, sign, n)` at a sign. `||` joins, but with `NULL` the whole result is `NULL`; `concat` leaves `NULL` out.

::::example{#ex-word level="easy" title="Letters 3 to 5" depth="quick"}
What does `substr('Agilan', 3, 3)` give?

:::step{why="Count from 1."}
A1 g2 i3 l4 a5 n6
:::

:::step{why="Begin at 3 and take three letters."}
i, l, a
:::

:::answer
**ila.** From 3 to 5 are three letters: 5 − 3 + 1.
:::
::::

**Spot it:** “first name”, “domain of the e-mail address”, “last four digits”, “full name”.

:::trick{#trick-number title="Number the letters under the word" depth="quick"}
Write 1, 2, 3 … under the letters. Then read off: `substr(t, a, n)` covers a to a + n − 1.

- **Works when:** a question gives a text and two numbers.
- **Fails when:** the parts have different lengths from row to row. Then look for the sign with `split_part`.
- **Example:** `substr('monsoon', 4, 2)`: letters 4 and 5, “so”.
:::

::::example{#ex-first-name view="row" level="easy" title="Only the first name" adds="split_part at a blank" depth="quick"}
Print the first names of the passengers from Delhi.

:::step{why="The separator is a blank."}
`split_part(name, ' ', 1)`
:::

:::answer
Asha, Divya, Ravi. If the piece does not exist, you get an empty text and no error.
:::

:::machine{#fig-ex-first spec="sql-03-ex-first" depth="quick"}
:::
::::

::::example{#ex-join view="row" level="medium" title="A label with a missing phone" adds="|| against concat" depth="quick"}
Print `pid: phone` for each passenger. Passenger 4 has no phone.

:::step{why="NULL means not known, so the joined text is not known either."}
`'4: ' || NULL` is `NULL`.
:::

:::answer
`concat(pid, ': ', phone)` prints `4: ` and keeps the line.
:::

:::machine{#fig-ex-join spec="sql-03-ex-join" depth="quick"}
:::
::::

::::example{#ex-mask view="row" level="gate" title="Hide a phone number" adds="right and lpad, one inside the other" depth="quick"}
Show only the last four digits, with stars in front, nine signs in all.

:::step{why="Work from the inside: first the digits that may be seen."}
`right(phone, 4)`
:::

:::step{why="lpad fills up on the left until the length is reached."}
`lpad(…, 9, '*')`
:::

:::answer
`*****1001`. The missing phone stays `NULL`.
:::

:::machine{#fig-ex-mask spec="sql-03-ex-mask" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-02-q01" view="row" title="Three letters of a word" depth="quick"}
:::
:::practice{id="nx-sql-03-02-q02" view="row" title="No middle name" depth="quick"}
:::
:::solve{id="nx-sql-03-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-03-02-s04" view="row" depth="quick"}
:::

## Clean dirty text

**Picture it:** washing vegetables. First the soil comes off, then you cut away the bad ends. Each step does one thing, and at the end all look alike.

:::machine{#fig-clean spec="sql-03-clean" depth="quick"}
:::

**Rule:** two texts are equal only when every sign is equal. Bring both sides into one form, `lower(trim(…))`, before you compare, group or join.

::::example{#ex-inside level="easy" title="From the inside out" depth="quick"}
What does `replace(lower(trim(' New Delhi, ')), ',', '')` give?

:::step{why="The innermost function runs first."}
`trim`: `New Delhi,`
:::

:::step{why="Then the next one around it."}
`lower`: `new delhi,`
:::

:::answer
`replace` takes the comma out: **new delhi**. The blank in the middle stays.
:::
::::

**Spot it:** the same name twice in a list, a join that finds nothing, a count that is too high.

:::trick{#trick-distinct title="Count before and after" depth="quick"}
Compare `count(DISTINCT city)` with `count(DISTINCT lower(trim(city)))`. If the second is smaller, the column is dirty.

- **Works when:** you get a new table and do not know how clean it is.
- **Fails when:** the spellings really differ, such as Bombay and Mumbai. Then you need a table of names.
- **Example:** 5 and 1 for the five Jaipurs, if you take out the comma as well.
:::

::::example{#ex-hidden view="row" level="easy" title="A blank nobody sees" adds="finding hidden blanks" depth="quick"}
Which rows have a blank at one end?

:::step{why="If trim changes something, there was something to remove."}
`city <> trim(city)`
:::

:::answer
Rows 2 and 4. `length` says 7 for a word of 6 letters.
:::

:::machine{#fig-ex-hidden spec="sql-03-ex-hidden" depth="quick"}
:::
::::

::::example{#ex-phone view="row" level="medium" title="Search a phone number" adds="cleaning in the middle" depth="quick"}
The table holds `90000 11002`. Somebody types `9000011002`.

:::step{why="trim does not touch a blank in the middle. replace does."}
`replace(phone, ' ', '')`
:::

:::answer
Clean **both sides** in the same way, then compare.
:::

:::machine{#fig-ex-phone spec="sql-03-ex-phone" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="gate" title="How many a's in a name?" adds="counting a letter" depth="quick"}
There is no need for a loop. How?

:::step{why="Take every a out and see how much is missing."}
`length(name) - length(replace(name, 'a', ''))`
:::

:::answer
“Asha Verma” has **2**: the capital A is another letter. For a separator, add 1 to get the number of parts.
:::

:::machine{#fig-ex-count spec="sql-03-ex-count" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-02-q03" view="row" title="Blanks at the ends" depth="quick"}
:::
:::practice{id="nx-sql-03-02-q04" view="row" title="How many cities are left?" depth="quick"}
:::
:::solve{id="nx-sql-03-02-s02" view="row" depth="quick"}
:::

## Many rows into one text, and back

**Picture it:** beads on a string. `string_agg` threads the values of a group, with a separator between them. `string_to_table` cuts the string again.

:::machine{#fig-agg spec="sql-03-agg" depth="quick"}
:::

**Rule:** `string_agg(value, separator ORDER BY …)` makes one text for each group and passes over `NULL`. Say the order inside the brackets, or none is promised. MySQL calls it `GROUP_CONCAT`.

::::example{#ex-thread level="easy" title="Thread three beads" depth="quick"}
A group holds `Mug`, `NULL`, `Lamp`. What does `string_agg(x, ' + ' ORDER BY x)` give?

:::step{why="NULL is no bead."}
Two values are left: Lamp and Mug.
:::

:::answer
`Lamp + Mug`, with one separator between two values and none at the ends.
:::
::::

**Spot it:** “all names in one cell”, “comma-separated”, and in the other direction a column that holds a list.

:::trick{#trick-commas title="n values, n − 1 separators" depth="quick"}
Count the values of the group that are not `NULL`. The text has one separator less.

- **Works when:** you check an answer, or count the parts of a stored list.
- **Fails when:** a value contains the separator itself, such as “Rao, Divya”.
- **Example:** `sql,index,b-tree` has 2 commas, so 3 tags.
:::

::::example{#ex-top view="row" level="easy" title="All seats of a train in one line" adds="two orders in one query" depth="quick"}
One line for each train, the newest number first, with its seats in order.

:::step{why="The order inside the text belongs into the brackets."}
`string_agg(seat_no, ', ' ORDER BY seat_no)`
:::

:::answer
`ORDER BY train_no DESC` at the end sorts the lines, not the seats.
:::

:::machine{#fig-ex-top spec="sql-03-ex-top" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="medium" title="A list becomes rows" adds="string_to_table" depth="quick"}
Tags are stored as `sql,index,b-tree`. How often is each tag used?

:::step{why="Rows can be counted, parts of a text cannot."}
`FROM post, string_to_table(tags, ',') AS tag`
:::

:::answer
One row for each post and tag. Then `GROUP BY tag`.
:::

:::machine{#fig-ex-back spec="sql-03-ex-back" depth="quick"}
:::
::::

::::example{#ex-exact view="row" level="gate" title="sql, but not sqlite" adds="searching inside a list" depth="quick"}
Why does `tags LIKE '%sql%'` find too much, and how do you repair it?

:::step{why="LIKE knows letters, not tags."}
The letters of `sql` stand in `sqlite` too.
:::

:::answer
Put commas round both: `',' || tags || ',' LIKE '%,sql,%'`. A table with one tag in each row is better.
:::

:::machine{#fig-ex-exact spec="sql-03-ex-exact" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-02-q05" view="row" title="NULL on the string" depth="quick"}
:::
:::solve{id="nx-sql-03-02-s03" view="row" depth="quick"}
:::

:::summary{#summary}
- Letters are numbered from 1. `substr(t, from, how_many)`.
- Cut at a sign with `split_part`, not at a fixed number.
- `||` with `NULL` is `NULL`. `concat` leaves `NULL` out.
- `lower(trim(x))` on both sides before you compare or group.
- Functions run from the inside out.
- `string_agg(x, ', ' ORDER BY x)` makes one text of a group, `string_to_table` cuts it again.
:::
