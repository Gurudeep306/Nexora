## Intuition
Kruskal's argument never uses the fact that we minimise: it only uses the order in which roads are tried. Try the **most valuable** link first, and the same cut argument shows the result has the largest total.

## Approach
Sort links by value, largest first. Run Kruskal: take a link whenever it joins two different groups. If n − 1 links were taken, print their total; otherwise -1.

## Why it works
Negate every value: a maximum spanning tree for the values is a minimum spanning tree for the negated values, and sorting by negated value ascending is sorting by value descending. Kruskal works with any real weights, negative included.

## Complexity
$O(m \log m)$ time, $O(n + m)$ memory.

## Pitfalls
- Sorting the wrong way gives the minimum instead.
- The total reaches about 10¹⁴: 64-bit integers.
