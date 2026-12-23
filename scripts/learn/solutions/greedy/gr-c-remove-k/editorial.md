## Intuition
Numbers of the same length compare by their first different digit, so the leftmost digits matter most. If a digit is bigger than the one right after it, removing it makes the number smaller at that early position. Scan left to right and keep a stack that rises: whenever the new digit is smaller than the top, pop the top (if removals are left).

## Approach
For each digit d: while k > 0 and the stack top > d, pop and decrease k. Push d. After the scan, if k > 0, remove k digits from the end (the stack rises, so the end holds the largest). Strip leading zeros; print `0` if nothing remains.

Example `1432219`, k = 3: 1, 14 → 13 (pop 4), 12 (pop 3), 122 → 121 (pop 2), 1219. Answer 1219.

## Why it works
All results have the same length n − k, so the smallest is decided digit by digit from the left. The first digit we keep should be the smallest digit among the first k + 1 positions (earliest one on ties), and the stack keeps exactly that: a larger digit before a smaller one is always popped while removals remain. Repeating the argument on the rest gives the smallest whole number.

## Complexity
$O(n)$ time: each digit is pushed and popped at most once.

## Pitfalls
- Leading zeros are removed only at the end; `10200`, k = 1 → `0200` → `200`.
- k may equal the number of digits: print `0`.
- Leftover k: remove from the end, not the front.
