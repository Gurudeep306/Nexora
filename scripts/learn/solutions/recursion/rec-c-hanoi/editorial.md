## Intuition
To move n disks from A to C, the largest disk must move once, from A to C, and at that moment the other n − 1 disks must all sit on B. So: move n − 1 disks A → B, move the largest A → C, move the n − 1 disks B → C. The two smaller moves are the same puzzle, with the pegs renamed.

## Approach
`hanoi(n, from, via, to)`: if n = 0, do nothing. Otherwise `hanoi(n − 1, from, to, via)`, print `from to`, `hanoi(n − 1, via, from, to)`. Print 2ⁿ − 1 first.

## Why it works
The n − 1 smaller disks never land on the largest one wrongly, because the largest is at the bottom of whatever peg it is on. The number of moves satisfies M(n) = 2M(n − 1) + 1, M(0) = 0, so M(n) = 2ⁿ − 1, and no solution can do better: the largest disk needs the n − 1 others moved away and back.

## Complexity
Time $O(2^n)$, which is the size of the output; stack depth $n$.

## Pitfalls
- Buffer the output: 4095 lines printed one by one can be slow in Java or Python.
