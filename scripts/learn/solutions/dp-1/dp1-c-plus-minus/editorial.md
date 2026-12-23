## Intuition
Call P the sum of the numbers given a +, and S the total. The others sum to S − P, so the expression is P − (S − P) = 2P − S. Setting it to t gives P = (S + t) / 2. So count the subsets with sum (S + t) / 2: a counting subset sum.

## Approach
S = total. If |t| > S or S + t is odd, print 0. Otherwise goal = (S + t) / 2, and count subsets with that sum: `ways[0] = 1`, for each x, s downward from goal to x: `ways[s] += ways[s − x]`. Print `ways[goal]`.

1 1 1 1 1, t = 3: S = 5, goal 4, C(5, 4) = 5 ways.

## Why it works
Choosing signs is the same as choosing which positions get a +, and the expression equals t exactly when those positions sum to goal. So the counts match one to one, including both signs of a 0 (in or out of the subset).

## Complexity
$O(n \cdot \text{goal})$ time, $O(\text{goal})$ memory.

## Pitfalls
- Negative t is allowed: the formula still works because goal ≥ 0 when |t| ≤ S.
- A 0 doubles the count, like any number that can be in or out.
