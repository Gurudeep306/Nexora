## Intuition
Keep the set of totals that some choice of the numbers so far can make: `can[s]` is true when s is reachable. A new number x keeps every old total and adds every old total plus x.

## Approach
`can[0] = true`. For each x: for s from t **down** to x, `can[s] = can[s] or can[s − x]`. Print YES if `can[t]`.

3 5 2, t = 10: after 3 → {0, 3}; after 5 → {0, 3, 5, 8}; after 2 → {0, 2, 3, 5, 7, 8, 10}. YES.

## Why it works
A subset making s either skips x (then s was reachable before) or uses x (then s − x was reachable before). Going downward reads only values from before this number, so each number is used at most once. t ≥ 1, so the empty choice never counts.

## Complexity
$O(n \cdot t)$ time, $O(t)$ memory. A bitset (`can |= can << x`) does 64 totals per machine step.

## Pitfalls
- Upward order would let the same number be used again.
- This is the 0/1 knapsack with "or" instead of "max".
