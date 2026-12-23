## Intuition
Ordinary Dijkstra pops each city once, because only its cheapest route matters. If we want the k cheapest routes to n, we need more: the j-th cheapest route to n is built from one of the k cheapest routes to the city before it. So let every city be popped up to k times. The i-th time city v is popped, that is its i-th cheapest route.

## Approach
Push `(0, 1)`. Pop the smallest pair `(c, u)`. If u has been popped k times already, skip it. Otherwise count the pop; if u = n, record c. Push `(c + w, v)` for every flight u → v whose v hasn't been popped k times. Stop once n has been popped k times.

## Why it works
Pops come out in non-decreasing price, like Dijkstra. Any route to v of rank at most k ends with a flight from u whose prefix route has rank at most k among routes to u (otherwise k cheaper prefixes would give k cheaper routes to v). Those prefixes are all popped, so every needed route is pushed, and the first k pops of n are the k cheapest.

## Complexity
$O(k \cdot m \log(k m))$; with k ≤ 10 that is fast.

## Pitfalls
- Keeping a `d` array and skipping "worse" routes: that throws away the second-best routes.
- Not capping pops at k: the heap can explode on graphs with cycles.
- Prices can exceed 32 bits.
