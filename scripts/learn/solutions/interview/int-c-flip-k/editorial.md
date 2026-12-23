## Intuition
Reword it: find the longest window that contains **at most k zeros** (repair exactly those). Every value is 0 or 1, so widening a window can only add zeros: once a window has too many, any wider one does too. That one-way property is what makes a sliding window correct.

## Approach
Move `right` across the array, counting zeros inside [left, right]. While the count exceeds k, move `left` forward (dropping a zero when a[left] is 0). After each step, the window is the longest valid one ending at `right`; keep the best length.

Example: `1 1 1 0 0 0 1 1 1 1 0`, k = 2: the window `0 1 1 1 1 0` (indexes 5 to 10) has two zeros, length 6.

## Why it works
For each right end, the smallest valid left end only moves forward as right grows (a window that is too long for right is too long for right + 1). So the loop sees, for every right, the longest valid window ending there, and the best of those is the answer.

## Complexity
Each index enters and leaves the window once: O(n) time, O(1) memory.

## Pitfalls
- k = 0 still allows windows of pure 1s.
- k ≥ number of zeros: the answer is n.
