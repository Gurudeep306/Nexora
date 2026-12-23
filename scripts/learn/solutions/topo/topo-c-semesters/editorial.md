## Intuition
Run Kahn's algorithm in **rounds**. Round 1 takes every course that needs nothing. Removing them frees a new batch, which is round 2, and so on. Each round is one semester, and taking every free course as early as possible can't be beaten.

## Approach
Count in-degrees and put the free courses in the current round. While the round is not empty: count it as a semester, then for every course in it lower its neighbours' in-degrees, collecting those that reach 0 into the next round. If the rounds took fewer than n courses, print -1; otherwise print the number of rounds.

## Why it works
A course in round k sits at the end of a chain of k courses, each needing the one before, so it needs at least k semesters in any plan. The rounds take each course in exactly that semester, so the number of rounds equals the longest chain of requirements, which is a lower bound for every plan, and the rounds meet it.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Counting every course removed instead of every round.
- Mixing rounds: a course freed during round k must wait for round k + 1.
- Forgetting the -1 when a cycle blocks some courses.
