## Intuition
A substring has equal a, b and c counts when both differences, count_a − count_b and count_b − count_c, are the same at its two ends. So the "state" at each position is a pair, and we want the farthest two positions with the same pair.

## Approach
Walk the string keeping the three counts. The key is (a − b, b − c). Remember the first position of each key, with key (0, 0) at position −1. When a key repeats, the substring between has length j − first[key]; keep the maximum.

For "abacabcbc": the whole string has a = 3, b = 3, c = 3, so the key at the end equals the starting (0, 0): length 9.

## Why it works
Between positions i < j the counts grow by Δa, Δb, Δc. Equal keys mean Δa − Δb = 0 and Δb − Δc = 0, i.e. Δa = Δb = Δc. The earliest position with the key gives the longest such substring ending at j.

## Complexity
O(n) expected with a hash map, O(n) memory. Each difference lies in [−n, n], so a pair can be packed into one 64-bit number.

## Pitfalls
- Using only a − b misses c entirely: "ab" has a = b but no c.
- Start with the key (0, 0) at position −1.
