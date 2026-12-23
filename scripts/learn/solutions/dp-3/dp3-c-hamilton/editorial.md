## Intuition
A route is an order of the cities, so there are up to 12! of them. But the number of ways to finish a route depends only on which cities are already visited and where you stand. So count routes by (visited set, current city), exactly like the travelling salesman, with sums instead of minimums.

## Approach
`ways[S][j]` = number of routes from city 1 that visit exactly the set S and end at j (cities numbered from 0 in the code; S always holds city 0).
- `ways[{0}][0] = 1`.
- For odd masks S in increasing order, for every j with `ways[S][j] > 0`, and every city k not in S with `cnt[j][k]` flights from j to k: add `ways[S][j] · cnt[j][k]` to `ways[S | 1<<k][k]`.
- Skip masks that already hold city n − 1 but not every city: the route must end there, so nothing may leave it early.
- Answer: `ways[all][n − 1]` modulo 10⁹ + 7.

## Why it works
Each route is built city by city, and each step goes from one state to exactly one bigger state, so every route is counted once along its own chain of states. Parallel flights multiply the count because each copy makes a different route.

## Complexity
$O(2^n \cdot n^2)$ time and $O(2^n \cdot n)$ memory.

## Pitfalls
- Multiply by the number of parallel flights, don't just test whether one exists.
- Don't extend a route that has reached city n early: it would leave the last city and come back later.
- Reduce modulo 10⁹ + 7 after every addition; the product of a count and a flight count fits in 64 bits.
