---
id: text-patterns
subject: sql
chapter: choosing-rows
title: "Find text by its shape"
order: 2
prerequisites: [where-conditions]
pyq_topics: [db/sql]
est_minutes: 35
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, section 9.7 (Pattern Matching); MySQL 8.4 manual, section 14.8.1."
updated: "2026-12-28"
---

A passenger calls: “My name is Kumar.” The clerk types `name = 'Kumar'` and says: “Sorry, nobody with this name.”
**Two people called Ravi Kumar are in the table.**

`=` compares the whole text. People remember pieces: how it begins, how it ends, something in the middle.

Scope: **for understanding**. GATE rarely asks for it. Every search field and many interviews do.

:::why{#why}
- **The problem:** You know a piece of a text, not the whole.
- **The obvious way:** Compare with every name that could be meant: `name = 'Ravi Kumar' OR name = 'Anil Kumar' …`.
- **Where it hurts:** The list never ends, and the next Kumar is not in it.
- **The idea:** Write the shape with gaps in it. The gaps have signs of their own.
:::

:::terms{#terms}
- **Pattern:** A text with gaps, to be laid over another text.
- **%:** A gap of any length, also of none.
- **\_:** A gap of exactly one letter.
- **LIKE:** The test “does the pattern cover the whole text?”.
- **ILIKE:** The same, but small and capital letters are equal. Only in PostgreSQL.
- **Regular expression:** A richer language for shapes, used with `~`.
:::

## Who is Kumar?

You look through a paper list of names for “something, then Kumar”.

1. Put a finger on the end of each name.
2. Are the last five letters K, u, m, a, r? Then stop here.
3. What stands before does not matter.

“What stands before does not matter” is the sign `%`.

:::sql{#sql-first db="railway" title="Something, then Kumar"}
```sql
SELECT pid, name
FROM passenger
WHERE name LIKE '%Kumar';
```
:::

:::world{#world}
- **A search field:** What you type is put between two `%`.
- **File names:** `*.pdf` in a folder is the same idea. There the star is the gap.
- **Checking input:** An email needs something, an @, something, a dot, something.
- **Speed:** `'Ku%'` can use a sorted index, like a dictionary. `'%ar'` cannot: a dictionary is of no help when you know only the end.
:::

## LIKE with % and _

**Picture it:** you lay a paper strip over a word. The strip has printed letters, windows for one letter, and rubber bands. The strip fits when printed letters lie on equal letters and both ends meet.

:::machine{#fig-like spec="sql-02-like" depth="quick"}
:::

**Rule:** `text LIKE pattern` is true when the pattern covers the **whole** text. `%` covers any number of letters, `_` exactly one, every other sign itself.

| Pattern | Means |
|---|---|
| `'A%'` | begins with A |
| `'%a'` | ends with a |
| `'%ra%'` | contains ra |
| `'____'` | exactly four letters |
| `'_%'` | at least one letter |

::::example{#ex-first level="easy" title="Build a pattern" depth="quick"}
Wanted: names that begin with M and have r as their fourth letter or later, such as Meera.

:::step{why="Write the known letters, and fill the places between with gaps."}
M, then two letters at least, then r: `M__%r`
:::

:::step{why="After the r anything may follow."}
`M__%r%`
:::

:::answer
`name LIKE 'M__%r%'`. The `%` between lets the r stand further back too.
:::
::::

**Spot it:** “begins with”, “ends with”, “contains”, “has exactly … letters”.

:::trick{#trick-least title="Count the signs that are not %" depth="quick"}
Each letter and each `_` needs one place, `%` needs none. So the number of these signs is the shortest text that can fit.

- **Works when:** you ask how long a text must be at least.
- **Fails when:** you want the exact length and a `%` is in the pattern. Then every longer text may fit too.
- **Example:** `'_a%b_'` needs at least 4 letters.
:::

::::example{#ex-whole view="row" level="easy" title="Ravi alone" adds="a pattern without a gap" depth="quick"}
`name LIKE 'Ravi'` finds nobody, although there are two. Why?

:::step{why="LIKE wants the whole text to be covered."}
After Ravi, “ Kumar” is left over.
:::

:::answer
Write `'Ravi%'`. Without `%` and `_`, `LIKE` is only another `=`.
:::

:::machine{#fig-ex-whole spec="sql-02-ex-whole" depth="quick"}
:::
::::

::::example{#ex-two view="row" level="medium" title="Codes of two letters" adds="_ counts letters" depth="quick"}
Find the station codes that are exactly two letters long.

:::step{why="Two windows, and no rubber band."}
`code LIKE '__'`
:::

:::answer
**JP.** The same with a function: `length(code) = 2`.
:::

:::machine{#fig-ex-two spec="sql-02-ex-two" depth="quick"}
:::
::::

::::example{#ex-strings view="row" level="gate" title="How many strings fit?" adds="counting with a pattern" depth="quick"}
A column holds all strings of length 4 over a and b, each once. How many fit `'a%b'`, and how many `'%ab%'`?

:::step{why="First and last letter are fixed, two are free."}
2 × 2 = 4.
:::

:::step{why="Count those without ab instead: first all b, then all a."}
bbbb, bbba, bbaa, baaa, aaaa: 5 of 16 have no ab.
:::

:::answer
**4 and 11.**
:::
::::

:::practice{id="nx-sql-02-02-q01" view="row" title="At least three letters" depth="quick"}
:::
:::practice{id="nx-sql-02-02-q02" view="row" title="Strings over a and b" depth="quick"}
:::
:::practice{id="nx-sql-02-02-q04" view="row" title="A pattern after =" depth="quick"}
:::
:::solve{id="nx-sql-02-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-02-02-s02" view="row" depth="quick"}
:::

## Upper and lower case, and % itself

**Picture it:** one clerk sees “save” and “SAVE” as the same word, another as two. The database is the strict clerk, unless you ask it to relax. And when the text itself holds a `%`, you must tell the clerk: this one is no gap.

:::machine{#fig-case spec="sql-02-case" depth="quick"}
:::

**Rule:** `LIKE` is strict about capitals in PostgreSQL. Use `ILIKE`, or `lower(x) LIKE 'small pattern'`. A backslash before `%` or `_` makes it an ordinary sign.

::::example{#ex-real level="easy" title="Which codes hold a %?" depth="quick"}
Find the coupon codes with a real percent sign anywhere.

:::step{why="Any beginning, any end."}
`'% … %'`
:::

:::step{why="The sign in the middle must be real."}
`'%\%%'`
:::

:::answer
Codes 1 and 5. Read it as three pieces: gap, percent sign, gap.
:::
::::

**Spot it:** a search field where people type as they like, or data with percent signs, underscores and file names.

:::trick{#trick-lower title="Make both sides small" depth="quick"}
`lower(column) LIKE lower(pattern)`. Then it does not matter who wrote what.

- **Works when:** you want a query that runs in every database.
- **Fails when:** only one side is made small: `lower(name) LIKE 'R%'` finds nothing at all.
- **Example:** `lower('SAVE50') LIKE 'save%'` is true.
:::

::::example{#ex-lower view="row" level="easy" title="Beginning with r or R" adds="two ways that give the same" depth="quick"}
Write the search in two ways.

:::step{why="PostgreSQL has a word for it."}
`name ILIKE 'r%'`
:::

:::step{why="Everybody has lower()."}
`lower(name) LIKE 'r%'`
:::

:::answer
Both find the two Ravis. In MySQL plain `LIKE` ignores capitals already, in most installations.
:::

:::machine{#fig-ex-lower spec="sql-02-ex-lower" depth="quick"}
:::
::::

::::example{#ex-escape view="row" level="medium" title="Your own escape sign" adds="ESCAPE chooses another sign than the backslash" depth="quick"}
Which codes **end** with a percent sign? Use `!` instead of the backslash.

:::step{why="ESCAPE names the sign that takes the meaning away from the next one."}
`code LIKE '%!%' ESCAPE '!'`
:::

:::answer
Only `SAVE50%`. The first `%` is a gap, the second is real.
:::

:::machine{#fig-ex-escape spec="sql-02-ex-escape" depth="quick"}
:::
::::

::::example{#ex-table-name view="row" level="gate" title="More hits than expected" adds="_ in a name that people forget" depth="quick"}
Files: `a_1`, `ab1`, `a_12`, `a-1`. How many does `LIKE 'a_1'` find, and how many `LIKE 'a\_1'`?

:::step{why="Without a backslash, _ is any one letter."}
`a_1`, `ab1` and `a-1` fit. `a_12` is too long.
:::

:::answer
**3 and 1.** Underscores in codes and file names are the classic reason for wrong hits.
:::
::::

:::practice{id="nx-sql-02-02-q03" view="row" title="Which patterns match x_y%?" depth="quick"}
:::
:::solve{id="nx-sql-02-02-s03" view="row" depth="quick"}
:::

## Regular expressions

**Picture it:** `LIKE` has two kinds of gap. Sometimes you want to say more: “a digit”, “five of them”, “one of these letters”, “maybe a plus sign”. For that there is a small language of its own.

:::machine{#fig-regex spec="sql-02-regex" depth="quick"}
:::

**Rule:** `text ~ 'pattern'` is true when the pattern is found **somewhere** in the text. `^` holds it at the beginning, `$` at the end. `~*` ignores capitals, `!~` means “not found”.

| Sign | Means | Sign | Means |
|---|---|---|---|
| `[0-9]` | one digit | `{5}` | five times |
| `[A-Z]` | one capital letter | `+` | once or more |
| `.` | any one sign | `*` | any number, also none |
| `a\|b` | a or b | `?` | once or not at all |

::::example{#ex-read level="easy" title="Read one aloud" depth="quick"}
What does `'^[0-9]{5} [0-9]{5}$'` ask for?

:::step{why="Go from left to right, piece by piece."}
beginning, five digits, a blank, five digits, end
:::

:::answer
Exactly the shape `90000 11001`. With a letter before it or a blank after it, the test is false.
:::
::::

**Spot it:** “only digits”, “two letters and then a number”, “one or more”, checks of codes and phone numbers.

:::trick{#trick-anchors title="Checking? Hold both ends" depth="quick"}
To **find** something inside a text, write only the pattern. To **check** a whole text, begin with `^` and end with `$`.

- **Works when:** you use `~`.
- **Fails when:** you use `LIKE`. It holds both ends by itself, and there `^` is an ordinary sign.
- **Example:** `'x12y' ~ '[0-9]+'` is true, `'x12y' ~ '^[0-9]+$'` is false.
:::

::::example{#ex-anchor view="row" level="easy" title="Somewhere, or at the beginning" adds="~ needs no % around the pattern" depth="quick"}
Compare `name ~ 'an'` with `name ~ '^An?s'`.

:::step{why="Without ^ and $ any place will do."}
Imran Kh**an** has it twice.
:::

:::step{why="^ holds the beginning; n? is one n or none."}
As… or Ans…
:::

:::answer
The first finds **Imran**, the second **Asha**.
:::

:::machine{#fig-ex-anchor spec="sql-02-ex-anchor" depth="quick"}
:::
::::

::::example{#ex-seat view="row" level="medium" title="A seat number or not?" adds="classes and counts together" depth="quick"}
A seat is written like C1-12: one of A, B, C, S, a digit, a line, one or more digits.

:::step{why="Write each part after the other."}
`[A-CS]`, `[0-9]`, `-`, `[0-9]+`
:::

:::step{why="It is a check of the whole text."}
`'^[A-CS][0-9]-[0-9]+$'`
:::

:::answer
`C1-12` and `B2-7` pass. `A1-5 ` fails: there is a blank at its end that nobody sees.
:::

:::machine{#fig-ex-seat spec="sql-02-ex-seat" depth="quick"}
:::
::::

::::example{#ex-star view="row" level="gate" title="Star, plus and question mark" adds="how often a piece may come" depth="quick"}
Which of ε (the empty text), `ab`, `abab`, `aba` match `^(ab)*$`, `^(ab)+$`, `^(ab)?$`?

:::step{why="* allows none, + wants at least one, ? allows at most one."}
`*`: ε, ab, abab. `+`: ab, abab. `?`: ε, ab.
:::

:::answer
`aba` matches **none**: after ab a single a is left. These are the regular expressions of theory of computation, written for a keyboard.
:::
::::

:::practice{id="nx-sql-02-02-q05" view="row" title="Letters, then maybe a digit" depth="quick"}
:::
:::solve{id="nx-sql-02-02-s04" view="row" depth="quick"}
:::

:::summary{#summary}
- `LIKE` lays a pattern over the whole text. `%` is any number of letters, `_` exactly one.
- Without `%` and `_`, `LIKE` is only another `=`.
- PostgreSQL sees r and R as different: use `ILIKE` or `lower()`.
- A backslash makes `%` and `_` ordinary signs.
- `~` looks for a regular expression anywhere in the text; `^` and `$` hold the two ends.
:::
