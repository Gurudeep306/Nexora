## Intuition
To keep a BST as short as possible, the root should split the keys into two halves of equal size, and each half should do the same. With the keys already sorted, the root of any range is simply its middle element.

## Approach
`build(lo, hi)` on positions of the sorted array:
1. If lo > hi, the range is empty.
2. Take m = ⌊(lo + hi) / 2⌋: a[m] is this range's root; print it (preorder prints the root first).
3. Build the left range lo … m − 1, then the right range m + 1 … hi.

An explicit stack of ranges does the same without recursion: pop a range, print its middle, push the right range and then the left range.

Sample 1 … 10: the middle of positions 0 … 9 is 4 (key 5); the left part 1 … 4 has middle key 2; and so on: `5 2 1 3 4 8 6 7 9 10`.

## Why it works
Every key left of the middle is smaller and every key right of it is larger, so the BST rule holds at each root. The two halves differ in size by at most one at every level, so the height is ⌈log₂(n + 1)⌉, the minimum possible for n nodes.

## Complexity
O(n) time (each key becomes a root once), O(log n) depth.

## Pitfalls
- With an even count the problem fixes the lower middle; the upper middle gives a different (equally short) tree.
- `(lo + hi) / 2` is safe here; with huge indices write `lo + (hi − lo) / 2`.
