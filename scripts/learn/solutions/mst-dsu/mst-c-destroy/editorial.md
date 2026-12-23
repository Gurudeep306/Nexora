## Intuition
Union-find can join groups quickly but cannot split them. Closing roads splits groups, so play the story backwards: in reverse, roads only **open**, and opening is a join.

## Approach
Start with every road closed: n groups. Walk the closing order from the last road to the first. Before opening road `order[k]`, record the current group count as the answer for step k (that is the state right after roads `order[0..k]` have closed). Then union its two ends, and if they were in different groups, the count drops by one. Print the answers in the original order.

## Why it works
After the first k + 1 closures, the open roads are exactly `order[k+1..m-1]`. Going backwards, when we reach index k we have opened exactly those roads, so the union-find holds the true groups at that moment. Group membership depends only on which roads are open, not on the order they opened.

## Complexity
$O((n + m)\,\alpha(n))$ time, $O(n + m)$ memory.

## Pitfalls
- Recording the count after opening the road instead of before: it shifts every answer by one step.
- Loops and repeated roads: the union just fails, and the count stays.
