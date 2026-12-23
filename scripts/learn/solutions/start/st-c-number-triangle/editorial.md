## Intuition
The same triangle as with stars, but row $i$ prints the numbers $1..i$, so the inner loop's counter is what you print.

## Approach
For $i = 1..n$: print $1, 2, \dots, i$ separated by single spaces, then a line break.

## Why it works
The inner loop runs $j = 1..i$ and prints $j$ each time, which is exactly row $i$.

## Complexity
$O(n^2)$ numbers.

## Pitfalls
- No space before the first number or after the last (judges usually ignore a trailing space, but don't rely on it).
- Printing $i$ instead of $j$ gives 1, 2 2, 3 3 3, …
