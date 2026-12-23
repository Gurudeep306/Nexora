## Intuition
From i you may move to i − d for any non-zero digit d of i. Let `best[i]` be the fewest moves from i to 0. The first move lands on some i − d, from which we again need the fewest moves.

## Approach
`best[0] = 0`. For i = 1 … n: walk over the digits of i (`i % 10`, then `i / 10`, …) and take `best[i] = 1 + min best[i − d]` over non-zero digits d. Print `best[n]`.

Example 27: best[27] = 1 + min(best[25], best[20]) and so on; the answer is 5.

## Why it works
Every move makes the number smaller, so a table filled upward always has its inputs. The shortest route from i begins with some digit d, and the rest is a shortest route from i − d. (It turns out that always subtracting the largest digit is also optimal, but the DP needs no such proof.)

## Complexity
$O(n \log_{10} n)$ time, $O(n)$ memory.

## Pitfalls
- Skip digit 0: subtracting it does not move.
- Every i ≥ 1 has a non-zero digit, so best[i] is always finite.
