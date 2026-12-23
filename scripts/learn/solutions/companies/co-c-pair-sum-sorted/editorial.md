## Intuition
The array is sorted, so put one pointer at each end. If the two values sum to too little, only moving the left pointer right can help; if too much, only moving the right pointer left can help. Each step rules out one value for good.

## Approach
`lo = 0`, `hi = n − 1`. While lo < hi: sum = a[lo] + a[hi]; equal → print lo hi; less → lo++; more → hi−−. Print −1 if they meet.

Example: `1 3 4 6 8 11 14`, target 14 → 1+14 too big, 1+11 too small, 3+11 = 14 → `1 5`.

## Why it works
When the sum is too small, a[lo] plus any value at or left of hi is also too small, so a[lo] is in no pair and can be dropped (the mirror argument drops a[hi]). No pair is ever skipped, and lo only grows, so the first pair found has the smallest i.

## Complexity
O(n) time, O(1) extra memory. A hash set also takes O(n) but needs O(n) memory, which is what the follow-up rules out.

## Pitfalls
- Sums reach 2·10⁹: use 64-bit.
- `lo ≤ hi` would pair a value with itself.
