import type { SyllabusEntry, Topic, TopicMeta } from '../../types'
import arraysMeta from './arrays/meta'
import complexityMeta from './complexity/meta'
import mathMeta from './math/meta'
import recursionMeta from './recursion/meta'
import bitsMeta from './bits/meta'
import stringsMeta from './strings/meta'
import binary_searchMeta from './binary-search/meta'
import sorting_basicMeta from './sorting-basic/meta'
import sorting_advancedMeta from './sorting-advanced/meta'
import hashingMeta from './hashing/meta'
import linked_listsMeta from './linked-lists/meta'
import stacksMeta from './stacks/meta'
import queuesMeta from './queues/meta'
import binary_treesMeta from './binary-trees/meta'
import bstMeta from './bst/meta'
import heapsMeta from './heaps/meta'
import triesMeta from './tries/meta'
import segment_treesMeta from './segment-trees/meta'
import graph_basicsMeta from './graph-basics/meta'
import shortest_pathsMeta from './shortest-paths/meta'
import mst_dsuMeta from './mst-dsu/meta'
import topoMeta from './topo/meta'
import advanced_graphsMeta from './advanced-graphs/meta'
import greedyMeta from './greedy/meta'
import backtrackingMeta from './backtracking/meta'
import dp_1Meta from './dp-1/meta'
import dp_2Meta from './dp-2/meta'
import dp_3Meta from './dp-3/meta'
import string_algorithmsMeta from './string-algorithms/meta'
import interviewMeta from './interview/meta'
import startMeta from './start/meta'
import prefix_sumsMeta from './prefix-sums/meta'
import two_pointersMeta from './two-pointers/meta'
import sliding_windowMeta from './sliding-window/meta'
import intervalsMeta from './intervals/meta'
import designMeta from './design/meta'
import advanced_dsMeta from './advanced-ds/meta'
import geometryMeta from './geometry/meta'
import companiesMeta from './companies/meta'

/**
 * The DSA course (plan: docs/dsa/PLAN.md). Nine levels, from a first loop to
 * contest-level algorithms and company rounds. Each chapter lives in its own
 * folder (pages, questions, animations, coding problems) and lazy-loads, so
 * the course never loads all at once. A chapter's meta.ts says whether it is
 * ready and how many pages it has, so this map can show status without
 * loading the chapter.
 */
export const DSA_UNITS: { id: string; title: string; blurb: string }[] = [
  { id: 'start', title: 'Start here', blurb: 'From your first loop to your first judged problem: what an algorithm is, dry runs, reading a problem, and how to practise.' },
  { id: 'foundations', title: 'Foundations', blurb: 'How to measure cost, arrays and strings, the maths, recursion and bits that everything else builds on.' },
  { id: 'techniques', title: 'Core techniques', blurb: 'The patterns interviews are made of: hashing, prefix sums, two pointers, sliding windows, sorting, binary search and intervals.' },
  { id: 'linear', title: 'Linear structures', blurb: 'Linked lists, stacks, queues and deques, and designing data structures from an API.' },
  { id: 'trees', title: 'Trees', blurb: 'Binary trees, search trees, heaps, tries and range-query trees.' },
  { id: 'graphs', title: 'Graphs', blurb: 'Networks: traversal, ordering, shortest paths, spanning trees and connectivity.' },
  { id: 'paradigms', title: 'Paradigms', blurb: 'Greedy choices, backtracking, and dynamic programming from first steps to optimisations.' },
  { id: 'advanced', title: 'Advanced', blurb: 'Contest-level string algorithms, data structures and geometry.' },
  { id: 'interview', title: 'Interview ready', blurb: 'A solving routine, every pattern side by side, company-style rounds and timed mocks.' },
]

function withLoad(meta: TopicMeta, load: () => Promise<{ default: Topic }>): Pick<SyllabusEntry, 'load' | 'pages'> {
  return meta.ready ? { pages: meta.pages, load: () => load().then((m) => m.default) } : {}
}

