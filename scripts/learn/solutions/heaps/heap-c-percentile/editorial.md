## Intuition
The two-heap median works for any rank, not only the middle. Keep the r smallest values in a max-heap `lo` and the rest in a min-heap `hi`; the r-th smallest is top(lo). Here r = ⌈p·i / 100⌉ grows by at most one per arrival, so a single move per step keeps the split right.

## Approach
For the i-th value x:
1. If lo is non-empty and x < top(lo): push x into lo, then move top(lo) to hi (lo keeps its size). Otherwise push x into hi.
2. While |lo| < r: move top(hi) to lo.
3. Print top(lo).

## Why it works
Invariant: every value in lo ≤ every value in hi, and lo holds the r smallest. Step 1 inserts x on its correct side without changing |lo|. Step 2 grows lo with the smallest value of hi, which keeps the order. So top(lo) is the r-th smallest.

## Complexity
O(log n) per value. O(n) memory.

## Pitfalls
- r = ⌈p·i / 100⌉ = (p·i + 99) / 100 in integer arithmetic.
- r never shrinks, but it can stay the same; never move values back from lo to hi except in step 1.
