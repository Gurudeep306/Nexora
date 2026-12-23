## Intuition
Kruskal already decides road by road, so recording which roads it takes gives the network itself. The only care needed is the tie rule: among equal costs, input order decides, so the sort must keep equal costs in input order.

## Approach
Sort road numbers by (cost, number): a stable sort by cost, or sort pairs. Run Kruskal and collect the numbers of the roads it takes. If fewer than n − 1 are taken, print -1; otherwise print the total and the collected numbers sorted increasingly.

## Why it works
Kruskal's correctness (the cut property) does not depend on how ties are broken, so any tie rule gives a minimum spanning tree; fixing the rule to "input order" makes the answer unique, which is what lets a judge check it.

## Complexity
$O(m \log m)$ time, $O(n + m)$ memory.

## Pitfalls
- An unstable sort (C's `qsort`) can reorder equal costs: compare the indices too.
- The roads must be printed in increasing number, not in the order Kruskal took them.
