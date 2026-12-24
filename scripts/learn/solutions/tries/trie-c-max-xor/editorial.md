## Intuition
To make x XOR y large, the highest bit matters most: a 1 in bit b is worth more than all lower bits together. Store the numbers in a binary trie, highest bit first. For each x, walk down and take the bit opposite to x's whenever that branch exists; the leaf reached is x's best partner.

## Approach
1. Insert every number as a 31-bit path.
2. For each x, walk from the root: at bit b, prefer the child for 1 − (bit b of x) and add 2^b to the result; otherwise take the other child.
3. The answer is the largest result over all x.

For `3 10 5 25 2 8`: the walk for 5 = 00101 takes 1, 1, 0 (opposite bits), then is forced to 0 and 1, reaching 25 = 11001: 5 XOR 25 = 28.

## Why it works
At each level the walk sets the current XOR bit to 1 whenever any remaining number allows it. Since 2^b > 2^b − 1 (the sum of all lower bits), no choice at a lower level can make up for a 0 at a higher one, so the greedy choice is optimal level by level.

## Complexity
O(n · 31) time and at most 31n + 1 nodes.

## Pitfalls
- Use a fixed width for every number, so equal positions are compared.
- i = j is allowed, so a single number gives 0.
