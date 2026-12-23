## Intuition
A split is decided by which numbers go to team A; team B gets the rest. If team A's total is s, the difference is |total − 2s|. So try every team A and keep the smallest difference.

## Approach
Put the last number in team B for free (swapping the teams gives the same difference), which halves the work. `go(i, s)` over the first n − 1 numbers: at `i == n − 1`, update `best = min(best, |total − 2s|)`; otherwise recurse with and without a[i].

## Why it works
Every split corresponds to a choice of team A; fixing one number's team only removes mirror copies, which have the same difference. So the minimum over the remaining $2^{n-1}$ choices is the answer.

## Complexity
$O(2^{n-1})$ time, $O(n)$ stack.

## Pitfalls
- Totals reach $1.8 \cdot 10^{10}$: use 64-bit integers.
- For n = 1 one team is empty and the answer is the number itself.
