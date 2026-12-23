## Intuition
The next value of the merged list is the smallest of the k current heads. A min-heap of the heads gives it in O(log k); after taking it, push the next value from the same list.

## Approach
Push (first value, list, position 0) for every list. Repeat: pop the smallest, output it, push the next value of its list if there is one.

## Why it works
Each list is sorted, so its head is its smallest unused value, and the smallest head is the smallest unused value overall.

## Complexity
O(N log k) time for N values in total, O(k) heap memory. Merging lists one after another can cost O(N·k).

## Pitfalls
- Concatenating and sorting also passes here (O(N log N)) but misses what the round is testing: the heap of heads.
- Store which list a value came from; values alone cannot tell you what to push next.
