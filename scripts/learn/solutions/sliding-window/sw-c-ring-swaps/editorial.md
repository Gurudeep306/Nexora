## Intuition
Say there are m ones. When they are grouped, they fill some block of m seats in a row on the ring. To fill a chosen block, every zero inside it must swap with a one from outside, and one swap fixes one zero. So the cost of a block is the number of zeros in it, and the answer is the block with the fewest zeros.

## Approach
Count m. If m = 0 the answer is 0. Otherwise slide a window of size m round the ring: start at seats 0..m − 1, then for each start s = 1 … n − 1 add seat (s + m − 1) mod n and remove seat s − 1, tracking the number of zeros. Print the minimum.

For 1 0 1 0 0 1 1 0 1 (m = 5): the block starting at seat 5 (seats 5, 6, 7, 8, 0) holds one zero, so 1 swap.

## Why it works
Each swap can bring at most one 1 into the block (and one 0 out), so a block with z zeros needs at least z swaps; z swaps also suffice, pairing each zero inside with a one outside (there are exactly z such ones). Every block of m consecutive seats on the ring is one of the n starting positions.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Forgetting the wrap-around misses blocks such as seats n − 2, n − 1, 0.
- m = n or m = 0: no swaps are needed; make sure the loop handles them.
