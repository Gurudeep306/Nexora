## Intuition
Putting every piece of length $k$ into a set of strings costs $O(nk)$ time and memory: $4 \cdot 10^{10}$ letters when $n = 2 \cdot 10^5$ and $k = n/2$. Instead, turn each piece into a fixed-size number with a rolling hash (Rabin–Karp) and count different numbers.

## Approach
1. Compute the hash of the first window, then roll: drop the left letter, multiply by the base, add the new letter. Every window's hash costs $O(1)$.
2. Use two moduli and combine the two hashes into one key, $h_1 \cdot M_2 + h_2$.
3. Count different keys (sort and count changes, or use a hash set).

Example `abab`, $k = 2$: the windows `ab`, `ba`, `ab` give two different keys.

## Why it works
Equal pieces give equal keys, so the count is never too high. Two different pieces share a key only if both hashes collide; with two primes near $6.7 \cdot 10^7$ the chance for one pair is about $k^2 / (M_1 M_2)$ for random bases, and over all pairs it stays tiny for these sizes.

## Complexity
$O(n \log n)$ with sorting ($O(n)$ expected with a hash set), $O(n)$ memory.

## Pitfalls
- Precompute $B^{k-1}$ (or use prefix hashes) for the roll.
- Keep values non-negative after the subtraction.
- A single 32-bit hash is not enough: with $2 \cdot 10^5$ windows, collisions are likely (birthday paradox).
