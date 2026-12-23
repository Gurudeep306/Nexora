## Intuition
A rule `x_a − x_b ≤ c` reads `x_a ≤ x_b + c`. That is exactly the shape of a shortest-path inequality: `d[a] ≤ d[b] + w` for an arrow b → a of weight w. So build that arrow for each rule. Shortest distances from a starting node satisfy every such inequality, so they are a valid schedule. If the arrows have a negative cycle, the rules around it add up to "0 ≤ negative": impossible.

## Approach
Make an arrow b → a of weight c per rule. Start every `d` at 0 (a virtual node pointing to everyone with weight 0, so every node is reachable). Run Bellman-Ford rounds in input order, at most n of them; stop at the first round with no change. If round n still changed something, print NO. Otherwise shift by the minimum so the smallest time is 0, and print YES and the times.

## Why it works
When no arrow can improve any more, every `d[a] ≤ d[b] + c` holds, which is every rule. Shifting all times by the same amount keeps every difference. If a negative cycle exists, summing its inequalities gives 0 ≤ (negative), so no schedule exists, and Bellman-Ford keeps improving forever.

## Complexity
$O(n \cdot m)$.

## Pitfalls
- Drawing the arrow the wrong way (a → b): check with `x_a ≤ x_b + c`.
- Starting at ∞: nodes no arrow reaches would never get a value.
- The problem asks for this exact solution (many schedules exist), so process arrows in input order.
