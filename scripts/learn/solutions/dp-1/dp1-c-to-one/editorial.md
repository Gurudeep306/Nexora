## Intuition
Greedy (divide whenever you can) fails: 10 → 5 → 4 → 2 → 1 takes 4 moves, but 10 → 9 → 3 → 1 takes 3. Instead let `best[i]` be the fewest moves from i to 1. The first move from i goes to i − 1, i / 2 or i / 3, and from there we need the fewest moves again.

## Approach
`best[1] = 0`. For i = 2 … n: `best[i] = 1 + min(best[i − 1], best[i / 2] if i is even, best[i / 3] if 3 divides i)`. Print `best[n]`.

## Why it works
Every allowed move goes to a smaller number, so filling i upward has every input ready. A shortest route from i makes some first move, and the rest must be a shortest route from where it lands. Taking the minimum over the at most three first moves is therefore exact.

## Complexity
$O(n)$ time, $O(n)$ memory.

## Pitfalls
- Only divide when the division is exact.
- A memoised recursion from n down would be $10^6$ deep: use the loop.
