## Intuition
Whether we may write a 1 next depends only on the last character. So split the strings of length i by how they end: `end0[i]` end in 0, `end1[i]` end in 1.

## Approach
- `end0[1] = end1[1] = 1`.
- A 0 may follow anything: `end0[i] = end0[i − 1] + end1[i − 1]`.
- A 1 may only follow a 0: `end1[i] = end0[i − 1]`.
- Answer `end0[n] + end1[n]`. Keep only the previous pair.

For n = 3: (1, 1) → (2, 1) → (3, 2), total 5: 000, 001, 010, 100, 101.

## Why it works
Every valid string of length i is a valid string of length i − 1 plus one character, and the only forbidden step is 1 after 1. The two groups are disjoint, so the counts add. The totals are the Fibonacci numbers F(n + 2).

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- A single count per length is not enough: the state must remember the last character.
- Reduce modulo $10^9 + 7$ every step.
