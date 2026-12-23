## Intuition
The root is the minimum, so popping returns a[0]. The hole it leaves must be filled without breaking the tree's shape, and the only entry that can move without leaving a gap is the last one. It is probably too big for the top, so it sinks: swap it with its smaller child until both children are at least as large.

## Approach
Repeat k times:
1. Record a[0].
2. Remove the last entry; if the heap is not empty, put it at index 0.
3. Sift down from 0: let c = 2i + 1; if c + 1 exists and a[c + 1] < a[c], use c + 1; if a[c] < a[i], swap and continue from c, else stop.

## Why it works
After moving the last entry to the root, both subtrees of the root are still heaps; only the root may be too large. Swapping with the *smaller* child puts a value above both children that is ≤ each of them, and pushes the problem one level down. When the value is ≤ its smaller child, every pair is in order.

## Complexity
O(log n) per pop, O(k log n) in total.

## Pitfalls
- Choose the right child only when it is strictly smaller, and swap only when the child is strictly smaller: the tie rule fixes the output.
- When the last pop empties the heap, print `EMPTY`.
- Remove the last entry *before* sifting, or the old copy takes part in the comparisons.
