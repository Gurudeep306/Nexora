## Intuition
Adding rules can only make things worse: once the rules contain a cycle, more rules never remove it. So "the first k rules are fine" is true for small k and false from some point on. A yes/no answer that flips once is exactly what **binary search** finds, and each guess is checked with Kahn's algorithm.

## Approach
First check all m rules; if Kahn's algorithm removes every node, print 0. Otherwise binary search the smallest k in [1, m] such that the first k rules have a cycle: for a middle value, run Kahn's algorithm on just those rules; if it removes all n nodes, the answer is larger, else it is mid or smaller.

## Why it works
If the first k rules contain a cycle, the first k + 1 rules contain the same cycle, so the property is monotone and binary search returns the first k where it holds. Kahn's algorithm decides each guess exactly, as shown in the "Can every course be finished?" problem.

## Complexity
$O((n + m) \log m)$ time, $O(n + m)$ memory. About 17 runs of Kahn's algorithm for m = 10^5.

## Pitfalls
- Re-checking after every single rule: $O(m(n + m))$, too slow.
- Off-by-one: rules are numbered from 1, and the answer is the rule that **closes** the cycle.
- Rebuilding the graph from scratch badly: building it from the first k rules each time is fine, it is part of the $O(n + m)$ per check.
