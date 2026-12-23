# The DSA course, rebuilt: the plan

Owner's ask (2026-12-22): rebuild the whole DSA course, every part including
the chapters already written, so that it is the best DSA course anywhere. It
starts from zero and ends at the advanced level; it is simple enough for
anyone, not text heavy, full of animations and questions; every problem's
algorithm is explained and animated; and someone who finishes it can clear the
coding rounds of any product-based or service-based company.

This file is the plan every agent follows. The rules for writing a lesson are
in [`LESSON-FORMAT.md`](LESSON-FORMAT.md) (it replaces the old prose-heavy
rules in `client/src/learn/AUTHORING.md` for every rebuilt chapter). The
status of each part is the table at the end: update it in the same pull
request that changes it.

---

## 1. What "the best course" means here

We measured the course against what learners already use: Striver's A2Z sheet
(19 steps, the Indian placement standard), NeetCode's 150/250 roadmap (18
pattern groups, the product-company standard), the USACO Guide and CSES
(the contest standard), cp-algorithms and the classic books (CLRS, Sedgewick,
Skiena, Laaksonen). Each is strong at one thing: a list of problems, or videos,
or rigour. None of them **shows** every algorithm running on your own input,
asks you to predict it, checks you, and judges your code in five languages in
one place. That is what we build.

Five promises, checked by tools wherever possible:

1. **From zero.** Chapter 1 assumes only that you can write a loop. Every idea
   is introduced with a picture and a tiny example before any notation.
2. **Seen, not read.** Every lesson is built around animations of the real
   algorithm on the learner's input. Text is short and capped per block and per
   page (`LESSON-FORMAT.md` §3, checked by `check-learn.mjs`). Proofs and
   derivations are complete but folded under "Go deeper", so they never stand
   between a beginner and the idea.
3. **Active.** The learner predicts before they are told: animations pause and
   ask ("where does `mid` go next?"), every lesson has checks, every chapter a
   test. Wrong answers explain the misconception.
4. **Practised to the interview bar.** About 1,500 judged problems across the
   course, each with a full editorial (intuition, approach, why it works,
   complexity, pitfalls), verified solutions in C++, Java, Python, JavaScript
   and C, and an animation of its algorithm wherever the idea moves.
5. **Honest.** No invented statistics, no "asked at Google" labels we cannot
   source. Problems are written in our own words with our own tests. Classic
   interview problems are labelled "classic", nothing more.

---

## 2. The shape of the course

Nine levels, 39 chapters. A level is a stage of the learner's journey; a
chapter is one topic (one folder in `client/src/learn/content/dsa/`); a
lesson is one page.

Sizes are targets for each chapter: **L** lessons, **A** animations,
**Q** quiz questions, **P** judged problems.

### Level 0 · Start here (absolute beginners)

| # | Chapter (id, prefix) | Lessons | L / A / Q / P |
|---|---|---|---|
| 0.1 | **Start here** (`start`, `st`) | How this course works · What an algorithm is (find the tallest card) · Dry runs: thinking like the computer · Pseudocode and flowcharts · Reading a problem: input, output, constraints · Your first judged problem (verdicts AC, WA, TLE, RE) · The toolkit in your language (C++ STL, Java collections, Python, JS, C) · How to practise (the ladder, the stuck routine, review) · Patterns and loops warm-up | 9 / 15 / 60 / 30 |

