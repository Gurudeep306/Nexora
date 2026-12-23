## Intuition
P[j] − P[i] is divisible by k exactly when P[i] and P[j] leave the same remainder mod k. So group the prefix sums by remainder and count equal pairs.

## Approach
Keep a count per remainder, starting with remainder 0 seen once. For each new prefix, take r = ((p mod k) + k) mod k, add `count[r]` to the answer, then increase `count[r]`.

For 4 5 0 −2 −3 1 with k = 5: remainders 0 4 4 4 2 4 0: remainder 4 four times (6 pairs), 0 twice (1 pair): 7.

## Why it works
(P[j] − P[i]) mod k = 0 ⇔ P[i] ≡ P[j] (mod k). Each subarray is one pair i < j, counted once at its right end.

## Complexity
O(n) expected with a hash map (k can be 10⁹, so not an array), or O(n log n) by sorting the n + 1 remainders. O(n) memory.

## Pitfalls
- In C++, Java, JavaScript and C, −7 % 5 is −2, not 3. Normalise with ((p % k) + k) % k, or −2 and 3 land in different groups.
- Two prefixes may both be 0 mod k without being equal: compare remainders, not sums.
- 64-bit count.
