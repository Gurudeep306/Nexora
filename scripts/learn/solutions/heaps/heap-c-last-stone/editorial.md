## Intuition
Every turn needs the two heaviest stones, and every turn may add a new stone. "Give me the largest, again and again, while new items arrive" is exactly what a max-heap is for.

## Approach
1. Put all weights in a max-heap.
2. While at least two stones remain: pop y, pop x (y ≥ x); if y > x push y − x.
3. Print the remaining stone, or 0.

For `2 7 4 1 8 1`: 8 and 7 leave 1; 4 and 2 leave 2; 2 and 1 leave 1; 1 and 1 vanish; 1 is left.

## Why it works
The heap returns the two largest current weights each turn, which is what the rules require; the simulation is then exact.

## Complexity
Each turn removes at least one stone, so there are at most n − 1 turns of O(log n): O(n log n).

## Pitfalls
- Python's heapq is a min-heap: push negated weights.
- When the last two stones are equal, the answer is 0, not an empty heap error.
