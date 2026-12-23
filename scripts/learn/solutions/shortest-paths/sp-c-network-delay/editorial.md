## Intuition
The message spreads along every link at once, so each server hears it at its shortest-path time from k. Everyone has heard once the last server has: the answer is the largest shortest distance.

## Approach
Run Dijkstra from k over the one-way links. If some server still has distance ∞, print -1. Otherwise print the maximum distance.

## Why it works
A server receives the message the first moment any copy arrives, and the earliest copy follows a shortest route. The message reaches everyone exactly when the latest of these first arrivals happens.

## Complexity
$O((n + m) \log m)$.

## Pitfalls
- Summing the distances instead of taking the maximum: copies travel in parallel.
- Adding links in both directions: they are one-way.
- Including server k itself is fine: its distance is 0.
