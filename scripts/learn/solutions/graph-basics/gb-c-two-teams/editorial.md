## Intuition
This is the two-colouring from "Two sides?", but now you print the colours. In each connected group the colours are forced once you fix one student, so the rule "the smallest student of each group is on team 1" makes the answer unique. Scanning students in increasing order and starting a BFS at each uncoloured one does exactly that: the first student you meet in a group is its smallest.

## Approach
For s = 1 … n, if s has no team yet, put s on team 1 and BFS, giving each newly reached friend the other team. If a friend pair ever lands on the same team, print `IMPOSSIBLE`. Otherwise print the teams.

## Why it works
Within a group, every student's team is fixed by the parity of their distance from the starting student, so there is exactly one valid split once the starter's team is chosen. Starting each BFS at the smallest uncoloured student puts the smallest student of each group on team 1, as required. A clash means an odd cycle of friends, which no split can satisfy.

## Complexity
$O(n + m)$.

## Pitfalls
- Starting BFS from an arbitrary student of each group: the output is valid but not the required unique one.
- Printing partial colours before discovering the clash: check the whole graph first, then print.
- A student with no friends forms a group alone and goes to team 1.
