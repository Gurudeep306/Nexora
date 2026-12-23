## Intuition
BFS order is not unique: it depends on the order you look at neighbours. Fix that order (increasing) and the visiting order becomes a single, checkable answer. This is exactly the order the lesson's animation shows.

## Approach
Build adjacency lists and sort each one. Mark s as seen and push it. Pop u, print it, and push every unseen neighbour of u in increasing order, marking each as you push.

## Why it works
A node is printed when it leaves the queue, and the queue is first-in, first-out, so the print order is the push order. Pushes happen in a fixed order: by the time their parent was popped, then by neighbour number. Marking at push time stops any node from being pushed twice, so each reachable node is printed exactly once, and unreachable nodes never enter the queue.

## Complexity
$O(n + m \log m)$ with the sorting, $O(n + m)$ memory.

## Pitfalls
- Forgetting to sort the lists: the answer then depends on input order.
- Marking on pop: a node seen from two parents is pushed twice and printed twice.
- s is on the last line, after the edges. Read it after the m edge lines.
