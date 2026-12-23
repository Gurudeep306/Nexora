## Intuition
Sorting and checking neighbours solves it in O(n log n). There is a linear way based on one observation: with n values between min and max, the largest gap is at least (max − min) / (n − 1). So split that range into n − 1 equal buckets; the largest gap can never lie inside one bucket, only between buckets.

## Approach
Simple: sort and take the largest a[i] − a[i − 1].

Linear: if max = min the answer is 0. Otherwise put x in bucket ⌊(x − min)·(n − 1) / (max − min)⌋, which is 0 … n − 1, so each bucket spans less than w = (max − min) / (n − 1). Keep only the minimum and maximum of each bucket. Walk the buckets in order; the answer is the largest "this bucket's minimum − the previous non-empty bucket's maximum".

For 3 6 9 1: sorted 1 3 6 9, gaps 2 3 3, answer 3.

## Why it works
The n − 1 gaps between sorted neighbours add up to max − min, so the largest is at least w = (max − min)/(n − 1). Two values in the same bucket differ by less than w, so the largest gap is never inside a bucket. Between non-empty buckets, the neighbours in sorted order are the previous bucket's maximum and the next bucket's minimum.

## Complexity
Sorting: O(n log n). Buckets: O(n) time and memory.

## Pitfalls
- If every value is equal, the bucket formula divides by zero: handle max = min first.
- Compute the bucket index with 64-bit arithmetic: (x − min) · (n − 1) can exceed 2³¹.
