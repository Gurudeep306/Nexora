## Intuition
Now an arrow's cost depends on **when** you take it: you wait for the next train, then ride. Dijkstra still works because of one fact: arriving at a station earlier never makes you arrive anywhere later. If you are there sooner, you can always catch the same train (or an earlier one). That "earlier in, earlier out" property is all Dijkstra needs.

## Approach
Run Dijkstra on arrival times, starting with `t[1] = 0`. When you pop station u at time T, for each line u–v with ride c and period k, the next departure is `⌈T / k⌉ · k`, so the arrival is that plus c. Relax v with it. Print `t[n]` or -1.

## Why it works
The arrival function `f(T) = ⌈T/k⌉·k + c` never decreases as T grows and is always at least T. So the classic proof goes through: the earliest-popped station has the smallest possible arrival time, because any other route reaches it through a station popped later, at a time no smaller, and then through non-decreasing functions.

## Complexity
$O((n + m) \log m)$.

## Pitfalls
- Adding the average wait `k/2`, or the full period k, as a fixed cost: the wait depends on the arrival time.
- Computing the next departure as `(T / k + 1) · k`: wrong when T is already a multiple of k.
- 32-bit overflow: times reach about 10¹⁴.
