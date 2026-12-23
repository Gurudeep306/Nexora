## Intuition
A person's wait is the sum of the service times of everyone ahead. A long job early in the queue delays everyone behind it, so short jobs should go first.

## Approach
Sort the times ascending. Walk with a clock: each person waits `clock`, then `clock += d`.

Example `6 2 8 1 4` → `1 2 4 6 8`: waits 0, 1, 3, 7, 13 → **24**.

## Why it works
If a longer job a sits right before a shorter job b, swapping them changes only their two waits: b waits a less, a waits b more. The total drops by a − b > 0. So any order with such a pair is not optimal, and the only order without one is ascending. (The lesson's animation runs exactly these swaps.)

## Complexity
$O(n \log n)$.

## Pitfalls
- The total can reach about 2·10⁵ · 2·10¹¹: use 64-bit.
- The first person waits 0, not d₁.
