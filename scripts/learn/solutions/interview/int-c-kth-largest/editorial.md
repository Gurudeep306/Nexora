## Intuition
Sorting everything costs O(n log n) and works. When k is small compared with n, a **min-heap of size k** does better: it holds the k highest scores seen so far, and its smallest element (the top) is the k-th highest. Quickselect is a third option, O(n) on average.

## Approach
Push each score into a min-heap; whenever the heap grows past k, pop its smallest. At the end, the top is the answer.

Example: `3 2 1 5 6 4`, k = 2. The heap ends holding {5, 6}; its top, 5, is the 2nd highest.

## Why it works
Invariant: after reading some scores, the heap holds the k largest of them (repeats counted). A new score either belongs among the k largest, pushing out the old k-th, or it is the one popped straight away. After all scores, the smallest of the k largest is by definition the k-th largest.

## Complexity
O(n log k) time, O(k) memory. (Sorting: O(n log n) time; quickselect: O(n) expected.)

## Pitfalls
- Repeated values count separately: `9 9 7` with k = 2 is 9, not 7.
- Using a max-heap of all n and popping k times also works but costs O(n + k log n) and O(n) memory.
