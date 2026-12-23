## Intuition
At most two values can each take more than a third of the array. Boyer–Moore voting with two candidates finds them: whenever a value differs from both candidates, it cancels one vote from each. Three different values cancel together, and a value with more than n/3 copies cannot be cancelled away completely.

## Approach
Pass 1: candidates c1, c2 with counts k1, k2. For each x: equal to c1 → k1++; equal to c2 → k2++; k1 = 0 → c1 = x, k1 = 1; k2 = 0 → c2 = x, k2 = 1; else k1−−, k2−−. Pass 2: count the two candidates for real and keep those above n/3. Print them in increasing order, or −1.

## Why it works
Each cancelling step removes three different values. A value with more than n/3 copies would need more than n/3 such steps to vanish, removing more than n values in total, which is impossible. So it survives as a candidate. Pass 2 throws out false candidates.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Skipping pass 2: candidates are only possibly frequent.
- "More than n/3" is strict: test `3·count > n` to avoid rounding.
