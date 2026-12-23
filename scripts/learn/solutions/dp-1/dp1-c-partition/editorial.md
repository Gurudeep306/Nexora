## Intuition
If the two groups have equal sums, each is half the total. So the question is: can some subset make exactly total / 2? Then the rest is the other half. An odd total is impossible straight away.

## Approach
total = sum. If odd, NO. Otherwise run subset sum for t = total / 2 (`can[s] |= can[s − x]`, s downward) and print YES if `can[t]`.

1 5 11 5: total 22, half 11, reachable (11, or 1 + 5 + 5). YES.

## Why it works
A split into two equal groups is the same as one subset with sum total / 2: its complement automatically has the other half. Subset sum decides exactly that.

## Complexity
$O(n \cdot \text{total})$ time, at most 200 · 10 000 here; $O(\text{total})$ memory.

## Pitfalls
- Check parity first.
- A single number can never be split (its half is not reachable unless it is 0, which cannot happen here).
