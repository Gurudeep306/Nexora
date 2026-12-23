## Intuition
The copies of x fill the half-open range [lower_bound(x), upper_bound(x)). Its length is the count, found with two binary searches however many copies there are.

## Approach
For each query print upper_bound(x) − lower_bound(x). For 2 4 4 4 4 7 9 9 11: x = 4 gives 5 − 1 = 4, x = 9 gives 8 − 6 = 2, x = 5 gives 5 − 5 = 0.

## Why it works
lower_bound(x) is the number of values < x and upper_bound(x) the number of values ≤ x. Their difference is the number of values equal to x.

## Complexity
O(log n) per query, O(1) extra memory.

## Pitfalls
- Counting by scanning from one copy is O(n) per query for long runs of equal values.
- A hash map of counts also works, but binary search needs no extra memory and also answers range questions.
