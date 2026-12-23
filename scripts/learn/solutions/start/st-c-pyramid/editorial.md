## Intuition
Write each row as a formula: row $i$ is $n - i$ spaces, then $2i - 1$ stars.

## Approach
For $i = 1..n$: print $n - i$ spaces, $2i - 1$ stars and a line break. n = 4 gives rows of 1, 3, 5, 7 stars after 3, 2, 1, 0 spaces.

## Why it works
The last row is $2n - 1$ wide. Row $i$ leaves $(2n-1) - (2i-1) = 2(n-i)$ columns, $n - i$ on each side, so the left padding centres it.

## Complexity
$O(n^2)$ characters.

## Pitfalls
- Don't print the right-side spaces; this problem asks for none after the stars.
- Check row 1 (one star after $n - 1$ spaces) and row n (no spaces).
