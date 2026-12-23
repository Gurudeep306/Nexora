## Intuition
Work **backwards** from city n: `best[u]` is the most flights on a route from u to n, or "none" if n can't be reached from u. Then walk forward from city 1, each time taking the smallest next city that keeps the route longest. Choosing greedily from the front gives the smallest route in dictionary order.

## Approach
Get a topological order. Set `best[n] = 0` and every other city to -1 (no route). Walk the order backwards: for each u ≠ n, `best[u] = max(best[v] + 1)` over arrows `u → v` with `best[v] ≥ 0`. If `best[1] = -1`, print IMPOSSIBLE. Otherwise start at 1 and repeatedly move to the smallest neighbour v with `best[v] = best[u] − 1` until you reach n.

## Why it works
In reverse topological order, every city u points to is final before u, so `best[u]` is the true longest distance to n. A neighbour with `best[v] = best[u] − 1` continues some longest route, and one always exists. A smaller city in the first position beats anything later, so picking the smallest valid next city at every step gives the dictionary-smallest longest route. Computing distances **to** n (not from 1) is what makes the forward greedy possible: it tells us which choices still lead to a longest route.

## Complexity
$O(n + m \log m)$ with sorting the neighbour lists (or $O(n + m)$ scanning for the minimum).

## Pitfalls
- Computing longest distances from city 1 and tracing back parents: that gives a longest route, but not the smallest one.
- Allowing routes that go past n or never reach it: only cities with `best ≥ 0` may be used.
- Printing flights instead of cities: the count is the number of cities.
