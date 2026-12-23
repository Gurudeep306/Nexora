## Intuition
Flip the question: instead of "what is the minimum of each subarray", ask "in how many subarrays is `a[i]` the minimum?". Then the total is the sum of `a[i] × count[i]`.

## Approach
`a[i]` is the minimum of every subarray that starts after the previous smaller element and ends before the next smaller one. With `left[i] = i − prevLess(i)` and `right[i] = nextLessOrEqual(i) − i`, it is the minimum of `left[i] × right[i]` subarrays. Two monotonic-stack passes find both boundaries.

## Why it works
Ties must be broken so each subarray is counted once: strictly smaller on the left, smaller **or equal** on the right. Then, among equal minimums, a subarray is credited to its leftmost minimum only.

## Complexity
$O(n)$ time and memory. Use 64-bit arithmetic and reduce modulo $10^9 + 7$ while summing.

## Pitfalls
- Using strict comparisons on both sides: `2 2` counts `[2, 2]` twice.
- Overflow: `a[i] · left · right` can reach about $10^9 \cdot 10^{10}$; reduce `left · right` modulo first, or use 128-bit / BigInt.
- The $O(n^2)$ "extend and track the minimum" is fine for checking, too slow here.
