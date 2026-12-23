## Intuition
The table has up to 2.5·10¹¹ cells, far too many to list. But counting is cheap: row i holds i, 2i, 3i, …, mi, so exactly min(m, ⌊x / i⌋) of its numbers are ≤ x. The count grows with x, so the k-th smallest is the first x whose count reaches k.

## Approach
Search x in [1, n · m] with the first-true template. check(x) = Σ over i = 1 … min(n, x) of min(m, ⌊x / i⌋) ≥ k.

For n = 2, m = 3 (table 1 2 3 / 2 4 6) and k = 4: count(2) = 2 + 1 = 3 and count(3) = 3 + 1 = 4, so the answer is 3.

## Why it works
count(x) is the number of cells ≤ x, which is non-decreasing in x, and count(n · m) = n · m ≥ k. As in any "k-th smallest by counting" search, the first x reaching k is a value in the table and is exactly the k-th smallest.

## Complexity
O(n log(n · m)): about 38 checks of O(n). O(1) memory.

## Pitfalls
- n · m reaches 2.5·10¹¹ and the count too: use 64-bit integers.
- Rows past x contribute nothing; stopping at min(n, x) saves time for small x.
