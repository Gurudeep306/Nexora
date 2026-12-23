## Intuition
Kruskal makes a real choice only among edges of **equal** weight. If, inside one weight group, more edges could join two different groups than Kruskal actually ends up using, then some of them are interchangeable, and a different choice gives another tree of the same cost.

## Approach
Sort edges by weight and process them a whole weight group at a time. Before any union in a group, count the edges whose ends are in different components (the candidates). Then do the unions for that group and count how many succeed (the used). If candidates > used in any group, the tree is not unique. Add up the used weights for the cost.

## Why it works
Every minimum spanning tree uses exactly the same number of edges of each weight, and after the edges of weight ≤ w are processed, all of them give the same components. Within a group, the candidates are exactly the edges that can appear in some minimum spanning tree at this stage. If more candidates exist than are needed, two different sets of them connect the same components, and swapping gives a second minimum tree. If candidates = used, every candidate is forced, so the tree is unique.

## Complexity
$O(m \log m)$ time, $O(n + m)$ memory.

## Pitfalls
- Counting candidates while doing the unions: a union can turn a later candidate into a non-candidate, so count first.
- Two copies of the same edge with the same weight are different edges: they make the tree not unique.
