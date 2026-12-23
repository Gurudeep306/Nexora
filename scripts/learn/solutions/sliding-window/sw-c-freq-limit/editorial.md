## Intuition
If the window is fine before a[r] enters, only a[r]'s count can go above k. So after adding a[r], shrink from the left until that one count is back to k.

## Approach
Keep a count per value. For each r: cnt[a[r]] += 1; while cnt[a[r]] > k, remove a[l] (cnt[a[l]] −= 1, l += 1). Record r − l + 1.

For 1 2 3 1 2 3 1 2 with k = 2: when the third 1 enters (index 6), the window drops its first 1; the longest window is 2 3 1 2 3 1 (length 6).

## Why it works
Invariant: every count in a[l..r] is at most k. Adding a[r] can break only cnt[a[r]], and the loop removes copies from the left until it is fixed, leaving the smallest valid start. The rule is monotone (a sub-window has smaller counts), so l never needs to move back.

## Complexity
O(n) expected with a hash map, or O(n log n) after compressing values by sorting.

## Pitfalls
- Checking every count after each step is O(n · distinct); only a[r]'s count can be over.
- Values reach 10⁹: use a hash map or compress them first.
