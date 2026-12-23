## Intuition
A shopkeeper reaches for the biggest note that still fits, again and again. For Indian notes that habit is exactly right, and it can be done with division instead of one note at a time (A can be 10¹²).

## Approach
For each note value from 2000 down to 1: take `A / note` notes of it, and keep `A % note`.

Example ₹2789: 1 × 2000 (789 left), 1 × 500 (289), 1 × 200 (89), 1 × 50 (39), 1 × 20 (19), 1 × 10 (9), 1 × 5 (4), 2 × 2 (0): **9 notes**.

## Why it works
In an optimal payment the notes smaller than any value v always add up to less than v (for example, at most one 1, two 2s and never 2 + 2 + 1, since a 5 would be better). So if A ≥ v, an optimal payment must contain a note of value v, which is the greedy choice. Repeating the argument on what is left proves the whole greedy payment optimal. (The reference checks greedy against a full DP for every amount up to 3000.)

## Complexity
10 divisions: $O(1)$ time and space.

## Pitfalls
- A goes up to 10¹², so use 64-bit integers (`long long`, `long`).
- Taking one note per loop step is too slow for large A; divide.
