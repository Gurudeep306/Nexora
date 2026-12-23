## Intuition
Let s₀ = 0 and sᵢ = a₁ + … + aᵢ. The sum of a run aₗ … aᵣ is sᵣ − sₗ₋₁, and it is divisible by n exactly when sᵣ and sₗ₋₁ leave the same remainder mod n. There are n + 1 prefix sums but only n remainders, so two must collide: a run always exists.

## Approach
Keep `seen[r]` = the index of the prefix sum with remainder r (or −1). Put `seen[0] = 0` for the empty prefix. For i = 1 … n, add aᵢ, take r = s mod n; if `seen[r]` is set, print `seen[r] + 1` and i; otherwise store i.

## Why it works
The first i whose remainder was seen before is the smallest right end r. Before i all remainders were different, so exactly one earlier prefix shares the remainder: l is unique.

## Complexity
Time $O(n)$, space $O(n)$ for `seen`.

## Pitfalls
- Remember the empty prefix (`seen[0] = 0`): a prefix that is itself divisible by n gives l = 1.
- The sums reach 2·10¹⁴: use 64-bit integers (or keep only `s % n`).
