## Intuition
Every inversion (i < j, a[i] > a[j]) has both ends in the left half, both in the right half, or one in each. The first two kinds are counted by the recursive calls. The crossing ones are counted for free while merging: when an element of the right half is taken before the elements still waiting in the left half, it is smaller than all of them, and each of those pairs is an inversion.

## Approach
Merge sort that returns a count. During the merge, when `right[j] < left[i]`, add `mid − i` (the number of left elements not yet taken) and take `right[j]`.

## Why it works
The halves are sorted when they are merged, so if `right[j] < left[i]` then right[j] is also smaller than left[i+1 … mid−1]. Each crossing pair is counted exactly once, at the moment its right element is taken. On ties take the left element first: equal values are not inversions.

## Complexity
$O(n \log n)$ time, $O(n)$ memory. The simple double loop is $O(n^2)$: 5·10⁹ pairs for 10⁵ elements.

## Pitfalls
- The count reaches n(n − 1)/2 ≈ 5·10⁹: use 64-bit integers.
- Using `<` instead of `<=` when taking from the left counts equal pairs as inversions.
