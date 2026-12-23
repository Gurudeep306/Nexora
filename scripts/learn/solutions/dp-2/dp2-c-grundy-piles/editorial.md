## Intuition
With several piles, "winning or losing" per pile is not enough: two winning piles together can be losing. The Sprague–Grundy theorem gives each pile size a number g that behaves exactly like a Nim heap of that size. Piles played side by side combine by XOR.

## Approach
`g[0] = 0`. For x = 1 … max pile: `g[x]` = mex of `{ g[x − m] : m in S, m ≤ x }`, the smallest non-negative integer not in that set. XOR `g` over all piles; print First if the result is not 0, else Second.

Moves 1 2, piles 4 and 5: g = 0 1 2 0 1 2, so g[4] ⊕ g[5] = 1 ⊕ 2 = 3: First.

## Why it works
From a position with Grundy value g you can move to every smaller value (that is what mex means) but never to g itself, just like a Nim heap of size g. For a sum of games, the XOR is 0 exactly when every move makes it non-zero and from non-zero some move makes it 0, which is the Nim strategy. So XOR = 0 means the mover loses.

## Complexity
$O(N \cdot |S|)$ for the table (N = largest pile), plus $O(k)$ for the XOR.

## Pitfalls
- Adding the values, or counting winning piles, is wrong: use XOR.
- The mex only needs to look at |S| values, so it is at most |S|.
