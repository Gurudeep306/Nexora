## Intuition
The last move reaching stair i was 1, 2, …, or k stairs long, so ways[i] = ways[i−1] + … + ways[i−k]. That is a sum over a window of the last k answers, which slides forward by one each step.

## Approach
`ways[0] = 1`, `window = ways[0]`. For i = 1..n: `ways[i] = window`; add ways[i] to the window; if i − k ≥ 0, subtract ways[i−k]. Keep everything mod 10⁹ + 7.

Example: n = 4, k = 2 → 1, 1, 2, 3, 5.

## Why it works
Each order of moves is split by its last move into k groups that do not overlap; group j is any order reaching stair i − j. The window always holds exactly ways[i−k..i−1].

## Complexity
O(n) time. Summing the k terms each time would be O(n·k), up to 4·10¹⁰.

## Pitfalls
- After subtracting under a modulus, add MOD before taking % again so the value stays non-negative.
