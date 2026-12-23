## Intuition
Points go only up to 10⁶, so a difference array over all of them fits. Mark each interval with two writes, run one prefix sum to get every point's cover count, and count the points with at least k.

## Approach
Make d of size 10⁶ + 2. For each [s, e]: d[s] += 1 and d[e + 1] −= 1. Walk x from 0 to 10⁶ with run += d[x]; whenever run ≥ k, count x.

For [1, 4], [3, 6], [5, 8] and k = 2: the cover counts on 0..8 are 0, 1, 1, 2, 2, 2, 2, 1, 1. Points 3, 4, 5 and 6 are covered at least twice: 4.

## Why it works
The prefix sum at x adds 1 for every interval with s ≤ x and removes it for every interval with e + 1 ≤ x, leaving the number of intervals with s ≤ x ≤ e: the cover count of x.

## Complexity
O(n + M) time and O(M) memory, with M = 10⁶.

## Pitfalls
- Closed intervals: subtract at e + 1, and make the array long enough for e + 1 = 10⁶ + 1.
- Count whole numbers, not lengths: [0, 0] covers one point.
