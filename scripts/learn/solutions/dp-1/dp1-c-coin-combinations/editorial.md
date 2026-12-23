## Intuition
To count each combination once, build every combination in one fixed order of coin kinds: first decide how many of coin 1, then of coin 2, and so on. In the table that means the loop over coins is **outside** the loop over amounts.

## Approach
`ways[0] = 1`. For each coin c: for a from c **up** to x: `ways[a] += ways[a − c]` (mod). Print `ways[x]`.

Coins 1 2 5, x = 5: after 1 → all 1s; after 2 → 1 1 2 2 3 3; after 5 → ways[5] = 3 + 1 = 4.

## Why it works
After processing coins c<sub>1</sub> … c<sub>j</sub>, `ways[a]` counts multisets of those coins with sum a. Adding coin c<sub>j</sub>: a multiset with sum a either has no c<sub>j</sub> (old ways[a]) or has at least one; removing one leaves a multiset of the same coins with sum a − c<sub>j</sub>, which is the **new** ways[a − c<sub>j</sub>] because the loop goes upward. Each multiset is counted once since the coin kinds are added in a fixed order.

## Complexity
$O(k \cdot x)$ time, $O(x)$ memory.

## Pitfalls
- Swapping the loops counts orders instead (2 + 3 and 3 + 2 twice): that is the next problem.
- Upward over amounts allows many copies of the same coin; downward would allow one.
