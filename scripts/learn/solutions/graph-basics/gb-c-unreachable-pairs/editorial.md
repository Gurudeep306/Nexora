## Intuition
Counting bad pairs directly means checking up to 2·10^10 pairs. Count the opposite instead. Two nodes can meet exactly when they are in the same component, and a component of size k holds k(k − 1)/2 such pairs. So:

unreachable = all pairs − pairs inside components = n(n − 1)/2 − Σ k(k − 1)/2.

## Approach
Find every component's size with the BFS-labelling loop. Start from `total = n(n − 1)/2` and subtract `k(k − 1)/2` for each size k. Use 64-bit integers throughout.

(Another way: walk the components in order, keeping `seenSoFar`. Each new component of size k forms k · seenSoFar unreachable pairs with everything before it.)

## Why it works
Every unordered pair of different nodes is either inside one component (reachable) or split across two (unreachable), never both. Pairs inside a component of size k number k(k − 1)/2. Subtracting all of those from the total leaves exactly the split pairs.

## Complexity
$O(n + m)$.

## Pitfalls
- 32-bit overflow: with n = 2·10^5 and no edges the answer is about 2·10^10. Even `n * (n - 1)` must be computed in 64 bits.
- Counting ordered pairs (u, v) and (v, u) separately: that doubles the answer.
