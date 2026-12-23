## Intuition
Make each number 0 to 6 a dot and each domino a line between its two numbers (a double is a loop). Laying all dominoes in one line, touching halves equal, is walking every line exactly once: an Euler path.

## Approach
Count, for each number, how many domino halves show it (a double adds 2), and join the two numbers of each domino in a union-find. The answer is YES when the numbers that appear are all in one group and at most two of them have an odd count.

## Why it works
In the line, every number shown in the middle appears on two touching halves, so each number's count is even except at the two ends. Conversely, when the counts and the joining are right, Hierholzer's walk lays out every domino. Turning a domino around is walking its line in the other direction.

## Complexity
$O(k)$ time, $O(1)$ extra memory.

## Pitfalls
- A double (like 5 5) adds 2 to its number, not 1.
- Numbers that never appear do not need to be joined.