### Level 1 · Foundations

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 1.1 | **Complexity** (`complexity`, `cx`) | Counting steps · The race: O(1) to O(2ⁿ) · Big-O, Ω, Θ · Loops and logs · Reading constraints (n ≤ 10⁵ → n log n) · Best, worst, average · Space · Amortised cost · Recurrences and the Master theorem · Cheatsheet | 10 / 18 / 80 / 30 |
| 1.2 | **Arrays** (`arrays`, `arr`) | What an array is (memory) · Traversal and one-pass tricks · Insert and delete · Linear search · Reverse and rotate · Dynamic arrays · In-place tricks (index as hash, swap-and-pop) · Kadane · Majority vote · 2D arrays and matrices (spiral, rotate, transpose) · Cheatsheet | 11 / 22 / 80 / 45 |
| 1.3 | **Strings** (`strings`, `str`) | Characters, ASCII and Unicode · Immutability and builders · Palindromes · Frequency and anagrams · Parsing and tokens · Comparing and sorting strings · Classic string problems · Cheatsheet | 8 / 16 / 70 / 40 |
| 1.4 | **Math for DSA** (`math`, `math`) | Digits and divisibility · GCD and LCM (Euclid) · Primes and the sieve · Factorisation and the smallest-prime-factor sieve · Modular arithmetic · Fast power · Modular inverse · Counting and nCr · Pascal's triangle · Inclusion–exclusion · Pigeonhole · Expected value · Cheatsheet | 13 / 24 / 90 / 45 |
| 1.5 | **Recursion** (`recursion`, `rec`) | The call stack · Base case and trust · The recursion tree · Recursion on arrays and strings · Divide and conquer · Tail calls · First memoisation · Recursion to iteration · Cheatsheet | 9 / 20 / 70 / 35 |
| 1.6 | **Bit manipulation** (`bits`, `bit`) | Binary and two's complement · AND, OR, XOR, NOT · Shifts · Masks: set, clear, toggle, test · XOR tricks · Counting bits · Subsets as bitmasks · Bit tricks interviewers love · Cheatsheet | 9 / 16 / 70 / 35 |

### Level 2 · Core techniques (the interview patterns)

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 2.1 | **Hashing** (`hashing`, `hash`) | Hash functions · Chaining · Open addressing · Load factor and rehashing · Sets and maps in five languages · Frequency counting · Two-sum family · Grouping by key · Hashing pitfalls (bad keys, anti-hash tests) · Cheatsheet | 10 / 18 / 80 / 45 |
| 2.2 | **Prefix sums** (`prefix-sums`, `pre`) *new* | Running totals · Range sum in O(1) · Prefix + hash map (subarray sum = k) · Difference arrays · 2D prefix sums · Prefix XOR, products and counts · Cheatsheet | 7 / 14 / 60 / 35 |
| 2.3 | **Two pointers** (`two-pointers`, `tp`) *new* | Opposite ends · Same direction (slow/fast) · Pair sum on sorted data · 3-sum and k-sum · Partitioning (Dutch flag) · Merging two sorted lists · Water problems · Cheatsheet | 8 / 16 / 60 / 40 |
| 2.4 | **Sliding window** (`sliding-window`, `sw`) *new* | Fixed window · Variable window (grow and shrink) · Window with a hash map · Counting windows (at most k → exactly k) · Window maximum (preview of deques) · Cheatsheet | 6 / 14 / 55 / 40 |
| 2.5 | **Elementary sorts** (`sorting-basic`, `sb`) | Why sort · Bubble · Selection · Insertion · Stability and adaptivity · Custom comparators in five languages · Cheatsheet | 7 / 14 / 55 / 25 |
| 2.6 | **Merge, quick and counting sort** (`sorting-advanced`, `sa`) | Merge sort · Counting inversions · Quick sort (Lomuto, Hoare) · Quickselect · Counting sort · Radix sort · The n log n lower bound · Sorting as a tool · Cheatsheet | 9 / 20 / 70 / 35 |
| 2.7 | **Binary search** (`binary-search`, `bs`) | Halving a sorted array · Lower and upper bound · The invariant template · Rotated arrays · Search on the answer · Real-valued search · Matrix search · Cheatsheet | 8 / 18 / 70 / 45 |
| 2.8 | **Intervals and sweep line** (`intervals`, `iv`) *new* | Sort by start: merging · Insert and remove intervals · Meeting rooms (max overlap) · Events and sweep line · Coordinate compression · Cheatsheet | 6 / 12 / 50 / 30 |

