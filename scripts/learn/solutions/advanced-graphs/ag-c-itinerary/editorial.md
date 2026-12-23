## Intuition
Using every ticket once is an Euler path in a directed graph. Hierholzer's walk builds it in O(m), and if each stop always takes its smallest unused ticket, the route it writes is the smallest one stop by stop.

## Approach
Check degrees: every stop needs out = in, except possibly one start with out − in = 1 and one end with in − out = 1. Pick the start the statement asks for. Sort each stop's tickets by destination. Walk with a stack: if the top stop has an unused ticket, take the smallest and push its end; otherwise pop the stop onto the path. Reverse the path. If it has fewer than m + 1 stops, some tickets were unreachable: IMPOSSIBLE.

## Why it works
A stop is popped only when it has no unused tickets, so it is the end of everything still to be walked from there; reading the pops backwards gives a valid route, with every later loop spliced in where the walk passed. Taking the smallest ticket first means that whenever the walk could choose, it chose the smallest stop that still lets every ticket be used: a choice that strands tickets is popped and ends up later in the route.

## Complexity
$O(n + m \log m)$ time for the sort, $O(n + m)$ memory.

## Pitfalls
- The degree test alone is not enough: tickets in a separate piece make the walk too short.
- A recursive walk can be 2 · 10⁵ deep; use an explicit stack.
- The same ticket can appear twice; keep both.
