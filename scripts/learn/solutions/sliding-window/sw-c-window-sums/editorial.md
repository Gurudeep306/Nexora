## Intuition
Two neighbouring windows share k − 1 values. Instead of adding k values for each window, keep one running sum and change only what differs: the value entering and the value leaving.

## Approach
s = a[0] + … + a[k − 1]; print it. For r = k … n − 1: s += a[r] − a[r − k]; print s.

For 4 2 7 1 8 3 with k = 3: 13, then 13 + 1 − 4 = 10, then 10 + 8 − 2 = 16, then 16 + 3 − 7 = 12.

## Why it works
Invariant: after step r, s is the sum of a[r − k + 1..r]. Moving right by one adds a[r + 1] and removes a[r − k + 1], which is exactly the update. Each of the n − k + 1 windows is printed once.

## Complexity
O(n) time and O(1) extra memory, against O(n · k) for re-adding.

## Pitfalls
- Sums reach 2·10¹⁴: use 64-bit integers in C++, Java and C.
- Build output in one buffer; printing 2·10⁵ numbers one call at a time is slow in some languages.
