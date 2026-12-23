## Intuition
From the top, every number branches to two below it, so there are 2<sup>n − 1</sup> routes. Work **from the bottom up** instead: the best route from a number is the number plus the better of the best routes from its two children. The bottom row's best routes are the numbers themselves.

## Approach
`best = last row`. For rows n − 2 down to 0: `best[j] = row[j] + min(best[j], best[j + 1])` for j = 0 … i. Print `best[0]`.

Sample: bottom 4 1 8 3 → 7 6 10 → 9 10 → 11.

## Why it works
A best route from (i, j) goes to (i + 1, j) or (i + 1, j + 1) and then must take a best route from there. Going bottom-up fills both children before their parent. Updating `best[j]` in place is safe because `best[j]` and `best[j + 1]` are read before `best[j]` is overwritten, and `best[j + 1]` is not needed again by smaller j except as the right child of j, which is read first.

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- Top-down from the apex works too, but then the answer is the minimum of the whole last row and the edges need special cases.
- Numbers may be negative: initialise with real values, never with 0.
