## Intuition
For each name we need "how many times so far": a map from name to count, read and then increased.

## Approach
For each name: print `count[name]` (0 if missing), then add 1 to it.

## Why it works
After processing position i, `count[name]` equals the number of occurrences among positions 0..i, so reading it before the increment gives the occurrences strictly before i.

## Complexity
O(total length of names) expected: hashing a string costs its length.

## Pitfalls
- Print before incrementing, or every answer is one too high.
- Read whole lines/tokens; names are compared exactly ("ab" ≠ "abab").
