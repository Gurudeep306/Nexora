## Intuition
Split the array into halves. Every inversion is inside the left half, inside the right half, or **crosses** the middle. The first two kinds are counted by recursion. The crossing kind is counted for free while merging the two sorted halves.

## Approach
Merge sort the array. When merging, if the right front a[j] is taken while the left half still has the values a[i..mid], then a[j] is smaller than all of them (they are sorted and a[i] > a[j]), so add mid − i + 1. Return the sum of both recursive counts and the merge count.

For 8 4 2 1 9 3 7 5: the halves hold 6 and 4 inversions, and merging 1 2 4 8 with 3 5 7 9 adds 2 + 1 + 1 = 4. Total 14.

## Why it works
Sorting each half does not change which crossing pairs are inversions, because a crossing pair (x from the left, y from the right) is an inversion exactly when x > y, wherever the two sit inside their halves. Each such pair is counted once: when y is taken, x is still waiting in the left half because x > y.

## Complexity
O(n log n) time, O(n) memory. The answer can reach n(n − 1)/2 ≈ 2 · 10¹⁰.

## Pitfalls
- Use a 64-bit counter.
- On ties take from the left (≤), so equal values are not counted as inversions.
