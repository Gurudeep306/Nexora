## Intuition
Split the set of students into groups, each a set where everyone knows everyone. The cost of a set S depends only on S: `best[S]` = fewest groups for exactly the students in S. To fill it, pick the group of one student and solve the rest. Picking the group of the **lowest** student means each split is tried once.

## Approach
1. `ok[S]`: everyone in S is friends with everyone else. Build it from smaller sets: with i the lowest student of S and `rest = S − {i}`, `ok[S] = ok[rest] and rest ⊆ friends(i)`.
2. `best[∅] = 0`. For each S, let i be its lowest student and `rest = S − {i}`. Walk every subset `sub` of `rest` with `sub = (sub − 1) & rest`; the group is `g = sub + {i}`. If `ok[g]`, try `best[S − g] + 1`.
3. Answer: `best[everyone]`.

In the first sample {1, 2, 3} is a group and {4} another: two groups.

## Why it works
Whatever the best split of S is, the lowest student belongs to exactly one group g; the other groups split S − g, at best in `best[S − g]` groups. Trying every possible g for that student covers every split. S − g is smaller than S, so it is already known.

## Complexity
Walking all subsets of all subsets is $O(3^n)$: each student is out of S, in S − g, or in g. For n = 13 that is 1.6 · 10⁶ steps, and fixing the lowest student halves it.

## Pitfalls
- Looping over every pair (S, submask) without fixing the lowest student counts each split many times; it is still correct but slower.
- Remember the group of one: `sub = 0` gives g = {i}, which is always fine.
