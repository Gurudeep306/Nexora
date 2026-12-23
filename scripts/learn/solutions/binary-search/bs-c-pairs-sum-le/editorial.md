## Intuition
Order does not matter for counting pairs, so sort first. For a value a[i], its partners are the later values ≤ k − a[i]; in a sorted list they form one block that starts at i + 1, and upper_bound finds where it ends.

## Approach
Sort a. For each i, let j = upper_bound(a, k − a[i]) searched only in a[i + 1..n − 1]; add j − (i + 1) to the total. Print the total in 64 bits.

For 3 1 4 1 5 and k = 5, sorted 1 1 3 4 5: i = 0 counts 1, 3, 4 (3 pairs); i = 1 counts 3, 4 (2); i = 2 counts nothing (3 + 4 > 5). Total 5.

## Why it works
After sorting, each unordered pair is counted exactly once, at its smaller index i. For fixed i, the values a[j] with j > i and a[j] ≤ k − a[i] are a prefix of a[i + 1..], because the list is sorted, and upper_bound gives its length.

## Complexity
O(n log n) for the sort and the n binary searches. O(1) extra memory beyond the array.

## Pitfalls
- k − a[i] can reach 3·10⁹: compute it in 64 bits.
- The total can reach about 2·10¹⁰: use a 64-bit counter.
- Search only after i, or every pair is counted twice and (i, i) is counted too.
- Two pointers (one from each end) also solve it in O(n) after sorting.
