## Intuition
To read bits i to j, first slide them down to the bottom (shift right by i), then throw away everything above them with a mask of j − i + 1 ones.

## Approach
Answer = `(n >> i) & ((1 << (j - i + 1)) - 1)`.

## Complexity
$O(1)$ per query.

## Pitfalls
- Build the mask in 64 bits.
