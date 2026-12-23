## Intuition
Pass every course that needs nothing, then cross it off the lists of the courses that needed it. New courses become free; pass those too. This is **Kahn's algorithm**. If the rules hold a cycle, the courses on it keep waiting for each other forever, so some courses are never passed.

## Approach
Count the in-degree of every node. Put every node with in-degree 0 in a queue. Take nodes out one by one; for each arrow `u v` lower `ind[v]`, and when it reaches 0 put v in the queue. Count the nodes taken out. The answer is YES exactly when the count is n.

## Why it works
A node leaves the queue only after every node pointing into it has left, so everything removed can really be passed in that order. Conversely, if a cycle exists, its first node to be removed would need its predecessor on the cycle removed earlier, and so on around the cycle: impossible. So no node on a cycle is ever removed, and the count stays below n. With no cycle, some node always has in-degree 0 among those left, so all n come out.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Using recursion-heavy DFS on 2·10^5 nodes in Python or Java: the stack overflows. Kahn's algorithm is iterative.
- Forgetting the courses that have no rules at all: they start in the queue too.
- Stopping when the queue first empties and printing YES without checking the count.
