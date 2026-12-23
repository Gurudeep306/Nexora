## Intuition
In a circle, the first and last houses are neighbours, so at most one of them is robbed. That leaves two cases, and each is a plain line: either the first house is not robbed (solve houses 2 … n) or the last is not (solve houses 1 … n − 1).

## Approach
Write the line solver from "Robbing a street". Answer `max(line(a[2..n]), line(a[1..n−1]))`. With a single house, the answer is that house.

2 3 2: line(3 2) = 3, line(2 3) = 3, answer 3 (robbing both 2s would wake the neighbours).

## Why it works
Every valid plan leaves out the first or the last house (or both), so it is a valid plan for at least one of the two lines; and every plan for either line is valid in the circle, because the line removes exactly the one forbidden pair. So the best of the two lines is the best in the circle.

## Complexity
$O(n)$ time, $O(1)$ extra memory.

## Pitfalls
- n = 1 is special: both lines would be empty, but the single house can be robbed.
- Don't try to add a "first house taken" flag to one pass unless you track it carefully; two runs are simpler.
