## Intuition
An ordering is a choice of first letter followed by an ordering of the letters that are left. Choosing the first letter in alphabetical order, then recursing, gives the orderings in dictionary order.

## Approach
Keep `used[i]` and the word built so far. `go()`: if the word has n letters, print it. Otherwise for each unused letter i in order: mark it, append it, `go()`, then undo both (backtrack).

## Why it works
Each ordering corresponds to exactly one path of choices. Two orderings first differ at some place, and there the smaller letter was tried first, so dictionary order holds.

## Complexity
n! orderings of length n: $O(n \cdot n!)$; for n = 7 that is 5040 lines.

## Pitfalls
- Undo the choice after the recursive call; forgetting `used[i] = false` loses orderings.
