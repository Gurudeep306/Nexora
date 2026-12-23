## Intuition
A route 1 → k → n is two separate shortest routes glued at k: the best 1 → k plus the best k → n. Roads are two-way, so "from 1 to k" is the same as "from k to 1". One Dijkstra from k gives both halves at once.

## Approach
Run Dijkstra from k. If town 1 or town n is unreachable from k, print -1. Otherwise print `d[1] + d[n]`.

## Why it works
Any route through k splits at its first visit to k into a 1 → k part and a k → n part. Each part is at least the shortest distance, and choosing both parts shortest reaches that bound. In an undirected graph, `dist(1, k) = dist(k, 1)`.

## Complexity
$O((n + m) \log m)$: a single Dijkstra.

## Pitfalls
- Running two or three Dijkstras: correct but wasteful.
- On one-way roads this trick fails; you would need a second Dijkstra on the reversed graph.
- Forgetting the case k = 1 or k = n: the formula still works because one half is 0.
