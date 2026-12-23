## Intuition
Inside a component everyone can already reach everyone. So the only thing missing is links *between* components. With k components you need at least k − 1 new roads, because each road can join at most two groups into one. And k − 1 is enough: chain the components together.

## Approach
Scan s = 1 … n. Each time s is unseen, it is the smallest city of a new component (all smaller cities were already painted or started their own). Record it as a representative and BFS-paint its component. With representatives r₁ < r₂ < … < r_k, print k − 1 and the roads r₁–r₂, r₂–r₃, …

## Why it works
**Lower bound:** adding one edge reduces the number of components by at most one, so going from k to 1 needs at least k − 1 edges. **Upper bound:** joining r_i to r_{i+1} merges component i + 1 into the growing chain each time, so after k − 1 roads everything is one component. The scan finds representatives in increasing order, and the first city found in each component is its smallest, since every smaller city was visited before.

## Complexity
$O(n + m)$.

## Pitfalls
- Connecting every representative to every other: correct connectivity, but far more than the fewest roads.
- Picking any city of each component: the answer must use the smallest one, which the increasing scan gives for free.
- When the graph is already connected, print just `0`.