### Level 3 · Linear data structures

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 3.1 | **Linked lists** (`linked-lists`, `ll`) | Why lists exist · The node and the four operations · The dummy head · Doubly and circular lists · Reversal · Fast and slow pointers · Cycle detection (Floyd) · Merging and sorting lists · Copying with random pointers · Cheatsheet | 10 / 22 / 80 / 45 |
| 3.2 | **Stacks** (`stacks`, `stk`) | LIFO · Brackets · Expression evaluation (infix, postfix) · Monotonic stack · Next greater element · Histogram and maximal rectangle · Min-stack · Cheatsheet | 8 / 18 / 65 / 40 |
| 3.3 | **Queues and deques** (`queues`, `que`) | FIFO · Circular buffer · Queue from stacks · Deque · Sliding window maximum · Monotonic queue · Simulations · Cheatsheet | 8 / 16 / 60 / 30 |
| 3.4 | **Design problems** (`design`, `des`) *new* | Thinking in APIs · LRU cache · LFU cache · Iterators · Design a hash map · Rate limiters and time-based stores · Feeds and leaderboards · Cheatsheet | 8 / 14 / 45 / 30 |

### Level 4 · Trees

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 4.1 | **Binary trees** (`binary-trees`, `bt`) | Nodes and shapes · DFS: pre, in, post · BFS: level order · Height and depth · Diameter · Views (left, right, top, bottom) · Path sums · Lowest common ancestor · Build from traversals · Serialise · Morris traversal · Cheatsheet | 12 / 26 / 90 / 50 |
| 4.2 | **Binary search trees** (`bst`, `bst`) | The BST rule · Search, insert · Delete · Successor and predecessor · Validate · k-th smallest and ranges · Balancing: AVL rotations · Red-black trees in pictures · Ordered sets in five languages · Cheatsheet | 10 / 20 / 75 / 35 |
| 4.3 | **Heaps** (`heaps`, `heap`) | The heap shape and rule · Sift up, sift down · Build-heap in O(n) · Heapsort · Priority queues in five languages · Top-k · k-way merge · Running median · Scheduling with heaps · Cheatsheet | 10 / 18 / 70 / 40 |
| 4.4 | **Tries** (`tries`, `trie`) | The prefix tree · Insert and search · Autocomplete · Word search with a trie · Binary trie for maximum XOR · Cheatsheet | 6 / 12 / 45 / 25 |
| 4.5 | **Range queries** (`segment-trees`, `seg`) | Why prefix sums are not enough · Sparse table · Fenwick tree · Segment tree · Lazy propagation · Segment tree tricks (walk, merge nodes) · Cheatsheet | 7 / 16 / 55 / 30 |

### Level 5 · Graphs

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 5.1 | **Graphs, BFS and DFS** (`graph-basics`, `gb`) | What a graph is · Storing graphs · BFS · DFS · Connected components · Cycles (undirected, directed) · Bipartite graphs · Grids as graphs · Multi-source BFS · Cheatsheet | 10 / 22 / 80 / 50 |
| 5.2 | **Topological sort** (`topo`, `topo`) | DAGs · Kahn's algorithm · DFS order · Course schedule and cycle reports · Longest path in a DAG · Cheatsheet | 6 / 12 / 45 / 25 |
| 5.3 | **Shortest paths** (`shortest-paths`, `sp`) | BFS distances · Dijkstra · 0-1 BFS · Bellman-Ford and negative cycles · Floyd–Warshall · Paths in DAGs · State graphs (extra dimensions) · Cheatsheet | 8 / 18 / 65 / 40 |
| 5.4 | **Union-find and MST** (`mst-dsu`, `mst`) | Disjoint sets · Union by rank, path compression · Kruskal · Prim · Connectivity problems · Cheatsheet | 6 / 12 / 50 / 30 |
| 5.5 | **Advanced graphs** (`advanced-graphs`, `ag`) | Strongly connected components · Bridges and articulation points · Euler paths · Bipartite matching · Max flow (Edmonds–Karp, Dinic) · Min cut · Cheatsheet | 7 / 14 / 50 / 30 |

