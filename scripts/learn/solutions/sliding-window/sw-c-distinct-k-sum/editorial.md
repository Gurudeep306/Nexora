## Intuition
A fixed window of k values, plus a count per value so you know whether all k are different. The window qualifies exactly when it holds k distinct values.

## Approach
Slide a window of size k, keeping its sum, a count per value (values are at most 10⁵, so an array works) and the number of distinct values. After each slide, if distinct = k, compare the sum with the best. Print −1 if no window qualified.

For 1 5 4 2 9 9 9 with k = 3: 1 5 4 (10), 5 4 2 (11), 4 2 9 (15) qualify; 2 9 9 and 9 9 9 do not. Best 15.

## Why it works
distinct always equals the number of values with a positive count in the window, so "distinct = k" means no value repeats. Every window of size k is checked once.

## Complexity
O(n) time, O(max value) memory for the count array.

## Pitfalls
- Sums reach 2·10¹⁰: 64-bit.
- Start best as "none", not 0, so that −1 can be printed when nothing qualifies.
