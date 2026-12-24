## Intuition
Let P[i] be the XOR of the first i entries (P[0] = 0). The XOR of a[i … j − 1] is P[j] XOR P[i], because the shared prefix cancels. So the best subarray is the best pair of prefix values, and for each j we want the P[i] (i < j) that maximises P[j] XOR P[i]: the binary-trie query.

## Approach
1. Insert P[0] = 0.
2. For j = 1 … n: update P with a[j − 1], query the trie for the best partner of P, record the result, then insert P.
3. Print the largest result.

For `1 2 3 4`: prefixes 0, 1, 3, 0, 4. When P = 4 the best earlier prefix is 3 (011), giving 7 = XOR of the subarray `3 4`.

## Why it works
Every non-empty subarray is a pair i < j of prefix positions, and every query sees exactly the prefixes before it. The greedy walk finds the best partner for each P[j], so the maximum over j is the maximum over all subarrays.

## Complexity
O(n · 30) time, at most 30(n + 1) + 1 nodes.

## Pitfalls
- Insert P[0] = 0 first, or subarrays starting at index 0 are missed.
- Kadane-style "extend or restart" does not work for XOR: a bad element can be cancelled later.
