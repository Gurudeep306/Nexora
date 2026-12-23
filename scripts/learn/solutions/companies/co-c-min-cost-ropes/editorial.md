## Intuition
A rope's length is paid again every time the rope it belongs to is joined later. So long ropes should be joined as late as possible: always join the two shortest ropes. A min-heap hands them out.

## Approach
Push all lengths into a min-heap. While more than one rope remains: pop the two smallest a and b, add a + b to the cost, push a + b back.

Example: `4 3 2 6` → 2+3 = 5, 4+5 = 9, 6+9 = 15 → 29.

## Why it works
This is Huffman's construction: the cost is the sum of length × number of joins it goes through, and the classic exchange argument shows that the two shortest ropes can always be the first pair of an optimal plan.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- Sorting once and joining left to right is wrong: the joined rope may be longer than the next unjoined ones.
- The cost reaches about 4·10¹²: use 64-bit.
- In C there is no heap in the library: write sift-up and sift-down.
