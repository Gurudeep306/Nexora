## Intuition
Each string is an item with two weights: its count of 0s and its count of 1s. Each item has worth 1, and the bag has two capacities. The 0/1 knapsack works the same with a 2D table: `best[a][b]` = the most strings using at most a zeros and b ones.

## Approach
`best` all 0. For each string with z zeros and o ones: for a from m<sub>0</sub> **down** to z, for b from m<sub>1</sub> **down** to o: `best[a][b] = max(best[a][b], best[a − z][b − o] + 1)`. Print `best[m0][m1]`.

Sample: budget 5 zeros, 3 ones → 4 strings (10, 0001, 1, 0).

## Why it works
The best set within budget (a, b) either skips this string or uses it, leaving (a − z, b − o) for the earlier strings: the 0/1 recurrence in two dimensions. Both loops downward means the cell read has not been updated for this string yet, so it is used at most once.

## Complexity
$O(n \cdot m_0 \cdot m_1)$ time, $O(m_0 \cdot m_1)$ memory.

## Pitfalls
- Taking the shortest strings first is greedy and can waste the scarcer digit.
- Both loops must run downward.
