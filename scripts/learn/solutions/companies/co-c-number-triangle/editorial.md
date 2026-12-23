## Intuition
Row i is the numbers 1 to i. One loop picks the row, a second loop writes its numbers.

## Approach
For i from 1 to n: print 1, 2, …, i with a single space between them, then a newline.

## Why it works
The inner loop runs exactly i times for row i and prints its counter, so row i holds 1..i.

## Complexity
O(n²) numbers printed, the size of the output.

## Pitfalls
- A space after the last number: join with spaces, or print the space before every number except the first.
