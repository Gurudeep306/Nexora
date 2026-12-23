## Intuition
Linear probing is easy to simulate: the table is an array, and each insert walks right (wrapping around) from k mod m until it meets an empty slot.

## Approach
Fill the table with −1. For each key: p = k mod m; while slot p is taken, p = (p + 1) mod m; store the key at p. Print the table.

Sample 2 (m = 7): 3 → slot 3; 10 → 3 taken → slot 4; 17 → 3, 4 taken → 5; 4 → 4, 5 taken → 6.

## Why it works
This is the definition of linear probing. Because n ≤ m and keys are distinct, an empty slot always exists, so every walk stops.

## Complexity
Each insert walks at most m slots, so O(n · m) in the worst case (all keys in one cluster): at most 4·10⁶ steps here. On spread-out keys it is close to O(n).

## Pitfalls
- Wrap around from m − 1 to 0.
- Use −1 for "empty", not 0: 0 is a valid key.
