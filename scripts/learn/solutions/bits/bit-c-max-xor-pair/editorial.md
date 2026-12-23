## Intuition
A higher bit outweighs all the lower ones together, so decide the answer greedily from bit 29 down: make each bit 1 if any pair allows it, given the bits already fixed.

## Approach (binary trie)
Insert every number into a trie of its 30 bits, top bit first. For each number v, walk down the trie and at each level prefer the child with the opposite bit (that makes the XOR bit 1); take the other child only when it is missing. The best of these walks is the answer.

## Why it works
At each level, choosing the opposite bit gives a 1 in a higher place than anything the lower levels can make up, so the greedy choice is never worse.

## Complexity
$O(30 \cdot n)$ time, $O(30 \cdot n)$ memory for the trie.

## Pitfalls
- A prefix-set method also works: for each bit, keep the set of prefixes and ask whether some prefix p has p XOR (best | bit) in the set.
