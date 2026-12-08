# The dry run

The Solve page's **Dry run** tab runs the student's own program on a test and
draws it, step by step. This page says how it works and the rules any change
must keep.

## The research it follows

- **Python Tutor** (Guo, SIGCSE 2013): a running function's variables are
  name → value bindings drawn beside the data they point at. Our version: the
  Nexora Motion `scope` kind, a box per name.
- **Thonny** (Annamaa, 2015): expressions are stepped by replacing parts with
  their values. Our version: the **expression lens** under the stage,
  `x = 8 + 12 → x = 20`, `a[j] > a[j+1] → 5 > 1 → true`.
- **Notional-machine research** (Dagstuhl 2018; Brown, "Notional machines for
  stacks"): a box holds one value at a time. A changed box shows what it was
  ("was 3") for one step only, so no one reads it as holding both.

## The pipeline

1. **Trace** (`src/dryrun/<lang>.js`, runtimes beside them): the program is
   instrumented with tree-sitter and run by the judge's own runner. Every
   statement reports the variables it can see. C, C++, Python, Java,
   JavaScript, Go, Rust, C#, Kotlin and Swift.
2. **Replay** (`client/src/components/solve/dryrun/replay.ts`): events become
   snapshots (the call stack, each call's variables, the heap, output so far).
3. **Frames** (`toFrames.ts`): each snapshot becomes pictures, chosen from the
   data and how the code uses it, never from the problem:
   - a list → array, with index variables riding under it as pointers;
   - used as a stack or queue → stack or queue; a heap → array plus a heap tree;
   - a list of lists → grid, or a graph when it is an adjacency list;
   - rows of text read `g[r][c]` → a grid of characters;
   - a dict or map → table; a nested dict → a trie;
   - a set → array labelled "set";
   - objects with `next` → linked list (doubly when they have `prev`);
   - with `left`/`right` → binary tree; with `children` → n-ary tree;
   - a parent array → union-find forest;
   - calls → call stack and recursion tree;
   - every number, flag and text → a box in the `scope` on the stage.

   `lens.ts` works out the step's line.
4. **Draw** (`client/src/motion/adapt/trace.ts` → Nexora Motion): one library
   draws everything. Graphs without positions are laid out once per run with a
   layered layout (`motion/graphLayout.ts`, dagre), so nodes never jump.

## Rules

- **Every step shows something.** After the first variable exists, no step's
  stage is empty (`tests/dryrun-structures.test.js` checks every fixture).
- **No made-up values.**
  - A C or C++ variable declared without a value is `?` until set, never
    leftover memory.
  - The lens never runs code (no `eval`). It works out arithmetic, logic and
    comparison with each language's own `/` and `%`, and leaves calls as
    filled-in text, followed by the value the program actually stored.
- **Stable identity.** A structure keeps its id for the whole run, so it grows
  and moves instead of being redrawn. Heap objects use `heap:*` ids, not
  per-call ones.
- **One picture per thing.** An edge list beside its adjacency list is a table,
  not a second graph.
- **Draw with the library.** New pictures are new Motion kinds or adapter
  cases, never a renderer in the page.

## Tests

| File | Checks |
|---|---|
| `tests/dryrun-structures.test.js` | Every structure (stack, queue, deque, heap, map, set, grid, linked list, doubly linked list, BST, n-ary tree, trie, union-find, graph BFS, Dijkstra, topological sort, recursion, text, binary search, sliding window, DP) in C++, C, Python, Java and JavaScript: right picture, right output, no empty step |
| `tests/dryrun-lens.test.js` | The lens: assignments, conditions, loop exits, maps, each language's arithmetic |
| `tests/dryrun-*.test.js` | Each language's tracer |
| `tests/nexora-motion*.test.js` | The library's geometry for every kind, the `scope` lesson included |

When you add a structure, add a fixture under
`tests/fixtures/dryrun-structures/` and its expectation in the test.
