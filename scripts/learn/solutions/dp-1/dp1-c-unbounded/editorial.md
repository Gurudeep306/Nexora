## Intuition
The one-row 0/1 knapsack went **down** over capacity so that `best[c − w]` was still the value without the current item. Here we want the opposite: taking the item again should be allowed. So go **up**: by the time we reach c, `best[c − w]` may already contain copies of this item.

## Approach
`best[0..W] = 0`. For each kind (w, v): for c from w up to W: `best[c] = max(best[c], best[c − w] + v)`. Print `best[W]`.

Kinds (5, 10) and (4, 7), W = 10: two of the first kind, 20.

## Why it works
After processing kinds 1 … j, `best[c]` is the best worth from those kinds with any number of copies. A best choice for c either has no copy of kind j (old value) or has one, and removing it leaves a best choice for c − w that may still use kind j: exactly the updated `best[c − w]`.

## Complexity
$O(n \cdot W)$ time, $O(W)$ memory.

## Pitfalls
- The direction of the inner loop is the only difference from the 0/1 version.
- Worths reach $10^{10}$: use 64-bit integers.
