## Intuition
In a depth-first search, a node finishes only after everything it can reach has finished. So if `u → v`, v finishes before u. Reverse the finish list and every arrow points forward: a topological order.

## Approach
Sort each node's neighbours. Run an iterative DFS from node 1, then from each unvisited node in increasing order. Keep a stack of (node, next neighbour index). When a node has no neighbours left, append it to the finish list and pop it. Print the list reversed.

## Why it works
Take an arrow `u → v`. When DFS looks at it from u, v is either unvisited (then DFS enters v and finishes it before returning to u), or already finished. It can't be in progress, because that would mean v reaches u: a cycle. Either way v finishes before u, so in the reversed list u comes first.

## Complexity
$O(n + m \log m)$ with the sorting, $O(n + m)$ memory.

## Pitfalls
- Recursion 2·10^5 deep crashes Python, Java and often C. Use your own stack.
- Printing the finish order without reversing it: that is a valid order of the reversed graph, not this one.
- Writing a node down when it is first visited (preorder): that is not a topological order.
