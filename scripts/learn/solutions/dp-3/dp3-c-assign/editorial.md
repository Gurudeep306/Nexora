## Intuition
Hand out jobs person by person: person 0 first, then person 1, and so on. When the first k people are done, the only thing that matters for the rest is **which** jobs are taken, not who took which. So the state is the set of taken jobs, and its size tells you whose turn it is.

## Approach
`best[S]` = cheapest way to give the first |S| people exactly the jobs in S.
- `best[∅] = 0`.
- For S in increasing order, let `p = popcount(S) − 1` (the person who chose last). Try every job j in S as theirs: `best[S] = min(best[S − {j}] + c[p][j])`.
- Answer: `best[all jobs]`.

In the first sample: person 0 takes job 1 (2), person 1 job 0 (6), person 2 job 2 (1): total 9.

## Why it works
Any assignment, read person by person, passes through the sets {job of person 0}, {jobs of persons 0, 1}, …; the cost so far depends only on the set and the choices inside it, and the future depends only on the set. So the cheapest way to reach each set is all we need. Removing a job makes the mask smaller, so it is already final.

## Complexity
$O(2^n \cdot n)$ time and $O(2^n)$ memory: about 5 · 10⁵ steps for n = 15.

## Pitfalls
- The person is determined by the size of S; don't add a second dimension for it.
- Use 64-bit sums: 15 costs of 10⁶ fit in 32 bits, but it costs nothing to be safe.
- Greedy (cheapest cell first) fails, for example on [[1, 2], [2, 100]].
