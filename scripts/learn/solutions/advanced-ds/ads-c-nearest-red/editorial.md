## Intuition
The path from v to its nearest red town u passes through some centroid that is an ancestor of both in the centroid tree: the first centroid that separated them, or the one where they stopped being split. So if every centroid c remembers best[c], the distance from c to its nearest red town, the answer for v is the smallest best[c] + dist(c, v) over v's centroid ancestors. A node has only O(log n) of them.

## Approach
1. Build the centroid decomposition iteratively. When c becomes a centroid, BFS over its piece and append (c, distance) to each node's list. These lists are v's centroid ancestors with distances in the real tree.
2. best[c] = infinity for all c. Painting v: for each (c, d) in v's list, best[c] = min(best[c], d). Paint town 1 first.
3. Query v: the minimum of best[c] + d over v's list.

Sample: at first only 1 is red; town 1 is 0 away and town 5 is 3 away (5–4–2–1). After painting 2, town 5 is 2 away.

## Why it works
Take v and any red u. Let c be the first centroid chosen on the path between them; both are still in c's piece then, so c is in both lists and dist(v, u) = dist(v, c) + dist(c, u) ≥ dist(v, c) + best[c]. So the answer is never too small. And the real nearest red u gives exactly that sum at its own c, so it is reached. Every value best[c] + d is a real walk from v to a red town, so it is never smaller than the truth.

## Complexity
O(n log n) to build; O(log n) per paint and per query.

## Pitfalls
- The distances in the lists are real tree distances from c, measured inside c's piece, not depths in the centroid tree.
- best only ever decreases: there is no "unpaint", so no extra bookkeeping is needed.
- Build without recursion; a line of 2·10⁴ towns is deep.
