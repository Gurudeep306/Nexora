## Intuition
Picture the pumps the truck has used as a queue: it drives forward, adding pumps at the back. If the tank goes negative, no pump in the queue can be the start: each of them reaches this point with no more fuel than the first one did. So empty the queue and try again from the next pump.

## Approach
If the total gas is less than the total cost, print −1. Otherwise walk the pumps once with `tank = 0` and `start = 0`: add `gas[i] − cost[i]` to the tank; if it drops below 0, set `start = i + 1` and `tank = 0`. Print `start`.

## Why it works
Starting at `start` with an empty tank, every earlier stop on the way left a tank ≥ 0. Starting at any later pump j in that stretch drops that non-negative amount, so it fails at i too. So every pump up to i is ruled out. The last `start` reaches the end of the array, and because the total is ≥ 0, the fuel it carries is enough to cover the part before it. The reset only happens on a strict drop below zero, so no earlier valid start is skipped: this is the smallest one.

## Complexity
One pass: $O(n)$ time and $O(1)$ memory.

## Pitfalls
- Check the totals first: if gas < cost overall, no start works.
- Trying every start and driving round is $O(n^2)$.
