## Intuition
Whether a[i] + a[j] ≤ K does not depend on the positions, only on the two values, so the array can be sorted first. In sorted order, if the smallest value fits with the value at j, it also fits with everything between them.

## Approach
Sort. Keep i at the left and j at the right. If a[i] + a[j] ≤ K, then a[i] pairs with every index i + 1 … j, so add j − i and move i right. Otherwise a[j] is too big for anything left (a[i] is the smallest), so move j left. Stop when i meets j.

For 1 5 3 2 4 with K = 6: sorted 1 2 3 4 5. (1, 5) fits: +4. (2, 5) no: drop 5. (2, 4) fits: +2. (3, 4) no. Total 6.

## Why it works
Each step settles one value for good: either a[i] has all its partners counted (those beyond j are too big, shown earlier), or a[j] can pair with nothing left. Every unordered pair is counted exactly once, from its smaller index in sorted order.

## Complexity
O(n log n) time for the sort, then O(n).

## Pitfalls
- The count reaches n(n − 1)/2 ≈ 2 · 10¹⁰: use 64-bit.
- K can be negative, and sums reach ±2 · 10⁹: use 64-bit arithmetic.
