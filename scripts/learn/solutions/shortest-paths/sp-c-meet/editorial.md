## Intuition
If the friends meet in town v, the meeting happens when the slower one arrives: `max(dₐ(v), d_b(v))`. Each of those is an ordinary shortest distance. So compute both distance tables with one Dijkstra each, then pick the town that minimises the maximum.

## Approach
Run Dijkstra from a and from b. For every town v reachable from both, compute `max(da[v], db[v])` and take the minimum. Print it, or -1 if no town is reachable from both.

## Why it works
For a fixed meeting town, each friend's best plan is their shortest route there, and the meeting time is the later arrival. Trying every town covers every possible meeting place. (Meeting in the middle of a road is not allowed here, only in towns.)

## Complexity
$O((n + m) \log m)$: two Dijkstras and a scan.

## Pitfalls
- Using `da[v] + db[v]`: that is the total driving, not the waiting time.
- Meeting at the midpoint of the a–b shortest path: the middle may not be a town, and the best town might not be on that path.
- a = b: they meet at once, time 0.
