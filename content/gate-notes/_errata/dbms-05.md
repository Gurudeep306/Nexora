# Databases, chapter 5: errata (internal)

Past questions whose printed text or key has a flaw. Every other key of the chapter is worked out again in
`_checks/dbms/ch05_tricks.py` and agrees with the bank.

| Question | What is wrong | What the lesson does |
|---|---|---|
| `cse-2017-1-cs-41` | The official key is D: all three queries are safe. Read strictly, `t[DeptId]` is tied by `=` only in (III). In (I) and (II) it stands beside `≠` alone, so every value outside `DEPT` is in the answer and it never ends: only (III) is safe, and no option says that. The key holds if `t[DeptId]` is taken as a value of the database, for example of the row `u`. `the_key_of_2017()` shows both readings. The official key is kept. | The paragraph under the question, the figure `safe-column` (`=`, `≠`, both), the step “The rest” of the solution, and its trick |
| `cse-2001-a-49` | C is unsafe for every database, and it is the key. Option B is unsafe too when `R1` has no row with “x”, because the ∀ is then true for every `t`. | The folded example `ex-depends`, and the trick of the solution |
| `it-2008-it-75` | The scan cannot be read. The text in the bank comes from a public copy of the paper. | One line under the question says so |
