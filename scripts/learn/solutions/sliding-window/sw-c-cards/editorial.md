## Intuition
Whatever you take from the two ends, the cards you leave behind are n − k consecutive cards in the middle. So instead of choosing the k cards taken, choose the block of n − k cards left, and make its sum as small as possible.

## Approach
total = sum of all cards. w = n − k. If w = 0, take everything. Otherwise slide a window of size w and find its smallest sum low. Print total − low.

For 1 2 3 4 5 6 1 with k = 3: w = 4, the window sums are 10, 14, 18, 16; the smallest is 10, so the answer is 22 − 10 = 12 (take 5, 6, 1 from the right).

## Why it works
Taking i cards from the left and k − i from the right leaves exactly a[i..i + w − 1], and every block of w consecutive cards arises this way for some i. Points collected = total − (sum of the block left), so maximising one is minimising the other.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- k = n leaves an empty block: handle w = 0 separately instead of building a window of size 0.
- Trying all 2^k orders of taking cards is exponential; only the split i matters.
