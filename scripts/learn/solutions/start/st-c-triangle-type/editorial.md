## Intuition
Sort the three lengths so $a \le b \le c$. Then one test decides validity: the two shorter sticks must together be longer than the longest. After that, count equal sides.

## Approach
Sort. If $a + b \le c$: `Invalid`. Else if $a = c$ (so all equal): `Equilateral`. Else if $a = b$ or $b = c$: `Isosceles`. Else `Scalene`.

`1 2 3`: 1 + 2 = 3, not longer, so Invalid (the sticks lie flat).

## Why it works
For sorted sides, $a + c > b$ and $b + c > a$ always hold, so $a + b > c$ is the only triangle inequality that can fail. With sides sorted, all three are equal exactly when the smallest equals the largest.

## Complexity
$O(1)$.

## Pitfalls
- $a + b$ can reach $2\cdot10^9$: use 64-bit.
- "Exactly two equal" only needs checking after ruling out all three equal.
