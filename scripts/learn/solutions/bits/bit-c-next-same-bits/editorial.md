## Intuition
To get the next larger number with the same count of ones, move the lowest block of ones: its top 1 steps up one place, and the rest of the block drops to the very bottom.

## Approach (Gosper’s hack)
- c = x & −x, the lowest 1 bit.
- r = x + c. Adding c carries through the lowest block of ones and sets the bit just above it.
- (r XOR x) marks the block plus that new bit; shifting it right by 2 and dividing by c slides the leftover ones to the bottom.
- Answer = (((r XOR x) &gt;&gt; 2) / c) | r.

## Why it works
r keeps all bits above the block, sets the next bit, and clears the block. The block had k ones; r gained one, so k − 1 ones must come back. r XOR x has k + 1 ones; dividing by c lines them up at bit 0 and the shift by 2 drops two of them, giving exactly k − 1 ones in the lowest places, which is the smallest way to place them.

## Complexity
$O(1)$.

## Pitfalls
- Use unsigned or 64-bit integers; it is used to step through all k-subsets of n items in increasing order.
