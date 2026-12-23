## Intuition
Sorting is hard; merging two sorted lists is easy: repeatedly take the smaller front element. So split the array in half, sort each half (trust the recursion), and merge.

## Approach
`sort(lo, hi)` on the half-open range [lo, hi): if it has at most one element, return. Otherwise sort [lo, mid) and [mid, hi), then merge them through a buffer and copy back.

## Why it works
A range of one element is sorted. Merging two sorted halves gives a sorted range, because each step takes the smallest element left. By induction every call returns its range sorted.

## Complexity
Each level of the recursion tree merges n elements in all, and there are about log₂ n levels: $O(n \log n)$ time, $O(n)$ extra memory, stack depth $O(\log n)$.

## Pitfalls
- Take from the left half on ties (`<=`) to keep the sort stable.
- Allocate the buffer once, not in every call.
