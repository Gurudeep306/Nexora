## Intuition
Write the first rows by hand and count: row 1 has n − 1 spaces and 1 star, row 2 has n − 2 spaces and 3 stars. Each row loses one space and gains two stars. Once the two counts are written as formulas, the code is two loops.

## Approach
For i from 1 to n: print n − i spaces, then 2i − 1 stars, then a newline.

## Why it works
Row i is centred because its stars span columns n − i to n + i − 2, which is symmetric around column n − 1, the middle of the widest row (2n − 1 characters).

## Complexity
O(n²) characters printed, which is the size of the output; no faster method exists.

## Pitfalls
- Spaces after the last star: the judge may compare lines exactly. Print nothing after the stars.
- Starting i at 0 shifts both formulas: check row 1 by hand.
