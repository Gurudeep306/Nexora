## Intuition
You want the smallest possible "most expensive cable". Surprisingly, the minimum spanning tree also solves this: its largest edge is as small as any spanning tree's largest edge can be. A minimum spanning tree is also a **minimum bottleneck** spanning tree.

## Approach
Run Kruskal and remember the weight of the last edge it takes (edges are taken in increasing order, so that is the largest). Print it, 0 if n = 1, or -1 if the graph is not connected.

## Why it works
Let L be the largest edge Kruskal takes. Just before taking it, Kruskal's groups were not yet one, and every edge lighter than L was already tried. So the edges lighter than L alone do not connect the graph. Any spanning tree must therefore use some edge of weight ≥ L, and no answer below L exists.

## Complexity
$O(m \log m)$ time, $O(n + m)$ memory.

## Pitfalls
- Printing the total cost instead of the largest edge.
- n = 1 needs no cable: the answer is 0.
