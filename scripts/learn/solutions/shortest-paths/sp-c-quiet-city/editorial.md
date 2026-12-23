## Intuition
The question needs the distance between every pair of cities, and there are at most 200 of them. That is exactly Floyd–Warshall's job. Once you have the table, counting is a simple scan of each row.

## Approach
Run Floyd–Warshall. For each city i, count the j ≠ i with `d[i][j] ≤ L`. Go through cities in increasing order and keep the city whenever its count is **less than or equal to** the best so far, so ties end at the largest number.

## Why it works
Floyd–Warshall gives exact shortest distances, so every count is exact. Using "≤" while scanning upward means a later city with the same count replaces an earlier one, which is the tie rule.

## Complexity
$O(n^3)$.

## Pitfalls
- Using "<" in the comparison: ties end at the smallest number instead.
- Counting the city itself (its distance is 0).
- Unreachable cities have ∞ distance and are never counted.
