## Intuition
Negating a value v changes the sum by −2v, so the best single move is always to negate the **smallest** value: a very negative number becomes very positive, and if everything is non-negative, flipping the smallest costs the least. Because the array changes after each flip, keep it in a min-heap and repeat k times.

## Approach
1. Heapify the array as a min-heap.
2. k times: replace the root v with −v (pop and push).
3. Print the sum (64-bit).

For `2 −3 −1 5 −4` and k = 2: flip −4, then −3: the array becomes 2 3 −1 5 4, sum 13.

## Why it works
Exchange argument: at each step, flipping the current minimum gives the largest possible sum after that step, and the remaining steps face the same kind of problem on the new array. If the minimum is 0, extra flips cost nothing; if all are positive, flipping the smallest back and forth wastes the least. Each greedy step is therefore part of an optimal sequence.

## Complexity
O(n + k log n).

## Pitfalls
- The same index may be flipped again: after flipping −1 to 1, the minimum may be that 1 again.
- The sum reaches 2·10¹⁴: use 64-bit integers.
- Sorting once and flipping negatives from the left also works, but needs care with leftover flips (parity and the smallest absolute value); the heap handles it automatically.
