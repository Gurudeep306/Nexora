## Intuition
A mountain is two sorted lists glued at the peak: increasing up to it, decreasing after it. Find the peak once, then each query is an ordinary binary search on each side, with the comparison flipped on the falling side.

## Approach
Find the peak p with the mountain-peak search. For a query x: binary search a[0..p] (increasing) for x; if found, print the index. Otherwise binary search a[p + 1..n − 1], where a bigger value means "go right" (lo = mid + 1 when a[mid] > x). Print −1 if neither side has x.

For 1 3 8 12 4 2 the peak is 3. x = 4 is not in 1 3 8 12, but on the falling side 4 2 it is at index 4.

## Why it works
Each side is sorted (one up, one down), so each search is a correct binary search on it. All values differ, so x is on at most one side and the printed index is the only one.

## Complexity
O(log n) for the peak, then O(log n) per query. O(1) extra memory.

## Pitfalls
- On the falling side the directions swap: a[mid] > x means x is further right.
- Include the peak in the left search (a[0..p]) so it is not missed.
