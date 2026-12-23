## Intuition
Let `best[i]` be the least cost to stand on step i (the top is step n). You arrive on i from i − 1, paying c[i − 1] to leave it, or from i − 2, paying c[i − 2]. Take the cheaper.

## Approach
`best[0] = best[1] = 0` (you may start on either for free). For i = 2 … n:
`best[i] = min(best[i − 1] + c[i − 1], best[i − 2] + c[i − 2])`. Print `best[n]`. Two variables are enough.

Example 10 15 20: best = 0, 0, 10, 15. Start on step 1, pay 15, jump to the top.

## Why it works
The cheapest route to i has some last move. Whatever came before it must be a cheapest route to where that move started, or swapping in a cheaper one would improve the total (optimal substructure). So best[i] is the minimum over the two last moves.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- The top is step n, one past the last step: the answer is `best[n]`, not `best[n − 1]`.
- You pay for the step you leave, not the one you land on.
