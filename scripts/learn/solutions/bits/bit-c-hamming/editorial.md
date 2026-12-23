## Intuition
a XOR b has a 1 exactly where a and b differ. So the Hamming distance is the number of 1 bits of a XOR b.

## Approach
Compute x = a ^ b, then count its 1 bits with Kernighan’s loop (or a built-in).

## Complexity
$O(\text{differing bits})$ per pair.
