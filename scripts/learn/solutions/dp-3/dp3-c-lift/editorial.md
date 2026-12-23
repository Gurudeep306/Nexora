## Intuition
If we fix the order in which people board, the trips are filled greedily: the next person joins the current trip if they fit, otherwise starts a new one. So the problem is choosing the best order, and an order is built one person at a time. For a set of people already sent up, what matters is how many trips were used and how full the last trip is: fewer trips is better, and with equal trips a lighter last trip is better.

## Approach
`best[S]` = the best (trips, weight in the last trip) after sending up exactly the people in S, compared as pairs (fewer trips first, then a smaller last load).
- `best[∅] = (1, 0)`: one empty trip is open.
- For each S and each person i in S, take `(r, w) = best[S − {i}]`: if `w + weight[i] ≤ X` the candidate is `(r, w + weight[i])`, otherwise `(r + 1, weight[i])`. Keep the smallest candidate.
- Answer: the trips of `best[everyone]`.

## Why it works
A state with fewer trips is never worse: it can always open a new trip and match the other. With equal trips, a lighter last trip can fit everything the heavier one can. So the smallest pair dominates all others for the same set, and keeping only it is safe.

## Complexity
$O(2^n \cdot n)$ time and $O(2^n)$ memory: about 10⁶ steps for n = 16.

## Pitfalls
- Comparing only the number of trips loses the information about the last trip.
- Weights reach 10⁹ and X too: a load plus a weight can pass 2³¹, so use 64-bit integers.
