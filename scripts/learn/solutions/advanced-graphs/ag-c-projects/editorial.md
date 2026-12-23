## Intuition
Picture the choice as a cut: projects on the source side are chosen. Start by counting all positive profits as earned. A profitable project left out loses its profit; a costly project chosen costs its price. Requirements become infinite arcs so that a cut can never choose a project without what it needs. The smallest loss is a minimum cut.

## Approach
Source → i with capacity p_i for p_i > 0; i → sink with capacity −p_i for p_i < 0; a → b with infinite capacity for "a needs b". Answer = (sum of positive p_i) − maxflow.

## Why it works
For a source side X, the cut's capacity is the profit of positive projects outside X plus the cost of negative projects inside X, and it is infinite exactly when some chosen project needs an unchosen one. So the cut capacity is the loss of choosing X, the min cut is the smallest loss, and positive sum minus it is the best profit (a maximum-weight closure).

## Complexity
$O(V^2 E)$ worst case with V ≈ 200: instant.

## Pitfalls
- Requirements can form cycles: then those projects come together or not at all, and the infinite arcs handle that.
- Choosing nothing is allowed, so the answer is never negative.
- Use 64-bit integers for sums.