export const DSA_TOPICS: SyllabusEntry[] = [
  { id: 'start', unit: 'start', title: 'Start here', blurb: 'What an algorithm is, dry runs, pseudocode, reading a problem, your first judged problem, the toolkit in your language, and how to practise.', ...withLoad(startMeta, () => import('./start')) },
  { id: 'complexity', unit: 'foundations', title: 'Complexity & Big-O', blurb: 'Counting steps, Big-O/Ω/Θ, loops and logs, growth classes, constraints, best/worst/average cases, space, amortized cost, recurrences and the Master theorem.', ...withLoad(complexityMeta, () => import('./complexity')) },
  { id: 'arrays', unit: 'foundations', title: 'Arrays', blurb: 'Memory, traversal, insertion and deletion, searching, rotation, dynamic arrays, in-place tricks, Kadane, majority vote, 2D arrays and matrices.', ...withLoad(arraysMeta, () => import('./arrays')) },
  { id: 'strings', unit: 'foundations', title: 'Strings', blurb: 'Characters and encodings, immutability, palindromes, anagrams, frequency counting, parsing, and classic string interview problems.', ...withLoad(stringsMeta, () => import('./strings')) },
  { id: 'math', unit: 'foundations', title: 'Math for DSA', blurb: 'Divisibility, GCD and LCM, primes and sieves, modular arithmetic, fast power, modular inverse, combinatorics, Pascal, inclusion–exclusion, pigeonhole and expected value.', ...withLoad(mathMeta, () => import('./math')) },
  { id: 'recursion', unit: 'foundations', title: 'Recursion', blurb: 'The call stack, base cases, recursion trees, divide and conquer, tail calls, first memoisation, and turning recursion into iteration.', ...withLoad(recursionMeta, () => import('./recursion')) },
  { id: 'bits', unit: 'foundations', title: 'Bit manipulation', blurb: 'Binary and two’s complement, masks, shifts, XOR tricks, counting bits, subsets as bitmasks, and bit-level tricks interviewers love.', ...withLoad(bitsMeta, () => import('./bits')) },
  { id: 'hashing', unit: 'techniques', title: 'Hashing', blurb: 'Hash functions, chaining and open addressing, load factor and rehashing, sets and maps, frequency counting, the two-sum family and grouping by key.', ...withLoad(hashingMeta, () => import('./hashing')) },
  { id: 'prefix-sums', unit: 'techniques', title: 'Prefix sums', blurb: 'Running totals, range sums in O(1), prefix sums with a hash map, difference arrays, 2D prefix sums, prefix XOR and counts.', ...withLoad(prefix_sumsMeta, () => import('./prefix-sums')) },
  { id: 'two-pointers', unit: 'techniques', title: 'Two pointers', blurb: 'Opposite ends and same direction, pair sums on sorted data, 3-sum and k-sum, partitioning, merging, and the water problems.', ...withLoad(two_pointersMeta, () => import('./two-pointers')) },
  { id: 'sliding-window', unit: 'techniques', title: 'Sliding window', blurb: 'Fixed and variable windows, windows with a hash map, counting windows (at most k to exactly k), and window maximums.', ...withLoad(sliding_windowMeta, () => import('./sliding-window')) },
  { id: 'sorting-basic', unit: 'techniques', title: 'Elementary sorts', blurb: 'Bubble, selection, insertion — invariants, stability, adaptivity, custom comparators, and when an O(n²) sort is the right one.', ...withLoad(sorting_basicMeta, () => import('./sorting-basic')) },
  { id: 'sorting-advanced', unit: 'techniques', title: 'Merge, quick & counting sort', blurb: 'Divide and conquer, merging, inversions, partitioning schemes, quickselect, counting and radix sort, and the Ω(n log n) lower bound.', ...withLoad(sorting_advancedMeta, () => import('./sorting-advanced')) },
  { id: 'binary-search', unit: 'techniques', title: 'Binary search', blurb: 'On sorted arrays, lower and upper bounds, the invariant template, rotated arrays, binary search on the answer, real values and matrices.', ...withLoad(binary_searchMeta, () => import('./binary-search')) },
  { id: 'intervals', unit: 'techniques', title: 'Intervals & sweep line', blurb: 'Merging and inserting intervals, meeting rooms and maximum overlap, events and the sweep line, and coordinate compression.', ...withLoad(intervalsMeta, () => import('./intervals')) },
  { id: 'linked-lists', unit: 'linear', title: 'Linked lists', blurb: 'Singly, doubly and circular lists, the dummy head, reversal, fast/slow pointers, cycle detection, merging and sorting lists, and random-pointer copies.', ...withLoad(linked_listsMeta, () => import('./linked-lists')) },
  { id: 'stacks', unit: 'linear', title: 'Stacks', blurb: 'LIFO, balanced brackets, expression evaluation, monotonic stacks, next greater element, histograms, and min-stacks.', ...withLoad(stacksMeta, () => import('./stacks')) },
  { id: 'queues', unit: 'linear', title: 'Queues & deques', blurb: 'FIFO, circular buffers, queues from stacks, deques, sliding-window maximum, monotonic queues, and simulations.', ...withLoad(queuesMeta, () => import('./queues')) },
  { id: 'design', unit: 'linear', title: 'Design problems', blurb: 'Thinking in APIs: LRU and LFU caches, iterators, a hash map from scratch, rate limiters, time-based stores, feeds and leaderboards.', ...withLoad(designMeta, () => import('./design')) },
  { id: 'binary-trees', unit: 'trees', title: 'Binary trees', blurb: 'Representations, DFS and BFS traversals, height, diameter, views, path sums, LCA, construction from traversals, serialisation and Morris traversal.', ...withLoad(binary_treesMeta, () => import('./binary-trees')) },
  { id: 'bst', unit: 'trees', title: 'Binary search trees', blurb: 'Search, insert, delete, successor, validation, k-th smallest, range queries, AVL rotations, red-black trees in pictures, and ordered sets.', ...withLoad(bstMeta, () => import('./bst')) },
  { id: 'heaps', unit: 'trees', title: 'Heaps & priority queues', blurb: 'Array-backed heaps, sift up and down, build-heap in O(n), heapsort, top-k, k-way merge, running medians and scheduling.', ...withLoad(heapsMeta, () => import('./heaps')) },
  { id: 'tries', unit: 'trees', title: 'Tries', blurb: 'Prefix trees for words, autocomplete, word search, and binary tries for maximum XOR.', ...withLoad(triesMeta, () => import('./tries')) },
  { id: 'segment-trees', unit: 'trees', title: 'Segment trees, Fenwick & sparse tables', blurb: 'Range queries with point and range updates, lazy propagation, Fenwick trees, and sparse tables for static queries.', ...withLoad(segment_treesMeta, () => import('./segment-trees')) },
  { id: 'graph-basics', unit: 'graphs', title: 'Graphs, BFS & DFS', blurb: 'Representations, BFS and DFS, connected components, cycle detection, bipartiteness, grids as graphs, and multi-source BFS.', ...withLoad(graph_basicsMeta, () => import('./graph-basics')) },
  { id: 'topo', unit: 'graphs', title: 'Topological sort', blurb: 'DAGs, Kahn’s algorithm, DFS ordering, cycle detection, scheduling, and longest paths in DAGs.', ...withLoad(topoMeta, () => import('./topo')) },
  { id: 'shortest-paths', unit: 'graphs', title: 'Shortest paths', blurb: 'Dijkstra, 0-1 BFS, Bellman-Ford and negative cycles, Floyd–Warshall, shortest paths in DAGs, and state graphs.', ...withLoad(shortest_pathsMeta, () => import('./shortest-paths')) },
  { id: 'mst-dsu', unit: 'graphs', title: 'MST & union-find', blurb: 'Disjoint set union with path compression and union by rank, Kruskal, Prim, and connectivity problems.', ...withLoad(mst_dsuMeta, () => import('./mst-dsu')) },
  { id: 'advanced-graphs', unit: 'graphs', title: 'Advanced graphs', blurb: 'Strongly connected components, bridges and articulation points, Euler paths, bipartite matching, max flow and min cut.', ...withLoad(advanced_graphsMeta, () => import('./advanced-graphs')) },
  { id: 'greedy', unit: 'paradigms', title: 'Greedy algorithms', blurb: 'Exchange arguments, interval scheduling, jump and gas-station problems, Huffman coding, and when greedy fails.', ...withLoad(greedyMeta, () => import('./greedy')) },
  { id: 'backtracking', unit: 'paradigms', title: 'Backtracking', blurb: 'Subsets, permutations, combinations, N-queens, Sudoku, word search, and pruning the search tree.', ...withLoad(backtrackingMeta, () => import('./backtracking')) },
  { id: 'dp-1', unit: 'paradigms', title: 'Dynamic programming I', blurb: 'From recursion to DP, states and transitions, memoisation vs tabulation, 1D DP, grid paths, the knapsack family, and LIS.', ...withLoad(dp_1Meta, () => import('./dp-1')) },
  { id: 'dp-2', unit: 'paradigms', title: 'Dynamic programming II', blurb: 'DP on strings (LCS, edit distance), palindromes, intervals, partitions, stock state machines, and game theory.', ...withLoad(dp_2Meta, () => import('./dp-2')) },
  { id: 'dp-3', unit: 'paradigms', title: 'Dynamic programming III', blurb: 'Bitmask DP, digit DP, DP on trees and rerooting, DAGs, and optimisations: monotonic queue, divide and conquer, and convex hull trick.', ...withLoad(dp_3Meta, () => import('./dp-3')) },
  { id: 'string-algorithms', unit: 'advanced', title: 'String algorithms', blurb: 'KMP, the Z-function, Rabin–Karp rolling hashes, Manacher, suffix arrays with LCP, and Aho–Corasick.', ...withLoad(string_algorithmsMeta, () => import('./string-algorithms')) },
  { id: 'advanced-ds', unit: 'advanced', title: 'Advanced data structures', blurb: 'Binary lifting and LCA, square-root decomposition, Mo’s algorithm, persistent segment trees, treaps, heavy-light and centroid decomposition.', ...withLoad(advanced_dsMeta, () => import('./advanced-ds')) },
  { id: 'geometry', unit: 'advanced', title: 'Geometry', blurb: 'Points and vectors, cross product and orientation, segment intersection, polygon area, point in polygon, convex hull and closest pair.', ...withLoad(geometryMeta, () => import('./geometry')) },
  { id: 'interview', unit: 'interview', title: 'Interview playbook', blurb: 'A problem-solving routine, pattern recognition across the whole course, talking while you code, testing, and timed mocks.', ...withLoad(interviewMeta, () => import('./interview')) },
  { id: 'companies', unit: 'interview', title: 'Company rounds', blurb: 'Service-based online tests, product-based online assessments, onsite-style rounds, a 30-day revision plan, and full mock tests.', ...withLoad(companiesMeta, () => import('./companies')) },
]

export const findTopic = (id: string) => DSA_TOPICS.find((t) => t.id === id)
