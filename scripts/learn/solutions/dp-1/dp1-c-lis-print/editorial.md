## Intuition
To choose the dictionary-smallest run we must pick its values from the **front**: the smallest possible first value, then the smallest possible second value, and so on. For that we need to know, for every index, how long a run can still be built **starting** there. So compute the LIS table backwards: `from[i]` = the longest increasing run that starts at a[i].

## Approach
1. For i = n − 1 down to 0: `from[i] = 1 + max(from[j])` over j > i with a[j] > a[i].
2. L = max(from). Build the answer greedily: for need = L, L − 1, …, 1, among indices after the last pick, with a value bigger than the last picked value and `from[j] = need`, choose the smallest value (the earliest index among equal values).

10 9 2 5 3 7 101 18: from = 1 1 4 3 3 2 1 1, L = 4. Pick 2 (from 4), then 3 (from 3 and 3 > 2; 5 also qualifies but is larger), then 7, then 18 (smaller than 101). Answer 2 3 7 18.

## Why it works
`from[j] = need` means a run of the needed remaining length can start at j, so any such pick can still be completed to length L. Among the allowed picks the smallest value makes the sequence smallest at this position, and the dictionary order is decided at the first difference. Among equal values the earliest index leaves the most choices for later.

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- A forward table ("ending at i") is natural for the length but awkward for choosing from the front; the backward table makes every greedy pick safe.
- The tails method gives *a* longest run, but not necessarily the dictionary-smallest one.
