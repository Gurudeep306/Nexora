## Intuition
Dijkstra finalises cities in order of distance. A cheapest route to v ends with a flight u → v where u is finalised earlier and `d[u] + w = d[v]`. So while Dijkstra runs, every time a flight ties the best price, merge what you know about u into v: add its route count, and take the min and max of its flight counts.

## Approach
Keep `d`, `cnt`, `mn`, `mx`. Start with `d[1] = 0`, `cnt[1] = 1`, `mn[1] = mx[1] = 0`. When a city u is finalised (popped fresh for the first time), relax each flight u → v of price w:
- a better price: overwrite `d[v]`, `cnt[v] = cnt[u]`, `mn[v] = mn[u] + 1`, `mx[v] = mx[u] + 1`, push;
- an equal price: `cnt[v] += cnt[u]`, `mn[v] = min(mn[v], mn[u] + 1)`, `mx[v] = max(mx[v], mx[u] + 1)`.

Print `d[n] cnt[n] mn[n] mx[n]`.

## Why it works
Prices are at least 1, so every u with `d[u] + w = d[v]` has `d[u] < d[v]` and is finalised before v. When it is finalised, its own four values are already complete, and it passes them to v exactly once. So when v is finalised, it has merged every cheapest last flight, which is exactly the set of cheapest routes split by their last step.

## Complexity
$O((n + m) \log m)$.

## Pitfalls
- Merging from a city that is not finalised yet: its count may still grow. Use a "done" flag and relax only from finalised cities.
- Counting with zero-price flights would break the order; here prices are at least 1.
- Forgetting the modulo on the count, but not on the flight numbers.
