## Intuition
Counting saplings one by one is far too slow on a 20000 × 20000 plot. Pick's theorem links three things for any simple polygon with whole-number corners: its area A, the lattice points strictly inside I, and those on the boundary B: A = I + B/2 − 1. The shoelace gives A and a gcd per edge gives B, so I follows.

## Approach
1. Twice the area: T = |Σ (x_i·y_(i+1) − x_(i+1)·y_i)|.
2. Boundary points: the edge from P to Q passes through gcd(|Δx|, |Δy|) lattice points if P is left out and Q kept. Summing over all edges counts every boundary point once: B = Σ gcd(|Δx|, |Δy|).
3. From 2A = 2I + B − 2: I = (T − B + 2) / 2.
4. Print I and B.

Sample 1: the triangle (0, 0), (4, 0), (0, 4) has T = 16 and B = 4 + 4 + 4 = 12, so I = (16 − 12 + 2) / 2 = 3: the points (1, 1), (1, 2) and (2, 1).

## Why it works
Along an edge with steps Δx and Δy, the lattice points are at fractions k/g of the way, where g = gcd(|Δx|, |Δy|) and k = 0..g: g + 1 points, g of them once the start is left out. Pick's theorem holds for every simple lattice polygon (prove it for rectangles and right triangles, then glue polygons together; both sides add up the same way).

## Complexity
O(n log C) time.

## Pitfalls
- Use |Δx| and |Δy|; gcd of a negative number is not what you want in every language.
- T − B + 2 is always even, so the division is exact; never divide in floating point.
- Pick's theorem needs whole-number corners and a simple polygon (no holes, no crossings).
