## Intuition
Read t once from left to right. Keep a pointer i at the next letter of s still needed. Whenever t offers exactly that letter, take it.

## Approach
i = 0. For each letter c of t: if i < |s| and s[i] = c, i += 1. At the end print YES if i = |s|.

For s = "abc", t = "ahbgdc": a matches, h skipped, b matches, g and d skipped, c matches: YES.

## Why it works
Taking the **earliest** possible match for each letter of s never hurts: it leaves the most of t for the remaining letters. So if any way to pick s from t exists, the greedy pointer finds one.

## Complexity
O(|s| + |t|) time, O(1) extra memory.

## Pitfalls
- s longer than t is simply NO; the loop handles it.
- Do not search for each letter of s from the start of t: the order must be kept.
