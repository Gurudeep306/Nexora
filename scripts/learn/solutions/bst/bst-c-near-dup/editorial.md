## Intuition
Slide over the array keeping only the last k values. For a new value x, the question "is some kept value within t of x?" is one ordered-set query: the smallest kept value ≥ x − t (its ceiling). If that value exists and is ≤ x + t, a close pair exists. An ordered set (balanced BST) answers it in O(log k).

A second way, with no ordered set: buckets of width t + 1. Two values in the same bucket are always within t, so a bucket never holds two kept values (we would have answered `YES`); a close partner can only sit in x's bucket or the two next to it.

## Approach
Ordered set (C++ `set`, Java `TreeSet`):
1. For each i: find `c = ceiling(a[i] − t)`. If c exists and c ≤ a[i] + t, answer `YES`.
2. Insert a[i]; if i ≥ k, remove a[i − k] (it is now too far back).

Buckets (Python, JavaScript, C): bucket id `b = ⌊x / (t + 1)⌋`. Check bucket b (any value there is close), and buckets b − 1 and b + 1 (compare the stored value). Store x in bucket b; drop a[i − k]'s bucket when it leaves the window.

Sample `8 1 15 4 22 9 30`, k = 3, t = 2: when 9 arrives the window holds 4, 15, 22; the ceiling of 7 is 15 > 11, and no later value finds a partner: `NO`.

## Why it works
The window always holds exactly the values with index distance ≤ k from the next position, and the ceiling of x − t is the smallest kept value that could be close; if even it is above x + t, none is. For buckets: values in the same bucket differ by at most t, values two or more buckets apart differ by more than t, so only the three buckets need checking.

## Complexity
O(n log k) with the ordered set, O(n) expected with buckets.

## Pitfalls
- `x − t` and `x + t` reach ±2·10⁹: use 64-bit integers.
- Floor division for negative values: −1 belongs to bucket −1, not 0.
- Remove the value that leaves the window **after** checking the new one, so the window holds the previous k values.
