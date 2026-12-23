## Intuition
"Appears exactly once" needs the full count of each letter, which only the whole string gives. So make two passes: count everything, then walk again in order and stop at the first count of 1.

## Approach
`cnt[26]` = 0. Pass 1: `cnt[c]++` for every letter. Pass 2: the first i with `cnt[s[i]] == 1` is the answer; if none, −1.

Example: `aabcbdc` → counts a2 b2 c2 d1 → index 5.

## Why it works
After pass 1, `cnt[c]` is the exact number of times c appears. Pass 2 checks positions in increasing order, so the first hit is the earliest unique letter.

## Complexity
O(n) time, O(26) memory.

## Pitfalls
- Checking "is s[i] equal to the next letter" only catches neighbours, not repeats far away.
- A nested loop counting each letter afresh is O(n²): 4·10¹⁰ steps at n = 2·10⁵.