### Level 6 · Paradigms

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 6.1 | **Greedy** (`greedy`, `gr`) | The greedy choice · Exchange arguments · Interval scheduling · Jump and gas-station problems · Huffman coding · When greedy fails · Cheatsheet | 7 / 14 / 55 / 40 |
| 6.2 | **Backtracking** (`backtracking`, `bk`) | Choose, explore, un-choose · Subsets · Permutations · Combinations and sums · N-queens · Sudoku · Word search · Pruning · Cheatsheet | 9 / 18 / 60 / 35 |
| 6.3 | **Dynamic programming I** (`dp-1`, `dp1`) | From recursion to DP · States and transitions · Memo vs table · 1D DP (stairs, robber) · Grid paths · 0/1 knapsack · Unbounded knapsack and coins · LIS (n² and n log n) · Cheatsheet | 9 / 22 / 75 / 50 |
| 6.4 | **Dynamic programming II** (`dp-2`, `dp2`) | LCS · Edit distance · Palindromes · Interval DP · Partition DP · Stock problems (state machines) · Game DP · Cheatsheet | 8 / 20 / 65 / 45 |
| 6.5 | **Dynamic programming III** (`dp-3`, `dp3`) | Bitmask DP · Digit DP · DP on trees · Rerooting · DP on DAGs · Monotonic-queue optimisation · Divide and conquer optimisation · Convex hull trick · Cheatsheet | 9 / 18 / 55 / 35 |

### Level 7 · Advanced (contest level)

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 7.1 | **String algorithms** (`string-algorithms`, `sal`) | KMP · Z-function · Rolling hash (Rabin–Karp) · Manacher · Suffix arrays and LCP · Aho–Corasick · Cheatsheet | 7 / 14 / 50 / 30 |
| 7.2 | **Advanced data structures** (`advanced-ds`, `ads`) *new* | Binary lifting and LCA · Square-root decomposition · Mo's algorithm · Persistent segment tree · Treaps · Heavy-light decomposition · Centroid decomposition · Cheatsheet | 8 / 14 / 40 / 25 |
| 7.3 | **Geometry** (`geometry`, `geo`) *new* | Points and vectors · Cross product and orientation · Segment intersection · Polygon area and point-in-polygon · Convex hull · Closest pair · Cheatsheet | 7 / 12 / 40 / 20 |

### Level 8 · Interview ready

| # | Chapter | Lessons | L / A / Q / P |
|---|---|---|---|
| 8.1 | **Interview playbook** (`interview`, `int`) | The solving routine (understand, examples, brute force, improve, code, test) · Pattern recognition across the course · Talking while you code · Testing and edge cases · Complexity talk · Mixed sets by pattern · Timed mocks | 7 / 8 / 40 / 60 |
| 8.2 | **Company rounds** (`companies`, `co`) *new* | Service-based online tests (the common formats of mass-hiring coding rounds: patterns, strings, arrays, simple math) · Product-based online assessments · Onsite-style rounds · A 30-day revision plan · Full mock tests | 6 / 4 / 30 / 80 |

**Totals (targets):** 39 chapters, about 350 lessons, 700 animations, 2,700
quiz questions and 1,500 judged problems.

Company formats are described from the companies' own published hiring pages
where they exist; we never claim a problem was asked at a named company.

---

## 3. How a lesson is built

Every lesson follows one rhythm (details and limits in `LESSON-FORMAT.md`):

1. **Hook**: a small puzzle or picture, at most 50 words.
2. **See it**: the animation, run on a small input, with a caption that says
   what to watch. The learner can change the input, step, scrub, and switch
   between pseudocode and five languages.
3. **Predict**: the animation pauses at a key step and asks a question; the
   answer is checked before it moves on.
4. **The idea**: one card, one sentence to remember, at most three bullets.
5. **Code it**: the template in C++, Java, Python, JavaScript and C.
6. **Check**: 3 to 6 quick questions of different kinds.
7. **Go deeper** (folded): the proof, the derivation of the cost, edge cases
   and variants. Complete, never "it can be shown".
