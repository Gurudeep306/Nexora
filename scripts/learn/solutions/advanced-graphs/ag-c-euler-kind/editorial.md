## Intuition
Every time the pen passes through a dot it uses two lines, one in and one out. So a dot with an odd number of lines must be where the drawing starts or ends. A drawing has two ends, so at most two odd dots are allowed, and all lines must be in one piece.

## Approach
Count each dot's degree and join the two ends of every line in a union-find. If the dots that have lines are not all in one group, print none. Otherwise count the odd dots: 0 means circuit, 2 means path, anything else means none.

## Why it works
The degree argument shows the conditions are needed. They are also enough: Hierholzer's walk builds the drawing whenever they hold (Euler, 1736; Hierholzer, 1873).

## Complexity
$O(n + m\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Dots with no lines must be ignored when checking that everything is in one piece.
- The number of odd dots is always even, so "1 odd dot" never happens; 4 or more means none.
