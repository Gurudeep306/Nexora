## Intuition
In a sorted range [lo, hi], compare x with the middle element. If they are equal you are done; if x is smaller it can only be in the left half; if larger, only in the right half. Each call throws away half the range.

## Approach
`find(lo, hi)`: if lo > hi return −1. Let mid = lo + (hi − lo) / 2. Return mid if a[mid] = x, else `find(lo, mid − 1)` or `find(mid + 1, hi)`.

## Why it works
The array is sorted, so every element left of mid is smaller than a[mid] and every element right of it is larger; the discarded half cannot hold x. The range shrinks every call, so the empty range (the base case) is reached when x is absent.

## Complexity
$O(\log n)$ per query, so $O(q \log n)$ in all; the stack is $O(\log n)$ deep, about 17 for 10⁵.

## Pitfalls
- `(lo + hi) / 2` can overflow in other settings; `lo + (hi − lo) / 2` cannot.
- Recurse on `mid − 1` and `mid + 1`, not on `mid`, or a range of size one never shrinks.
- Read the input quickly: up to 2·10⁵ numbers.
