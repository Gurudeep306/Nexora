## Intuition
Keep a window with no repeated letter. When the new letter is already inside, the window must lose everything up to and including that letter's earlier copy. Remembering each letter's last index lets l jump there at once.

## Approach
last[c] = the last index where letter c was seen (or −1). l = 0. For each r: if last[s[r]] ≥ l, set l = last[s[r]] + 1. Then last[s[r]] = r and best = max(best, r − l + 1).

For "abcabcbb": the window grows to abc, then each new letter pushes l one step, and the final bb resets the window to length 1. Best 3.

## Why it works
Invariant: s[l..r] has no repeat. If s[r] appeared at j ≥ l, any window ending at r that starts at or before j contains two copies, so the smallest valid start is j + 1; letters seen before l no longer matter, hence the check last ≥ l. So r − l + 1 is the longest valid window ending at r.

## Complexity
O(n) time, O(26) memory for lowercase letters.

## Pitfalls
- Without the "last ≥ l" check, l can jump backwards ("abba": at the final a, its last copy is at 0, which is before l = 2).
- Distinct substrings are contiguous: "pwke" in "pwwkew" is not a substring.
