## Intuition
Counting is easy: a map from value to count, then one lookup per query. The danger is the **hash function**. Many standard integer hashes are the identity (h(x) = x), and the table takes x mod (bucket count). If an attacker knows the bucket count is the prime 107 897, they send only multiples of it: every key lands in bucket 0, and each lookup scans a long chain. That turns O(n) into O(n²).

## Approach
Use a hash the attacker cannot predict: mix the key with a random seed chosen when the program starts (splitmix64 is the usual choice), then count and answer. Alternatives that are always safe: sort the values and answer each query with two binary searches, or use a balanced tree map.

## Why it works
With a seeded, well-mixed hash, the attacker's keys are spread like random keys, so the expected chain length stays O(1) whatever the input.

## Complexity
O(n + q) expected with a seeded hash; O((n + q) log n) with sorting.

## Pitfalls
- `unordered_map<long long, int>` with the default hash in C++ is the classic victim of these tests on Codeforces.
- Values reach 10¹⁸: in JavaScript they do not fit in a double exactly; keep them as strings or BigInt.
- Java's `HashMap` turns long chains into trees, so it degrades to O(log n), not O(n); Python randomises string hashes but not integer hashes.
