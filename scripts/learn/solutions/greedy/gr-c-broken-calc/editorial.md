## Intuition
Going forwards, it is unclear when to double. Go **backwards** from Y instead, where the moves are "halve" (only if even) and "add one". Now the choice is forced: an odd number can only add one, and halving an even number is always at least as good as adding.

## Approach
While Y > X: if Y is even, Y /= 2; else Y += 1; count each step. Then Y ≤ X, and the rest is X − Y steps of "add one" (minus one, forwards). Answer = steps + (X − Y).

Example X = 3, Y = 10: 10 → 5 → 6 → 3: 3 steps, then X − Y = 0. Answer 3 (3 → 6 → 5 → 10 forwards).

## Why it works
When Y > X and Y is even, compare "add then halve" pairs: two adds then a halve (Y + 2)/2 = Y/2 + 1 takes 3 steps, while halve then add takes 2 to reach the same number. So halving first is never worse. When Y is odd, adding one is the only legal move. Once Y ≤ X, halving only moves further away, so we add X − Y times.

## Complexity
$O(\log Y)$ per query.

## Pitfalls
- If Y < X from the start, the answer is just X − Y.
- Y + 1 can exceed 10⁹ briefly; 32-bit still holds 10⁹ + 1, but use 64-bit to be safe.
