# Databases: the benchmark

**The bar is [`toc/BENCHMARK.md`](../toc/BENCHMARK.md), [`cn/BENCHMARK.md`](../cn/BENCHMARK.md) §1 to §3 (formulas, the animation bar, big scenes) and [`cn/TEACHING.md`](../cn/TEACHING.md), all of it.**
[`FLOW.md`](../../teaching/FLOW.md) wins over them. This page holds what is different here. The model is
[`closure`](../../../content/gate-notes/dbms/07-functional-dependencies/04-closure.md).

| In those pages | Here |
|---|---|
| `toc-benchmark.mjs cn NN`, `flow-check.mjs cn NN` | `… dbms NN` |
| `run_checks.py cn`, `_checks/cn/cnlib.py` | `run_checks.py dbms`, `_checks/dbms/dbmslib.py` |
| `docs/gate/cn/formulas/NN.json` | `docs/gate/dbms/formulas/NN.json` |
| Figure files `cn-NN-…`, practice ids `nx-cn-NN-MM-…` | `dbms-NN-…`, `nx-dbms-NN-MM-…` |
| Look at figures in `/viz-lab?machine=cn/…` | `/viz-lab?machine=dbms/…` |
| One network, `world.ts` | The train bookings, `railway.ts` and `railway.py` |

## 1. The shape, in one look

Hook, `:::why` (four beats), `:::terms`, two or more `##` sections that build the idea (a figure and a list in them), `:::intuition`, `:::world`. Then one `##` section for each category:

> **Picture it** (35 words or more) → its figure → `:::note{#rule-…}` → a worked `::::example` → **Spot it** → 1 or 2 `:::trick` → 3 or more folded examples (easy, medium, GATE; two with their own figure) → PYQs, newest first → practice

Then `:::summary` with at most 7 lines. The numbers are in the `toc` page; a chapter with `"flow": true` has 2400 words for a lesson and 320 for a section.

## 2. What this subject asks for

- **The owner's brief comes first**: its ten points are in `notes-pipeline/dbms.md`. Data is the real thing here: tables as a database tool shows them, no icons, no cartoon.
- **Rows, not only names.** An operator, a constraint or a normal form is shown on rows that move, meet, vanish or contradict each other. A definition without rows is not finished.
- **Break it first.** Show the table, schedule or crash that goes wrong, then the rule that prevents it.
- **One query, all ways.** Where algebra, both calculi and SQL say the same, show them side by side, with the same result.
- **Algorithms run on the reader's input**: closure, keys, minimal cover, decomposition, the chase, B and B+ insert and delete, hashing, sort and join, precedence graph, locks, log. Each has a figure where a student types their own.
- **All standard drawings are taught as drawings**: Chen's ER symbols and the crow's foot beside them, schema diagrams, operator trees, dependency diagrams, B and B+ nodes, precedence and wait-for graphs, schedules, log
  tables. Say what each line and shape means where it first appears.
- **Costs are counted, then given a formula**: block reads are seen one by one on a small file before $b_r + n_r \cdot c$ appears.
- **Interview and company questions** stand beside GATE ones as our own practice where the topic is asked there. Never claim that a named company asked a question.

## 3. Truth

- Two programs for every algorithm: TypeScript in `motion/database/rules/` for the figures, Python in `_checks/dbms/` written apart from it, and a test on random inputs (`tests/database-figures.test.js` shows how).
- The Python side works from the **definition** where it can: `_lib_fd.py` tries every pair of rows, it does not run the closure algorithm. Serializability is tested against all serial orders, a decomposition by joining rows.
- Figures come from `_checks/dbms/_figsNN.py`, so that lesson, figure and check share one set of numbers.

## 4. Facts that books and notes get wrong

- A B+ tree of "order p" means different things in different books. Say the definition the question gives.
- 3NF allows $X \to A$ when $A$ is **prime**, not when $X$ is part of a key. BCNF decompositions are lossless but may lose dependencies.
- A relation with two attributes is always in BCNF. A relation whose attributes are all prime is in 3NF.
- Conflict serializable is stronger than view serializable. The difference needs a blind write.
- Two-phase locking gives conflict serializability, not freedom from deadlock. Basic 2PL allows cascading aborts; strict 2PL does not.
- Recoverable is about the order of **commits**, not of operations.
- Dividing drops duplicates and asks for **all** rows of the divisor. Dividing by an empty relation gives every candidate.
- Algebra works on sets, SQL on bags. The number of rows can differ.
- A foreign key may be NULL, may refer to its own table, and refers to a candidate key, not necessarily the primary key.
- `NULL = NULL` is unknown, not true.

If a sentence begins with "every", "always" or "never", its proof or its search for a counterexample is in your check script.

## 5. Before you report a chapter

```bash
python3 scripts/gate-notes/run_checks.py dbms
node scripts/gate-notes/toc-benchmark.mjs dbms NN && node scripts/gate-notes/flow-check.mjs dbms NN
npm run notes:build -- --drafts
node --test tests/database-*.test.js
cd client && npx tsc -b && npx oxlint src/motion/database
```

Then the list of `toc/BENCHMARK.md` §8, §2 of `cn/BENCHMARK.md` for every figure, and the four questions at the end of `cn/TEACHING.md` for every lesson.
