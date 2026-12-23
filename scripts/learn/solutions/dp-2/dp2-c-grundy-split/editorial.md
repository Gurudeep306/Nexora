## Intuition
A move here turns one pile into **two** piles, which then sit beside all the others. That is a sum of games again, so its Grundy value is the XOR of the two new piles' values. Each pile size gets a Grundy number from all the ways to split it, and the whole position is the XOR over the piles.

## Approach
`g[1] = g[2] = 0` (no move). For x = 3 … max pile, collect `g[a] ⊕ g[x − a]` for every a with 1 ≤ a < x − a, and set `g[x]` to the mex of that set. XOR `g` over the piles; print First if non-zero.

g[0 … 13] = 0 0 0 1 0 2 1 0 2 1 0 2 1 3; one pile of 3 → First, two piles of 3 → Second.

## Why it works
After a split, the two new piles are independent games played next to each other, so by the Sprague–Grundy theorem their combined value is the XOR of their values. A pile's value is then the mex over all the positions one move away, and the whole game is again a XOR over independent piles.

## Complexity
$O(N^2)$ to fill g up to the largest pile N ≤ 1000 (about $2.5 \cdot 10^5$ splits), then $O(k)$.

## Pitfalls
- The two parts must differ: for even x, skip a = x / 2.
- A split's value is a XOR, not a sum, and not "the mex of the two".
