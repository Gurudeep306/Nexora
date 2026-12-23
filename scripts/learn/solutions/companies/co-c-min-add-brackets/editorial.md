## Intuition
Read left to right, counting brackets that are open and not yet closed. A `)` closes one if there is one; if not, it is unmatched and needs a `(` inserted before it. At the end, every bracket still open needs a `)`.

## Approach
`open = 0`, `add = 0`. `(` → open++. `)` → if open > 0, open−−; else add++. Answer `add + open`.

Example: `())` → open 1, 0, then an unmatched `)` → 1 insertion.

## Why it works
Matching each `)` with the nearest unmatched `(` before it is always safe (this is what a stack does), so the brackets left unmatched are the fewest possible, and each needs exactly one insertion.

## Complexity
O(n) time, O(1) memory: the counter replaces the stack.

## Pitfalls
- Using one counter that goes negative and taking |final| gives 0 for `)(`, which needs 2.
