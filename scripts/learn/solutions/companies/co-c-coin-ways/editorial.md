## Intuition
To count combinations (not orders), decide coin by coin. `ways[x]` = ways to pay x with the coins handled so far. Adding a coin of value v: every way to pay x − v (with coins up to v) extends to a way to pay x.

## Approach
`ways[0] = 1`. For each coin v, for x = v..amount (increasing): `ways[x] += ways[x − v]`, mod 10⁹ + 7. Print `ways[amount]`.

Example: coins 1 2 5, amount 5 → 5, 2+2+1, 2+1+1+1, 1·5 → 4.

## Why it works
With the coin loop outside, each combination is built in one fixed order (all 1s, then all 2s, …), so it is counted once. Going up in x lets the same coin be used again, since `ways[x − v]` already includes coins of value v.

## Complexity
O(n · amount) time, O(amount) memory.

## Pitfalls
- Swapping the loops (amount outside, coins inside) counts orders: 1+2 and 2+1 become different, which is a different problem.
- Going down in x allows each coin only once (0/1 knapsack).
- amount = 0 has one way: pay nothing.
