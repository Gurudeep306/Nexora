## Intuition
Hand out partners one student at a time. When a student's mentor is already taken, do not give up: ask that mentor's student to move to another mentor they like, who may in turn push someone else along. Such a chain that ends at a free mentor is an augmenting path, and following it adds one pair.

## Approach
Kuhn's algorithm: for each student u, run a DFS that tries u's mentors in turn. A mentor v not yet seen in this search is taken if it is free, or if its current student can be moved (recursively). Each mentor is visited at most once per search, so a search costs O(m). Count the students who found someone.

## Why it works
Berge's theorem: a matching is maximum exactly when no augmenting path exists. Each search finds an augmenting path from u if one exists among the nodes not yet blocked, and a student who fails once can never succeed later, because later moves only make mentors busier along alternating paths that u could not use anyway.

## Complexity
$O(L \cdot m)$ time, $O(L + R + m)$ memory.

## Pitfalls
- Reset the "seen" marks for every new student (a time stamp does this in O(1)).
- A greedy "take any free mentor" without moving people can be far from the best.
