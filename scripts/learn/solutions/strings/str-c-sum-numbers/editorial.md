## Intuition
Read the text like a number parser that restarts: while you see digits, build the current number; at the first non-digit, add it to the total and reset.

## Approach
`total = 0`, `cur = 0`. For each character: a digit makes `cur = cur × 10 + digit`; anything else does `total += cur; cur = 0`. After the loop, add the last `cur` (the text may end in a number).

## Why it works
`cur` always holds the value of the digit run currently being read (leading zeros add nothing). Each run is added exactly once, when it ends.

## Complexity
Time $O(n)$, space $O(1)$. Runs have at most 9 digits, so `cur` fits a 32-bit int, but the total needs 64 bits.

## Pitfalls
- Forgetting the final `total += cur` drops a number at the very end.
