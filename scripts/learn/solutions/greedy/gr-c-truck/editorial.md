## Intuition
Every box takes one slot on the truck, so a slot should hold the box with the most units. Load the richest kind of box first.

## Approach
Sort kinds by units per box, largest first. For each kind take `min(count, slots left)` boxes, add `taken × units`, and stop when the truck is full.

Example C = 4, kinds (1, 3), (2, 2), (3, 1): take 1 box of 3, 2 boxes of 2, 1 box of 1 → 3 + 4 + 1 = 8.

## Why it works
If a loaded truck holds a box with fewer units while a richer box stays behind, swapping them raises the total. So in an optimal load, no richer box is left out while a poorer one is in, which is exactly the greedy load.

## Complexity
$O(n \log n)$ time.

## Pitfalls
- Counts, units and C go up to 10⁹: the answer can reach 10¹⁸, so use 64-bit integers, and compute `take * units` in 64 bits.
- C may exceed the total number of boxes; then everything is loaded.
