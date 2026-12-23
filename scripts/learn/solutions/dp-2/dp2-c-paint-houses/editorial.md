## Intuition
The only rule links each house to the one before it, and only through its colour. So the state after house i is just "which colour it got": three numbers, the cheapest way to paint houses 1 … i ending in red, green or blue.

## Approach
Start with house 1's three costs. For each next house: `R' = r + min(G, B)`, `G' = g + min(R, B)`, `B' = b + min(R, G)`. Print the smallest of the three at the end.

17 2 17 / 16 16 5 / 14 3 19: green, blue, green = 2 + 5 + 3 = 10.

## Why it works
Any painting of the first i houses that ends in red continues a painting of the first i − 1 houses that ends in green or blue, and the cheapest of those is what we keep. The three states cover every painting, so nothing better is missed.

## Complexity
$O(n)$ time, $O(1)$ memory. With c colours it is $O(n \cdot c)$ if you keep the smallest and second smallest of the previous row.

## Pitfalls
- Greedy "cheapest colour that differs from the last" fails: with costs 1 2 100 and then 1 100 100, it paints red (1) and then must pay 100; green (2) then red (1) costs 3.
- Update all three from the **previous** values.
