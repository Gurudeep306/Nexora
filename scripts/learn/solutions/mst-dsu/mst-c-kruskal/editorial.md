## Intuition
Take the cheapest road that doesn't close a loop, again and again. A road that joins two towns already connected is wasted money; any other cheap road is always safe to take. That greedy rule is Kruskal's algorithm, and union-find tells instantly whether a road closes a loop.

## Approach
Sort the roads by cost. Go through them; for road u–v of cost w, if `find(u) != find(v)`, merge the groups and add w. When all roads are seen, the towns are joined exactly when one group is left (n − 1 roads taken). Print the total or -1.

## Why it works
The **cut property**: split the towns into two sides any way you like; the cheapest road crossing the split belongs to some minimum spanning tree. When Kruskal takes road u–v, the group of u and everything else form such a split, and no cheaper road crosses it (every cheaper road was already looked at and joined things inside groups). So each taken road can be part of a best network, and by induction the whole result is one.

## Complexity
$O(m \log m)$ for sorting, plus $O(m\,\alpha(n))$ for the unions. $O(n + m)$ memory.

## Pitfalls
- The total can reach 10¹⁴: use 64-bit integers.
- Forgetting the -1 case: count the roads taken (or the groups left).
- Roads between the same two towns appear several times; Kruskal just skips the dearer ones.
