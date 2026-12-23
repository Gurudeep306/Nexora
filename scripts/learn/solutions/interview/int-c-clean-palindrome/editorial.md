## Intuition
Building a cleaned copy and comparing it with its reverse works but uses O(n) memory. Two pointers do it in place: one from each end, each skipping what is not a letter or digit, comparing case-insensitively as they meet in the middle.

## Approach
`i = 0`, `j = n − 1`. While i < j: move i right past non-alphanumerics, move j left past them; if i < j and the lowercased characters differ, print `NO`; otherwise step both inwards. Print `YES` at the end.

Example: `Never odd or even.` → `neveroddoreven` reads the same both ways: `YES`.

## Why it works
The pointers always stand on the k-th alphanumeric from the left and the k-th from the right, so the loop compares exactly the pairs a palindrome check on the cleaned string would compare.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Read the **whole line**, spaces included; reading one word loses the rest.
- Digits count and are not changed by lowercasing: `0P` is `NO`.
- A line with no letters or digits is `YES`.
