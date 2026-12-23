## Intuition
A heap never needs pointers: the position of a node alone says where its family lives. Children of k are 2k + 1 and 2k + 2, its parent is ⌊(k − 1) / 2⌋, and row r holds the indices 2ʳ − 1 … 2ʳ⁺¹ − 2. None of that depends on the values, so it works even for a heap of 10¹⁸ entries that could never be stored.

## Approach
For each k:
1. parent = (k − 1) / 2, or −1 when k = 0.
2. left = 2k + 1 and right = 2k + 2, each replaced by −1 when it is not below n.
3. level = the number of bits of k + 1 (row r starts at 2ʳ − 1, so k + 1 lies in [2ʳ, 2ʳ⁺¹)).

For n = 10 and k = 4: parent 1, children 9 and 10 → 9 and −1, level 3 (k + 1 = 5 = 101₂ has 3 bits).

## Why it works
Row r (counting from 0) holds 2ʳ nodes, so it starts at 1 + 2 + … + 2ʳ⁻¹ = 2ʳ − 1. The j-th node of row r has index 2ʳ − 1 + j and its children are the (2j)-th and (2j + 1)-th nodes of row r + 1, at 2ʳ⁺¹ − 1 + 2j = 2k + 1 and 2k + 2. The parent formula inverts both. The level is r + 1, the bit length of k + 1.

## Complexity
O(1) per query (O(log k) if bit length is counted bit by bit).

## Pitfalls
- 2k + 2 can reach 2·10¹⁸: it still fits in a signed 64-bit integer (limit about 9.2·10¹⁸), but not in 32 bits.
- In JavaScript, numbers lose precision above 2⁵³: use BigInt.
- (k − 1) / 2 for k = 0 is not −1 in every language (C truncates toward zero): handle the root separately.
