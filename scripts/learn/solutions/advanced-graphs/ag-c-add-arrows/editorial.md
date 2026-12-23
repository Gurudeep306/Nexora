## Intuition
Shrink every strongly connected component to one dot. The result has no cycles. A group with no flight in (a source) needs a new flight in; a group with no flight out (a sink) needs a new flight out. One new flight can serve one source and one sink at once.

## Approach
Label components with Tarjan. If there is only one, print 0. Otherwise mark, for every flight u → v between different components, hasOut[comp[u]] and hasIn[comp[v]]. Print max(number of components without in, number without out).

## Why it works
Each source needs at least one new flight ending in it and each sink one starting in it, so at least max(sources, sinks) flights. Joining the sinks to the sources in a ring (with care about which sink reaches which source) always achieves it (Eswaran and Tarjan, 1976).

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- One component needs 0 flights, though it is both a source and a sink.
- Flights inside a component do not count as in or out.
