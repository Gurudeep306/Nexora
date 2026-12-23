# Building the DSA course in parallel (one thread per level)

The course (`PLAN.md`) is built by several sessions at once, one per level.
These rules keep them from colliding.

## Who owns what

| Level | Chapters (folder ids) |
|---|---|
| 0 Start here | `start` (built first, as the example every level follows) |
| 1 Foundations | `complexity`, `arrays`, `strings`, `math`, `recursion`, `bits` |
| 2 Core techniques | `hashing`, `prefix-sums`, `two-pointers`, `sliding-window`, `sorting-basic`, `sorting-advanced`, `binary-search`, `intervals` |
| 3 Linear structures | `linked-lists`, `stacks`, `queues`, `design` |
| 4 Trees | `binary-trees`, `bst`, `heaps`, `tries`, `segment-trees` |
| 5 Graphs | `graph-basics`, `topo`, `shortest-paths`, `mst-dsu`, `advanced-graphs` |
| 6 Paradigms | `greedy`, `backtracking`, `dp-1`, `dp-2`, `dp-3` |
| 7 Advanced | `string-algorithms`, `advanced-ds`, `geometry` |
| 8 Interview ready | `interview`, `companies` |

The shared tools (Part 1) and level 0 belong to the thread that wrote the plan.

## Rules

1. **Touch only your own chapters**: `client/src/learn/content/dsa/<id>/`,
   `scripts/learn/problems/<id>.py`, `scripts/learn/solutions/<id>/`,
   `src/learn/problems/<id>.json`.
2. **Don't edit `syllabus.ts`.** It already lists all 39 chapters. A chapter
   goes live when its own `meta.ts` says `ready: true` with its page count
   (keep `format: 2`).
3. **Frozen shared files** (change them only through the Part 1 thread; ask it
   for a new view, block or check): `client/src/learn/engine/`,
   `client/src/learn/ui/`, `client/src/learn/types.ts`, `assemble.ts`,
   `client/src/motion/`, `scripts/learn/lib.py`, `build.py`, `verify.py`,
   `client/scripts/check-learn.mjs`, `client/scripts/learn-budget.mjs`.
   Animations go in your chapter's `algorithms*.ts` using the existing views.
4. **Generated files conflict**: `content/courses/_tree.json`
   (`npm run courses:tree`) and `client/src/lib/site-counts.json`. Merge the
   latest `main` first, then regenerate; never edit them by hand.
5. **`PLAN.md`**: edit only your own rows of the status table.
6. **One chapter per pull request**, finished fully. Before pushing:
   `node client/scripts/check-learn.mjs <id>` (format 2 errors included),
   `python3 scripts/learn/build.py --strict <id>`,
   `python3 scripts/learn/verify.py <id> -j 3`, `cd client && npx tsc -b`,
   the client build and `npm test`. Ask the owner before merging.
7. Until Part 1 merges, branch from `claude/project-thread-waitnz`; after,
   from `main`.
8. A chapter that exists today (`arrays`, `complexity`, `linked-lists`,
   `math`) is rebuilt in format 2. Keep its verified judged problems where they
   fit (re-check them, rewrite editorials to the new shape, add `viz=`), and
   keep a lesson's old page id when the lesson still exists, so progress
   survives.
