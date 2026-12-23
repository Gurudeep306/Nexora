## Intuition
Index i has at most two moves: to i − a[i] and to i + a[i]. So the array is a graph where each node has up to two arrows. "Can I reach a zero?" is reachability from s, which BFS (or DFS) answers by visiting everything reachable once.

## Approach
Mark s seen and push it. Pop i. If a[i] = 0, print YES. Otherwise push i − a[i] and i + a[i] if they are inside the array and unseen. If the queue empties, print NO.

## Why it works
BFS visits exactly the indices reachable from s, each once. A zero is reachable if and only if BFS pops one. Cycles (for example a[i] = a[i + a[i]], jumping back and forth) do not loop forever, because seen indices are never pushed again.

## Complexity
$O(n)$: each index is pushed at most once and makes two checks.

## Pitfalls
- Recursion without a seen array: two indices that jump to each other recurse forever.
- Deep recursion in DFS: a chain of 2·10^5 jumps overflows the call stack in Python and JavaScript. BFS with a queue has no such limit.
- Forgetting that s itself may already hold 0.
