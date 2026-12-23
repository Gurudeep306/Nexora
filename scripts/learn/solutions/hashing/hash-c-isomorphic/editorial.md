## Intuition
Replace each letter by **the order in which it first appeared**: "paper" → 0 1 0 2 3, "title" → 0 1 0 2 3. Two strings have the same shape exactly when these shape keys are equal.

## Approach
Compute the shape of each string with a map `first[letter] = number of distinct letters seen before it`, then compare. Different lengths answer NO at once.

Equivalent: keep two maps s→t and t→s and check both stay consistent.

## Why it works
Equal shapes mean position i of both strings holds the k-th new letter of its string, so mapping the k-th letter of s to the k-th letter of t is one-to-one and turns s into t. If the shapes differ at some first position, either a letter would need two images or two letters one image.

## Complexity
O(n) time, O(26) memory.

## Pitfalls
- Checking only the s→t direction: "ab" → "aa" maps a→a, b→a, which is not one-to-one.
- "badc" and "baba": b→b, a→a, d→b clashes with b→b in the reverse direction.
