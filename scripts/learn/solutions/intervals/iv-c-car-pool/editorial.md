## Intuition
Adding p to every stop of every trip can cost 10⁶ steps per trip. But a trip only changes the load in two places: it rises by p at a and falls by p at b. Record those two changes, then one running sum gives the load at every stop.

## Approach
Make a difference array d over the stops. For each trip (p, a, b): d[a] += p and d[b] −= p. Then walk x from 0 up to the last stop with load += d[x]. If the load ever exceeds the capacity, print NO; otherwise YES.

For trips (2, 1, 5) and (3, 3, 7) with capacity 4: d[1] = 2, d[3] = 3, d[5] = −2, d[7] = −3. The loads are 0, 2, 2, 5, … and 5 > 4: NO. With capacity 5 the loads stay at most 5: YES.

## Why it works
The running sum at x adds p for every trip with a ≤ x, and takes it away again for every trip with b ≤ x. So it counts exactly the trips with a ≤ x < b: the people in the car between stop x and the next one.

## Complexity
O(n + S) for S = the largest stop, O(S) memory.

## Pitfalls
- People leave at b, so subtract at b, not at b + 1.
- The load can reach 2·10⁸; 32-bit is enough, but 64-bit is safer if limits grow.
