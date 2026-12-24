## Intuition
Walk down as if searching for x. Every key smaller than x that you pass is a floor candidate, and the walk then goes right to look for a bigger one that is still ≤ x. Every key larger than x is a ceiling candidate, and the walk goes left to look for a smaller one. The last candidates of each kind are the answers.

## Approach
For each query x, one walk from the root with `floor = none`, `ceil = none`:
1. If the key equals x, both answers are x: stop.
2. If the key is smaller than x, it becomes the floor candidate; go right.
3. If it is larger, it becomes the ceiling candidate; go left.
4. Stop when the child is missing and print both (or `NONE`).

Sample: x = 62 in `50 30 70 20 40 60 80`. 50 < 62 (floor 50), go right; 70 > 62 (ceil 70), go left; 60 < 62 (floor 60), go right: missing. Answer `60 70`.

## Why it works
The floor and the ceiling are the two neighbours of x in sorted order, and both lie on the search path for x: any key between a node and x is on the side the walk takes. Each later candidate is closer to x than the earlier ones of the same kind, so the last ones are the best.

## Complexity
O(h) per query, building O(n·h).

## Pitfalls
- Queries can be outside the key range and up to 2·10⁹: use 64-bit integers.
- An exact match is both the floor and the ceiling.
