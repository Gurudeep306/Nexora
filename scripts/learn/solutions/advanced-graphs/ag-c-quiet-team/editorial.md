## Intuition
Each acquaintance pair forbids both of its people together. So remove the fewest people that touch every pair: that is a minimum vertex cover, and by König's theorem its size equals the maximum matching. Everyone left knows nobody else left.

## Approach
Find the maximum matching size k with Kuhn's algorithm. Print L + R − k.

## Why it works
A set with no two acquaintances is exactly the complement of a set touching every pair (a vertex cover). So the largest team is everyone minus the smallest cover. In a two-sided graph the smallest cover has the size of the maximum matching (König's theorem).

## Complexity
$O(L \cdot m)$ time, $O(L + R + m)$ memory.

## Pitfalls
- People who know nobody are always in the team; the formula counts them automatically.
- This only works because the graph has two sides: in general graphs the largest independent set is hard.
