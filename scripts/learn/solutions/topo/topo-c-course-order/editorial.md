## Intuition
Kahn's algorithm may take any node whose requirements are all done. To get the smallest order in dictionary order, always take the **smallest** such node. Swap the queue for a min-heap.

## Approach
Count in-degrees and push every node with in-degree 0 into a min-heap. Pop the smallest node, write it down, and lower the in-degree of each node it points to, pushing those that reach 0. If fewer than n nodes come out, the rules have a cycle: print IMPOSSIBLE.

## Why it works
At each step the next item of the answer must be some available node. Picking the smallest available node makes the sequence as small as possible at this position. Picking it never hurts later positions: every other available node stays available (removing a node only frees more), so it can still be placed later. By induction the greedy sequence is the smallest valid one.

## Complexity
$O((n + m) \log n)$ time for the heap, $O(n + m)$ memory.

## Pitfalls
- Using a plain queue: it gives a valid order, but not the smallest one.
- Thinking "smallest order" means "put small numbers first wherever possible": a rule like `3 1` forces 3 before 1, and the heap handles that by itself.
- Forgetting the IMPOSSIBLE check.
