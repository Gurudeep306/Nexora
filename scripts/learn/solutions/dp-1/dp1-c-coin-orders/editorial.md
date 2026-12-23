## Intuition
Now 2 + 3 and 3 + 2 are different. Look at the **last** coin laid down: it can be any coin c, and before it comes any ordered sequence for a − c. So for each amount, add over every coin: amounts outside, coins inside.

## Approach
`ways[0] = 1`. For a = 1 … x: `ways[a] = Σ ways[a − c]` over coins c ≤ a (mod). Print `ways[x]`.

Coins 1 2 5, x = 4: ways = 1 1 2 3 5 (1111, 112, 121, 211, 22).

## Why it works
Every ordered sequence has one last coin; removing it leaves an ordered sequence with sum a − c, and every such sequence can be extended. So the split by the last coin is exact. It is the stairs problem with the coins as step sizes.

## Complexity
$O(x \cdot k)$ time, $O(x)$ memory.

## Pitfalls
- The loop order is the whole difference from the combinations problem.
- The numbers grow very fast: take the remainder after each addition.
