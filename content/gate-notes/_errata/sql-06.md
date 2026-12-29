# SQL, chapter 6: errata (internal)

Past questions whose printed text or key has a flaw. Every key of the chapter is derived again in
`_checks/sql/ch06_keys.py`.

| Question | What is wrong | What the lesson does |
|---|---|---|
| `cse-2009-cs-55` | The query finds the suppliers with no blue part, also those with no part at all. No option says this. Each option fails on a small example, which the check runs. The key A is left as published. | The trick of the solution says what the query really finds |
| `it-2006-cs-85` | The number of comparisons depends on how they are counted: 45 when repeats are taken out of the red list first, 48 when not. Both lie in 44 to 48, option B. | Both numbers are in the trick of the solution |
