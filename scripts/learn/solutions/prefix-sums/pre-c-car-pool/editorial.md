## Intuition
Each trip adds p passengers to every stop from `from` up to `to − 1`. Many range additions, one final scan: a difference array.

## Approach
D[from] += p and D[to] −= p for each trip. A running sum of D gives the passengers in the car between each stop and the next; if it ever exceeds c, print NO.

For trips (2, 1, 5) and (3, 3, 7) with c = 4: D[1] = +2, D[3] = +3, D[5] = −2, D[7] = −3; running loads 0, 2, 2, 5 at stop 3 > 4: NO. With c = 5 it fits.

## Why it works
After the running sum reaches stop s, it equals the sum of p over trips with from ≤ s < to: each trip contributes +p from its pick-up and cancels at its drop-off. Those are exactly the people in the car leaving stop s.

## Complexity
O(n + S) with S = 1001 stops, O(S) memory.

## Pitfalls
- Passengers leave at `to`, so the −p goes at D[to], not D[to + 1].
- Adding p to every stop of every trip is O(n · S) = 10⁸: too slow in most languages.
