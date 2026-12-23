## Intuition
The lot never needs to know **which** space a car is in, only how many spaces of each type are used. Three counters are the whole design.

## Approach
Keep `cap[3]` and `used[3]`.
- `park t`: if `used[t] < cap[t]`, add one and print `true`; else `false`.
- `leave t`: if `used[t] > 0`, subtract one and print `true`; else `false`.

## Why it works
Cars of different types never share spaces, so the three types are independent counters, each between 0 and its capacity. Every operation keeps that range and refuses anything that would leave it.

## Complexity
$O(1)$ per operation and $O(1)$ memory.

## Pitfalls
- A type can have 0 spaces: every `park` of it is `false`.
- `leave` with no car of that type parked is `false` and must not push the counter below zero.
- Capacities go up to $10^9$: they still fit in a 32-bit int, but sums would not.
