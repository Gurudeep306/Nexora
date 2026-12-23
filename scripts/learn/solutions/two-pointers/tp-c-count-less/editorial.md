## Intuition
Whether a pair's sum is below T does not depend on the order of the array, so sort it first. Then, when a[lo] + a[hi] < T, a[lo] also works with **every** value between lo and hi, and all those pairs can be counted at once.

## Approach
Sort. lo = 0, hi = n − 1. While lo < hi: if a[lo] + a[hi] < T, add hi − lo and move lo right; otherwise move hi left.

For 1 3 4 5 7 9 with T = 10: 1 + 9 no (hi moves); 1 + 7 yes, +4; 3 + 7 no; 3 + 5 yes, +2; 4 + 5 yes, +1. Total 7.

## Why it works
If a[lo] + a[hi] < T, then a[lo] + a[j] ≤ a[lo] + a[hi] < T for every lo < j ≤ hi, so exactly hi − lo new pairs start at lo, and lo is finished. If the sum is ≥ T, a[hi] with any partner ≥ a[lo] is also ≥ T, so hi is finished. Each step finishes one index, and every pair is counted once (at its smaller index).

## Complexity
O(n log n) for the sort plus O(n) for the walk; O(1) extra memory.

## Pitfalls
- Counts reach about 2·10¹⁰ and sums 2·10⁹: 64-bit for both in C++, Java and C.
- The condition is strict: sum = T does not count.
