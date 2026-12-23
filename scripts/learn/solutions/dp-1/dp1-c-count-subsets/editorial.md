## Intuition
Count instead of asking yes or no. `ways[s]` = number of ways to choose positions among the numbers seen so far with sum s. A new number x splits every choice into "without x" and "with x", so `ways[s]` gains `ways[s − x]`.

## Approach
`ways[0] = 1` (the empty choice). For each x: for s from t **down** to x, `ways[s] += ways[s − x]` (mod). Print `ways[t]`.

1 2 3 2, t = 5: {2, 3}, {3, 2'}, {1, 2, 2'}: 3 ways.

## Why it works
Choices with sum s either leave out x (counted in old ways[s]) or include it (old ways[s − x]). The two groups are disjoint and cover everything. Downward order reads old values, so x is used at most once. A zero doubles every count, which is right: each choice can take it or not.

## Complexity
$O(n \cdot t)$ time, $O(t)$ memory.

## Pitfalls
- With x = 0 the loop runs s from t down to 0 and `ways[s] += ways[s]`: it doubles, as it should.
- The empty choice counts only for t = 0, which `ways[0] = 1` gives automatically.
