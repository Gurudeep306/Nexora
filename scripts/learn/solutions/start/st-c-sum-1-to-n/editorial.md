## Intuition
A loop from 1 to n takes up to $10^9$ steps per question, and there are many questions. Gauss's trick gives the answer in one step: pair the first and last numbers, $1 + n$, $2 + (n - 1)$, … each pair adds to $n + 1$.

## Approach
Answer each question with $n(n+1)/2$, computed in 64-bit integers (`BigInt` in JavaScript).

## Why it works
Write the sum forwards and backwards and add: $2S = (1 + n) + (2 + n - 1) + \dots + (n + 1) = n(n+1)$, so $S = n(n+1)/2$. One of $n$ and $n + 1$ is even, so the division is exact.

## Complexity
$O(1)$ per question, $O(q)$ in total. The loop would be $O(q \cdot n) \approx 10^{12}$ steps.

## Pitfalls
- $n(n+1)$ reaches $10^{18}$: compute it in 64 bits **before** dividing.
- In JavaScript $5\cdot10^{17}$ is past $2^{53}$: use `BigInt`.
