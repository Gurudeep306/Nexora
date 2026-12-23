## Intuition
DFS goes as deep as it can before backing up: enter a node, then enter its first unvisited neighbour, then that node's first unvisited neighbour, and so on. Recursion does this naturally, but a path of 10^5 nodes means 10^5 nested calls, which overflows the default stack in most languages. So we keep the stack ourselves.

## Approach
Sort each adjacency list. Use an explicit stack holding nodes still to enter, starting with node 1.
- Pop u. If it is already seen, skip it (it was pushed twice, from two different parents).
- Otherwise mark it, print it, and push its unseen neighbours in **decreasing** order, so the smallest ends on top and is entered next.

## Why it works
The recursive DFS enters u, then the smallest unseen neighbour, and only after finishing that whole branch the next unseen neighbour. With the explicit stack, the smallest neighbour sits on top, so its branch is fully explored (everything it pushes lands above the remaining neighbours) before the next neighbour is popped. A neighbour that was entered inside an earlier branch is skipped when it surfaces, just as the recursive version would skip it. So the entry order is the same as recursion's.

## Complexity
$O(n + m \log m)$ with sorting. The stack can hold up to m entries, since a node can be pushed once per neighbour; that is fine.

## Pitfalls
- Marking nodes when pushing (as in BFS): that gives a different order from real DFS. Here we mark when entering.
- Pushing neighbours in increasing order: then the largest is entered first.
- Recursion on a long path: Python stops at about 1,000 levels by default, and C++, Java and JavaScript crash somewhere between 10^4 and 10^5.