8. **Practise**: the judged problems for this lesson, easiest first.

Every chapter ends with a **cheatsheet** (patterns, templates, "if the problem
says X, think Y") and a **chapter test**.

## 4. How a problem is built

Each judged problem has: a statement in our own words with exact constraints;
hand-made edge tests plus random and large tests; a reference solution that
generates every expected output; an editorial with **Intuition, Approach, Why
it works, Complexity, Pitfalls**; verified solutions in five languages; and,
where the idea moves, an **animation in the Solution tab** that runs the
editorial's algorithm on the sample. Ladders per chapter: Warm-up (800–1000),
Core (1100–1500), Interview classics (1400–1800), Challenge (1900+).

---

## 5. The order of work

One part per pull request, each finished fully before the next starts (the
owner's rule). Each pull request runs the tests, the typecheck, the client
build, `check-learn.mjs` and `verify.py` for its chapter, and is merged only
with the owner's go-ahead.

| Part | What it delivers |
|---|---|
| 1 | This plan, the lesson format v2 (new blocks: idea card, Go deeper, pause-and-predict; the text budget in `check-learn.mjs`; animations in the Solution tab), and the new syllabus with all 39 chapters |
| 2 | Start here (0.1) |
| 3–8 | Level 1: Complexity, Arrays, Strings, Math, Recursion, Bits (the four chapters already written are rebuilt in the new format; their verified problems are kept, checked again and reworked where needed) |
| 9–16 | Level 2 |
| 17–20 | Level 3 |
| 21–25 | Level 4 |
| 26–30 | Level 5 |
| 31–35 | Level 6 |
| 36–38 | Level 7 |
| 39–40 | Level 8 |
| 41 | Whole-course pass: cross-links, the course map, review queue of quiz mistakes, final audit |

Until a chapter is rebuilt, the existing written version stays live; chapters
not written yet show as "being written". Learners' progress is kept: rebuilt
lessons keep their old page id where the lesson still exists.

## 6. Status

| Part | Chapter | Status |
|---|---|---|
| 1 | Plan, format v2, syllabus | done (pull request 694) |
| 2 | Start here | done: 11 lessons, 16 animations, 62 checks, 31 judged problems |
| 3 | Complexity | done: 11 lessons in format 2 (9 lessons, cheatsheet, chapter test), 4 new animations, 177 quiz questions, 46 judged problems with animations on 28 |
| 4 | Arrays | done: 12 lessons in format 2, 52 problems (Level 2 pattern problems kept on the cheatsheet until their chapters ship) |
| 5 | Strings | done: 9 lessons in format 2, 21 animations, 76 quiz questions, 40 problems with solutions in 5 languages |
| 6 | Math for DSA | done: 14 lessons in format 2 (new pigeonhole lesson), 48 animations, 168 quiz questions, 50 problems |
| 7 | Recursion | done: 10 lessons in format 2, 15 animations, 75 quiz questions, 35 problems with solutions in 5 languages |
| 8 | Bit manipulation | done: 10 lessons in format 2, 18 animations, 80 quiz questions, 35 problems with solutions in 5 languages |
| 9 | Hashing | built, in review: 9 lessons, cheatsheet, chapter test; 15 animations, 80 questions, 43 judged problems |
| 10 | Prefix sums | built, in review: 7 lessons, cheatsheet, chapter test; 14 animations, 69 questions, 36 judged problems |
| 11 | Two pointers | built, in review: 7 lessons, cheatsheet, chapter test; 15 animations, 71 questions, 39 judged problems |
| 12 | Sliding window | built, in review: 6 lessons, cheatsheet, chapter test; 14 animations, 62 questions, 40 judged problems |
| 13 | Elementary sorts | built, in review: 6 lessons, cheatsheet, chapter test; 14 animations, 63 questions, 35 judged problems |
| 14 | Merge, quick and counting sort | built, in review: 9 lessons, cheatsheet, chapter test; 16 animations, 82 questions, 36 judged problems |
| 15 | Binary search | built, in review: 8 lessons, cheatsheet, chapter test; 18 animations, 83 questions, 45 judged problems |
| 16 | Intervals and sweep line | built, in review: 6 lessons, cheatsheet, chapter test; 12 animations, 77 questions, 30 judged problems |
| 17 | Linked lists | done: 14 lessons (13 + chapter test), 36 animations, 130 quiz questions, 48 judged problems |
| 18 | Stacks | done: 10 lessons (9 + chapter test), 25 animations, 71 quiz questions, 36 judged problems |
| 19 | Queues and deques | done: 9 lessons (8 + chapter test), 24 animations, 74 quiz questions, 30 judged problems |
| 20 | Design problems | done: 9 lessons (8 + chapter test), 23 animations, 71 quiz questions, 30 judged problems |
| 21 | Binary trees | done: 14 lessons, 21 animations, 96 checks, 48 judged problems (5 languages each) |
| 22 | Binary search trees | done: 12 lessons, 19 animations, 75 checks, 32 judged problems (5 languages each) |
| 23 | Heaps | done: 11 lessons, 18 animations, 80 checks, 40 judged problems (5 languages each) |
| 24 | Tries | done: 7 lessons, 12 animations, 57 checks, 25 judged problems (5 languages each) |
| 25 | Range queries | done: 8 lessons, 16 animations, 73 checks, 30 judged problems (5 languages each) |
| 26 | Graphs, BFS and DFS | built: 11 lessons, 22 animations, 83 quiz questions, 51 judged problems |
| 27 | Topological sort | built: 7 lessons, 13 animations, 58 quiz questions, 25 judged problems |
| 28 | Shortest paths | built: 9 lessons, 18 animations, 70 quiz questions, 40 judged problems |
| 29 | Union-find and MST | built: 8 lessons, 15 animations, 66 quiz questions, 30 judged problems |
| 30 | Advanced graphs | built: 9 lessons, 14 animations, 68 quiz questions, 30 judged problems |
| 31 | Greedy | done: 9 lessons, 18 animations, 64 quiz questions, 42 judged problems |
| 32 | Backtracking | done: 8 lessons + cheatsheet + test, 18 animations, 71 quiz questions, 35 judged problems |
| 33 | DP I | done: 8 lessons + cheatsheet + test, 22 animations, 82 quiz questions, 50 judged problems |
| 34 | DP II | done: 7 lessons + cheatsheet + test, 20 animations, 75 quiz questions, 46 judged problems |
| 35 | DP III | done: 9 lessons + cheatsheet + test, 18 animations, 83 quiz questions, 35 judged problems |
| 36 | String algorithms | done (format 2: 7 lessons, cheatsheet, chapter test; 14 animations; 67 questions; 30 problems) |
| 37 | Advanced data structures | done (format 2: 7 lessons, cheatsheet, chapter test; 13 animations; 58 questions; 25 problems) |
| 38 | Geometry | done (format 2: 6 lessons, cheatsheet, chapter test; 12 animations; 52 questions; 20 problems) |
| 39 | Interview playbook | done: 9 pages, 13 animations, 64 questions, 60 judged problems |
| 40 | Company rounds | done: 8 pages, 7 animations, 52 questions, 80 judged problems |
| 41 | Whole-course pass | planned |

## Sources consulted for the structure

- Striver's A2Z DSA sheet (takeuforward.org), step order as mirrored in public
  repositories, for example https://github.com/CodeWithSameer04/Striver-A2Z-DSA-Sheet
- NeetCode roadmap categories, for example https://github.com/iamBelugax/neetcode-250
- USACO Guide (https://usaco.guide), CSES problem set (https://cses.fi/problemset/),
  cp-algorithms (https://cp-algorithms.com) for the advanced levels
- Learning design: worked examples followed by matched practice, fading
  support, retrieval practice and interleaving (Atkinson et al., Review of
  Educational Research, 2000; Rosenshine's principles of instruction)
