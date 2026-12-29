---
id: text-search
subject: sql
chapter: other-databases
title: Searching text
order: 3
prerequisites: [json-and-arrays]
pyq_topics: [db/sql]
est_minutes: 40
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table, plan and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual: chapter 12 (Full Text Search), sections 8.11 (Text Search Types), 9.7 (Pattern Matching), 9.13 (Text Search Functions and Operators) and 11.10 (Operator Classes)."
updated: "2026-12-29"
---

A railway has thousands of notices. You type **run** into the search field, because you want to know which trains run on Monday. The first answer is about **brunch** in the dining car.

The database did what you asked: the letters r, u, n are in the word brunch. But you did not mean letters. You meant a word, in all its forms: run, runs, running.

**How does a database learn what a word is?**

:::why{#why}
- **The problem:** People search for words. A text is stored as letters.
- **The obvious way:** `LIKE '%run%'` finds every text with these letters.
- **Where it hurts:** It finds brunch, it cannot say which answer fits best, and it reads every text from the first letter to the last.
- **The idea:** Cut each text into words **once**, bring each word to a basic form, and search in the list of these forms.
:::

:::terms{#terms}
- **Stem:** What is left of a word when the ending is cut off. `running` and `runs` both become `run`.
- **Stop word:** A word so common that searching for it makes no sense: the, is, at.
- **`tsvector`:** The list of the stems of one text, each with its places.
- **`tsquery`:** The search: stems, joined by **and**, **or**, **not**.
- **`@@`:** “matches”. The text on one side, the search on the other.
:::

## Letters are not words

Search the notices for “run”, once by letters and once by words.

:::machine{#fig-letters spec="sql-14-text-letters" depth="quick"}
:::

- `ILIKE` is `LIKE` that ignores capital letters. It found one notice too many.
- `'%…'` begins with “anything”, so an ordinary index cannot help.

:::world{#world}
- **Shops and help pages:** Every search field over long texts works with stems and ranks.
- **MySQL:** a `FULLTEXT` index and `MATCH (body) AGAINST ('run')`.
- **SQL Server and Oracle:** a full-text index and `CONTAINS(body, 'run')`. In Oracle you add `> 0`.
- **Search programs:** Very large sites use a separate program for it. The idea is the same list of words.
:::

## Words, stems and ranks

**Picture it:** a librarian reads each notice once and writes a small card: only the words that matter, in their short form, with their places. Later the librarian looks at the cards, not at the notices.

:::machine{#fig-stems spec="sql-14-text-stems" depth="quick"}
:::

**Rule:** `to_tsvector('english', text) @@ websearch_to_tsquery('english', words)`. Both sides go through the same language, so both end in the same stems.

- `websearch_to_tsquery` reads what people type: `red pen` means both, `"red pen"` one behind the other, `or`, and `-blue` without blue.
- `ts_rank(vector, query)` gives a number: more hits, and hits closer together, give more. Use it in `ORDER BY`.

::::example{#ex-search level="medium" title="A search field, from start to end" depth="quick"}
Print the notices for the words “train monday”, the best first.

:::step{why="Both words must be there. The language brings them to their stems."}
`websearch_to_tsquery('english', 'train monday')` is `'train' & 'monday'`.
:::

:::step{why="The match decides which rows stay."}
`WHERE to_tsvector('english', body) @@ q`
:::

:::step{why="The rank decides the order. A second key makes it firm when two are equal."}
`ORDER BY ts_rank(to_tsvector('english', body), q) DESC, id`
:::

:::answer
Notices **2 and 4**. Number 4 is about a **training**, not about a train: it has the same stem.
:::
::::

**Spot it:** “search field”, “find texts about”, “best match first”. For a code, a name or a piece of a word, stay with `LIKE`.

:::trick{#trick-same title="Both sides through the same machine" depth="quick"}
Text and search must be treated by the same language. Then `Running` finds `runs`.

- **Works when:** you name the language on both sides: `to_tsvector('english', …)`, `to_tsquery('english', …)`.
- **Fails when:** one side is cast by hand. `'running'::tsquery` is not stemmed and finds nothing.
- **Example:** for names use `'simple'` on both sides: it only makes small letters.
:::

::::example{#ex-stop view="row" level="easy" title="A search for “the”" adds="stop words vanish from both sides" depth="quick"}
What does a search for `the` find with `'english'`?

:::step{why="The is a stop word. It is not on any card, and it is taken out of the search too."}
The search is empty, and an empty search matches nothing.
:::

:::answer
**No rows**, although nearly every text has the word. PostgreSQL gives a notice, not an error.
:::
::::

::::example{#ex-ran view="row" level="medium" title="Run finds running, but not ran" adds="a stem comes from cutting, not from knowing" depth="quick"}
Which of `runs`, `running`, `ran`, `runner` are found by a search for `run`?

:::step{why="The rules cut endings. They do not know that ran is a past form."}
`runs` and `running` become `run`. `ran` stays `ran`, `runner` stays `runner`.
:::

:::answer
**`runs` and `running`.** The other way round `training` and `trains` meet in `train`, though they mean different things.
:::

:::machine{#fig-ex-ran spec="sql-14-text-ran" depth="quick"}
:::
::::

::::example{#ex-phrase view="row" level="gate" title="Both words, or one behind the other?" adds="the places on the card make phrases possible" depth="quick"}
A: “late train to Pune”, B: “the train is late”. Which match `late train`, which match `"late train"`?

:::step{why="Without quotation marks both words must be there, anywhere."}
`'late' & 'train'`: A and B.
:::

:::step{why="With quotation marks train must stand directly behind late."}
`'late' <-> 'train'`: only A. This is what the places are for.
:::

:::answer
**A and B**, then **only A**.
:::

:::machine{#fig-ex-phrase spec="sql-14-text-phrase" depth="quick"}
:::
::::

:::practice{id="nx-sql-14-03-q01" view="row" title="What is on the card?" depth="quick"}
:::
:::practice{id="nx-sql-14-03-q02" view="row" title="Which searches match?" depth="quick"}
:::
:::practice{id="nx-sql-14-03-q03" view="row" title="LIKE or words?" depth="quick"}
:::
:::solve{id="nx-sql-14-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-03-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-03-s03" view="row" depth="quick"}
:::

## Search without reading everything

**Picture it:** the index at the end of a book. You do not read the book to find “signal”. You look up the word, and there are the pages.

:::machine{#fig-index spec="sql-14-text-index" depth="quick"}
:::

**Rule:** `CREATE INDEX … USING gin (to_tsvector('english', body))`, and in the query **exactly the same expression**.

- **GIN** is this kind of index: from each stem to the rows that have it.
- To write a text takes a little longer now, because its stems have to go into the index too.

::::example{#ex-store level="medium" title="Title and text in one search" depth="quick"}
`notice(id, title, body)`. Search in both, and let a hit in the title count more.

:::step{why="One NULL makes the whole joined text NULL. So replace it."}
`to_tsvector('english', coalesce(title, ''))`, and the same for `body`.
:::

:::step{why="Each part gets a letter from A to D. The rank gives A the most."}
`setweight(…, 'A') || setweight(…, 'B')`
:::

:::step{why="A long expression is easily written differently in two places. Store it once."}
`ADD COLUMN words tsvector GENERATED ALWAYS AS (…) STORED`, with a GIN index on `words`.
:::

:::answer
The query is short now: `WHERE words @@ q ORDER BY ts_rank(words, q) DESC`.
:::
::::

**Spot it:** “the search is slow”, `LIKE '%…%'` over a large table, a plan with `Seq Scan`.

:::trick{#trick-front title="Look at the first letter of the pattern" depth="quick"}
An ordinary index is sorted from the first letter. A pattern helps only if its beginning is known.

- **Works when:** `LIKE 'Pun%'`: go to Pun and read on. In PostgreSQL the index needs `text_pattern_ops`, unless the database sorts by the `C` rule.
- **Fails when:** `LIKE '%une'`: any letter can come first.
- **Example:** `'IN-2026-%'` is fast, `'%-2026-%'` reads all.
:::

::::example{#ex-prefix view="row" level="easy" title="Results while someone is typing" adds="a stem search can also ask for beginnings" depth="quick"}
Someone has typed `plat`. How do you find “platform” already?

:::step{why="The stems in the index are sorted, so a beginning is easy to look up."}
`to_tsquery('english', 'plat:*')`
:::

:::answer
`:*` means “begins with”. It finds `platform`, and never a word that only has `plat` in its middle.
:::
::::

::::example{#ex-expr view="row" level="medium" title="The index is there, and nobody uses it" adds="the expression in the query must be the one in the index" depth="quick"}
The index was built with `to_tsvector('english', body)`. The query says `to_tsvector(body)`. Why is it slow?

:::step{why="Without a language the function takes a setting that can change. For the database this is another expression."}
The index does not fit, so every row is read.
:::

:::answer
Write the language in the query too. The answers were the same, only the way was different.
:::

:::machine{#fig-ex-expr spec="sql-14-text-expr" depth="quick"}
:::
::::

::::example{#ex-null view="row" level="gate" title="The notice that nobody finds" adds="one NULL part hides the whole text" depth="quick"}
`to_tsvector('english', title || ' ' || body)`: notice 2 has no title. A search for a word in its body does not find it. Why?

:::step{why="NULL joined with a text is NULL."}
The card of notice 2 is `NULL`, and `NULL @@ q` is not true.
:::

:::answer
`coalesce(title, '') || ' ' || body`, or `concat_ws(' ', title, body)`, which leaves out `NULL`s.
:::

:::machine{#fig-ex-null spec="sql-14-text-null" depth="quick"}
:::
::::

:::practice{id="nx-sql-14-03-q04" view="row" title="Which pattern can use the index?" depth="quick"}
:::
:::practice{id="nx-sql-14-03-q05" view="row" title="How many entries in the index?" depth="quick"}
:::
:::solve{id="nx-sql-14-03-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-14-03-s05" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- `LIKE '%x%'` finds letters and reads every row. Good for codes and pieces of words.
- `to_tsvector` makes the list of stems, `websearch_to_tsquery` reads the search, `@@` compares.
- Name the same language on both sides. Stop words vanish.
- Stems come from cutting: `running` finds `runs`, not `ran`.
- `"two words"` in quotation marks: one directly behind the other.
- `ORDER BY ts_rank(…) DESC` puts the best first.
- A GIN index goes from the stem to the rows. The query must use the same expression.
:::
