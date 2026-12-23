## Intuition
Closing a road that lies on a cycle changes nothing: answer 0. Closing a bridge splits the map into two sides of sizes s and n − s, and exactly s · (n − s) pairs lose their connection. The DFS that finds bridges also knows s: it is the size of the child's subtree.

## Approach
Run the low-link DFS once, keeping sub[v] (towns in v's subtree) and pe[v] (the road to v's parent). For every tree road, child[pe[v]] = v. For a question about road i: if it is a bridge, print sub[c] · (n − sub[c]) with c = child[i]; otherwise print 0.

## Why it works
A bridge u–v with v the child separates exactly v's subtree from everything else, because no back edge leaves the subtree. Every pair with one town on each side is cut; pairs on the same side keep their routes.

## Complexity
$O(n + m + q)$ time, $O(n + m)$ memory.

## Pitfalls
- Up to 5 · 10⁴ · 5 · 10⁴ pairs: use 64-bit integers.
- Re-running a search per question is O(q · (n + m)): too slow.
- Only a tree road can be a bridge; a non-tree road has no child.
