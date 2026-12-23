## Intuition
No traversal needed. The outline is made of the sides of land cells that face water or the edge of the map. Look at every land cell, look at its 4 sides, and count the sides that do not touch another land cell.

## Approach
For every land cell and each of its 4 directions: if the neighbour is off the map or is water, add 1. Print the total.

A second way to see it: each land cell brings 4 sides, and each pair of adjacent land cells hides 2 of them (one from each). So perimeter = 4 · land − 2 · (adjacent land pairs).

## Why it works
Every unit side on the island's outline separates exactly one land cell from water or the edge, so it is counted exactly once, from its land side. Sides between two land cells are not part of the outline and are never counted. Lakes inside the island have shorelines too, and they count: those sides also face water.

## Complexity
$O(RC)$.

## Pitfalls
- Counting only the outer boundary and forgetting lakes: the statement counts every land side touching water, inside or outside (third edge case: a ring has perimeter 16).
- Forgetting the map edge: a land cell on the border has a side facing the edge, which counts.
- Flooding the island first is unnecessary: there is exactly one island, and counting sides needs no connectivity.
